/**
 * calculateCharts.js
 * Chart datasets for the dashboard (extends the Chart/ChartsE sheet logic to
 * region / zone / woreda / kebele / CBO / time dimensions).
 * All aggregations run on the same OCAT scores produced by calculateOCAT.js so
 * numbers always match the Excel workbook.
 */

const { CATEGORIES, CATEGORY_KEYS, MAX_SCORE_PER_CATEGORY } = require('./constants');

function round2(v) {
  return Math.round(v * 100) / 100;
}

function groupBy(records, field) {
  const map = new Map();
  for (const rec of records) {
    const key = (rec[field] && String(rec[field]).trim()) || 'Unspecified';
    if (!map.has(key)) map.set(key, []);
    map.get(key).push(rec);
  }
  return map;
}

/**
 * Average total score per geographic level (region / zone / woreda / kebele / cboName).
 */
function comparisonByField(records, field) {
  const groups = groupBy(records, field);
  const rows = [];
  for (const [label, recs] of groups) {
    const totals = recs.map((r) => r.__ocat.totalScore);
    const sum = totals.reduce((a, b) => a + b, 0);
    rows.push({
      label,
      count: recs.length,
      averageTotal: recs.length ? round2(sum / recs.length) : 0,
      averagePercent: recs.length ? round2(sum / (recs.length * MAX_SCORE_PER_CATEGORY * CATEGORIES.length) * 100) : 0,
    });
  }
  return rows.sort((a, b) => b.averageTotal - a.averageTotal);
}

/**
 * Category averages per geographic group -> multi-dataset bar chart data.
 */
function categoryComparisonByField(records, field) {
  const groups = groupBy(records, field);
  const labels = [];
  const datasets = CATEGORY_KEYS.map((key) => {
    const cat = CATEGORIES.find((c) => c.key === key);
    return { key, label: cat.short, data: [] };
  });

  for (const [label, recs] of groups) {
    labels.push(label);
    for (const ds of datasets) {
      const sum = recs.reduce((acc, r) => acc + r.__ocat[ds.key], 0);
      ds.data.push(recs.length ? round2(sum / recs.length) : 0);
    }
  }
  return { labels, datasets };
}

/**
 * Time trend: average total score grouped by month of collectionDate.
 */
function timeTrend(records) {
  const groups = new Map();
  for (const rec of records) {
    const d = rec.collectionDate ? new Date(rec.collectionDate) : null;
    if (!d || Number.isNaN(d.getTime())) continue;
    const key = `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}`;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(rec);
  }
  const labels = [...groups.keys()].sort();
  const avgTotals = [];
  const counts = [];
  for (const key of labels) {
    const recs = groups.get(key);
    const sum = recs.reduce((acc, r) => acc + r.__ocat.totalScore, 0);
    avgTotals.push(recs.length ? round2(sum / recs.length) : 0);
    counts.push(recs.length);
  }
  return { labels, averageTotals: avgTotals, counts };
}

/**
 * Distribution of CBOs across score bands (/100).
 */
function scoreDistribution(records) {
  const bands = [
    { label: '0-20', min: 0, max: 20 },
    { label: '21-40', min: 21, max: 40 },
    { label: '41-60', min: 41, max: 60 },
    { label: '61-80', min: 61, max: 80 },
    { label: '81-100', min: 81, max: 100 },
  ];
  return bands.map((b) => ({
    label: b.label,
    count: records.filter((r) => r.__ocat.totalScore >= b.min && r.__ocat.totalScore <= b.max).length,
  }));
}

/**
 * Category aggregate radar/pie data for the whole filtered set.
 */
function categoryAggregate(records) {
  if (!records.length) {
    return { labels: CATEGORIES.map((c) => c.short), averages: CATEGORIES.map(() => 0), priorities: CATEGORIES.map(() => 0) };
  }
  const labels = CATEGORIES.map((c) => c.short);
  const averages = CATEGORIES.map((cat) => {
    const sum = records.reduce((acc, r) => acc + r.__ocat[cat.key], 0);
    return round2(sum / records.length);
  });
  // ascending rank -> priority 1 = weakest category (Chart!O formula)
  const sortedAsc = [...averages].sort((a, b) => a - b);
  const priorities = averages.map((v) => sortedAsc.indexOf(v) + 1);
  return { labels, averages, priorities };
}

function genderSplit(records) {
  let male = 0;
  let female = 0;
  for (const r of records) {
    male += Number(r.maleMembers) || 0;
    female += Number(r.femaleMembers) || 0;
  }
  return { male, female };
}

module.exports = {
  comparisonByField,
  categoryComparisonByField,
  timeTrend,
  scoreDistribution,
  categoryAggregate,
  genderSplit,
};
