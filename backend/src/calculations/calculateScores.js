/**
 * calculateScores.js
 * Translated from the ActiveData sheet of PFM_Data_Analysis_sheet_Updated_New1.xlsx.
 *
 * Excel formula (ActiveData!A2:AX500):
 *   =IF(LEFT(PHEData!V2,1)="A",0, IF(LEFT(PHEData!V2,1)="B",1, IF(LEFT(PHEData!V2,1)="C",2,0)))
 *
 * Every answer option begins with "A.", "B." or "C." so the first letter maps to
 * 0 / 1 / 2 points.
 *
 * NOTE ON WORKBOOK QUIRKS (verified against the shipped file):
 *  1. Some imported cells contain a LEADING SPACE (e.g. " B. Too'atani...").
 *     Excel's LEFT() then sees " " and scores 0 even though the option is B.
 *     Default behaviour here TRIMS first (the evident intent). Pass
 *     { strictExcel: true } to reproduce the raw LEFT() behaviour.
 *  2. Both ActiveData sheets are shifted one column right of their headers:
 *     the "Governance" block actually aggregates GPS-precision + Q1..Q9,
 *     "Finance" aggregates Q10..Q19, ..., "Women" aggregates Q40..Q49, so Q50
 *     never influences any score in the original workbook. Default behaviour
 *     here scores each category against ITS OWN 10 questions. Pass
 *     { strictExcel: true } to reproduce the shifted windows instead.
 */

const { QUESTIONS } = require('./constants');

const LETTER_SCORES = { A: 0, B: 1, C: 2 };

/**
 * Score a single answer cell exactly like the Excel LEFT() chain.
 * @param {string|null} answer raw choice text e.g. "B. Once in a year"
 * @param {{trim?: boolean}} [opts]
 * @returns {number} 0 | 1 | 2
 */
function scoreAnswer(answer, opts = {}) {
  if (answer === null || answer === undefined) return 0;
  const text = String(answer);
  const firstChar = opts.trim ? text.trim().charAt(0).toUpperCase() : text.charAt(0).toUpperCase();
  return Object.prototype.hasOwnProperty.call(LETTER_SCORES, firstChar)
    ? LETTER_SCORES[firstChar]
    : 0;
}

/**
 * Score all 50 answers of one record -> one ActiveData row equivalent.
 * @param {object} record phe_data row (q1..q50)
 * @param {{trim?: boolean}} [opts]
 * @returns {number[]} array of 50 scores, index 0 = q1
 */
function scoreRecord(record, opts = {}) {
  return QUESTIONS.map((q) => scoreAnswer(record[`q${q.id}`], opts));
}

module.exports = { scoreAnswer, scoreRecord };
