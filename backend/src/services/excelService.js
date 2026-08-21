/**
 * excelService.js
 * Parses KoboToolbox-style Excel exports (the exact format of PHEData /
 * PHEDataE in PFM_Data_Analysis_sheet_Updated_New1.xlsx).
 *
 * Strategy: header-based column detection supporting BOTH the Afaan Oromo and
 * English forms (including the C/D region-branch swap between the two sheets),
 * with positional fallback for the 50 question columns.
 */

const XLSX = require('xlsx');

const HEADER_PATTERNS = {
  start: [/^start$/i],
  end: [/^end$/i],
  branch: [/maqaa\s*damee/i, /branch\s*name/i],
  region: [/^naannoo$/i, /^region$/i],
  district: [/distiriktii/i, /district\s*name/i],
  zone: [/^godina$/i, /^zone$/i],
  woreda: [/^4\.?\s*aanaa/i, /^aanaa/i, /wereda/i, /^woreda/i],
  kebele: [/^5\.?\s*ganda/i, /^ganda/i, /kebele/i],
  cboName: [/maqaa\s*waldaa/i, /cbo\s*name/i],
  establishmentYear: [/bara\s*hundeeffama/i, /establish[e]?ment\s*year/i],
  cboAge: [/umrii\s*waldichaa/i, /age\s*of\s*cbo/i],
  forestAreaHa: [/baldhina\s*lafa\s*bosona/i, /area\s*of\s*forest/i],
  totalMembers: [/baayyinna\s*miseensa\s*waliigalaa/i, /total\s*numbers?\s*of\s*cbo\s*members/i],
  maleMembers: [/^dhiira$/i, /^male$/i],
  femaleMembers: [/^dhala$/i, /^female$/i],
  collectionDate: [/guyyaa\s*raggaan\s*funaanname/i, /date\s*of\s*data\s*collection/i],
  latitude: [/_latitude$/i],
  longitude: [/_longitude$/i],
  altitude: [/_altitude$/i],
  gpsPrecision: [/_precision$/i],
  dataCollector: [/^data\s*collector\s*name$/i],
  koboId: [/^_id$/i],
  koboUuid: [/^_uuid$/i],
  submissionTime: [/^_submission_time$/i],
  validationStatus: [/^_validation_status$/i],
  notes: [/^_notes$/i],
  koboStatus: [/^_status$/i],
  submittedBy: [/^_submitted_by$/i],
  versionTag: [/^__version__$/i],
  tags: [/^_tags$/i],
  koboIndex: [/^_index$/i],
};

const QUESTION_COUNT = 50;

function matchHeader(header) {
  const h = String(header ?? '').trim();
  if (!h) return null;
  for (const [field, patterns] of Object.entries(HEADER_PATTERNS)) {
    if (patterns.some((p) => p.test(h))) return field;
  }
  return null;
}

/**
 * Build the column map for a sheet.
 * Returns { language, map: {field->colIndex}, questionStartCol } or null when
 * the sheet does not look like a PHE export.
 */
function buildColumnMap(headers) {
  const map = {};
  let matched = 0;
  headers.forEach((h, idx) => {
    const field = matchHeader(h);
    if (field && map[field] === undefined) {
      map[field] = idx;
      matched += 1;
    }
  });

  // Questions occupy the contiguous block right after GPS precision
  let questionStartCol = -1;
  if (map.gpsPrecision !== undefined) {
    questionStartCol = map.gpsPrecision + 1;
  } else if (map.collectionDate !== undefined) {
    questionStartCol = map.collectionDate + 1;
  }

  const looksLikePhe =
    matched >= 5 &&
    questionStartCol > 0 &&
    headers.length >= questionStartCol + QUESTION_COUNT;

  if (!looksLikePhe) return null;

  const language = headers[questionStartCol] && /waldaa|bosona|walda/i.test(String(headers[questionStartCol])) ? 'om' : 'en';

  return { language, map, questionStartCol };
}

function toNumber(value) {
  if (value === null || value === undefined || value === '') return null;
  const n = Number(String(value).replace(/,/g, '').trim());
  return Number.isFinite(n) ? n : null;
}

function toInt(value) {
  const n = toNumber(value);
  return n === null ? null : Math.trunc(n);
}

function toDate(value) {
  if (value === null || value === undefined || value === '') return null;
  if (value instanceof Date && !Number.isNaN(value.getTime())) return value;
  const s = String(value).trim();
  // Excel serial number
  if (/^\d{5}(\.\d+)?$/.test(s)) {
    const serial = Number(s);
    const d = new Date(Math.round((serial - 25569) * 86400 * 1000));
    return Number.isNaN(d.getTime()) ? null : d;
  }
  const d = new Date(s);
  return Number.isNaN(d.getTime()) ? null : d;
}

function cleanText(value) {
  if (value === null || value === undefined) return null;
  const s = String(value).trim();
  return s === '' ? null : s;
}

