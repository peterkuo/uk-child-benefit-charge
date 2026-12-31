'use strict';
// Auto-generated calculator-kit descriptor payload for classic script & CommonJS adapters.
(function (root) {
  const descriptor = Object.freeze({
  "schemaVersion": "1.0.0",
  "id": "uk-child-benefit-charge",
  "revision": "1.1.0",
  "mode": "production",
  "templates": [
    "A",
    "B"
  ],
  "crossPeriodPolicy": "eventDate",
  "LAW_META": {
    "region": "UK",
    "jurisdiction": "United Kingdom",
    "taxYear": 2026,
    "effectiveFrom": "2026-04-06",
    "effectiveTo": "2027-04-05",
    "reviewDue": "2027-04-05",
    "authority": "HMRC — ITEPA 2003 Part 10 Chapter 8 (ss. 681B–681H), Finance (No. 2) Act 2024 (c. 12) s. 5 (£60,000 threshold, £200 taper step), ITA 2007 ss. 58 & 998 (Adjusted Net Income & grossing up), SI 2026/232 Child Benefit Up-rating Order 2026 (£27.05 eldest / £17.90 additional, 53 Mondays in 2026/27)",
    "officialUrl": "https://www.gov.uk/child-benefit-tax-charge",
    "checkedAt": "2026-12-31",
    "timeZone": "Europe/London",
    "sources": [
      "legislation.gov.uk — ITEPA 2003 Part 10 Chapter 8 (ss. 681B–681H) & Finance (No. 2) Act 2024 (c. 12) s. 5.",
      "legislation.gov.uk — The Child Benefit and Guardian's Allowance Up-rating Order 2026 (SI 2026/232, Articles 1–2): £27.05 eldest/only, £17.90 additional.",
      "legislation.gov.uk & gov.uk — ITA 2007 ss. 58 & 998 (Adjusted Net Income, 20% UK-wide RAS/Gift Aid gross-up) & HMRC PTM044220."
    ],
    "exclusions": [
      "Excludes Child Benefit overpayments (pending Finance Bill 2026–27) and mid-year partner attribution changes.",
      "Excludes individual Tapered Annual Allowance, Money Purchase Annual Allowance (MPAA), and Scottish/Welsh marginal income tax rate calculations outside the 20% UK-wide RAS/Gift Aid gross-up."
    ],
    "assumptions": [
      "All monetary inputs are computed in exact integer quarter-pence BigInt (1 GBP = 400 quarter-pence) so 5/4 Relief-at-Source pension and Gift Aid gross-ups incur zero premature penny truncation before statutory s.681C(3) floor roundings.",
      "All three statutory floor roundings under ITEPA 2003 s.681C(3) are applied in sequence: whole-pound Child Benefit base, whole-percentage clawback rate, and whole-pound final charge (including at 100%)."
    ]
  },
  "privacy": {
    "storage": "optIn",
    "share": "none",
    "shareFields": [],
    "allowSensitiveShare": false
  },
  "ruleSets": [
    {
      "id": "uk-hmrc-hicbc-2026-27",
      "from": "2026-04-06",
      "toExclusive": "2027-04-06",
      "paramsRef": "uk2026"
    }
  ],
  "format": {
    "currency": "GBP",
    "moneyDigits": 2,
    "decimal": ".",
    "group": ",",
    "date": "YYYY-MM-DD",
    "rounding": "FLOOR"
  },
  "inputs": [
    {
      "id": "numberOfChildren",
      "type": "integer",
      "min": "0",
      "max": "20",
      "default": "2",
      "privacy": "private",
      "required": true
    },
    {
      "id": "weeksEntitled",
      "type": "integer",
      "min": "0",
      "max": "53",
      "default": "53",
      "privacy": "private",
      "required": true
    },
    {
      "id": "grossTaxableIncomeGbp",
      "type": "money",
      "min": "0",
      "max": "1000000000",
      "default": "70000.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "extraSalarySacrificeGbp",
      "type": "money",
      "min": "0",
      "max": "1000000000",
      "default": "0.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "netRasPensionGbp",
      "type": "money",
      "min": "0",
      "max": "1000000000",
      "default": "0.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "netGiftAidGbp",
      "type": "money",
      "min": "0",
      "max": "1000000000",
      "default": "0.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    }
  ],
  "params": {
    "uk2026": {
      "eldestChildWeeklyPence": "2705",
      "additionalChildWeeklyPence": "1790",
      "lowerThresholdQuarterPence": "24000000",
      "upperThresholdQuarterPence": "32000000",
      "taperStepQuarterPence": "80000",
      "standardPensionAaQuarterPence": "24000000",
      "pencePerGbp": "100",
      "hundred": "100",
      "three": "3",
      "four": "4",
      "five": "5"
    }
  },
  "nodes": [
    {
      "id": "zero",
      "op": "math.add",
      "args": [
        {
          "literal": "0"
        },
        {
          "literal": "0"
        }
      ]
    },
    {
      "id": "one",
      "op": "math.add",
      "args": [
        {
          "literal": "1"
        },
        {
          "literal": "0"
        }
      ]
    },
    {
      "id": "hasChildren",
      "op": "logic.gt",
      "args": [
        "$in.numberOfChildren",
        "$n.zero"
      ]
    },
    {
      "id": "hasWeeks",
      "op": "logic.gt",
      "args": [
        "$in.weeksEntitled",
        "$n.zero"
      ]
    },
    {
      "id": "extraChildrenRaw",
      "op": "math.sub",
      "args": [
        "$in.numberOfChildren",
        "$n.one"
      ]
    },
    {
      "id": "extraChildren",
      "op": "math.max",
      "args": [
        "$n.extraChildrenRaw",
        "$n.zero"
      ]
    },
    {
      "id": "extraChildrenWeeklyPence",
      "op": "math.mul",
      "args": [
        "$n.extraChildren",
        "$p.additionalChildWeeklyPence"
      ]
    },
    {
      "id": "rawWeeklyPence",
      "op": "math.add",
      "args": [
        "$p.eldestChildWeeklyPence",
        "$n.extraChildrenWeeklyPence"
      ]
    },
    {
      "id": "weeklyChildBenefitPence",
      "op": "logic.if",
      "args": [
        "$n.hasChildren",
        "$n.rawWeeklyPence",
        "$n.zero"
      ]
    },
    {
      "id": "annualChildBenefitPence",
      "op": "math.mul",
      "args": [
        "$n.weeklyChildBenefitPence",
        "$in.weeksEntitled"
      ]
    },
    {
      "id": "annualChildBenefitWholeGbp",
      "op": "math.divRound",
      "args": [
        "$n.annualChildBenefitPence",
        "$p.pencePerGbp"
      ],
      "rounding": "FLOOR"
    },
    {
      "id": "grossQP",
      "op": "math.mul",
      "args": [
        "$in.grossTaxableIncomeGbp",
        "$p.four"
      ]
    },
    {
      "id": "sacQP",
      "op": "math.mul",
      "args": [
        "$in.extraSalarySacrificeGbp",
        "$p.four"
      ]
    },
    {
      "id": "rasQP",
      "op": "math.mul",
      "args": [
        "$in.netRasPensionGbp",
        "$p.five"
      ]
    },
    {
      "id": "giftQP",
      "op": "math.mul",
      "args": [
        "$in.netGiftAidGbp",
        "$p.five"
      ]
    },
    {
      "id": "deductA",
      "op": "math.add",
      "args": [
        "$n.sacQP",
        "$n.rasQP"
      ]
    },
    {
      "id": "totalDeductQP",
      "op": "math.add",
      "args": [
        "$n.deductA",
        "$n.giftQP"
      ]
    },
    {
      "id": "rawAniQP",
      "op": "math.sub",
      "args": [
        "$n.grossQP",
        "$n.totalDeductQP"
      ]
    },
    {
      "id": "aniQuarterPence",
      "op": "math.max",
      "args": [
        "$n.rawAniQP",
        "$n.zero"
      ]
    },
    {
      "id": "aniDisplayPence",
      "op": "math.divRound",
      "args": [
        "$n.aniQuarterPence",
        "$p.four"
      ],
      "rounding": "FLOOR"
    },
    {
      "id": "isAtOrBelowLower",
      "op": "logic.lte",
      "args": [
        "$n.aniQuarterPence",
        "$p.lowerThresholdQuarterPence"
      ]
    },
    {
      "id": "isAtOrAboveUpper",
      "op": "logic.gte",
      "args": [
        "$n.aniQuarterPence",
        "$p.upperThresholdQuarterPence"
      ]
    },
    {
      "id": "rawExcessQP",
      "op": "math.sub",
      "args": [
        "$n.aniQuarterPence",
        "$p.lowerThresholdQuarterPence"
      ]
    },
    {
      "id": "excessOver60kQP",
      "op": "math.max",
      "args": [
        "$n.rawExcessQP",
        "$n.zero"
      ]
    },
    {
      "id": "taperPct",
      "op": "math.divRound",
      "args": [
        "$n.excessOver60kQP",
        "$p.taperStepQuarterPence"
      ],
      "rounding": "FLOOR"
    },
    {
      "id": "pctAfterUpper",
      "op": "logic.if",
      "args": [
        "$n.isAtOrAboveUpper",
        "$p.hundred",
        "$n.taperPct"
      ]
    },
    {
      "id": "hicbcPct",
      "op": "logic.if",
      "args": [
        "$n.isAtOrBelowLower",
        "$n.zero",
        "$n.pctAfterUpper"
      ]
    },
    {
      "id": "chargeNum",
      "op": "math.mul",
      "args": [
        "$n.annualChildBenefitWholeGbp",
        "$n.hicbcPct"
      ]
    },
    {
      "id": "hicbcChargeGbp",
      "op": "math.divRound",
      "args": [
        "$n.chargeNum",
        "$p.hundred"
      ],
      "rounding": "FLOOR"
    },
    {
      "id": "hicbcChargePence",
      "op": "math.mul",
      "args": [
        "$n.hicbcChargeGbp",
        "$p.pencePerGbp"
      ]
    },
    {
      "id": "netChildBenefitKeptPence",
      "op": "math.sub",
      "args": [
        "$n.annualChildBenefitPence",
        "$n.hicbcChargePence"
      ]
    },
    {
      "id": "sacNeedNum",
      "op": "math.add",
      "args": [
        "$n.excessOver60kQP",
        "$p.three"
      ]
    },
    {
      "id": "salarySacrificeNeededPence",
      "op": "math.divRound",
      "args": [
        "$n.sacNeedNum",
        "$p.four"
      ],
      "rounding": "FLOOR"
    },
    {
      "id": "rasNeedNum",
      "op": "math.add",
      "args": [
        "$n.excessOver60kQP",
        "$p.four"
      ]
    },
    {
      "id": "rasNetCashNeededPence",
      "op": "math.divRound",
      "args": [
        "$n.rasNeedNum",
        "$p.five"
      ],
      "rounding": "FLOOR"
    },
    {
      "id": "exceedsStandardPensionAA",
      "op": "logic.gt",
      "args": [
        "$n.excessOver60kQP",
        "$p.standardPensionAaQuarterPence"
      ]
    },
    {
      "id": "noChildren",
      "op": "logic.not",
      "args": [
        "$n.hasChildren"
      ]
    },
    {
      "id": "noWeeks",
      "op": "logic.not",
      "args": [
        "$n.hasWeeks"
      ]
    },
    {
      "id": "isZeroPct",
      "op": "logic.eq",
      "args": [
        "$n.hicbcPct",
        "$n.zero"
      ]
    },
    {
      "id": "isFullPct",
      "op": "logic.eq",
      "args": [
        "$n.hicbcPct",
        "$p.hundred"
      ]
    },
    {
      "id": "statusChargeTier",
      "op": "logic.if",
      "args": [
        "$n.isFullPct",
        {
          "literal": "FULL_CLAWBACK"
        },
        {
          "literal": "PARTIAL_CHARGE"
        }
      ]
    },
    {
      "id": "statusAboveLower",
      "op": "logic.if",
      "args": [
        "$n.isZeroPct",
        {
          "literal": "BELOW_FIRST_STEP"
        },
        "$n.statusChargeTier"
      ]
    },
    {
      "id": "statusIncome",
      "op": "logic.if",
      "args": [
        "$n.isAtOrBelowLower",
        {
          "literal": "NO_CHARGE"
        },
        "$n.statusAboveLower"
      ]
    },
    {
      "id": "statusWeeks",
      "op": "logic.if",
      "args": [
        "$n.noWeeks",
        {
          "literal": "NO_WEEKS"
        },
        "$n.statusIncome"
      ]
    },
    {
      "id": "status",
      "op": "logic.if",
      "args": [
        "$n.noChildren",
        {
          "literal": "NO_CHILDREN"
        },
        "$n.statusWeeks"
      ]
    }
  ],
  "outputs": [
    {
      "id": "weeklyChildBenefitPence",
      "ref": "$n.weeklyChildBenefitPence",
      "type": "money",
      "primary": false
    },
    {
      "id": "annualChildBenefitPence",
      "ref": "$n.annualChildBenefitPence",
      "type": "money",
      "primary": false
    },
    {
      "id": "annualChildBenefitWholeGbp",
      "ref": "$n.annualChildBenefitWholeGbp",
      "type": "integer",
      "primary": false
    },
    {
      "id": "aniQuarterPence",
      "ref": "$n.aniQuarterPence",
      "type": "integer",
      "primary": false
    },
    {
      "id": "aniDisplayPence",
      "ref": "$n.aniDisplayPence",
      "type": "money",
      "primary": false
    },
    {
      "id": "hicbcPct",
      "ref": "$n.hicbcPct",
      "type": "integer",
      "primary": false
    },
    {
      "id": "hicbcChargeGbp",
      "ref": "$n.hicbcChargeGbp",
      "type": "integer",
      "primary": true
    },
    {
      "id": "hicbcChargePence",
      "ref": "$n.hicbcChargePence",
      "type": "money",
      "primary": false
    },
    {
      "id": "netChildBenefitKeptPence",
      "ref": "$n.netChildBenefitKeptPence",
      "type": "money",
      "primary": false
    },
    {
      "id": "salarySacrificeNeededPence",
      "ref": "$n.salarySacrificeNeededPence",
      "type": "money",
      "primary": false
    },
    {
      "id": "rasNetCashNeededPence",
      "ref": "$n.rasNetCashNeededPence",
      "type": "money",
      "primary": false
    },
    {
      "id": "exceedsStandardPensionAA",
      "ref": "$n.exceedsStandardPensionAA",
      "type": "boolean",
      "primary": false
    },
    {
      "id": "status",
      "ref": "$n.status",
      "type": "text",
      "primary": false
    }
  ],
  "layout": {
    "blocks": [
      {
        "type": "header"
      },
      {
        "type": "quickInputs"
      },
      {
        "type": "advanced"
      },
      {
        "type": "kpi"
      },
      {
        "type": "breakdown"
      },
      {
        "type": "actions"
      },
      {
        "type": "sources"
      }
    ]
  },
  "oracles": {
    "file": "tools/oracles/index.json"
  },
  "acceptance": {
    "desktopMaxWidth": 1280,
    "mobileMinWidth": 360,
    "capabilities": [
      "amount",
      "boundary",
      "field"
    ]
  }
});
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = descriptor;
  } else {
    root.CalculatorDescriptor = descriptor;
  }
})(typeof globalThis !== 'undefined' ? globalThis : (typeof self !== 'undefined' ? self : this));
