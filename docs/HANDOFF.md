# Handoff — `uk-child-benefit-charge` (`2026/27` HMRC HICBC)

- **Status**: ✅ Local `main` committed & cataloged — ready for **GH 發布員** single-line repo creation & GitHub Pages publishing (`v001`, `calculator-kit v1.1.0`, `R0-VERIFIED`).
- **Law Spec**: [LAW-SPEC.md](LAW-SPEC.md) (`R0-VERIFIED` via Codex session `01a2c97c-9bdf-7501-8161-b56ab47a36a7`).
- **Test Profile**: [test-profile.json](../tools/test-profile.json) (`status: confirmed`).
- **Oracles**: [tools/oracles/index.json](../tools/oracles/index.json) (32 independent-hand-calculation cases locking `s.681C(3)(a)` whole-pound floor, quarter-pence ANI, and all 416/416 dual-engine output parity checks).
- **Codex Jury 2.1 R3**: **PASS — `94 / 100`** (`0 P0 / 0 P1 / 5 P2`). All 5 automated gates PASSED (`32/32` oracles, `8/8` smoke, `0` lint errors/warnings, 5 true CDP screenshots verified).
- **Next Step**: Standing **GH 發布員** creates GitHub repo, pushes `main`, enables Pages, and queues `directory-queue`.
