const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/supplierController');
const { requireRole } = require('../middleware/authMiddleware');
const asyncHandler = require('../middleware/asyncHandler');

router.get('/', asyncHandler(ctrl.list));
router.post('/', requireRole('buyer'), asyncHandler(ctrl.create));
router.get('/:id', asyncHandler(ctrl.get));
router.put('/:id', requireRole('buyer'), asyncHandler(ctrl.update));
router.post('/:id/approve', requireRole('director'), asyncHandler(ctrl.approve));
router.post('/:id/certifications', requireRole('buyer'), asyncHandler(ctrl.addCertification));

module.exports = router;
