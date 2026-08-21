const queryService = require('../services/queryService');
const engine = require('../calculations');
const exportService = require('../services/exportService');
const { audit } = require('../middleware/audit');

/**
 * GET /api/reports/excel - full workbook export (OCATScore + Summary + Chart + ActiveData).
 */
exports.excel = async (req, res) => {
  const records = await queryService.fetchRecords(req.query);
  if (!records.length) return res.status(404).json({ error: 'No records match the filters' });

  const wb = exportService.buildOcatWorkbook(records, { language: req.query.lang === 'om' ? 'om' : 'en' });
  const buffer = exportService.workbookToBuffer(wb);
  await audit(req, 'EXPORT', 'report', null, { type: 'xlsx', records: records.length });

  res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
  res.setHeader('Content-Disposition', `attachment; filename="PHE_OCAT_Report_${Date.now()}.xlsx"`);
  res.send(buffer);
};

/**
 * POST /api/reports/records-excel - export selected records (data table).
 */
exports.recordsExcel = async (req, res) => {
  const ids = Array.isArray(req.body?.ids) ? req.body.ids.map(Number).filter(Boolean) : [];
  const where = ids.length ? { id: { in: ids } } : queryService.buildWhere(req.query);
  const records = await require('../config/prisma').pheData.findMany({ where, include: { ocatScore: true }, orderBy: { id: 'asc' } });
  if (!records.length) return res.status(404).json({ error: 'No records to export' });

  const wb = exportService.buildRecordsWorkbook(records);
  const buffer = exportService.workbookToBuffer(wb);
  await audit(req, 'EXPORT', 'report', null, { type: 'records-xlsx', records: records.length });

  res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
  res.setHeader('Content-Disposition', `attachment; filename="PHE_Records_${Date.now()}.xlsx"`);
  res.send(buffer);
};

/**
 * GET /api/reports/pdf - printable PDF report.
 */
exports.pdf = async (req, res) => {
  const records = await queryService.fetchRecords(req.query);
  if (!records.length) return res.status(404).json({ error: 'No records match the filters' });

  const dashboard = engine.calculateDashboard(records);
  const catSummary = engine.calculateCategorySummary(records);
  const scored = engine.calculateOCATForRecords(records);

  const buffer = await exportService.buildPdfBuffer({
    title: 'PHE CBO Capacity Assessment Report',
    subtitle: [req.query.region, req.query.zone, req.query.woreda].filter(Boolean).join(' / ') || 'All regions',
    dashboard,
    catSummary,
    scored,
    records,
  });
  await audit(req, 'EXPORT', 'report', null, { type: 'pdf', records: records.length });

  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename="PHE_Report_${Date.now()}.pdf"`);
  res.send(buffer);
};

/**
 * GET /api/reports/print - data for the printable HTML view.
 */
exports.printView = async (req, res) => {
  const records = await queryService.fetchRecords(req.query);
  const dashboard = engine.calculateDashboard(records);
  const catSummary = engine.calculateCategorySummary(records);
  const qSummary = engine.calculateQuestionSummary(records);
  const scored = engine.calculateOCATForRecords(records);
  res.json({
    generatedAt: new Date().toISOString(),
    filters: req.query,
    dashboard,
    catSummary,
    questions: qSummary.questions.map((qs, i) => ({ ...qs, text: engine.QUESTIONS[i].en })),
    ocatRows: scored.map((s) => {
      const rec = records.find((r) => r.id === s.pheDataId) || {};
      return {
        cboName: rec.cboName, zone: rec.zone, woreda: rec.woreda,
        governance: s.governance, finance: s.finance, business: s.business,
        forestManagement: s.forestManagement, womenEmpowerment: s.womenEmpowerment,
        totalScore: s.totalScore, averageScore: Math.round(s.averageScore * 100) / 100, rank: s.rank,
      };
    }),
  });
};