/**
 * Normalize one raw row into a phe_data-shaped object.
 * @returns {{ record: object, errors: string[] }}
 */
function normalizeRow(rawRow, colMap) {
  const { map, questionStartCol } = colMap;
  const errors = [];
  const get = (field) => (map[field] !== undefined ? rawRow[map[field]] : undefined);

  const record = {
    start: toDate(get('start')),
    end: toDate(get('end')),
    region: cleanText(get('region')),
    branch: cleanText(get('branch')),
    district: cleanText(get('district')),
    zone: cleanText(get('zone')),
    woreda: cleanText(get('woreda')),
    kebele: cleanText(get('kebele')),
    cboName: cleanText(get('cboName')),
    establishmentYear: toInt(get('establishmentYear')),
    cboAge: toInt(get('cboAge')),
    forestAreaHa: toNumber(get('forestAreaHa')),
    totalMembers: toInt(get('totalMembers')),
    maleMembers: toInt(get('maleMembers')),
    femaleMembers: toInt(get('femaleMembers')),
    collectionDate: toDate(get('collectionDate')),
    latitude: toNumber(get('latitude')),
    longitude: toNumber(get('longitude')),
    altitude: toNumber(get('altitude')),
    gpsPrecision: toNumber(get('gpsPrecision')),
    dataCollector: cleanText(get('dataCollector')),
    koboId: map.koboId !== undefined ? cleanText(rawRow[map.koboId]) : null,
    koboUuid: map.koboUuid !== undefined ? cleanText(rawRow[map.koboUuid]) : null,
    submissionTime: toDate(get('submissionTime')),
    validationStatus: cleanText(get('validationStatus')),
    notes: cleanText(get('notes')),
    koboStatus: cleanText(get('koboStatus')),
    submittedBy: cleanText(get('submittedBy')),
    versionTag: cleanText(get('versionTag')),
    tags: cleanText(get('tags')),
    koboIndex: toInt(get('koboIndex')),
  };

  for (let q = 1; q <= QUESTION_COUNT; q++) {
    const cell = rawRow[questionStartCol + q - 1];
    record[`q${q}`] = cell === undefined || cell === null || String(cell).trim() === '' ? null : String(cell);
  }

  // ---- validation ----
  const answered = Array.from({ length: QUESTION_COUNT }, (_, i) => record[`q${i + 1}`]).filter(Boolean).length;
  if (!record.cboName && !record.kebele && answered === 0) {
    errors.push('Row appears empty (no CBO name, kebele or answers)');
  }
  if (answered < QUESTION_COUNT * 0.5) {
    errors.push(`Only ${answered}/${QUESTION_COUNT} questions answered`);
  }
  if (record.totalMembers !== null && record.totalMembers < 0) errors.push('Total members cannot be negative');
  if (record.maleMembers !== null && record.femaleMembers !== null && record.totalMembers !== null
      && record.maleMembers + record.femaleMembers > record.totalMembers * 1.05) {
    errors.push('Male + Female members exceed total members');
  }
  if (record.latitude !== null && (record.latitude < -90 || record.latitude > 90)) errors.push('Latitude out of range');
  if (record.longitude !== null && (record.longitude < -180 || record.longitude > 180)) errors.push('Longitude out of range');
  if (record.establishmentYear !== null && (record.establishmentYear < 1900 || record.establishmentYear > 2200)) {
    errors.push('Establishment year looks invalid');
  }

  return { record, errors };
}

/**
 * Parse an uploaded Excel/CSV buffer.
 * @param {Buffer} buffer
 * @returns {{ ok: boolean, reason?: string, language?: string, rows: Array, colMap?: object }}
 */
function parseWorkbook(buffer) {
  let wb;
  try {
    wb = XLSX.read(buffer, { type: 'buffer', cellDates: true });
  } catch (e) {
    return { ok: false, reason: `Cannot read file: ${e.message}`, rows: [] };
  }

  // Prefer canonical sheet names, else first parseable sheet
  const preferred = ['PHEData', 'PHEDataE', 'phe_data', 'data'];
  let sheetName = wb.SheetNames.find((n) => preferred.some((p) => n.toLowerCase() === p.toLowerCase()))
    || wb.SheetNames.find((n) => !/interface|summary|chart|ocat|active/i.test(n))
    || wb.SheetNames[0];

  for (const candidate of [sheetName, ...wb.SheetNames.filter((n) => n !== sheetName)]) {
    const ws = wb.Sheets[candidate];
    if (!ws) continue;
    const rows = XLSX.utils.sheet_to_json(ws, { header: 1, defval: null, raw: true, blankrows: false });
    if (!rows.length) continue;
    const colMap = buildColumnMap(rows[0]);
    if (colMap) {
      return { ok: true, sheetName: candidate, language: colMap.language, rows, colMap };
    }
  }

  return { ok: false, reason: 'No sheet matches the PHE Data export format (PHEData/PHEDataE)', rows: [] };
}

module.exports = { parseWorkbook, normalizeRow, HEADER_PATTERNS };
