'use strict';

/**
 * Note commitment tree size parser.
 *
 * Computes the size of a Zcash note commitment tree, i.e. the number of note
 * commitments that have ever been appended to it. For Sapling this is the
 * cumulative count of shielded outputs; for Orchard it is the cumulative count
 * of action note commitments. The tree is append-only and never pruned, so the
 * size counts every note ever created, including already-spent ones. It is an
 * upper-bound proxy for shielded usage, not a count of active users or unspent
 * notes.
 *
 * Input is the hex-encoded `finalState` field returned by the `z_gettreestate`
 * RPC. Zebra serializes both the Sapling and Orchard `finalState` using the
 * legacy zcashd `CommitmentTree` format from the `incrementalmerkletree` crate
 * (not the `Frontier` format), for zcashd RPC compatibility. See
 * zebra-rpc/src/methods/trees.rs and `incrementalmerkletree::frontier`.
 *
 * Wire format (zcash_primitives::merkle_tree::read_commitment_tree):
 *   left:    Optional<Node>
 *   right:   Optional<Node>
 *   parents: Vector<Optional<Node>>
 * where:
 *   Optional<T> = 1 flag byte (0x00 absent / 0x01 present), then T if present
 *   Vector<T>   = CompactSize length prefix, then that many T
 *   Node        = 32 bytes (both Sapling and Orchard)
 *
 * Size derivation (incrementalmerkletree::frontier::CommitmentTree::size):
 *   base = (left ? 1 : 0) + (right ? 1 : 0)
 *   size = base + sum over i of (parents[i] present ? 2^(i+1) : 0)
 */

const NODE_LEN = 32;

class TreeParseError extends Error {}

/**
 * Read a Bitcoin/Zcash CompactSize integer.
 * @param {Buffer} buf
 * @param {number} offset
 * @returns {{ value: number, offset: number }}
 */
function readCompactSize(buf, offset) {
  if (offset >= buf.length) {
    throw new TreeParseError('truncated CompactSize');
  }
  const first = buf[offset];
  if (first < 0xfd) {
    return { value: first, offset: offset + 1 };
  }
  if (first === 0xfd) {
    if (offset + 3 > buf.length) throw new TreeParseError('truncated u16');
    return { value: buf.readUInt16LE(offset + 1), offset: offset + 3 };
  }
  if (first === 0xfe) {
    if (offset + 5 > buf.length) throw new TreeParseError('truncated u32');
    return { value: buf.readUInt32LE(offset + 1), offset: offset + 5 };
  }
  // 0xff: u64. Parents never reach this magnitude, but parse it safely.
  if (offset + 9 > buf.length) throw new TreeParseError('truncated u64');
  const value = Number(buf.readBigUInt64LE(offset + 1));
  return { value, offset: offset + 9 };
}

/**
 * Read an Optional<Node>: a flag byte followed by NODE_LEN bytes if present.
 * The node bytes themselves are not needed for the size, so they are skipped.
 * @param {Buffer} buf
 * @param {number} offset
 * @returns {{ present: boolean, offset: number }}
 */
function readOptionalNode(buf, offset) {
  if (offset >= buf.length) {
    throw new TreeParseError('truncated Optional flag');
  }
  const flag = buf[offset];
  if (flag === 0x00) {
    return { present: false, offset: offset + 1 };
  }
  if (flag === 0x01) {
    if (offset + 1 + NODE_LEN > buf.length) {
      throw new TreeParseError('truncated Optional node');
    }
    return { present: true, offset: offset + 1 + NODE_LEN };
  }
  throw new TreeParseError(`invalid Optional flag 0x${flag.toString(16)}`);
}

/**
 * Compute the number of leaves (note commitments) in a serialized commitment
 * tree.
 * @param {string} finalStateHex - hex string from z_gettreestate finalState.
 * @returns {number} number of note commitments appended to the tree.
 */
function noteCommitmentTreeSize(finalStateHex) {
  if (typeof finalStateHex !== 'string' || finalStateHex.length === 0) {
    throw new TreeParseError('empty finalState');
  }
  if (finalStateHex.length % 2 !== 0 || /[^0-9a-fA-F]/.test(finalStateHex)) {
    throw new TreeParseError('finalState is not valid hex');
  }

  const buf = Buffer.from(finalStateHex, 'hex');
  let offset = 0;

  const left = readOptionalNode(buf, offset);
  offset = left.offset;
  const right = readOptionalNode(buf, offset);
  offset = right.offset;

  const { value: parentsLen, offset: afterLen } = readCompactSize(buf, offset);
  offset = afterLen;

  let size = (left.present ? 1 : 0) + (right.present ? 1 : 0);
  for (let i = 0; i < parentsLen; i++) {
    const parent = readOptionalNode(buf, offset);
    offset = parent.offset;
    if (parent.present) {
      // Treat the parents vector as a binary number right-shifted by one:
      // a filled parent at index i represents 2^(i+1) leaves.
      size += 2 ** (i + 1);
    }
  }

  return size;
}

/**
 * Extract per-pool tree sizes from a z_gettreestate RPC result.
 *
 * Each pool returns `{ size }` when its `finalState` is present and parseable,
 * or `{ size: null, reason }` when the field is absent (older Zebra that does
 * not populate finalState, or a pre-activation height where the pool is empty).
 *
 * @param {object} treestate - the result object from z_gettreestate.
 * @returns {{ sapling: object, orchard: object, sprout: object }}
 */
function treeSizesFromTreestate(treestate) {
  const pool = (name) => {
    const finalState = treestate?.[name]?.commitments?.finalState;
    if (!finalState) {
      return {
        size: null,
        reason:
          'finalState not returned by the node; requires a Zebra build that ' +
          'populates z_gettreestate finalState, or the pool is empty at this ' +
          'height',
      };
    }
    try {
      return { size: noteCommitmentTreeSize(finalState) };
    } catch (err) {
      return { size: null, reason: err.message };
    }
  };

  return {
    sapling: pool('sapling'),
    orchard: pool('orchard'),
    sprout: pool('sprout'),
  };
}

module.exports = {
  noteCommitmentTreeSize,
  treeSizesFromTreestate,
  readCompactSize,
  readOptionalNode,
  TreeParseError,
};
