# Changelog

All notable changes to this project are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [Unreleased]


### Added

- Add `/api/supply/commitment-trees` endpoint reporting Sapling and Orchard
  note commitment tree sizes, parsed from the `z_gettreestate` finalState
  ([ff6f7fc])

### Dependencies

- Bump WASM zcash crates: zcash_primitives 0.28, orchard 0.14, zcash_address
  0.12, zcash_protocol 0.9 ([6990f40])
- Add testnet-only Zebra internal miner (docker-compose.mining.yml) ([#53](https://github.com/dannywillems/cipherscan/pull/53))
- Dockerize stack: Dockerfiles, compose (zebra/lightwalletd/web), hadolint, CI image builds ([#53](https://github.com/dannywillems/cipherscan/pull/53))
- Remove swap feature and Solana integration; npm audit now clean ([#50](https://github.com/dannywillems/cipherscan/pull/50))
- Migrate to Tailwind CSS v4 ([#49](https://github.com/dannywillems/cipherscan/pull/49))
- Migrate chart tooltips to recharts 3 ([#46](https://github.com/dannywillems/cipherscan/pull/46))
- Migrate to Next.js 16 (ESLint CLI, --webpack, flat config) ([#35](https://github.com/dannywillems/cipherscan/pull/35))
- Fix WASM build: bump zcash stack, drop wee_alloc, commit Cargo.lock ([#45](https://github.com/dannywillems/cipherscan/pull/45))
- Fix zcash-decoder build under TypeScript 6 (moduleResolution) ([#44](https://github.com/dannywillems/cipherscan/pull/44))
- Fix frontend CI: TS6 CSS decls, react-dom alignment, ESLint config ([#43](https://github.com/dannywillems/cipherscan/pull/43))
- Gitignore and untrack committed `node_modules` ([#34](https://github.com/dannywillems/cipherscan/pull/34))
- Union-merge `CHANGELOG.md` via `.gitattributes` to avoid conflicts ([#30](https://github.com/dannywillems/cipherscan/pull/30))
- Bump @protobufjs/utf8 from 1.1.0 to 1.1.1 ([#5](https://github.com/dannywillems/cipherscan/pull/5))
- Bump protobufjs from 7.5.4 to 7.6.2 ([#4](https://github.com/dannywillems/cipherscan/pull/4))
- Bump ws and viem ([#6](https://github.com/dannywillems/cipherscan/pull/6))
- Bump actions/setup-node from 4 to 6 ([#7](https://github.com/dannywillems/cipherscan/pull/7))
- Bump actions/checkout from 4 to 6 ([#8](https://github.com/dannywillems/cipherscan/pull/8))
- Update psycopg2-binary requirement from >=2.9.9 to >=2.9.12 in /server/jobs ([#9](https://github.com/dannywillems/cipherscan/pull/9))
- Bump actions/setup-python from 5 to 6 ([#10](https://github.com/dannywillems/cipherscan/pull/10))
- Update scikit-learn requirement from >=1.3.0 to >=1.9.0 in /server/jobs ([#11](https://github.com/dannywillems/cipherscan/pull/11))
- Bump autoprefixer from 10.4.21 to 10.5.0 ([#12](https://github.com/dannywillems/cipherscan/pull/12))
- Update numpy requirement from >=1.24.0 to >=2.4.6 in /server/jobs ([#13](https://github.com/dannywillems/cipherscan/pull/13))
- Bump redis from 5.12.1 to 6.0.0 in /server/indexer ([#14](https://github.com/dannywillems/cipherscan/pull/14))
- Bump typescript from 5.9.3 to 6.0.3 in /packages/zcash-decoder ([#15](https://github.com/dannywillems/cipherscan/pull/15))
- Bump react and @types/react ([#16](https://github.com/dannywillems/cipherscan/pull/16))
- Bump geist from 1.7.0 to 1.7.2 ([#17](https://github.com/dannywillems/cipherscan/pull/17))
- Bump helmet from 7.2.0 to 8.2.0 in /server/api ([#18](https://github.com/dannywillems/cipherscan/pull/18))
- Bump zod from 4.3.6 to 4.4.3 ([#19](https://github.com/dannywillems/cipherscan/pull/19))
- Bump @types/node from 20.19.25 to 25.9.1 in /packages/zcash-decoder ([#20](https://github.com/dannywillems/cipherscan/pull/20))
- Bump typescript from 5.9.3 to 6.0.3 ([#21](https://github.com/dannywillems/cipherscan/pull/21))
- Bump redis from 5.12.1 to 6.0.0 in /server/api ([#22](https://github.com/dannywillems/cipherscan/pull/22))
- Bump @grpc/grpc-js from 1.14.3 to 1.14.4 ([#23](https://github.com/dannywillems/cipherscan/pull/23))
- Bump express from 4.22.2 to 5.2.1 in /server/api ([#24](https://github.com/dannywillems/cipherscan/pull/24))
- Bump dotenv from 16.6.1 to 17.4.2 in /server/api ([#26](https://github.com/dannywillems/cipherscan/pull/26))
- Bump @grpc/proto-loader from 0.8.0 to 0.8.1 ([#27](https://github.com/dannywillems/cipherscan/pull/27))
- Bump redis from 5.10.0 to 6.0.0 ([#28](https://github.com/dannywillems/cipherscan/pull/28))
### Infrastructure

- Add Dependabot covering all dependency ecosystems, one PR per update,
  targeting the `dev` branch ([e3e2acd], [493c297])
- Add CI workflow building every component (Next.js, Express API, indexer,
  zcash-decoder, Rust WASM, Python jobs) plus shellcheck ([e3e2acd])
- Add security workflow (npm/cargo/pip audit, TruffleHog secret scan)
  ([e3e2acd])
- Add changelog and PR-hygiene enforcement workflows ([e3e2acd])
- Add a self-documenting Makefile wrapping install/build/run/check/audit
  ([e3e2acd])

### Fixed

- Harden `run-pattern-scanners.sh`: source `.env` safely instead of
  `export $(cat .env | xargs)`, add `set -euo pipefail` and `cd ... || exit`
  ([e3e2acd])

<!-- Commit links -->
[e3e2acd]: https://github.com/dannywillems/cipherscan/commit/e3e2acd
[493c297]: https://github.com/dannywillems/cipherscan/commit/493c297
[ff6f7fc]: https://github.com/dannywillems/cipherscan/commit/ff6f7fc
[6990f40]: https://github.com/dannywillems/cipherscan/commit/6990f40
