/**
 * calculateSummary.js
 * Translated from the Summary / SummaryE sheets of PFM_Data_Analysis_sheet_Updated_New1.xlsx.
 *
 * Excel formulas (Summary!C3:E56):
 *   N       = COUNTA(PHEData!$M$2:$M$500)   -> number of imported records
 *   SUM     = SUM(ActiveData!A2:A100)       -> column total of question scores
 *   AVERAGE = D3/C3                         -> SUM / N
 *
 * Chart sheet aggregate (Chart!L4:O12):
 *   per category: N, Sum = SUM(Summary!D3:D12), Average = Sum/N,
 *   Priority/Level = RANK(Average, ..., 1)  (ascending -> lowest average = priority 1)
 */

const { CATEGORIES, QUESTIONS } = require('./constants');
const { scoreRecord } = require('./calculateScores');
const { excelRank } = require('./calculateOCAT');

/**
 * Per-question summary for a filtered set of records.
 * @param {Array<object>} records phe_data rows
 */
function calculateQuestionSummary(records) {
  const n = records.length; // COUNTA equivalent over the record set
  const sums = new Array(QUESTIONS.length).fill(0);

  for (const rec of records) {
    const scores = scoreRecord(rec);
    for (let i = 0; i < scores.length; i++) sums[i] += scores[i];
  }

  return {
    n,
    questions: QUESTIONS.map((q, idx) => ({
      id: q.id,
      categoryKey: CATEGORIES[Math.floor(idx / 10)].key,
      sum: sums[idx],
      average: n > 0 ? sums[idx] / n : 0,
    })),
  };
}

/**
 * Category-level aggregate (Chart sheet) + priority ranking.
 * @param {Array<object>} records phe_data rows
 */
function calculateCategorySummary(records) {
  const n = records.length;
  const catSums = {};
  const questionSums = {};

  for (const cat of CATEGORIES) {
    catSums[cat.key] = 0;
    for (let qid = cat.from; qid <= cat.to; qid++) questionSums[qid] = 0;
  }

  for (const rec of records) {
    const scores = scoreRecord(rec);
    scores.forEach((s, idx) => {
      const qid = idx + 1;
      if (questionSums[qid] !== undefined) questionSums[qid] += s;
    });
  }

  for (const cat of CATEGORIES) {
    for (let qid = cat.from; qid <= cat.to; qid++) catSums[cat.key] += questionSums[qid];
  }

  const rows = CATEGORIES.map((cat) => ({
    key: cat.key,
    en: cat.en,
    om: cat.om,
    short: cat.short,
    n,
    sum: catSums[cat.key],
    average: n > 0 ? catSums[cat.key] / n : 0,
  }));

  // Priority/Level: ascending rank on the category average (lowest = 1)
  const averages = rows.map((r) => r.average);
  return rows.map((r) => ({ ...r, priority: excelRank(averages, r.average, 1) }));
}

module.exports = { calculateQuestionSummary, calculateCategorySummary };
