const router = require('express').Router();
const ctrl = require('../controllers/calculateController');
const usersCtrl = require('../controllers/userController');
const { authenticate, requireRole } = require('../middleware/auth');

// POST /api/calculate - manual full recalculation
router.post('/calculate', authenticate, requireRole('DATA_MANAGER'), ctrl.recalculate);

// Users & audit (admin)
router.get('/users', authenticate, requireRole(), usersCtrl.list);
router.post('/users', authenticate, requireRole(), usersCtrl.create);
router.put('/users/:id', authenticate, requireRole(), usersCtrl.update);
router.delete('/users/:id', authenticate, requireRole(), usersCtrl.remove);
router.get('/audit', authenticate, requireRole(), usersCtrl.auditLogs);

module.exports = router;
