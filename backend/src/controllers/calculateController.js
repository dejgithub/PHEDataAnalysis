const engineService = require('../services/engineService');
const { audit } = require('../middleware/audit');

/**
 * POST /api/calculate - force a full recalculation of scores, ranks,
 * summaries and dashboard aggregates. Called automatically after every
 * mutation; exposed for manual re-runs and the STRICT_EXCEL_MODE toggle.
 */
exports.recalculate = async (req, res) => {
  const result = await engineService.recalculateAll();
  await audit(req, 'RECALCULATE', 'engine', null, result);
  res.json({ ...result, message: 'Calculation engine executed: ActiveData -> OCAT -> Summary refreshed.' });
};
