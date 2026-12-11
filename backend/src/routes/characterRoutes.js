const express = require('express');
const rateLimit = require('express-rate-limit');
const { searchCharacters } = require('../controllers/characterController');
const { getGlobalTop } = require('../controllers/favoriteController');

const router = express.Router();

const searchLimiter = rateLimit({
    windowMs: 60 * 1000,
    limit: 30,
    standardHeaders: true,
    legacyHeaders: false,
    message: { message: 'Too many searches. Please slow down'},
});

router.get('/top', getGlobalTop);
router.get('/search', searchLimiter, searchCharacters);

module.exports = router;