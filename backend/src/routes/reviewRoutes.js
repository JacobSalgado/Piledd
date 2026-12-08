const express = require('express');
const { requireAuth, requireAdmin } = require('../middleware/auth');
const reviews = require('../controllers/reviewController');

const router = express.Router();

router.get('/', reviews.searchReviews);
router.delete('/:reviewId', requireAuth, requireAdmin, reviews.deleteById);

module.exports = router;