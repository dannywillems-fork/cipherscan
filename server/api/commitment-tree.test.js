'use strict';

// Run with: node --test server/api/commitment-tree.test.js

const test = require('node:test');
const assert = require('node:assert');

const {
  noteCommitmentTreeSize,
  treeSizesFromTreestate,
  TreeParseError,
} = require('./commitment-tree');

const NODE = 'aa'.repeat(32); // dummy 32-byte node, hex

/**
 * Build a serialized CommitmentTree (legacy zcashd / incrementalmerkletree
 * format) from a left flag, right flag, and a list of parent flags. Mirrors
 * zcash_primitives::merkle_tree::write_commitment_tree.
 */
function buildFinalState(left, right, parents) {
  const optional = (present) => (present ? '01' + NODE : '00');
  let hex = optional(left) + optional(right);
  // CompactSize length (parents.length is always < 0xfd in these tests).
  hex += parents.length.toString(16).padStart(2, '0');
  for (const p of parents) hex += optional(p);
  return hex;
}

test('empty tree has size 0', () => {
  assert.strictEqual(noteCommitmentTreeSize(buildFinalState(false, false, [])), 0);
});

test('left-only tree has size 1', () => {
  assert.strictEqual(noteCommitmentTreeSize(buildFinalState(true, false, [])), 1);
});

test('left+right tree has size 2', () => {
  assert.strictEqual(noteCommitmentTreeSize(buildFinalState(true, true, [])), 2);
});

test('3 leaves: left + one filled parent at index 0', () => {
  // base 1 + 2^(0+1) = 3
  assert.strictEqual(
    noteCommitmentTreeSize(buildFinalState(true, false, [true])),
    3
  );
});

test('4 leaves: left+right + one filled parent at index 0', () => {
  // base 2 + 2^1 = 4
  assert.strictEqual(
    noteCommitmentTreeSize(buildFinalState(true, true, [true])),
    4
  );
});

test('5 leaves: left + parents [absent, present]', () => {
  // base 1 + 2^(1+1) = 5
  assert.strictEqual(
    noteCommitmentTreeSize(buildFinalState(true, false, [false, true])),
    5
  );
});

test('7 leaves: left + parents [present, present]', () => {
  // base 1 + 2^1 + 2^2 = 7
  assert.strictEqual(
    noteCommitmentTreeSize(buildFinalState(true, false, [true, true])),
    7
  );
});

test('large index parent contributes 2^(i+1)', () => {
  // base 0 + 2^(16+1) = 131072
  const parents = new Array(17).fill(false);
  parents[16] = true;
  assert.strictEqual(
    noteCommitmentTreeSize(buildFinalState(false, false, parents)),
    131072
  );
});

test('rejects empty / invalid hex', () => {
  assert.throws(() => noteCommitmentTreeSize(''), TreeParseError);
  assert.throws(() => noteCommitmentTreeSize('xyz'), TreeParseError);
  assert.throws(() => noteCommitmentTreeSize('0'), TreeParseError);
});

test('treeSizesFromTreestate parses present pools and flags absent ones', () => {
  const treestate = {
    height: 123,
    sapling: { commitments: { finalState: buildFinalState(true, false, [true]) } },
    orchard: { commitments: {} }, // empty pool: finalState absent
  };
  const sizes = treeSizesFromTreestate(treestate);
  assert.strictEqual(sizes.sapling.size, 3);
  assert.strictEqual(sizes.orchard.size, null);
  assert.ok(sizes.orchard.reason);
  assert.strictEqual(sizes.sprout.size, null);
});
