// The CSV and the JSON hold the same rows, and every row says where its
// layout comes from and when it was read.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');

// RFC 4180 reader: quoted fields, doubled quotes, CRLF.
function parseCsv(t) {
  const rows = []; let row = []; let f = ''; let q = false;
  for (let i = 0; i < t.length; i++) {
    const c = t[i];
    if (q) { if (c === '"' && t[i + 1] === '"') { f += '"'; i++; } else if (c === '"') q = false; else f += c; continue; }
    if (c === '"') q = true; else if (c === ',') { row.push(f); f = ''; } else if (c === '\r') {} else if (c === '\n') { row.push(f); rows.push(row); row = []; f = ''; } else f += c;
  }
  if (f || row.length) { row.push(f); rows.push(row); }
  return rows;
}

const HEADER = ['Bank', 'Account', 'Header row', 'Column order', 'Date format', 'Money out', 'Extra lines', 'Delimiter and quoting', 'Source type', 'Source', 'Date read', 'BooksReady converter', 'Page'];
const csv = parseCsv(read('bank-statement-csv-format.csv'));
const json = JSON.parse(read('bank-statement-csv-format.json'));

test('the CSV has the documented header and a full row for every layout', () => {
  assert.deepEqual(csv[0], HEADER);
  assert.ok(csv.length > 1);
  for (const r of csv.slice(1)) assert.equal(r.length, HEADER.length, r[0]);
  assert.ok(read('bank-statement-csv-format.csv').endsWith('\r\n'));
});

test('every row names its source, a read date and what the converter did', () => {
  const at = (r, label) => r[HEADER.indexOf(label)];
  for (const r of csv.slice(1)) {
    const name = `${at(r, 'Bank')} ${at(r, 'Account')}`;
    for (const label of ['Bank', 'Account', 'Header row', 'Column order', 'Date format', 'Money out', 'Source type', 'Source']) assert.ok(at(r, label).trim(), `${name}: ${label}`);
    assert.match(at(r, 'Source'), /, file /, `${name}: project and file`);
    assert.match(at(r, 'Date read'), /^\d{4}-\d{2}-\d{2}$/, name);
    assert.ok(['Read (tested on a sample in this layout)', 'Not tested here'].includes(at(r, 'BooksReady converter')), name);
    const page = at(r, 'Page');
    if (page) assert.match(page, /^https:\/\/booksready\.org\/[a-z0-9-]+$/, name);
  }
});

test('the JSON has the same rows and cells as the CSV', () => {
  assert.equal(json.publisher, 'BooksReady');
  assert.match(json.url, /^https:\/\/booksready\.org\//);
  assert.deepEqual(json.fields.map((f) => f.label), HEADER);
  assert.equal(json.rows.length, csv.length - 1);
  json.rows.forEach((row, i) => {
    assert.deepEqual(json.fields.map((f) => row[f.key]), csv[i + 1]);
  });
});

test('more-sources.csv names a bank from the table and a source on every line', () => {
  const more = parseCsv(read('more-sources.csv'));
  assert.deepEqual(more[0], ['Bank', 'Source', 'URL']);
  const banks = new Set(csv.slice(1).map((r) => r[0]));
  for (const r of more.slice(1)) {
    assert.equal(r.length, 3);
    assert.ok(banks.has(r[0]), r[0]);
    assert.ok(r[1].trim());
    if (r[2]) assert.match(r[2], /^https:\/\//);
  }
});

test('the package runs its tests and carries the CC BY 4.0 licence', () => {
  const pkg = JSON.parse(read('package.json'));
  assert.equal(pkg.license, 'CC-BY-4.0');
  assert.match(read('LICENSE'), /Attribution 4\.0 International/);
  assert.match(read('README.md'), /Credit it as: BooksReady, booksready\.org/);
});
