const router = require('express').Router();
const ctrl = require('../controllers/uploadController');
const { authenticate, requireRole } = require('../middleware/auth');

router.post('/preview', authenticate, requireRole('DATA_MANAGER'), ctrl.preview);
router.post('/confirm', authenticate, requireRole('DATA_MANAGER'), ctrl.confirm);
router.get('/', authenticate, ctrl.history);

module.exports = router;
