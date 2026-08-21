/**
 * Engine verification test.
 * Runs the calculation engine against the raw answers of the ORIGINAL
 * workbook and asserts that strictExcel mode reproduces the cached OCATScore
 * values exactly (Governance 11 / Finance 7 / Business 4 / Forest 11 /
 * Women 10 / Total 43 / Average 8.6).
 *
 * Usage: node test/engine.test.js [path-to-workbook.xlsx]
 */
const fs = require('fs');
const path = require('path');
const XLSX = require('xlsx');
const { calculateOCATForRecords } = require('../src/calculations/calculateOCAT');

const DEFAULT_XLSX = path.resolve(__dirname, '../../PFM_Data_Analysis_sheet_Updated_New1.xlsx');
const file = process.argv[2] && fs.existsSync(process.argv[2]) ? process.argv[2] : DEFAULT_XLSX;

if (!fs.existsSync(file)) {
  console.log(`Workbook not found at ${file} - skipping Excel parity test.`);
  process.exit(0);
}

const wb = XLSX.readFile(file, { cellDates: true });
const ws = wb.Sheets['PHEData'];
if (!ws) {
  console.log('PHEData sheet not found - skipping.');
  process.exit(0);
}

const records = [];
for (let r = 1; r <= 2; r++) {
  const rec = { id: r };
  for (let q = 1; q <= 50; q++) {
    const cell = ws[XLSX.utils.encode_cell({ r, c: 20 + q })]; // V (Q1) = col index 21
    rec[`q${q}`] = cell && cell.v !== undefined ? String(cell.v) : null;
  }
  records.push(rec);
}

// strictExcel must match the workbook's cached numbers
const strict = calculateOCATForRecords(records, { strictExcel: true });
const expected = { governance: 11, finance: 7, business: 4, forestManagement: 11, womenEmpowerment: 10 };
let pass = true;
for (const [key, value] of Object.entries(expected)) {
  if (strict[0][key] !== value) {
    console.error(`FAIL ${key}: got ${strict[0][key]}, expected ${value}`);
    pass = false;
  }
}
if (strict[0].totalScore !== 43 || Math.round(strict[0].averageScore * 100) / 100 !== 8.6) {
  console.error(`FAIL total/average: got ${strict[0].totalScore}/${strict[0].averageScore}, expected 43/8.6`);
  pass = false;
}

// standard mode sanity: each category <= 20, total <= 100
const std = calculateOCATForRecords(records);
for (const s of std) {
  if (s.totalScore > 100 || Math.max(s.governance, s.finance, s.business, s.forestManagement, s.womenEmpowerment) > 20) {
    console.error('FAIL standard mode produced out-of-range scores');
    pass = false;
  }
}

console.log(pass ? 'ENGINE TEST PASS ✓ (strictExcel matches workbook)' : 'ENGINE TEST FAILED ✗');
process.exit(pass ? 0 : 1);
