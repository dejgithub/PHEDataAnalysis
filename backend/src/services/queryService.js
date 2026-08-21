/**
 * queryService.js - shared filtered record fetching used by dashboard,
 * summary, reports, OCAT table and exports. Never duplicates calculation
 * logic: it only selects + filters raw rows, then callers run the engine.
 */

const prisma = require('../config/prisma');

function buildWhere(query = {}) {
  const where = {};
  const eq = (field) => {
    const v = query[field];
    if (v) where[field] = Array.isArray(v) ? { in: v } : v;
  };
  ['region', 'zone', 'woreda', 'kebele', 'cboName', 'branch', 'district'].forEach(eq);

  if (query.dateFrom || query.dateTo) {
    where.collectionDate = {};
    if (query.dateFrom) where.collectionDate.gte = new Date(query.dateFrom);
    if (query.dateTo) {
      const to = new Date(query.dateTo);
      to.setHours(23, 59, 59, 999);
      where.collectionDate.lte = to;
    }
  }
  if (query.search) {
    const s = { contains: query.search, mode: 'insensitive' };
    where.OR = [
      { cboName: s },
      { kebele: s },
      { woreda: s },
      { zone: s },
      { district: s },
      { region: s },
      { branch: s },
      { dataCollector: s },
    ];
  }
  return where;
}

async function fetchRecords(query = {}) {
  return prisma.pheData.findMany({ where: buildWhere(query), orderBy: { id: 'asc' } });
}

async function fetchRecordsWithScores(query = {}) {
  return prisma.pheData.findMany({
    where: buildWhere(query),
    orderBy: { id: 'asc' },
    include: { ocatScore: true },
  });
}

async function distinctValues(field) {
  const rows = await prisma.pheData.findMany({
    where: { [field]: { not: null } },
    select: { [field]: true },
    distinct: [field],
    orderBy: { [field]: 'asc' },
  });
  return rows.map((r) => r[field]).filter(Boolean);
}

module.exports = { buildWhere, fetchRecords, fetchRecordsWithScores, distinctValues };
