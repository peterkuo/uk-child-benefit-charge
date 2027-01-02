'use strict';

(() => {
  const calc = globalThis.ukChildBenefitChargeCalc;
  if (!calc) return;

  const { STORAGE_KEYS, PRESETS, stateSchema } = calc;
  const FIELD_IDS = [
    'numberOfChildren',
    'weeksEntitled',
    'grossTaxableIncomeGbp',
    'extraSalarySacrificeGbp',
    'netRasPensionGbp',
    'netGiftAidGbp'
  ];

  let currentLang = 'en';
  let runtime = calc.createDefaultRuntimeState();
  let drafts = {};
  let storageOptIn = false;
  let dirtyUnsaved = false;
  let conflictPending = false;
  let storageCorruptError = false;
  let pendingClearConfirm = false;
  let undoSnapshot = null;
  let undoTimer = null;

  let lastKnownV2Raw = null;
  let lastKnownV2Known = false;
  let knownOptInGen = null;
  let knownOptInGenKnown = false;
  let pendingClearExpectedV2Raw = null;

  function safeStorageGet(key) {
    try {
      return { ok: true, value: localStorage.getItem(key) };
    } catch {
      return { ok: false, value: null };
    }
  }

  function safeStorageSet(key, val) {
    try {
      localStorage.setItem(key, val);
      return true;
    } catch {
      return false;
    }
  }

  function safeStorageRemove(key) {
    try {
      localStorage.removeItem(key);
      return true;
    } catch {
      return false;
    }
  }

  function genToken() {
    return Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 10);
  }

  function getDict() {
    const m = typeof messages !== 'undefined' ? messages : {};
    return m[currentLang] || m.en || {};
  }

  function setLang(lang, persist = true) {
    currentLang = lang === 'zh-TW' ? 'zh-TW' : 'en';
    document.documentElement.lang = currentLang === 'zh-TW' ? 'zh-Hant-TW' : 'en-GB';
    const sel = document.getElementById('langSelect');
    if (sel) sel.value = currentLang;
    if (persist) safeStorageSet(STORAGE_KEYS.lang, currentLang);
    applyStaticTranslations();
    render();
  }

  function applyStaticTranslations() {
    const d = getDict();
    if (d.title) document.title = d.title;
    document.querySelectorAll('[data-text]').forEach(el => {
      const k = el.dataset.text;
      if (k && d[k]) el.textContent = d[k];
    });
    document.querySelectorAll('[data-title]').forEach(el => {
      const k = el.dataset.title;
      if (k && d[k]) el.title = d[k];
    });
  }

  function readSavedV2Record() {
    const r = safeStorageGet(STORAGE_KEYS.stateV2);
    if (!r.ok) return { ok: false, raw: null, valid: false, runtime: null };
    if (r.value === null) {
      const m = safeStorageGet(STORAGE_KEYS.mirrorV2);
      if (m.ok && m.value !== null) {
        try {
          const parsedM = JSON.parse(m.value);
          if (stateSchema.isValidV2(parsedM)) {
            return { ok: true, raw: m.value, valid: true, runtime: stateSchema.v2ToRuntime(parsedM), fromMirror: true };
          }
        } catch {}
      }
      return { ok: true, raw: null, valid: false, runtime: null };
    }
    try {
      const parsed = JSON.parse(r.value);
      if (stateSchema.isValidV2(parsed)) {
        return { ok: true, raw: r.value, valid: true, runtime: stateSchema.v2ToRuntime(parsed) };
      }
      return { ok: true, raw: r.value, valid: false, runtime: null, corrupt: true };
    } catch {
      return { ok: true, raw: r.value, valid: false, runtime: null, corrupt: true };
    }
  }

  function restoreKeyIfOwned(key, writtenVal, prevVal, expectedGen) {
    const genCheck = safeStorageGet(STORAGE_KEYS.optInGen);
    if (!genCheck.ok || genCheck.value !== expectedGen) return false;
    const cur = safeStorageGet(key);
    if (!cur.ok || cur.value !== writtenVal) return false;
    return prevVal === null ? safeStorageRemove(key) : safeStorageSet(key, prevVal);
  }

  function writeStateV2(nextRuntime, isFirstOptIn = false) {
    if (!storageOptIn && !isFirstOptIn) return false;
    if (conflictPending || storageCorruptError) return false;
    if (!isFirstOptIn && (!lastKnownV2Known || !knownOptInGenKnown)) {
      conflictPending = true;
      dirtyUnsaved = true;
      render();
      return false;
    }

    const prevV2Res = safeStorageGet(STORAGE_KEYS.stateV2);
    const prevOptRes = safeStorageGet(STORAGE_KEYS.optIn);
    const prevGenRes = safeStorageGet(STORAGE_KEYS.optInGen);
    if (!prevV2Res.ok || !prevOptRes.ok || !prevGenRes.ok) {
      conflictPending = true;
      lastKnownV2Known = false;
      knownOptInGenKnown = false;
      dirtyUnsaved = true;
      render();
      return false;
    }

    if (!isFirstOptIn) {
      if (prevV2Res.value !== lastKnownV2Raw || prevGenRes.value !== knownOptInGen || prevOptRes.value !== '1') {
        conflictPending = true;
        dirtyUnsaved = true;
        render();
        return false;
      }
    }

    const payload = JSON.stringify(stateSchema.runtimeToV2(nextRuntime));
    const nextGen = isFirstOptIn ? genToken() : knownOptInGen;

    if (prevV2Res.value !== null) {
      safeStorageSet(STORAGE_KEYS.mirrorV2, prevV2Res.value);
    }

    const wroteGen = isFirstOptIn ? safeStorageSet(STORAGE_KEYS.optInGen, nextGen) : true;
    const wroteOpt = wroteGen ? safeStorageSet(STORAGE_KEYS.optIn, '1') : false;
    const wroteV2 = wroteOpt ? safeStorageSet(STORAGE_KEYS.stateV2, payload) : false;

    if (!wroteGen || !wroteOpt || !wroteV2) {
      let ok = true;
      if (wroteV2) ok = restoreKeyIfOwned(STORAGE_KEYS.stateV2, payload, prevV2Res.value, nextGen) && ok;
      if (wroteOpt) ok = restoreKeyIfOwned(STORAGE_KEYS.optIn, '1', prevOptRes.value, nextGen) && ok;
      if (isFirstOptIn && wroteGen) ok = restoreKeyIfOwned(STORAGE_KEYS.optInGen, nextGen, prevGenRes.value, nextGen) && ok;
      if (!ok) {
        conflictPending = true;
        lastKnownV2Known = false;
        knownOptInGenKnown = false;
      }
      dirtyUnsaved = true;
      render();
      return false;
    }

    safeStorageRemove(STORAGE_KEYS.mirrorV2);
    storageOptIn = true;
    lastKnownV2Raw = payload;
    lastKnownV2Known = true;
    knownOptInGen = nextGen;
    knownOptInGenKnown = true;
    dirtyUnsaved = false;
    return true;
  }

  function clearAllAppStorage() {
    const curV2 = safeStorageGet(STORAGE_KEYS.stateV2);
    pendingClearExpectedV2Raw = curV2.ok ? curV2.value : null;
    const r1 = safeStorageRemove(STORAGE_KEYS.stateV2);
    if (r1) pendingClearExpectedV2Raw = null;
    const r2 = safeStorageRemove(STORAGE_KEYS.mirrorV2);
    const r3 = safeStorageRemove(STORAGE_KEYS.optIn);
    const r4 = safeStorageRemove(STORAGE_KEYS.optInGen);
    storageOptIn = false;
    storageCorruptError = false;
    conflictPending = false;
    pendingClearConfirm = false;
    dirtyUnsaved = false;
    lastKnownV2Raw = null;
    lastKnownV2Known = r1 && r2 && r3 && r4;
    knownOptInGen = null;
    knownOptInGenKnown = r1 && r2 && r3 && r4;
    render();
  }

  function handleCrossTabRevoke() {
    storageOptIn = false;
    conflictPending = true;
    dirtyUnsaved = true;
    lastKnownV2Known = false;
    knownOptInGenKnown = false;
    render();
  }

  function syncInputsToDom() {
    FIELD_IDS.forEach(id => {
      const el = document.getElementById(id);
      if (!el) return;
      const val = Object.prototype.hasOwnProperty.call(drafts, id) ? drafts[id] : runtime[id];
      if (el.value !== String(val)) el.value = String(val);
      el.setAttribute('aria-invalid', Object.prototype.hasOwnProperty.call(drafts, id) ? 'true' : 'false');
    });
    const toggle = document.getElementById('saveToggle');
    if (toggle) toggle.checked = storageOptIn;
    const hasSavedControls = storageOptIn || storageCorruptError || conflictPending;
    const clearBtn = document.getElementById('clearSavedBtn');
    const confirmBtn = document.getElementById('confirmClearBtn');
    const cancelBtn = document.getElementById('cancelClearBtn');
    if (clearBtn) clearBtn.hidden = !hasSavedControls || pendingClearConfirm;
    if (confirmBtn) confirmBtn.hidden = !hasSavedControls || !pendingClearConfirm;
    if (cancelBtn) cancelBtn.hidden = !hasSavedControls || !pendingClearConfirm;
  }

  function armUndo(prevRuntime) {
    undoSnapshot = { ...prevRuntime };
    clearTimeout(undoTimer);
    undoTimer = setTimeout(() => {
      undoSnapshot = null;
      renderAlerts();
    }, 8000);
  }

  function renderAlerts() {
    const host = document.getElementById('alertHost');
    if (!host) return;
    host.textContent = '';
    const d = getDict();

    if (undoSnapshot) {
      const box = document.createElement('div');
      box.className = 'alert alert-warn';
      const p = document.createElement('span');
      p.textContent = d.undoNotice;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'btn-sm';
      btn.textContent = d.undoBtn;
      btn.onclick = () => {
        if (!undoSnapshot) return;
        runtime = { ...undoSnapshot };
        drafts = {};
        undoSnapshot = null;
        clearTimeout(undoTimer);
        if (storageOptIn) writeStateV2(runtime, false);
        render();
      };
      box.append(p, btn);
      host.appendChild(box);
    }

    if (storageCorruptError) {
      const box = document.createElement('div');
      box.className = 'alert alert-danger';
      const p = document.createElement('span');
      p.textContent = d.corruptNotice;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'btn-sm';
      btn.textContent = d.recoverDefaults;
      btn.onclick = () => {
        clearAllAppStorage();
        runtime = calc.createDefaultRuntimeState();
        drafts = {};
        render();
      };
      box.append(p, btn);
      host.appendChild(box);
    }

    if (conflictPending) {
      const box = document.createElement('div');
      box.className = 'alert alert-warn';
      const p = document.createElement('span');
      p.textContent = d.conflictNotice;
      const reloadBtn = document.createElement('button');
      reloadBtn.type = 'button';
      reloadBtn.className = 'btn-sm';
      reloadBtn.textContent = d.reloadLatest;
      reloadBtn.onclick = () => {
        const rec = readSavedV2Record();
        const gen = safeStorageGet(STORAGE_KEYS.optInGen);
        const opt = safeStorageGet(STORAGE_KEYS.optIn);
        conflictPending = false;
        if (rec.ok && rec.valid && opt.ok && opt.value === '1' && gen.ok && gen.value) {
          runtime = rec.runtime;
          drafts = {};
          storageOptIn = true;
          lastKnownV2Raw = rec.raw;
          lastKnownV2Known = true;
          knownOptInGen = gen.value;
          knownOptInGenKnown = true;
          dirtyUnsaved = false;
        } else {
          storageOptIn = false;
          dirtyUnsaved = false;
        }
        render();
      };
      const overwriteBtn = document.createElement('button');
      overwriteBtn.type = 'button';
      overwriteBtn.className = 'btn-sm';
      overwriteBtn.textContent = d.overwriteSaved;
      overwriteBtn.onclick = () => {
        conflictPending = false;
        writeStateV2(runtime, true);
        render();
      };
      box.append(p, reloadBtn, overwriteBtn);
      host.appendChild(box);
    }
  }

  let lastResult = null;

  function render() {
    syncInputsToDom();
    renderAlerts();
    const d = getDict();
    const res = calc.evaluateRuntimeWithDrafts(runtime, drafts);
    lastResult = res;

    const statusEl = document.getElementById('statusBanner');
    const actionBtns = ['copyBtn', 'csvBtn', 'printBtn'].map(id => document.getElementById(id));
    const setText = (id, val) => {
      const el = document.getElementById(id);
      if (el) el.textContent = val;
    };
    const OUTPUT_IDS = [
      'msChargeVal', 'msNetKeptVal', 'msRasVal',
      'kpiChargeVal', 'kpiNetKeptVal', 'kpiAniVal', 'kpiPctVal',
      'rowWeeklyCbVal', 'rowAnnualCbVal', 'rowWholeCbVal', 'rowAniVal',
      'rowPctVal', 'rowChargeVal', 'rowNetKeptVal', 'rowSacNeededVal', 'rowRasNeededVal'
    ];

    if (!res.ok) {
      if (statusEl) {
        statusEl.className = 'status-banner status-danger';
        statusEl.textContent = d.errInvalidInput + (res.errorField ? ' (' + res.errorField + ')' : '');
      }
      OUTPUT_IDS.forEach(id => setText(id, '—'));
      const aaBox = document.getElementById('aaWarningBox');
      if (aaBox) aaBox.hidden = true;
      actionBtns.forEach(b => { if (b) b.disabled = true; });
      return;
    }

    actionBtns.forEach(b => { if (b) b.disabled = false; });

    setText('msChargeVal', calc.formatWholeGbp(res.hicbcChargeGbp));
    setText('msNetKeptVal', calc.formatGbpDisplay(BigInt(res.netChildBenefitKeptPence)));
    setText('msRasVal', calc.formatGbpDisplay(BigInt(res.rasNetCashNeededPence)));

    setText('kpiChargeVal', calc.formatWholeGbp(res.hicbcChargeGbp));
    setText('kpiNetKeptVal', calc.formatGbpDisplay(BigInt(res.netChildBenefitKeptPence)));
    setText('kpiAniVal', calc.formatGbpDisplay(BigInt(res.aniDisplayPence)));
    setText('kpiPctVal', res.hicbcPct + '%');

    setText('rowWeeklyCbVal', calc.formatGbpDisplay(BigInt(res.weeklyChildBenefitPence)));
    setText('rowAnnualCbVal', calc.formatGbpDisplay(BigInt(res.annualChildBenefitPence)));
    setText('rowWholeCbVal', calc.formatWholeGbp(res.annualChildBenefitWholeGbp));
    setText('rowAniVal', calc.formatGbpDisplay(BigInt(res.aniDisplayPence)));
    setText('rowPctVal', res.hicbcPct + '%');
    setText('rowChargeVal', calc.formatWholeGbp(res.hicbcChargeGbp));
    setText('rowNetKeptVal', calc.formatGbpDisplay(BigInt(res.netChildBenefitKeptPence)));
    setText('rowSacNeededVal', calc.formatGbpDisplay(BigInt(res.salarySacrificeNeededPence)));
    setText('rowRasNeededVal', calc.formatGbpDisplay(BigInt(res.rasNetCashNeededPence)));

    const aaBox = document.getElementById('aaWarningBox');
    if (aaBox) aaBox.hidden = !res.exceedsStandardPensionAA;

    if (statusEl) {
      const map = {
        NO_CHILDREN: ['status-info', d.statusNoChildren],
        NO_WEEKS: ['status-info', d.statusNoWeeks],
        NO_CHARGE: ['status-ok', d.statusNoCharge],
        BELOW_FIRST_STEP: ['status-ok', d.statusBelowStep],
        PARTIAL_CHARGE: ['status-warn', d.statusPartial],
        FULL_CLAWBACK: ['status-danger', d.statusFull]
      };
      const [cls, msg] = map[res.status] || ['status-info', ''];
      statusEl.className = 'status-banner ' + cls;
      statusEl.textContent = msg;
    }
  }

  function showToast(text) {
    const el = document.getElementById('toastStatus');
    if (!el) return;
    el.textContent = text;
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => { el.textContent = ''; }, 3000);
  }

  function onFieldInput(id, raw) {
    let valid = false;
    if (id === 'numberOfChildren') valid = calc.parseExactInteger(raw, 0n, 20n) !== null;
    else if (id === 'weeksEntitled') valid = calc.parseExactInteger(raw, 0n, 53n) !== null;
    else valid = calc.parseExactMoneyPence(raw) !== null;

    if (valid) {
      delete drafts[id];
      runtime = { ...runtime, [id]: raw.trim() };
      dirtyUnsaved = true;
      if (storageOptIn) writeStateV2(runtime, false);
    } else {
      drafts = { ...drafts, [id]: raw };
    }
    render();
  }

  function buildSummaryText() {
    if (!lastResult || !lastResult.ok) return '';
    const r = lastResult;
    return [
      'UK High Income Child Benefit Charge (2026/27)',
      'Children: ' + runtime.numberOfChildren + ' | Weeks: ' + runtime.weeksEntitled,
      'Adjusted Net Income (ANI): ' + calc.formatGbpDisplay(BigInt(r.aniDisplayPence)),
      'Annual Child Benefit: ' + calc.formatGbpDisplay(BigInt(r.annualChildBenefitPence)) + ' (Whole-pound base: ' + calc.formatWholeGbp(r.annualChildBenefitWholeGbp) + ')',
      'Clawback Rate: ' + r.hicbcPct + '%',
      'Annual HICBC Charge: ' + calc.formatWholeGbp(r.hicbcChargeGbp),
      'Net Child Benefit Kept: ' + calc.formatGbpDisplay(BigInt(r.netChildBenefitKeptPence)),
      'Pension Rescue (to £60k ANI): Salary Sacrifice ' + calc.formatGbpDisplay(BigInt(r.salarySacrificeNeededPence)) + ' | Net SIPP ' + calc.formatGbpDisplay(BigInt(r.rasNetCashNeededPence))
    ].join('\n');
  }

  function exportCsv() {
    if (!lastResult || !lastResult.ok) return;
    const r = lastResult;
    const rows = [
      ['Metric', 'Value'],
      ['Rule Set', calc.LAW_META.ruleSetId],
      ['Qualifying Children', runtime.numberOfChildren],
      ['Child Benefit Weeks', runtime.weeksEntitled],
      ['Weekly Child Benefit (GBP)', calc.formatPenceToGbpInput(BigInt(r.weeklyChildBenefitPence))],
      ['Gross Annual Child Benefit (GBP)', calc.formatPenceToGbpInput(BigInt(r.annualChildBenefitPence))],
      ['Statutory Whole-Pound Base (GBP)', String(r.annualChildBenefitWholeGbp)],
      ['Adjusted Net Income (GBP)', calc.formatPenceToGbpInput(BigInt(r.aniDisplayPence))],
      ['HICBC Clawback Rate (%)', String(r.hicbcPct)],
      ['Annual HICBC Charge (GBP)', String(r.hicbcChargeGbp)],
      ['Net Child Benefit Kept (GBP)', calc.formatPenceToGbpInput(BigInt(r.netChildBenefitKeptPence))],
      ['Salary Sacrifice Needed for £60k ANI (GBP)', calc.formatPenceToGbpInput(BigInt(r.salarySacrificeNeededPence))],
      ['Net SIPP Cash Needed for £60k ANI (GBP)', calc.formatPenceToGbpInput(BigInt(r.rasNetCashNeededPence))],
      ['Status', r.status]
    ];
    const csv = '\uFEFF' + rows.map(row => row.map(c => '"' + String(c).replace(/"/g, '""') + '"').join(',')).join('\r\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'uk-hicbc-2026-27.csv';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    showToast(getDict().csvDone);
  }

  function boot() {
    const relEl = document.getElementById('activeVersion');
    if (relEl && typeof RELEASE === 'string') relEl.textContent = RELEASE;

    const savedLang = safeStorageGet(STORAGE_KEYS.lang);
    const initialLang = (savedLang.ok && (savedLang.value === 'en' || savedLang.value === 'zh-TW'))
      ? savedLang.value
      : ((navigator.language || '').toLowerCase().startsWith('zh') ? 'zh-TW' : 'en');

    const optRes = safeStorageGet(STORAGE_KEYS.optIn);
    const genRes = safeStorageGet(STORAGE_KEYS.optInGen);
    const rec = readSavedV2Record();

    if (optRes.ok && optRes.value === '1') {
      if (rec.ok && rec.valid && genRes.ok && genRes.value) {
        runtime = rec.runtime;
        storageOptIn = true;
        lastKnownV2Raw = rec.raw;
        lastKnownV2Known = true;
        knownOptInGen = genRes.value;
        knownOptInGenKnown = true;
      } else {
        storageOptIn = false;
        storageCorruptError = true;
        lastKnownV2Known = false;
        knownOptInGenKnown = false;
      }
    } else if (rec.ok && rec.corrupt) {
      storageCorruptError = true;
    }

    FIELD_IDS.forEach(id => {
      const el = document.getElementById(id);
      if (el) el.addEventListener('input', e => onFieldInput(id, e.target.value));
    });

    document.querySelectorAll('[data-preset]').forEach(btn => {
      btn.addEventListener('click', () => {
        const key = btn.dataset.preset;
        if (!PRESETS[key]) return;
        armUndo(runtime);
        runtime = { ...PRESETS[key] };
        drafts = {};
        if (storageOptIn) writeStateV2(runtime, false);
        render();
      });
    });

    document.getElementById('resetBtn')?.addEventListener('click', () => {
      armUndo(runtime);
      runtime = calc.createDefaultRuntimeState();
      drafts = {};
      if (storageOptIn) writeStateV2(runtime, false);
      render();
    });

    document.getElementById('langSelect')?.addEventListener('change', e => setLang(e.target.value, true));

    document.getElementById('saveToggle')?.addEventListener('change', e => {
      if (e.target.checked) {
        if (storageCorruptError) {
          e.target.checked = false;
          render();
          return;
        }
        pendingClearConfirm = false;
        writeStateV2(runtime, true);
      } else {
        e.target.checked = true;
        pendingClearConfirm = true;
      }
      render();
    });

    document.getElementById('clearSavedBtn')?.addEventListener('click', () => {
      pendingClearConfirm = true;
      render();
    });
    document.getElementById('confirmClearBtn')?.addEventListener('click', clearAllAppStorage);
    document.getElementById('cancelClearBtn')?.addEventListener('click', () => {
      pendingClearConfirm = false;
      render();
    });

    document.getElementById('copyBtn')?.addEventListener('click', async () => {
      const text = buildSummaryText();
      if (!text) return;
      try {
        await navigator.clipboard.writeText(text);
        showToast(getDict().copied);
      } catch {
        showToast(getDict().copyFailed);
      }
    });

    document.getElementById('csvBtn')?.addEventListener('click', exportCsv);

    document.getElementById('shareBtn')?.addEventListener('click', async () => {
      const url = calc.getCleanShareUrl(location);
      try {
        await navigator.clipboard.writeText(url);
        showToast(getDict().shared);
      } catch {
        showToast(getDict().copyFailed);
      }
    });

    document.getElementById('printBtn')?.addEventListener('click', () => window.print());

    const dialog = document.getElementById('aboutDialog');
    document.getElementById('aboutBtn')?.addEventListener('click', () => dialog?.showModal?.());
    document.getElementById('closeAboutBtn')?.addEventListener('click', () => dialog?.close?.());

    window.addEventListener('storage', e => {
      if (!e.key) {
        handleCrossTabRevoke();
        return;
      }
      if (e.key === STORAGE_KEYS.stateV2 || e.key === STORAGE_KEYS.optIn || e.key === STORAGE_KEYS.optInGen) {
        if (e.key === STORAGE_KEYS.optIn && e.newValue !== '1') {
          handleCrossTabRevoke();
          return;
        }
        conflictPending = true;
        dirtyUnsaved = true;
        render();
      }
    });

    globalThis.webAppCanReload = () => !dirtyUnsaved && !conflictPending && Object.keys(drafts).length === 0;

    setLang(initialLang, false);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();

;(() => {
  const b = typeof document !== 'undefined' && document.getElementById('helpShareApp');
  if (!b || b.dataset.boundShareApp) return;
  b.dataset.boundShareApp = '1';
  b.addEventListener('click', async () => {
    const u = (location.protocol === 'http:' || location.protocol === 'https:') ? (location.origin + location.pathname) : location.href;
    const title = document.title || '';
    try {
      if (navigator.share) { await navigator.share({ title, url: u }); return; }
    } catch (e) { if (e && e.name === 'AbortError') return; }
    try { await navigator.clipboard.writeText(u); } catch { window.prompt('URL', u); }
  });
})();

/* taione-share-result-v1 */
;(function () {
  if (typeof document === 'undefined' || typeof window === 'undefined') return;
  function getFields() {
    var form = document.querySelector('main form') || document.querySelector('form') || document.querySelector('main') || document.body;
    if (!form) return [];
    var out = [];
    var nodes = form.querySelectorAll('input, select');
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      if (!el.id || el.id === 'langSelect' || el.id === 'manualCopyArea' || el.id === 'manualCopyInput') continue;
      if (el.type === 'hidden' || el.type === 'file' || el.type === 'button' || el.type === 'submit' || el.type === 'reset') continue;
      out.push(el);
    }
    return out;
  }
  function encodeState() {
    var fields = getFields();
    var obj = {};
    for (var i = 0; i < fields.length; i++) {
      var el = fields[i];
      if (el.type === 'checkbox') obj[el.id] = el.checked ? 1 : 0;
      else if (el.type === 'radio') { if (el.checked) obj[el.id] = 1; }
      else if (el.value !== '') obj[el.id] = el.value;
    }
    try { return encodeURIComponent(JSON.stringify(obj)); } catch (_) { return ''; }
  }
  function applyHashState() {
    var h = location.hash || '';
    if (h.indexOf('#s=') !== 0) return;
    var raw = h.slice(3);
    if (!raw || raw.length > 4096) return;
    var data;
    try { data = JSON.parse(decodeURIComponent(raw)); } catch (_) { return; }
    if (!data || typeof data !== 'object' || Array.isArray(data)) return;
    var fields = getFields();
    var changed = false;
    for (var i = 0; i < fields.length; i++) {
      var el = fields[i];
      if (!Object.prototype.hasOwnProperty.call(data, el.id)) continue;
      var val = data[el.id];
      if (el.type === 'checkbox') {
        el.checked = Boolean(val);
        el.dispatchEvent(new Event('change', { bubbles: true }));
        changed = true;
      } else if (el.type === 'radio') {
        if (val) { el.checked = true; el.dispatchEvent(new Event('change', { bubbles: true })); changed = true; }
      } else if (typeof val === 'string' || typeof val === 'number') {
        el.value = String(val);
        el.dispatchEvent(new Event(el.tagName === 'SELECT' ? 'change' : 'input', { bubbles: true }));
        changed = true;
      }
    }
    if (changed && typeof window.recalc === 'function') { try { window.recalc(); } catch (_) {} }
  }
  function buildSummary() {
    var lines = [document.title || 'TaiOne'];
    for (var i = 0; i < 4; i++) {
      var v = document.getElementById('kpi' + i + 'Val');
      if (!v) continue;
      var txt = (v.textContent || '').trim();
      if (!txt || txt === '—' || txt === '-') continue;
      var card = v.closest('.kpi, .kpi-card, .metric, div');
      var lblEl = card ? card.querySelector('.kpi-label, .label, dt, small, span') : null;
      var lbl = lblEl && lblEl !== v ? (lblEl.textContent || '').trim() : '';
      lines.push(lbl ? (lbl + ': ' + txt) : txt);
    }
    if (lines.length === 1) {
      var dts = document.querySelectorAll('main dt');
      for (var j = 0; j < Math.min(4, dts.length); j++) {
        var dd = dts[j].nextElementSibling;
        if (dd && dd.tagName === 'DD' && (dd.textContent || '').trim() && (dd.textContent || '').trim() !== '—') {
          lines.push((dts[j].textContent || '').trim() + ': ' + (dd.textContent || '').trim());
        }
      }
    }
    var isHttp = /^https?:$/.test(location.protocol);
    var url = '';
    if (isHttp) {
      var enc = encodeState();
      url = location.origin + location.pathname + (location.search || '') + (enc ? '#s=' + enc : '');
      lines.push(url);
    }
    return { title: document.title || 'TaiOne', text: lines.join('\n'), url: url };
  }
  function getMsg(key, fallback) {
    var lang = document.documentElement.lang || 'en';
    var M = (typeof messages === 'object' && messages) ? messages : (window.messages || null);
    if (M) {
      var d = M[lang] || M[lang.split('-')[0]] || M.en;
      if (d && d[key]) return d[key];
    }
    return fallback;
  }
  function initShareResult() {
    applyHashState();
    var btn = document.getElementById('shareResultBtn');
    if (!btn) return;
    var copyBtn = document.getElementById('copyBtn');
    if (copyBtn && typeof MutationObserver !== 'undefined') {
      btn.disabled = !!copyBtn.disabled;
      new MutationObserver(function () { btn.disabled = !!copyBtn.disabled; })
        .observe(copyBtn, { attributes: true, attributeFilter: ['disabled'] });
    }
    btn.addEventListener('click', function () {
      var payload = buildSummary();
      if (navigator.share) {
        var shareData = payload.url ? { title: payload.title, text: payload.text, url: payload.url } : { title: payload.title, text: payload.text };
        navigator.share(shareData).catch(function (err) {
          if (err && err.name === 'AbortError') return;
          fallbackCopy(payload.text, btn);
        });
        return;
      }
      fallbackCopy(payload.text, btn);
    });
  }
  function fallbackCopy(text, btn) {
    var orig = btn.textContent;
    var okMsg = getMsg('shareCopied', 'Copied');
    var showOk = function () {
      btn.textContent = okMsg;
      setTimeout(function () { btn.textContent = getMsg('shareResult', orig); }, 1800);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(showOk).catch(function () { showManual(text); });
    } else {
      showManual(text);
    }
  }
  function showManual(text) {
    var box = document.getElementById('manualCopyBox');
    var area = document.getElementById('manualCopyArea') || document.getElementById('manualCopyInput');
    if (box && area) {
      area.value = text;
      box.hidden = false;
      area.focus();
      area.select();
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(initShareResult, 0); });
  else setTimeout(initShareResult, 0);
})();
