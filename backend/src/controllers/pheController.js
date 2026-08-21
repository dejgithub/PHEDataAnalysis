const prisma = require('../config/prisma');
const { audit } = require('../middleware/audit');

const PUBLIC_FIELDS = {
  id: true, region: true, branch: true, district: true, zone: true, woreda: true, kebele: true,
  cboName: true, establishmentYear: true, cboAge: true, forestAreaHa: true, totalMembers: true,
  maleMembers: true, femaleMembers: true, collectionDate: true, latitude: true, longitude: true,
  dataCollector: true, uploadId: true, createdAt: true,
};

/**
 * GET /api/filters - distinct values for the filter bar.
 */
exports.filters = async (req, res) => {
  const [regions, zones, woredas, kebeles, cbos, branches] = await Promise.all([
    require('../services/queryService').distinctValues('region'),
    require('../services/queryService').distinctValues('zone'),
    require('../services/queryService').distinctValues('woreda'),
    require('../services/queryService').distinctValues('kebele'),
    require('../services/queryService').distinctValues('cboName'),
    require('../services/queryService').distinctValues('branch'),
  ]);
  res.json({ regions, zones, woredas, kebeles, cbos, branches });
};

/**
 * GET /api/phe - paginated, filterable, sortable table.
 */
exports.list = async (req, res) => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const pageSize = Math.min(200, Math.max(1, Number(req.query.pageSize) || 25));
  const where = require('../services/queryService').buildWhere(req.query);

  const sortField = ['id', 'cboName', 'region', 'zone', 'woreda', 'kebele', 'collectionDate', 'totalMembers', 'createdAt']
    .includes(req.query.sortBy) ? req.query.sortBy : 'id';
  const sortOrder = req.query.sortDir === 'desc' ? 'desc' : 'asc';

  const [total, rows] = await Promise.all([
    prisma.pheData.count({ where }),
    prisma.pheData.findMany({
      where,
      select: PUBLIC_FIELDS,
      orderBy: { [sortField]: sortOrder },
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
  ]);

  // attach scores for the current page
  const scores = await prisma.ocatScore.findMany({
    where: { pheDataId: { in: rows.map((r) => r.id) } },
  });
  const scoreMap = new Map(scores.map((s) => [s.pheDataId, s]));

  res.json({
    total,
    page,
    pageSize,
    rows: rows.map((r) => ({ ...r, ocatScore: scoreMap.get(r.id) || null })),
  });
};

/**
 * GET /api/phe/:id
 */
exports.getOne = async (req, res) => {
  const rec = await prisma.pheData.findUnique({ where: { id: Number(req.params.id) }, include: { ocatScore: true } });
  if (!rec) return res.status(404).json({ error: 'Record not found' });
  res.json(rec);
};

function pickRecordFields(body) {
  const out = {};
  const textFields = ['region', 'branch', 'district', 'zone', 'woreda', 'kebele', 'cboName', 'dataCollector'];
  const numFields = ['establishmentYear', 'cboAge', 'forestAreaHa', 'totalMembers', 'maleMembers', 'femaleMembers', 'latitude', 'longitude', 'altitude', 'gpsPrecision'];
  const dateFields = ['start', 'end', 'collectionDate', 'submissionTime'];
  textFields.forEach((f) => { if (body[f] !== undefined) out[f] = body[f] === null ? null : String(body[f]).trim() || null; });
  numFields.forEach((f) => { if (body[f] !== undefined && body[f] !== '') out[f] = body[f] === null ? null : Number(body[f]); });
  dateFields.forEach((f) => { if (body[f]) out[f] = new Date(body[f]); });
  for (let q = 1; q <= 50; q++) {
    const key = `q${q}`;
    if (body[key] !== undefined) out[key] = body[key] === null || body[key] === '' ? null : String(body[key]);
  }
  return out;
}

/**
 * POST /api/phe - manual record creation.
 */
exports.create = async (req, res) => {
  const data = pickRecordFields(req.body);
  if (!data.cboName && !data.kebele) return res.status(400).json({ error: 'cboName or kebele is required' });
  const rec = await prisma.pheData.create({ data });
  await require('../services/engineService').recalculateAll();
  await audit(req, 'CREATE', 'phe_data', rec.id);
  res.status(201).json(rec);
};

/**
 * PUT /api/phe/:id
 */
exports.update = async (req, res) => {
  const id = Number(req.params.id);
  const existing = await prisma.pheData.findUnique({ where: { id } });
  if (!existing) return res.status(404).json({ error: 'Record not found' });

  const data = pickRecordFields(req.body);
  const rec = await prisma.pheData.update({ where: { id }, data });
  await require('../services/engineService').recalculateAll();
  await audit(req, 'UPDATE', 'phe_data', id, { fields: Object.keys(data) });
  res.json(rec);
};

/**
 * DELETE /api/phe/:id
 */
exports.remove = async (req, res) => {
  const id = Number(req.params.id);
  const existing = await prisma.pheData.findUnique({ where: { id } });
  if (!existing) return res.status(404).json({ error: 'Record not found' });
  await prisma.pheData.delete({ where: { id } });
  await require('../services/engineService').recalculateAll();
  await audit(req, 'DELETE', 'phe_data', id, { cboName: existing.cboName });
  res.json({ deleted: id });
};

/**
 * POST /api/phe/bulk-delete
 */
exports.bulkRemove = async (req, res) => {
  const ids = Array.isArray(req.body?.ids) ? req.body.ids.map(Number).filter(Boolean) : [];
  if (!ids.length) return res.status(400).json({ error: 'ids[] required' });
  const result = await prisma.pheData.deleteMany({ where: { id: { in: ids } } });
  await require('../services/engineService').recalculateAll();
  await audit(req, 'DELETE', 'phe_data', null, { count: result.count });
  res.json({ deleted: result.count });
};
