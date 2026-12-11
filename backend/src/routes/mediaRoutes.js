const express = require('express');
const { listMedia, getFeatured, getById } = require('../controllers/mediaController');

const { searchLimiter } = require('../middleware/rateLimits');

const router = express.Router();

const { requireAuth } = require('../middleware/auth');
const loadMedia = require('../middleware/loadMedia');
const reviews = require('../controllers/reviewController');
const characters = require('../controllers/characterController');

router.get('/', listMedia);
router.get('/featured', getFeatured);
router.get('/search', searchLimiter, search);
router.get('/:id', getById);

router.get('/:id/reviews', loadMedia, reviews.listForMedia);
router.get('/:id/reviews/me', requireAuth, loadMedia, reviews.getMine);
router.put('/:id/reviews/me', requireAuth, loadMedia, reviews.saveMine);
router.delete('/:id/reviews/me', requireAuth, loadMedia, reviews.deleteMine);

module.exports = router;