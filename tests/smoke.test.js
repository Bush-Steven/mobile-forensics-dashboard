const { test } = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const { JSDOM } = require('jsdom');
const { webcrypto } = require('crypto');

const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const sample = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'samples', 'sample_iocs.json'), 'utf8'));

function load() {
  const dom = new JSDOM(html, {
    runScripts: 'dangerously', url: 'http://localhost/',
    beforeParse(w) { Object.defineProperty(w, 'crypto', { value: webcrypto }); w.confirm = () => true; }
  });
  return dom.window;
}
const $ = (w, id) => w.document.getElementById(id);

test('page loads with seven nav sections', () => {
  const w = load();
  assert.strictEqual(w.document.querySelectorAll('.nav button').length, 7);
});

test('sha256Hex matches the known vector for "abc"', async () => {
  const w = load();
  const h = await w.sha256Hex(Buffer.from('abc'));
  assert.strictEqual(h, 'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad');
});

test('collection record and analysis note are added and persisted', () => {
  const w = load();
  $(w, 'caseName').value = 'Test record'; w.addCollection();
  $(w, 'artifactName').value = 'file.bin'; $(w, 'artifactNotes').value = 'observation'; w.addNote();
  assert.strictEqual($(w, 'evidenceCount').textContent, '4');
  const saved = JSON.parse(w.localStorage.getItem('bt_forensics_v1'));
  assert.strictEqual(saved.collection.length, 1);
  assert.strictEqual(saved.notes.length, 1);
});

test('restore() rebuilds state from storage', () => {
  const w = load();
  $(w, 'caseName').value = 'Persisted'; w.addCollection();
  w.eval('collection=[];notes=[];hashes=""');
  w.restore();
  assert.strictEqual(w.eval('collection.length'), 1);
  assert.strictEqual(w.eval('collection[0].name'), 'Persisted');
});

test('IOC sample loads and is searchable', () => {
  const w = load();
  w.eval('iocData=' + JSON.stringify(sample)); w.renderIOC();
  assert.ok($(w, 'iocSummary').textContent.includes('6'));
  assert.strictEqual($(w, 'iocRows').children.length, 3);
  $(w, 'iocSearch').value = 'fakeprocess'; w.searchIOC();
  assert.strictEqual($(w, 'iocSearchResults').querySelectorAll('.activity').length, 2);
});

test('report includes the hash manifest and notes', () => {
  const w = load();
  $(w, 'hashInput').value = 'a'.repeat(64) + '  file.bin'; w.saveHashes();
  w.generateReport();
  const r = JSON.parse($(w, 'reportPreview').textContent);
  assert.ok(r.hash_manifest.includes('file.bin'));
});

test('resetCase clears storage and state', () => {
  const w = load();
  $(w, 'caseName').value = 'x'; w.addCollection(); w.resetCase();
  assert.strictEqual(w.localStorage.getItem('bt_forensics_v1'), null);
  assert.strictEqual(w.eval('collection.length'), 0);
});

test('collection records capture custodian and timestamp, logged to audit trail', () => {
  const w = load();
  $(w, 'caseName').value = 'Custody test';
  $(w, 'custodian').value = 'Agent Smith';
  w.addCollection();
  assert.strictEqual(w.eval('collection[0].custodian'), 'Agent Smith');
  assert.ok(w.eval('collection[0].ts'));
  assert.ok(w.eval('auditLog.length') >= 1);
  assert.strictEqual(w.eval('auditLog[0].action'), 'Collection record added');
});

test('report JSON includes the audit log', () => {
  const w = load();
  $(w, 'caseName').value = 'x'; w.addCollection();
  w.generateReport();
  const r = JSON.parse($(w, 'reportPreview').textContent);
  assert.ok(Array.isArray(r.audit_log));
  assert.ok(r.audit_log.length >= 2); // record add + report generated
});

test('printReport builds a printable HTML document', () => {
  const w = load();
  $(w, 'caseName').value = 'x'; w.addCollection();
  let written = '';
  const fakeWin = { document: { write: (h) => { written = h; }, close: () => {} } };
  w.window.open = () => fakeWin;
  w.printReport();
  assert.ok(written.includes('Chain of custody'));
  assert.ok(written.includes('Audit log'));
});

test('resetCase also clears the audit log', () => {
  const w = load();
  $(w, 'caseName').value = 'x'; w.addCollection();
  w.resetCase();
  assert.strictEqual(w.eval('auditLog.length'), 0);
});
