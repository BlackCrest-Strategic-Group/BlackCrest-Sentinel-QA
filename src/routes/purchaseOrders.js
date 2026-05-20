const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/poController');
const { requireRole } = require('../middleware/authMiddleware');
const asyncHandler = require('../middleware/asyncHandler');

router.get('/', asyncHandler(ctrl.list));
router.post('/', requireRole('buyer'), asyncHandler(ctrl.create));
router.get('/:id', asyncHandler(ctrl.get));
router.post('/:id/approve', requireRole('manager'), asyncHandler(ctrl.approve));

module.exports = router;
