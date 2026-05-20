const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/rfqController');
const { requireRole } = require('../middleware/authMiddleware');

router.get('/', ctrl.list);
router.post('/', requireRole('buyer'), ctrl.create);
router.get('/:id', ctrl.get);
router.put('/:id', requireRole('buyer'), ctrl.update);
router.post('/:id/approve', requireRole('manager'), ctrl.approve);

module.exports = router;
