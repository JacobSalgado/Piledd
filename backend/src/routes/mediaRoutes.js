const express = require('express');
const { listMedia, getFeatured, getById } = require('../controllers/mediaController');

const { searchLimiter } = require('../middleware/rateLimits');

const router = express.Router();

router.get('/', listMedia);
router.get('/featured', getFeatured);
router.get('/search', searchLimiter, search);
router.get('/:id', getById);

module.exports = router;