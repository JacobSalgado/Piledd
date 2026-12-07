const express = require('express');
const { requireAuth, requireAdmin } = require('../middleware/auth');
const { listActivity, getStats } = require('../controllers/adminController');

const router = express.Router();

router.use(requireAuth, requireAdmin);

router.get('/activity', listActivity);
router.get('/stats', getStats);

module.exports = router;