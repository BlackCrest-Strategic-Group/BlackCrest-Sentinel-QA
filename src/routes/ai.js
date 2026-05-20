const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/aiController');
const { requireRole } = require('../middleware/authMiddleware');

router.post('/rfq-assistant', requireRole('buyer'), ctrl.rfqAssistant);
router.get('/supplier-intelligence/:id', requireRole('buyer'), ctrl.supplierIntelligence);
router.post('/tariff-impact', requireRole('manager'), ctrl.tariffImpact);

module.exports = router;
