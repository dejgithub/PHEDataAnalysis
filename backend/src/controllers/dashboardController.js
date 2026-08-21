const queryService = require('../services/queryService');
const engine = require('../calculations');

/**
 * GET /api/dashboard - all dashboard data for the current filter set.
 */
exports.dashboard = async (req, res) => {
  const records = await queryService.fetchRecords(req.query);
  res.json(engine.calculateDashboard(records));
};

/**
 * GET /api/summary - per-question + per-category summary (Summary & Chart sheets).
 * ?lang=om switches question text to Afaan Oromo.
 */
exports.summary = async (req, res) => {
  const records = await queryService.fetchRecords(req.query);
  const q = engine.calculateQuestionSummary(records);
  const categories = engine.calculateCategorySummary(records);
  const lang = req.query.lang === 'om' ? 'om' : 'en';

  res.json({
    n: q.n,
    categories: categories.map((c) => ({
      key: c.key,
      label: lang === 'om' ? c.om : c.en,
      short: c.short,
      n: c.n,
      sum: c.sum,
      average: Math.round(c.average * 1000) / 1000,
      priority: c.priority,
    })),
    questions: engine.QUESTIONS.map((question, idx) => ({
      id: question.id,
      categoryKey: engine.CATEGORIES[Math.floor(idx / 10)].key,
      text: lang === 'om' ? question.om : question.en,
      n: q.questions[idx].n,
      sum: q.questions[idx].sum,
      average: Math.round(q.questions[idx].average * 1000) / 1000,
    })),
  });
};

/**
 * GET /api/ocat - OCAT score table with ranks (OCATScore sheet).
 */
exports.ocat = async (req, res) => {
  const records = await queryService.fetchRecords(req.query);
  const scored = engine.calculateOCATForRecords(records);
  const rows = scored.map((s) => {
    const rec = records.find((r) => r.id === s.pheDataId) || {};
    return {
      pheDataId: s.pheDataId,
      branch: rec.branch,
      district: rec.district,
      zone: rec.zone,
      woreda: rec.woreda,
      kebele: rec.kebele,
      cboName: rec.cboName,
      collectionDate: rec.collectionDate,
      governance: s.governance,
      finance: s.finance,
      business: s.business,
      forestManagement: s.forestManagement,
      womenEmpowerment: s.womenEmpowerment,
      totalScore: s.totalScore,
      averageScore: Math.round(s.averageScore * 100) / 100,
      rank: s.rank,
      priorities: {
        governance: s.priorityGovernance,
        finance: s.priorityFinance,
        business: s.priorityBusiness,
        forestManagement: s.priorityForest,
        womenEmpowerment: s.priorityWomen,
      },
    };
  });
  // optional sorting
  const sortBy = ['rank', 'totalScore', 'averageScore', 'cboName'].includes(req.query.sortBy) ? req.query.sortBy : 'rank';
  rows.sort((a, b) => {
    const av = typeof a[sortBy] === 'string' ? a[sortBy].localeCompare(b[sortBy]) : a[sortBy] - b[sortBy];
    return req.query.sortDir === 'desc' ? -av : av;
  });
  res.json({ count: rows.length, maxPerCategory: engine.MAX_SCORE_PER_CATEGORY, maxTotal: engine.MAX_TOTAL_SCORE, rows });
};
