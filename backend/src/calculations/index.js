/**
 * index.js - Calculation Engine orchestrator.
 *
 * The engine is pure: it takes plain record objects and returns computed
 * structures. Persistence (ocat_scores refresh) lives in services/engineService.
 *
 * Workflow (mirrors the Excel workbook):
 *   Upload Excel -> store raw data -> run engine -> ActiveData scores ->
 *   OCAT scores -> Summary -> Dashboard/Charts.
 */

const { calculateOCAT, calculateOCATForRecords } = require('./calculateOCAT');
const { calculateQuestionSummary, calculateCategorySummary } = require('./calculateSummary');
const charts = require('./calculateCharts');
const {
  CATEGORIES,
  CATEGORY_KEYS,
  QUESTIONS,
  QUESTION_FIELDS,
  MAX_SCORE_PER_CATEGORY,
  MAX_TOTAL_SCORE,
} = require('./constants');

/**
 * Attach __ocat to every record so chart calculators can reuse one computation.
 */
function withScores(records) {
  return records.map((rec) => ({ ...rec, __ocat: calculateOCAT(rec) }));
}

/**
 * Full dashboard payload for a filtered record set.
 */
function calculateDashboard(records) {
  const scored = withScores(records);
  const totals = scored.map((r) => r.__ocat.totalScore);
  const averageScore = totals.length ? totals.reduce((a, b) => a + b, 0) / totals.length : 0;

  const ranked = calculateOCATForRecords(records);
  const best = ranked.reduce((acc, r) => (!acc || r.totalScore > acc.totalScore ? r : acc), null);
  const worst = ranked.reduce((acc, r) => (!acc || r.totalScore < acc.totalScore ? r : acc), null);

  return {
    totalAssessments: records.length,
    averageOcat: Math.round(averageScore * 100) / 100,
    highestScore: totals.length ? Math.max(...totals) : 0,
    lowestScore: totals.length ? Math.min(...totals) : 0,
    maxTotalScore: MAX_TOTAL_SCORE,
    topCbo: best
      ? {
          id: best.pheDataId,
          cboName: (records.find((r) => r.id === best.pheDataId) || {}).cboName || 'Unspecified',
          totalScore: best.totalScore,
        }
      : null,
    lowestCbo: worst
      ? {
          id: worst.pheDataId,
          cboName: (records.find((r) => r.id === worst.pheDataId) || {}).cboName || 'Unspecified',
          totalScore: worst.totalScore,
        }
      : null,
    regionComparison: charts.comparisonByField(scored, 'region'),
    zoneComparison: charts.comparisonByField(scored, 'zone'),
    woredaComparison: charts.comparisonByField(scored, 'woreda'),
    kebeleComparison: charts.comparisonByField(scored, 'kebele'),
    cboComparison: charts.comparisonByField(scored, 'cboName').slice(0, 15),
    categoryRadar: charts.categoryAggregate(scored),
    categoryBars: charts.categoryComparisonByField(scored, 'region'),
    trend: charts.timeTrend(scored),
    scoreDistribution: charts.scoreDistribution(scored),
    genderSplit: charts.genderSplit(scored),
  };
}

module.exports = {
  withScores,
  calculateDashboard,
  calculateOCAT,
  calculateOCATForRecords,
  calculateQuestionSummary,
  calculateCategorySummary,
  charts,
  CATEGORIES,
  CATEGORY_KEYS,
  QUESTIONS,
  QUESTION_FIELDS,
  MAX_SCORE_PER_CATEGORY,
  MAX_TOTAL_SCORE,
};
