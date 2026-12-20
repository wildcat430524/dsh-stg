# STG Desk source attribution

The parser was originally imported from [STG Desk](https://github.com/wildcat430524/STG-Desk) at commit `6b047b17a99d8e467a238b20500698df12d1a5a6`. The shared TypeScript migration updates the snapshot from the local STG Desk development tree. The original MIT notice remains in `LICENSE`.

- `stg.cjs` and `learning-progress.cjs` are compiled from STG Desk's `core/stg.cts` and `core/learning-progress.cts`. The learning profile reader and answer records come from its `lib` directory.
- `learning-core.cjs` and its type declarations are built from [StepsToGreat](https://github.com/wildcat430524/StepsToGreat) at `_tools/core/learning-core.cts`. Its MIT notice is in `licenses/StepsToGreat/LICENSE`.
- `structure.cjs` preserves the original names for local consumers. The plugin uses the published JavaScript interfaces without running a compiler in a learning workspace.

The snapshots use `markdown-it` to distinguish real Markdown headings from fenced examples, comments, blockquotes and tutor sections. `src/host` adds DSH workspace confinement, atomic writes, persistent idempotency receipts, history and validated workbench state; it does not modify the teaching or mastery protocol.
