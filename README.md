# UK High Income Child Benefit Charge Calculator (2026/27)

Offline-first calculator for the **2026/27 UK High Income Child Benefit Charge (HICBC)** under `ITEPA 2003 Part 10 Chapter 8 (ss. 681B–681H)`, `Finance (No. 2) Act 2024 (c. 12), s. 5`, `ITA 2007 ss. 58 & 998`, and `SI 2026/232` (`£27.05` eldest / `£17.90` additional, `53` Mondays in 2026/27).

## Highlights
- Exact BigInt quarter-pence Adjusted Net Income (zero premature penny truncation on Relief-at-Source pension and Gift Aid gross-ups).
- All three statutory floor roundings under `ITEPA 2003 s.681C(3)`: whole-pound Child Benefit base, whole-percentage clawback rate (`1%` per `£200` over `£60,000`), and whole-pound final charge.
- Reverse-calculates both Salary Sacrifice / Net-Pay gross pension and Relief-at-Source (SIPP) net cash needed to bring ANI back to `£60,000` (with `£60,000` Standard Annual Allowance alert).
- 100% client-side, offline-ready (`offline.html`, Service Worker), CSV export, A4 print, and shareable URL hash.
