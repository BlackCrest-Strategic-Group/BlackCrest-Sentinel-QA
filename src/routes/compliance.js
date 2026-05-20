const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/complianceController');
const { requireRole } = require('../middleware/authMiddleware');

router.get('/audit-log', requireRole('manager'), ctrl.getAuditLog);
router.get('/kpis', ctrl.getKPIs);
router.get('/management-review', requireRole('manager'), ctrl.getManagementReview);
router.get('/certification-alerts', ctrl.getCertificationAlerts);

router.get('/non-conformances', ctrl.listNonConformances);
router.post('/non-conformances', requireRole('buyer'), ctrl.createNonConformance);
router.post('/non-conformances/:id/analyze', requireRole('buyer'), ctrl.analyzeNonConformance);

router.get('/documents', ctrl.listDocuments);
router.post('/documents', requireRole('manager'), ctrl.createDocument);
router.post('/documents/:id/approve', requireRole('director'), ctrl.approveDocument);

module.exports = router;
