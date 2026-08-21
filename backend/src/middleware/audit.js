const prisma = require('../config/prisma');

/**
 * Audit trail helper - fire and forget, never blocks the request.
 */
async function audit(req, action, entity, entityId = null, details = null) {
  try {
    await prisma.auditLog.create({
      data: {
        userId: req.user ? req.user.id : null,
        action,
        entity,
        entityId: entityId != null ? String(entityId) : null,
        details: details ? JSON.parse(JSON.stringify(details)) : undefined,
        ip: req.ip,
      },
    });
  } catch (e) {
    console.error('[audit] failed:', e.message);
  }
}

module.exports = { audit };
