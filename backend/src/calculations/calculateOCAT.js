/**
 * calculateOCAT.js
 * Translated from the OCATScore sheet of PFM_Data_Analysis_sheet_Updated_New1.xlsx.
 *
 * Excel formulas (OCATScore!J10:Q446):
 *   J10 (Governance)        = SUM(ActiveData!A2:J2)
 *   K10 (Finance & assets)  = SUM(ActiveData!K2:T2)
 *   L10 (Coop business)     = SUM(ActiveData!U2:AD2)
 *   M10 (Forest mgmt)       = SUM(ActiveData!AE2:AN2)
 *   N10 (Women empowerment) = SUM(ActiveData!AO2:AX2)
 *   O10 (Total /100)        = SUM(J10:N10)
 *   P10 (Average /20)       = AVERAGE(J10:N10)
 *   Q10 (Rank)              = RANK(P10, $P$10:$P$22)     (descending)
 *   Chart!O4 (Priority)     = RANK(N4, $N$4:$N$101, 1)   (ascending)
 *
 * strictExcel mode reproduces the workbook's one-column formula shift
 * (see calculateScores.js header note). Default mode scores each category
 * against its own ten questions.
 */

const { CATEGORIES, CATEGORY_KEYS, MAX_SCORE_PER_CATEGORY } = require('./constants');
const { scoreRecord } = require('./calculateScores');

/**
 * Per-record OCAT computation. Rank/priority are filled in by rankRecords().
 * @param {object} record phe_data row
 * @param {{strictExcel?: boolean}} [opts]
 */
function calculateOCAT(record, opts = {}) {
  // strictExcel reproduces raw LEFT() on untrimmed text; default trims (intent).
  const scoreOpts = { trim: opts.strictExcel ? false : opts.trim !== false };
  const scores = scoreRecord(record, scoreOpts); // ActiveData row

  const categoryScores = {};
  for (const cat of CATEGORIES) {
    let from = cat.from - 1;
    let to = cat.to; // slice end exclusive -> questions cat.from..cat.to
    if (opts.strictExcel) {
      // Workbook shift: block [from..to] actually reads questions from-1 .. to-1
      from -= 1;
      to -= 1;
    }
    const window = scores.slice(Math.max(from, 0), Math.max(to, 0));
    categoryScores[cat.key] = window.reduce((a, b) => a + b, 0);
  }

  const totalScore = CATEGORY_KEYS.reduce((sum, k) => sum + categoryScores[k], 0); // /100
  const averageScore = totalScore / CATEGORIES.length; // AVERAGE of five /20 scores

  return {
    ...categoryScores,
    questionScores: scores,
    totalScore,
    averageScore,
    percent: MAX_SCORE_PER_CATEGORY > 0 ? (totalScore / (MAX_SCORE_PER_CATEGORY * CATEGORIES.length)) * 100 : 0,
  };
}

/**
 * Excel RANK(number, ref, order): competition ranking - ties share the smallest
 * rank and subsequent ranks are skipped (1, 2, 2, 4 ...).
 * order 0/omitted => descending; order 1 => ascending.
 * @param {number[]} allValues every value in the comparison range
 * @param {number} value the value to rank
 * @param {0|1} order
 */
function excelRank(allValues, value, order = 0) {
  const sorted = [...allValues].sort((a, b) => (order === 1 ? a - b : b - a));
  return sorted.indexOf(value) + 1;
}

/**
 * Attach Rank + per-category Priority levels to a scored collection.
 * Mirrors OCATScore!Q (RANK desc on average) and Chart!O (RANK asc on category average).
 */
function rankRecords(scored) {
  const averages = scored.map((r) => Number(r.averageScore) || 0);
  const priorityFields = {
    governance: 'priorityGovernance',
    finance: 'priorityFinance',
    business: 'priorityBusiness',
    forestManagement: 'priorityForest',
    womenEmpowerment: 'priorityWomen',
  };

  return scored.map((rec) => {
    const out = { ...rec, rank: excelRank(averages, Number(rec.averageScore) || 0, 0) };
    for (const catKey of CATEGORY_KEYS) {
      const col = scored.map((r) => Number(r[catKey]) || 0);
      out[priorityFields[catKey]] = excelRank(col, Number(rec[catKey]) || 0, 1);
    }
    return out;
  });
}

/**
 * Convenience: score + rank a whole record set in one call.
 * @param {Array<object>} records phe_data rows
 * @param {{strictExcel?: boolean}} [opts]
 */
function calculateOCATForRecords(records, opts = {}) {
  const scored = records.map((rec) => ({ pheDataId: rec.id, ...calculateOCAT(rec, opts) }));
  return rankRecords(scored);
}

module.exports = { calculateOCAT, calculateOCATForRecords, rankRecords, excelRank };
