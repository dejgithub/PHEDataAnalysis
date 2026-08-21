const router = require('express').Router();
const ctrl = require('../controllers/pheController');
const { authenticate, requireRole } = require('../middleware/auth');

router.get('/', authenticate, ctrl.list);
router.get('/:id', authenticate, ctrl.getOne);
router.post('/', authenticate, requireRole('DATA_MANAGER'), ctrl.create);
router.put('/:id', authenticate, requireRole('DATA_MANAGER'), ctrl.update);
router.delete('/:id', authenticate, requireRole('DATA_MANAGER'), ctrl.remove);
router.post('/bulk-delete', authenticate, requireRole('DATA_MANAGER'), ctrl.bulkRemove);

module.exports = router;
