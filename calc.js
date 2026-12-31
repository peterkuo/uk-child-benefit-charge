(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  }
  root.ukChildBenefitChargeCalc = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, () => {
  'use strict';

  const LAW_META = Object.freeze({
    ruleSetId: 'uk-hmrc-hicbc-2026-27',
    region: 'UK',
    taxYear: 2026,
    effectiveFrom: '2026-04-06',
    effectiveTo: '2027-04-05',
    reviewDue: '2027-04-05',
    authority: 'HMRC — ITEPA 2003 ss.681B-681H, Finance (No. 2) Act 2024 c.12 s.5, ITA 2007 ss.58 & 998, SI 2026/232',
    officialUrl: 'https://www.gov.uk/child-benefit-tax-charge',
    currency: 'GBP',
    timeZone: 'Europe/London'
  });

  const STORAGE_KEYS = Object.freeze({
    stateV2: 'uk-child-benefit-charge-state-v2',
    mirrorV2: 'uk-child-benefit-charge-mirror-v2',
    optIn: 'uk-child-benefit-charge-optin-v2',
    optInGen: 'uk-child-benefit-charge-optingen-v2',
    lang: 'uk-child-benefit-charge-lang-v1'
  });

  const MAX_MONEY_PENCE = 1000000000n; // £10,000,000.00
  const MONEY_RE = /^(?:\d+(?:\.\d{1,2})?|\.\d{1,2})$/;
  const INT_RE = /^\d+$/;

  const DEFAULTS = Object.freeze({
    numberOfChildren: '2',
    weeksEntitled: '53',
    grossTaxableIncomeGbp: '70000.00',
    extraSalarySacrificeGbp: '0.00',
    netRasPensionGbp: '0.00',
    netGiftAidGbp: '0.00'
  });

  const PRESETS = Object.freeze({
    midpoint2Kids: Object.freeze({
      numberOfChildren: '2',
      weeksEntitled: '53',
      grossTaxableIncomeGbp: '70000.00',
      extraSalarySacrificeGbp: '0.00',
      netRasPensionGbp: '0.00',
      netGiftAidGbp: '0.00'
    }),
    pensionRescue: Object.freeze({
      numberOfChildren: '2',
      weeksEntitled: '53',
      grossTaxableIncomeGbp: '70000.00',
      extraSalarySacrificeGbp: '0.00',
      netRasPensionGbp: '8000.00',
      netGiftAidGbp: '0.00'
    }),
    s681cBoundary: Object.freeze({
      numberOfChildren: '1',
      weeksEntitled: '53',
      grossTaxableIncomeGbp: '79800.00',
      extraSalarySacrificeGbp: '0.00',
      netRasPensionGbp: '0.00',
      netGiftAidGbp: '0.00'
    }),
    highEarnerAA: Object.freeze({
      numberOfChildren: '2',
      weeksEntitled: '53',
      grossTaxableIncomeGbp: '125000.00',
      extraSalarySacrificeGbp: '0.00',
      netRasPensionGbp: '0.00',
      netGiftAidGbp: '0.00'
    })
  });

  function parseExactMoneyPence(raw) {
    if (typeof raw === 'number') {
      if (!Number.isFinite(raw) || raw < 0) return null;
      raw = raw.toFixed(2);
    }
    if (typeof raw !== 'string') return null;
    const trimmed = raw.trim();
    if (!MONEY_RE.test(trimmed)) return null;
    const parts = trimmed.split('.');
    const whole = parts[0] ? BigInt(parts[0]) : 0n;
    const fracStr = (parts[1] || '').padEnd(2, '0');
    const frac = BigInt(fracStr);
    const pence = whole * 100n + frac;
    if (pence < 0n || pence > MAX_MONEY_PENCE) return null;
    return pence;
  }

  function parseExactInteger(raw, minVal, maxVal) {
    if (typeof raw === 'number') {
      if (!Number.isInteger(raw)) return null;
      raw = String(raw);
    }
    if (typeof raw !== 'string') return null;
    const trimmed = raw.trim();
    if (!INT_RE.test(trimmed)) return null;
    const n = BigInt(trimmed);
    if (n < minVal || n > maxVal) return null;
    return n;
  }

  function formatPenceToGbpInput(pence) {
    const neg = pence < 0n;
    const abs = neg ? -pence : pence;
    const whole = abs / 100n;
    const frac = String(abs % 100n).padStart(2, '0');
    return (neg ? '-' : '') + whole.toString() + '.' + frac;
  }

  function formatGbpDisplay(pence) {
    const neg = pence < 0n;
    const abs = neg ? -pence : pence;
    const whole = (abs / 100n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    const frac = String(abs % 100n).padStart(2, '0');
    return (neg ? '-£' : '£') + whole + '.' + frac;
  }

  function formatWholeGbp(pounds) {
    const n = BigInt(pounds);
    const neg = n < 0n;
    const abs = neg ? -n : n;
    const whole = abs.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    return (neg ? '-£' : '£') + whole;
  }

  function createDefaultRuntimeState() {
    return { ...DEFAULTS };
  }

  function isValidV2(obj) {
    if (!obj || typeof obj !== 'object' || Array.isArray(obj)) return false;
    if (obj.schemaVersion !== 2) return false;
    if (!obj.inputs || typeof obj.inputs !== 'object' || Array.isArray(obj.inputs)) return false;
    const inp = obj.inputs;
    if (parseExactInteger(inp.numberOfChildren, 0n, 20n) === null) return false;
    if (parseExactInteger(inp.weeksEntitled, 0n, 53n) === null) return false;
    if (parseExactMoneyPence(inp.grossTaxableIncomeGbp) === null) return false;
    if (parseExactMoneyPence(inp.extraSalarySacrificeGbp) === null) return false;
    if (parseExactMoneyPence(inp.netRasPensionGbp) === null) return false;
    if (parseExactMoneyPence(inp.netGiftAidGbp) === null) return false;
    return true;
  }

  function v2ToRuntime(obj) {
    const inp = obj.inputs;
    return {
      numberOfChildren: String(parseExactInteger(inp.numberOfChildren, 0n, 20n)),
      weeksEntitled: String(parseExactInteger(inp.weeksEntitled, 0n, 53n)),
      grossTaxableIncomeGbp: formatPenceToGbpInput(parseExactMoneyPence(inp.grossTaxableIncomeGbp)),
      extraSalarySacrificeGbp: formatPenceToGbpInput(parseExactMoneyPence(inp.extraSalarySacrificeGbp)),
      netRasPensionGbp: formatPenceToGbpInput(parseExactMoneyPence(inp.netRasPensionGbp)),
      netGiftAidGbp: formatPenceToGbpInput(parseExactMoneyPence(inp.netGiftAidGbp))
    };
  }

  function runtimeToV2(rt) {
    return {
      schemaVersion: 2,
      ruleSetId: LAW_META.ruleSetId,
      inputs: {
        numberOfChildren: String(rt.numberOfChildren),
        weeksEntitled: String(rt.weeksEntitled),
        grossTaxableIncomeGbp: String(rt.grossTaxableIncomeGbp),
        extraSalarySacrificeGbp: String(rt.extraSalarySacrificeGbp),
        netRasPensionGbp: String(rt.netRasPensionGbp),
        netGiftAidGbp: String(rt.netGiftAidGbp)
      }
    };
  }

  const CANONICAL_SHARE_URL = 'https://peterkuo.github.io/uk-child-benefit-charge/';

  function getCleanShareUrl(loc) {
    if (loc && (loc.protocol === 'https:' || loc.protocol === 'http:')) {
      return loc.origin + loc.pathname;
    }
    return CANONICAL_SHARE_URL;
  }

  function fail(reason, errorField) {
    return {
      ok: false,
      actionsAllowed: false,
      reason,
      errorField: errorField || null,
      ruleSetId: LAW_META.ruleSetId
    };
  }

  function computeUkHicbc(input, options = {}) {
    if (!input || typeof input !== 'object') return fail('invalid-input', null);

    const evaluationDate = typeof options.evaluationDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(options.evaluationDate)
      ? options.evaluationDate
      : '2026-07-01';

    const numberOfChildren = parseExactInteger(input.numberOfChildren, 0n, 20n);
    if (numberOfChildren === null) return fail('invalid-children', 'numberOfChildren');

    const weeksEntitled = parseExactInteger(input.weeksEntitled, 0n, 53n);
    if (weeksEntitled === null) return fail('invalid-weeks', 'weeksEntitled');

    const grossTaxableIncomePence = parseExactMoneyPence(input.grossTaxableIncomeGbp);
    if (grossTaxableIncomePence === null) return fail('invalid-gross-income', 'grossTaxableIncomeGbp');

    const extraSalarySacrificePence = parseExactMoneyPence(input.extraSalarySacrificeGbp);
    if (extraSalarySacrificePence === null) return fail('invalid-salary-sacrifice', 'extraSalarySacrificeGbp');

    const netRasPensionPence = parseExactMoneyPence(input.netRasPensionGbp);
    if (netRasPensionPence === null) return fail('invalid-ras-pension', 'netRasPensionGbp');

    const netGiftAidPence = parseExactMoneyPence(input.netGiftAidGbp);
    if (netGiftAidPence === null) return fail('invalid-gift-aid', 'netGiftAidGbp');

    // Step 1: 2026/27 Child Benefit weekly & annual entitlement (SI 2026/232)
    const weeklyChildBenefitPence = numberOfChildren === 0n
      ? 0n
      : 2705n + (numberOfChildren - 1n) * 1790n;
    const annualChildBenefitPence = weeklyChildBenefitPence * weeksEntitled;

    // Statutory Floor #1 — ITEPA 2003 s.681C(3)(a): round total CB down to whole pounds
    const annualChildBenefitWholeGbp = annualChildBenefitPence / 100n;

    // Step 2: Exact quarter-pence Adjusted Net Income (ITA 2007 ss.58 & 998)
    const rawAniQuarterPence = (4n * grossTaxableIncomePence)
      - (4n * extraSalarySacrificePence)
      - (5n * netRasPensionPence)
      - (5n * netGiftAidPence);
    const aniQuarterPence = rawAniQuarterPence > 0n ? rawAniQuarterPence : 0n;
    const aniDisplayPence = aniQuarterPence / 4n;

    // Step 3: Statutory Floor #2 — ITEPA 2003 s.681C(2) & (3)(b)
    const L_QP = 24000000n; // £60,000.00
    const U_QP = 32000000n; // £80,000.00
    const X_QP = 80000n;    // £200.00 per 1%
    const excessOver60kQP = aniQuarterPence > L_QP ? aniQuarterPence - L_QP : 0n;

    let hicbcPct = 0n;
    if (aniQuarterPence <= L_QP) {
      hicbcPct = 0n;
    } else if (aniQuarterPence >= U_QP) {
      hicbcPct = 100n;
    } else {
      hicbcPct = excessOver60kQP / X_QP;
    }

    // Step 4: Statutory Floor #3 — ITEPA 2003 s.681C(1) & (3)(a)
    const hicbcChargeGbp = (annualChildBenefitWholeGbp * hicbcPct) / 100n;
    const hicbcChargePence = hicbcChargeGbp * 100n;
    const netChildBenefitKeptPence = annualChildBenefitPence - hicbcChargePence;

    // Step 5: Pension rescue reverse-calculation (to drop ANI to £60,000.00)
    const salarySacrificeNeededPence = (excessOver60kQP + 3n) / 4n;
    const rasNetCashNeededPence = (excessOver60kQP + 4n) / 5n;
    const exceedsStandardPensionAA = excessOver60kQP > 24000000n; // > £60,000.00 gross

    let status = 'NO_CHARGE';
    if (numberOfChildren === 0n) {
      status = 'NO_CHILDREN';
    } else if (weeksEntitled === 0n) {
      status = 'NO_WEEKS';
    } else if (aniQuarterPence <= L_QP) {
      status = 'NO_CHARGE';
    } else if (hicbcPct === 0n) {
      status = 'BELOW_FIRST_STEP';
    } else if (hicbcPct === 100n) {
      status = 'FULL_CLAWBACK';
    } else {
      status = 'PARTIAL_CHARGE';
    }

    return {
      ok: true,
      actionsAllowed: true,
      reason: null,
      errorField: null,
      ruleSetId: LAW_META.ruleSetId,
      evaluationDate,
      weeklyChildBenefitPence: Number(weeklyChildBenefitPence),
      annualChildBenefitPence: Number(annualChildBenefitPence),
      annualChildBenefitWholeGbp: Number(annualChildBenefitWholeGbp),
      aniQuarterPence: Number(aniQuarterPence),
      aniDisplayPence: Number(aniDisplayPence),
      hicbcPct: Number(hicbcPct),
      hicbcChargeGbp: Number(hicbcChargeGbp),
      hicbcChargePence: Number(hicbcChargePence),
      netChildBenefitKeptPence: Number(netChildBenefitKeptPence),
      salarySacrificeNeededPence: Number(salarySacrificeNeededPence),
      rasNetCashNeededPence: Number(rasNetCashNeededPence),
      exceedsStandardPensionAA,
      status
    };
  }

  function evaluateRuntimeWithDrafts(runtimeState, drafts = {}, options = {}) {
    const draftKeys = Object.keys(drafts || {});
    if (draftKeys.length > 0) {
      return fail('invalid-draft', draftKeys[0]);
    }
    return computeUkHicbc(runtimeState, options);
  }

  const stateSchema = Object.freeze({
    isValidV2,
    v2ToRuntime,
    runtimeToV2
  });

  return Object.freeze({
    LAW_META,
    STORAGE_KEYS,
    DEFAULTS,
    PRESETS,
    stateSchema,
    parseExactMoneyPence,
    parseExactInteger,
    formatPenceToGbpInput,
    formatGbpDisplay,
    formatWholeGbp,
    createDefaultRuntimeState,
    getCleanShareUrl,
    computeUkHicbc,
    evaluateRuntimeWithDrafts
  });
});
