import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { createCalculatorEngine } from './calculator-kit/runtime/engine.mjs';

const require = createRequire(import.meta.url);
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = rel => fs.readFileSync(path.join(root, rel), 'utf8');

const calc = require(path.join(root, 'calc.js'));
const descriptor = require(path.join(root, 'calc-descriptor.js'));
const descriptorJson = JSON.parse(read('tools/calculator-kit/descriptor.json'));
const oracles = JSON.parse(read('tools/oracles/index.json'));
const { messages } = require(path.join(root, 'locales.js'));

test('R219 test scope is versioned, linked and confirmed', () => {
  const profile = JSON.parse(read('tools/test-profile.json'));
  assert.equal(profile.status, 'confirmed');
  assert.equal(profile.checkedVersion, 'v001');
  assert.ok(Array.isArray(profile.tasks) && profile.tasks.length >= 1);
});

test('HTML invariants, zero inline styles, and SHA-256 CSP offline bundle', () => {
  const html = read('index.html');
  assert.match(html, /<html\b[^>]*\blang="en-GB"[^>]*\bdata-region="UK"/);
  assert.doesNotMatch(html, /\sstyle="/);
  assert.match(html, /<dialog\b[^>]*\bid="aboutDialog"[^>]*\baria-labelledby="aboutTitle"/);
  const offline = read('offline.html');
  assert.match(offline, /Content-Security-Policy/);
  assert.match(offline, /sha256-/);
  assert.deepStrictEqual(descriptor, descriptorJson);
});

test('Bilingual en + zh-TW dictionary completeness (including update keys)', () => {
  const enKeys = Object.keys(messages.en).sort();
  const zhKeys = Object.keys(messages['zh-TW']).sort();
  assert.deepStrictEqual(zhKeys, enKeys);
  for (const k of ['checking', 'latest', 'updated', 'updateFailed', 'conflictNotice', 'corruptNotice']) {
    assert.ok(messages.en[k] && messages['zh-TW'][k], `missing key ${k}`);
  }
});

test('All 32 independent-hand-calculation Oracles match BOTH computeUkHicbc AND native descriptor engine', () => {
  const engine = createCalculatorEngine(descriptor);
  assert.ok(oracles.cases.length >= 32);
  for (const c of oracles.cases) {
    assert.equal(c.origin, 'independent-hand-calculation');
    const opt = { evaluationDate: c.evaluationDate };
    const a = calc.computeUkHicbc(c.input, opt);
    assert.equal(a.ok, true, `calc.js failed on ${c.id}: ${a.reason}`);
    const bRes = engine.evaluate(c.input, opt);
    assert.ok(bRes && bRes.snapshot && bRes.snapshot.outputs, `descriptor engine failed on ${c.id}`);
    const b = bRes.snapshot.outputs;
    for (const [k, exp] of Object.entries(c.expected)) {
      assert.strictEqual(a[k], exp, `calc.js mismatch ${c.id}.${k}`);
      if (typeof exp === 'number') {
        assert.strictEqual(Number(b[k]), exp, `descriptor mismatch ${c.id}.${k}`);
      } else {
        assert.strictEqual(b[k], exp, `descriptor mismatch ${c.id}.${k}`);
      }
    }
  }
});

test('Dual-layer input validation rejects negatives, >20 children, >53 weeks, grouped commas, and drafts', () => {
  const base = calc.createDefaultRuntimeState();
  assert.equal(calc.computeUkHicbc({ ...base, numberOfChildren: '21' }).ok, false);
  assert.equal(calc.computeUkHicbc({ ...base, weeksEntitled: '54' }).ok, false);
  assert.equal(calc.computeUkHicbc({ ...base, grossTaxableIncomeGbp: '-1.00' }).ok, false);
  assert.equal(calc.computeUkHicbc({ ...base, grossTaxableIncomeGbp: '70,000.00' }).ok, false);
  assert.equal(calc.computeUkHicbc({ ...base, netRasPensionGbp: '10000000.01' }).ok, false);
  assert.equal(calc.evaluateRuntimeWithDrafts(base, { grossTaxableIncomeGbp: 'abc' }).ok, false);
});

test('Privacy-clean share URL excludes all personal financial inputs, formatters & directory names', () => {
  const httpsUrl = calc.getCleanShareUrl({ protocol: 'https:', origin: 'https://peterkuo.github.io', pathname: '/uk-child-benefit-charge/' });
  assert.equal(httpsUrl, 'https://peterkuo.github.io/uk-child-benefit-charge/');
  assert.ok(!httpsUrl.includes('#') && !httpsUrl.includes('?'));
  const fileUrl = calc.getCleanShareUrl({ protocol: 'file:', origin: 'null', pathname: '/C:/offline.html' });
  assert.equal(fileUrl, 'https://peterkuo.github.io/uk-child-benefit-charge/');
  assert.equal(calc.formatGbpDisplay(143365n), '£1,433.65');
  assert.equal(calc.formatWholeGbp(1418), '£1,418');
  const dirNames = JSON.parse(read('tools/directory-names.json'));
  assert.ok(dirNames.en && dirNames['zh-TW']);
});

test('Service Worker & site.js hardening invariants', () => {
  const sw = read('sw.js');
  assert.match(sw, /CACHE_PREFIX\s*=\s*'uk-child-benefit-charge-'/);
  assert.match(sw, /'get-release'/);
  assert.doesNotMatch(sw, /prime-installed[\s\S]*?primeCache/);
  const site = read('site.js');
  assert.match(site, /get-release/);
  const dl = read('download.js');
  assert.match(dl, /'uk-child-benefit-charge-' \+ RELEASE/);
});
