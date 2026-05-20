const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/poController');
const { requireRole } = require('../middleware/authMiddleware');

router.get('/', ctrl.list);
router.post('/', requireRole('buyer'), ctrl.create);
router.get('/:id', ctrl.get);
router.post('/:id/approve', requireRole('manager'), ctrl.approve);

module.exports = router;
