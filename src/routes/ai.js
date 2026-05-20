const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/aiController');
const { requireRole } = require('../middleware/authMiddleware');
const asyncHandler = require('../middleware/asyncHandler');

router.post('/rfq-assistant', requireRole('buyer'), asyncHandler(ctrl.rfqAssistant));
router.get('/supplier-intelligence/:id', requireRole('buyer'), asyncHandler(ctrl.supplierIntelligence));
router.post('/tariff-impact', requireRole('manager'), asyncHandler(ctrl.tariffImpact));

module.exports = router;
