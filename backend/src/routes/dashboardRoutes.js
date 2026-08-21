const router = require('express').Router();
const ctrl = require('../controllers/dashboardController');
const { authenticate } = require('../middleware/auth');

router.get('/dashboard', authenticate, ctrl.dashboard);
router.get('/summary', authenticate, ctrl.summary);
router.get('/ocat', authenticate, ctrl.ocat);

module.exports = router;
