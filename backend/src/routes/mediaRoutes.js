const express = require('express');
const rateLimit = require('express-rate-limit');
const { listMedia, getFeatured, getById, search } = require('../controllers/mediaController');

const router = express.Router();

const searchLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Too many searches. Please slow down.' },
});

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

router.get('/:id/characters', loadMedia, characters.charactersForMedia);

module.exports = router;