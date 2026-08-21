const fs = require('fs');
const path = require('path');
const prisma = require('../config/prisma');
const { parseWorkbook, normalizeRow } = require('../services/excelService');
const engineService = require('../services/engineService');
const { audit } = require('../middleware/audit');

function saveBuffer(buffer, originalName) {
  const dir = process.env.UPLOAD_DIR || 'uploads';
  fs.mkdirSync(dir, { recursive: true });
  const storedName = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}${path.extname(originalName || '.xlsx')}`;
  const full = path.join(dir, storedName);
  fs.writeFileSync(full, buffer);
  return storedName;
}

/**
 * POST /api/upload/preview (multipart: file)
 * Parse + validate only. Returns preview rows and per-row errors.
 */
exports.preview = async (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'No file uploaded (field name: "file")' });

  const parsed = parseWorkbook(req.file.buffer);
  if (!parsed.ok) {
    return res.status(422).json({ error: parsed.reason, rejected: true });
  }

  const results = [];
  const errors = [];
  parsed.rows.slice(1).forEach((rawRow, idx) => {
    if (!rawRow || rawRow.every((c) => c === null || String(c).trim() === '')) return;
    const { record, errors: rowErrors } = normalizeRow(rawRow, parsed.colMap);
    results.push(record);
    if (rowErrors.length) {
      errors.push({ row: idx + 2, errors: rowErrors, cboName: record.cboName });
    }
  });

  res.json({
    sheetName: parsed.sheetName,
    language: parsed.language,
    totalRows: results.length,
    validRows: results.length - errors.length,
    invalidRows: errors.length,
    errors,
    preview: results.slice(0, 25),
  });
};

/**
 * POST /api/upload/confirm (multipart: file)
 * Full import: store raw data -> recalculate everything.
 */
exports.confirm = async (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'No file uploaded (field name: "file")' });

  const parsed = parseWorkbook(req.file.buffer);
  if (!parsed.ok) {
    return res.status(422).json({ error: parsed.reason, rejected: true });
  }

  const records = [];
  const errors = [];
  parsed.rows.slice(1).forEach((rawRow, idx) => {
    if (!rawRow || rawRow.every((c) => c === null || String(c).trim() === '')) return;
    const { record, errors: rowErrors } = normalizeRow(rawRow, parsed.colMap);
    if (rowErrors.length && !record.cboName) {
      errors.push({ row: idx + 2, errors: rowErrors });
      return;
    }
    if (rowErrors.length) errors.push({ row: idx + 2, errors: rowErrors, importedWithWarnings: true });
    records.push(record);
  });

  // skip duplicates by koboUuid
  const uuids = records.map((r) => r.koboUuid).filter(Boolean);
  const existing = uuids.length
    ? await prisma.pheData.findMany({ where: { koboUuid: { in: uuids } }, select: { koboUuid: true } })
    : [];
  const existingSet = new Set(existing.map((e) => e.koboUuid));
  const toInsert = records.filter((r) => !r.koboUuid || !existingSet.has(r.koboUuid));

  const upload = await prisma.upload.create({
    data: {
      originalName: req.file.originalname || 'upload.xlsx',
      storedName: saveBuffer(req.file.buffer, req.file.originalname),
      sizeBytes: req.file.size,
      language: parsed.language,
      recordsTotal: records.length,
      status: 'PENDING',
      uploadedById: req.user.id,
    },
  });

  let imported = 0;
  try {
    await prisma.$transaction(async (tx) => {
      for (let i = 0; i < toInsert.length; i += 100) {
        const chunk = toInsert.slice(i, i + 100).map((r) => ({ ...r, uploadId: upload.id }));
        await tx.pheData.createMany({ data: chunk });
      }
    });
    imported = toInsert.length;
    await engineService.recalculateAll();
    await prisma.upload.update({
      where: { id: upload.id },
      data: {
        recordsImported: imported,
        recordsRejected: records.length - imported,
        status: errors.length ? 'PARTIAL' : 'COMPLETED',
        errors: errors.length ? errors : undefined,
      },
    });
  } catch (e) {
    await prisma.upload.update({ where: { id: upload.id }, data: { status: 'FAILED', errors: [{ error: e.message }] } });
    throw e;
  }

  await audit(req, 'IMPORT', 'upload', upload.id, { imported, total: records.length, file: req.file.originalname });

  res.status(201).json({
    uploadId: upload.id,
    language: parsed.language,
    totalRows: records.length,
    imported,
    duplicatesSkipped: records.length - imported,
    warnings: errors.length,
    message: `Imported ${imported} records. Scores, summary and dashboard recalculated.`,
  });
};

/**
 * GET /api/uploads - import history.
 */
exports.history = async (req, res) => {
  const uploads = await prisma.upload.findMany({
    orderBy: { createdAt: 'desc' },
    take: 50,
    include: { uploadedBy: { select: { name: true } } },
  });
  res.json(uploads.map((u) => ({
    id: u.id,
    originalName: u.originalName,
    sizeBytes: u.sizeBytes,
    language: u.language,
    recordsTotal: u.recordsTotal,
    recordsImported: u.recordsImported,
    recordsRejected: u.recordsRejected,
    status: u.status,
    uploadedBy: u.uploadedBy?.name || null,
    createdAt: u.createdAt,
  })));
};
