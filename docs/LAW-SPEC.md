# LAW-SPEC — `uk-child-benefit-charge` (`United Kingdom` `2026/27`)

> **Truth-First Constitution (R274 r3 #3431 生效)**：
> 1. **沒有經過查核的真實知識規格，不開發。**（寫任何 `descriptor.json`、`calc.js`、`app.js` 或 Oracle 之前，必須先完成本文件並通過 R0 獨立雙核。）
> 2. **沒有確認真實依據的變動，不修改既有計算規則。**
> 3. **Oracle 必須獨立推導自一次官方法源**，禁止從 `descriptor.json` 或程式執行結果反推標準答案。

---

## 1. Metadata & Effective Window

- **App Slug**: `uk-child-benefit-charge`
- **Primary Model / Region**: `M15` (L2) · `UK` (`timeZone`: `Europe/London`, `currency`: `GBP / £`)
- **Active Law Window**: `2026-04-06` to `2027-04-05` (`reviewDue`: `2027-04-05`)
  - *Statutory Reference*: UK High Income Child Benefit Charge (**HICBC**), `ITEPA 2003 Part 10 Chapter 8 (ss.681B–681H)` as amended by **Finance (No. 2) Act 2024 (c. 12), s. 5**, `ITA 2007 ss. 58 & 998` (Adjusted Net Income & grossing up), and **The Child Benefit and Guardian's Allowance Up-rating Order 2026 (`SI 2026/232`, Articles 1–2)** effective `6 April 2026` (`£27.05` eldest/only child, `£17.90` each additional child).
- **R0 Status**: `R0-VERIFIED` · Checked At: `2026-12-31`
- **Rule pin**: `uk-hmrc-hicbc-2026-27` (`v2026.04.06`, in-force `2026-04-06`–`2027-04-05`)

---

## 2. Official Primary Sources

1. **S1 — Income Tax (Earnings and Pensions) Act 2003 (ITEPA 2003), Part 10, Chapter 8, Sections 681B–681H**:
   - https://www.legislation.gov.uk/ukpga/2003/1/part/10/chapter/8
2. **S2 — Finance (No. 2) Act 2024 (c. 12), Section 5 (HICBC Threshold £60,000 & Taper Step £200 Effective 2024/25 Onwards)**:
   - https://www.legislation.gov.uk/ukpga/2024/12/section/5
3. **S3 — Income Tax Act 2007 (ITA 2007), Sections 58 (Adjusted Net Income) & 998 (Grossing Up)**:
   - https://www.legislation.gov.uk/ukpga/2007/3/section/58
   - https://www.legislation.gov.uk/ukpga/2007/3/section/998/2022-04-06
4. **S4 — GOV.UK / HMRC — High Income Child Benefit Charge, Adjusted Net Income & 2026/27 Tax Rates**:
   - https://www.gov.uk/child-benefit-tax-charge
   - https://www.gov.uk/guidance/adjusted-net-income
   - https://www.gov.uk/guidance/rates-and-thresholds-for-employers-2026-to-2027
5. **S5 — The Child Benefit and Guardian's Allowance Up-rating Order 2026 (`SI 2026/232`, Articles 1–2) & GOV.UK Child Benefit Rates**:
   - https://www.legislation.gov.uk/uksi/2026/232/article/2/made
   - https://www.gov.uk/child-benefit/what-youll-get
6. **S6 — HMRC Pensions Tax Manual (`PTM044220`) & Child Benefit Overpayments Policy Note**:
   - https://www.gov.uk/hmrc-internal-manuals/pensions-tax-manual/ptm044220
   - https://www.gov.uk/government/publications/income-tax-child-benefit-overpayments-and-the-high-income-child-benefit-charge/child-benefit-overpayments-and-the-high-income-child-benefit-charge

---

## 3. Statutory Parameters, Rules & Exact Formula

### 3.1 Scope, Statutory Attribution & Exclusions (`S1 ss.681B–681H`, `S6`)
- **Higher-Earner Individual Test (`s.681B`)**: HICBC applies to the partner with the higher individual Adjusted Net Income (`ANI > £60,000`) where either partner is entitled to Child Benefit for any week in the tax year (excluding weeks where an election under `s.13A` SSAA 1992 to stop payments is in force).
- **Exclusions**: Child Benefit overpayments (pending Finance Bill 2026–27 provisions), mid-year partnership changes (split-week partner attribution), and non-standard Scottish/Welsh tax interactions outside the 20% UK-wide RAS/Gift Aid basic rate (`S4`, `S6`) are outside this single-earner estimator scope.

### 3.2 2026/27 Child Benefit Weekly Rates & 53-Monday Calendar (`S5 SI 2026/232`, `S1 s.681H(3)`)
- **Eldest or only child**: **£27.05 / week** (`2705n` pence).
- **Each additional child**: **£17.90 / week** (`1790n` pence).
- **53 Mondays in 2026/27 (`s.681H(3)`)**: Each Child Benefit week begins on Monday and belongs to the tax year containing that Monday. `2026-04-06` (Monday) through `2027-04-05` (Monday) contains **`(364 / 7) + 1 = 53` Mondays** (even though the 53rd week extends into 2027/28, it belongs wholly to `2026/27`).
- `weeksEntitled` ∈ `0..53` (integer; default `53` for full-year `2026/27`; `0` represents opting out of payments for the entire year; `52` represents a 52-week partial-year claim).

### 3.3 Adjusted Net Income (`ANI`, `S3 ITA 2007 ss. 58 & 998`, `S4`)
- Under `ITA 2007 s.58` Steps 1–4, `ANI` starts from **net income** (`grossTaxableIncomePence`, i.e., total taxable income after deducting any salary-sacrifice / net-pay pension already excluded from taxable pay, before personal allowance, **and after adding back any applicable Step 4 reliefs such as qualifying trade union or police organisation payments**), subtracts additional salary-sacrifice/net-pay pension (`extraSalarySacrificePence`), subtracts grossed-up Relief-at-Source (`RAS`) personal pension contributions (`netRasPension × 5/4`, UK-wide 20% basic rate), and subtracts grossed-up Gift Aid donations (`netGiftAid × 5/4`). *(Users with a provider-stated gross RAS amount should divide by `1.25` or enter net cash paid; gross-up is an exact `5/4` engineering representation in quarter-pence to avoid premature penny truncation before statutory rounding.)*
- **Exact Quarter-Pence BigInt Arithmetic (`£1 = 400n` quarter-pence, `1p = 4n` quarter-pence)**:
  - `aniQuarterPence = max(0n, 4n * grossTaxableIncomePence - 4n * extraSalarySacrificePence - 5n * netRasPensionPence - 5n * netGiftAidPence)`
  - `aniDisplayPence = aniQuarterPence / 4n` *(display-only truncation; NEVER fed back into threshold/percentage math!)*

### 3.4 Three Statutory Floor Roundings (`S1 ITEPA 2003 s.681C(1)–(3)`, `S2 s.5`)
- **Lower Threshold (`L`)**: `£60,000` (`24,000,000n` quarter-pence).
- **Upper Threshold (`U`)**: `£80,000` (`32,000,000n` quarter-pence).
- **Taper Step (`X`)**: `£200` (`80,000n` quarter-pence) per `1%`.
- **Exact Statutory Sequence**:
  1. `weeklyChildBenefitPence = (numberOfChildren === 0n) ? 0n : (2705n + (numberOfChildren - 1n) * 1790n)`
  2. `annualChildBenefitPence = weeklyChildBenefitPence * weeksEntitled`
  3. **Statutory Floor #1 (`s.681C(3)(a)` — round Child Benefit total down to whole pounds)**:
     `annualChildBenefitWholeGbp = annualChildBenefitPence / 100n`
  4. **Statutory Floor #2 (`s.681C(2), (3)(b)` — appropriate percentage rounded down to whole integer)**:
     - If `aniQuarterPence <= 24000000n` → `hicbcPct = 0n`
     - Else if `aniQuarterPence >= 32000000n` → `hicbcPct = 100n`
     - Else → `hicbcPct = (aniQuarterPence - 24000000n) / 80000n`
  5. **Statutory Floor #3 (`s.681C(1), (3)(a)` — final HICBC charge rounded down to whole pounds, INCLUDING at `100%`)**:
     `hicbcChargeGbp = (annualChildBenefitWholeGbp * hicbcPct) / 100n`
  6. `hicbcChargePence = hicbcChargeGbp * 100n`
  7. `netChildBenefitKeptPence = annualChildBenefitPence - hicbcChargePence` *(note: even at `100%` rate, odd pence such as `£0.65` on `£1,433.65` remain unclawed back because `hicbcChargeGbp = £1,433`!)*

### 3.5 Pension Rescue Reverse-Calculation (To Drop `ANI` to `£60,000`)
- `excessOver60kQuarterPence = max(0n, aniQuarterPence - 24000000n)`
- `salarySacrificeNeededPence = (excessOver60kQuarterPence + 3n) / 4n` *(ceiling to exact pence so `ANI ≤ £60,000`; note salary sacrifice requires contractual future-earnings agreement and cannot reduce pay below National Minimum Wage)*
- `rasNetCashNeededPence = (excessOver60kQuarterPence + 4n) / 5n` *(ceiling to exact pence so `5n * rasNetCashNeededPence >= excessOver60kQuarterPence`)*
- `exceedsStandardPensionAA = excessOver60kQuarterPence > 24000000n` *(true strictly when gross pension needed exceeds the `£60,000` standard UK Annual Allowance, i.e., `ANI > £120,000.00`; also remind users of relevant UK earnings limit, Tapered AA, MPAA, and 3-year carry-forward)*.

### 3.6 Status Classification (Product Display Enum)
- `numberOfChildren === 0 || weeksEntitled === 0` → `'NO_BENEFIT'` (or `'NO_CHILDREN'` when `numberOfChildren === 0`, `'NO_WEEKS'` when `weeksEntitled === 0`)
- Else if `aniQuarterPence <= 24000000n` → `'NO_CHARGE'`
- Else if `hicbcPct === 0n` (`£60,000.01` to `£60,199.99`) → `'BELOW_FIRST_STEP'`
- Else if `hicbcPct < 100n` → `'PARTIAL_CHARGE'`
- Else (`hicbcPct === 100n`) → `'FULL_CLAWBACK'`

---

## 4. Independent Ground-Truth Spot Checks (20 Cases)

*(Unless stated otherwise, defaults are `extraSalarySacrifice=£0`, `netRasPension=£0`, `netGiftAid=£0`.)*

1. **Case 1 (1 Child, 53 Weeks, ANI £60,000 Exact — Zero Charge)**: `children=1`, `weeks=53`, `gross=£60,000` → `annualCB=£1,433.65`, `wholeGbp=£1,433`, `pct=0%`, **`hicbc=£0`**, `netKept=£1,433.65`, `status=NO_CHARGE`.
2. **Case 2 (1 Child, 53 Weeks, ANI £60,199 — Below First £200 Step)**: `children=1`, `weeks=53`, `gross=£60,199` → `pct=0%`, **`hicbc=£0`**, `netKept=£1,433.65`, `status=BELOW_FIRST_STEP`.
3. **Case 3 (1 Child, 53 Weeks, ANI £60,200 — First 1% Step)**: `children=1`, `weeks=53`, `gross=£60,200` → `pct=1%`, `1433 × 1% = 14.33` → **`hicbc=£14`**, `netKept=£1,419.65`, `status=PARTIAL_CHARGE`.
4. **Case 4 (2 Children, 53 Weeks, ANI £70,000 — Exact 50% Midpoint)**: `children=2`, `weeks=53`, `gross=£70,000` → `annualCB=£2,382.35`, `wholeGbp=£2,382`, `pct=50%`, `2382 × 50% = 1191` → **`hicbc=£1,191`**, `netKept=£1,191.35`, `salarySacrificeNeeded=£10,000.00`, `rasNetCashNeeded=£8,000.00`.
5. **Case 5 (2 Children, 52-Week Partial-Year Claim, ANI £70,000)**: `children=2`, `weeks=52`, `gross=£70,000` → `annualCB=£2,337.40`, `wholeGbp=£2,337`, `pct=50%`, `2337 × 50% = 1168.50` → **`hicbc=£1,168`**, `netKept=£1,169.40`.
6. **Case 6 (3 Children, 53 Weeks, ANI £75,500 — 77% Floor)**: `children=3`, `weeks=53`, `gross=£75,500` → `annualCB=£3,331.05`, `wholeGbp=£3,331`, `pct=77%`, `3331 × 77% = 2564.87` → **`hicbc=£2,564`**, `netKept=£767.05`.
7. **Case 7 (1 Child, 53 Weeks, ANI £80,000 — 100% Rate, Whole-Pound Floor Retains £0.65)**: `children=1`, `weeks=53`, `gross=£80,000` → `annualCB=£1,433.65`, `wholeGbp=£1,433`, `pct=100%`, **`hicbc=£1,433`**, `netKept=£0.65`, `status=FULL_CLAWBACK`.
8. **Case 8 (Relief-at-Source Pension Rescue: £70,000 Gross + £8,000 Net SIPP → ANI £60,000)**: `children=2`, `weeks=53`, `gross=£70,000`, `netRasPension=£8,000` → `ANI=£60,000`, `pct=0%`, **`hicbc=£0`**, `netKept=£2,382.35`, `status=NO_CHARGE`.
9. **Case 9 (Gift Aid + Extra Salary Sacrifice Combined)**: `children=2`, `weeks=53`, `gross=£75,000`, `extraSalarySacrifice=£5,000`, `netGiftAid=£4,000` → `ANI=£65,000`, `pct=25%`, `2382 × 25% = 595.50` → **`hicbc=£595`**, `netKept=£1,787.35`.
10. **Case 10 (Partial Year Claim — 26 Weeks, 1 Child, ANI £68,000)**: `children=1`, `weeks=26`, `gross=£68,000` → `annualCB=£703.30`, `wholeGbp=£703`, `pct=40%`, `703 × 40% = 281.20` → **`hicbc=£281`**, `netKept=£422.30`.
11. **Case 11 (Zero Children — Income £75,000 Still Yields £0 Charge)**: `children=0`, `weeks=53`, `gross=£75,000` → `annualCB=£0.00`, `pct=75%`, **`hicbc=£0`**, `netKept=£0.00`, `status=NO_CHILDREN`.
12. **Case 12 (High Earner £125,000 — Standard Annual Allowance Flag)**: `children=2`, `weeks=53`, `gross=£125,000` → `excess=£65,000`, `rasNetCashNeeded=£52,000.00`, `exceedsStandardPensionAA=true`, `pct=100%`, **`hicbc=£2,382`**, `netKept=£0.35`, `status=FULL_CLAWBACK`.
13. **Case 13 (CRITICAL s.681C(3)(a) Anti-Regression — 1 Child, 53 Weeks, ANI £79,800 → 99%)**: `annualCB=£1,433.65` → `wholeGbp=£1,433` → `1433 × 99% = 1418.67` → **`hicbc=£1,418`**, `netKept=£15.65` *(NOT `£1,419`!)*.
14. **Case 14 (First Penny Over £60,000 — ANI £60,000.01)**: `children=1`, `weeks=53`, `gross=£60,000.01` → `pct=0%`, **`hicbc=£0`**, `netKept=£1,433.65`, `status=BELOW_FIRST_STEP`.
15. **Case 15 (One Penny Below First 1% Step — ANI £60,199.99)**: `children=1`, `weeks=53`, `gross=£60,199.99` → `pct=0%`, **`hicbc=£0`**, `netKept=£1,433.65`, `status=BELOW_FIRST_STEP`.
16. **Case 16 (One Penny Below 100% — ANI £79,999.99)**: `children=1`, `weeks=53`, `gross=£79,999.99` → `pct=99%`, **`hicbc=£1,418`**, `netKept=£15.65`, `status=PARTIAL_CHARGE`.
17. **Case 17 (One Penny Above £80,000 — ANI £80,000.01)**: `children=1`, `weeks=53`, `gross=£80,000.01` → `pct=100%`, **`hicbc=£1,433`**, `netKept=£0.65`, `status=FULL_CLAWBACK`.
18. **Case 18 (Positive 1% Rate Rounding Down to £0 Charge — 1 Child, 1 Week, ANI £60,200)**: `annualCB=£27.05`, `wholeGbp=£27`, `pct=1%`, `27 × 1% = 0.27` → **`hicbc=£0`**, `netKept=£27.05`, `status=PARTIAL_CHARGE`.
19. **Case 19 (Exact £60,000 Standard Annual Allowance Boundary — ANI £120,000.00)**: `children=1`, `weeks=53`, `gross=£120,000.00` → `excess=£60,000.00`, **`exceedsStandardPensionAA=false`**, `hicbc=£1,433`.
20. **Case 20 (1 Penny Over Standard Annual Allowance — ANI £120,000.01)**: `children=1`, `weeks=53`, `gross=£120,000.01` → `excess=£60,000.01`, **`exceedsStandardPensionAA=true`**, `hicbc=£1,433`.

---

## 5. Uncertainties & Open Questions

- None.

---

## 6. Change Verification Gate Log（既有 App 變更核實紀錄）

| Date | Reported Change | Classification | Primary Evidence | Action Taken |
|---|---|---|---|---|
| `2026-12-30` | Initial R0 statutory draft for UK High Income Child Benefit Charge 2026/27 | `verified-enacted-in-force` | S1–S5 | Drafted `docs/LAW-SPEC.md` (`R0 Status: DRAFT`) |
| `2026-12-31` | Codex Phase R0 audit (`session 01a2c97c-9bdf-7501-8161-b56ab47a36a7`): verified 2026/27 rates (`SI 2026/232`: `£27.05`/`£17.90`) and 53-Monday calendar (`s.681H(3)`); resolved P0-01 (added mandatory `s.681C(3)(a)` whole-pound floor on `annualChildBenefitWholeGbp` BEFORE applying `hicbcPct`, fixing `£79,800 → £1,418` instead of `£1,419`), P0-02 (corrected amending statute to **Finance (No. 2) Act 2024, c. 12, s. 5**), P1-03..06 (quarter-pence exact BigInt ANI with zero premature penny truncation, `BELOW_FIRST_STEP` status, `weeksEntitled ∈ 0..53`, `s.681B` scope & pension rescue/AA caveats, `SI 2026/232` & `PTM044220` URLs, and 20 spot checks including Cases 13–20) | `verified-enacted-in-force` | S1–S6 | Updated `docs/LAW-SPEC.md`, cleared Section 5 to `- None.`, promoted to `R0-VERIFIED` |
