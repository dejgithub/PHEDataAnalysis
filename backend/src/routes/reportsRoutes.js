const router = require('express').Router();
const ctrl = require('../controllers/reportsController');
const { authenticate, requireRole } = require('../middleware/auth');

router.get('/excel', authenticate, ctrl.excel);
router.get('/pdf', authenticate, ctrl.pdf);
router.get('/print', authenticate, ctrl.printView);
router.post('/records-excel', authenticate, requireRole('DATA_MANAGER'), ctrl.recordsExcel);

module.exports = router;
