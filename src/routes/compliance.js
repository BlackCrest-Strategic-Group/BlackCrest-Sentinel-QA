const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/complianceController');
const { requireRole } = require('../middleware/authMiddleware');
const asyncHandler = require('../middleware/asyncHandler');

router.get('/audit-log', requireRole('manager'), asyncHandler(ctrl.getAuditLog));
router.get('/kpis', asyncHandler(ctrl.getKPIs));
router.get('/management-review', requireRole('manager'), asyncHandler(ctrl.getManagementReview));
router.get('/certification-alerts', asyncHandler(ctrl.getCertificationAlerts));

router.get('/non-conformances', asyncHandler(ctrl.listNonConformances));
router.post('/non-conformances', requireRole('buyer'), asyncHandler(ctrl.createNonConformance));
router.post('/non-conformances/:id/analyze', requireRole('buyer'), asyncHandler(ctrl.analyzeNonConformance));

router.get('/documents', asyncHandler(ctrl.listDocuments));
router.post('/documents', requireRole('manager'), asyncHandler(ctrl.createDocument));
router.post('/documents/:id/approve', requireRole('director'), asyncHandler(ctrl.approveDocument));

module.exports = router;
