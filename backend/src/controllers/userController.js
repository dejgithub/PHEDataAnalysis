const bcrypt = require('bcryptjs');
const prisma = require('../config/prisma');
const { ROLES } = require('../middleware/auth');
const { audit } = require('../middleware/audit');

/**
 * GET /api/users (admin)
 */
exports.list = async (req, res) => {
  const users = await prisma.user.findMany({
    select: { id: true, name: true, email: true, role: true, language: true, isActive: true, createdAt: true },
    orderBy: { id: 'asc' },
  });
  res.json(users);
};

/**
 * POST /api/users (admin)
 */
exports.create = async (req, res) => {
  const { name, email, password, role, language } = req.body || {};
  if (!name || !email || !password) return res.status(400).json({ error: 'name, email and password are required' });
  if (!ROLES.includes(role)) return res.status(400).json({ error: `role must be one of ${ROLES.join(', ')}` });
  if (String(password).length < 6) return res.status(400).json({ error: 'password must be at least 6 characters' });

  const exists = await prisma.user.findUnique({ where: { email: String(email).toLowerCase().trim() } });
  if (exists) return res.status(409).json({ error: 'A user with this email already exists' });

  const user = await prisma.user.create({
    data: {
      name: String(name).trim(),
      email: String(email).toLowerCase().trim(),
      passwordHash: await bcrypt.hash(String(password), 10),
      role,
      language: ['en', 'om'].includes(language) ? language : 'en',
    },
  });
  await audit(req, 'CREATE', 'user', user.id, { email: user.email, role });
  res.status(201).json({ id: user.id, name: user.name, email: user.email, role: user.role, isActive: user.isActive });
};

/**
 * PUT /api/users/:id (admin)
 */
exports.update = async (req, res) => {
  const id = Number(req.params.id);
  const data = {};
  if (req.body.name !== undefined) data.name = String(req.body.name).trim();
  if (req.body.role !== undefined) {
    if (!ROLES.includes(req.body.role)) return res.status(400).json({ error: 'invalid role' });
    data.role = req.body.role;
  }
  if (req.body.language !== undefined && ['en', 'om'].includes(req.body.language)) data.language = req.body.language;
  if (req.body.isActive !== undefined) data.isActive = Boolean(req.body.isActive);
  if (req.body.password) {
    if (String(req.body.password).length < 6) return res.status(400).json({ error: 'password must be at least 6 characters' });
    data.passwordHash = await bcrypt.hash(String(req.body.password), 10);
  }

  if (id === req.user.id && data.isActive === false) {
    return res.status(400).json({ error: 'You cannot deactivate your own account' });
  }

  const user = await prisma.user.update({ where: { id }, data });
  await audit(req, 'UPDATE', 'user', id, { fields: Object.keys(data) });
  res.json({ id: user.id, name: user.name, email: user.email, role: user.role, isActive: user.isActive });
};

/**
 * DELETE /api/users/:id (admin)
 */
exports.remove = async (req, res) => {
  const id = Number(req.params.id);
  if (id === req.user.id) return res.status(400).json({ error: 'You cannot delete your own account' });
  await prisma.user.delete({ where: { id } });
  await audit(req, 'DELETE', 'user', id);
  res.json({ deleted: id });
};

/**
 * GET /api/audit (admin)
 */
exports.auditLogs = async (req, res) => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const pageSize = Math.min(100, Number(req.query.pageSize) || 30);
  const [total, logs] = await Promise.all([
    prisma.auditLog.count(),
    prisma.auditLog.findMany({
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * pageSize,
      take: pageSize,
      include: { user: { select: { name: true, email: true } } },
    }),
  ]);
  res.json({
    total,
    page,
    pageSize,
    rows: logs.map((l) => ({
      id: l.id, action: l.action, entity: l.entity, entityId: l.entityId,
      details: l.details, ip: l.ip, createdAt: l.createdAt,
      userName: l.user?.name || null,
    })),
  });
};
