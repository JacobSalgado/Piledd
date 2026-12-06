const express = require('express');
const rateLimit = require('express-rate-limit');
const { auth } = require('../controllers/authController');
// const mfa = require('../controllers/mfaController');
const requireAuth = require('../middleware/auth');
const logger = require('../utils/logger');

const router = express.Router();

router.post('/register', authLimiter, register);
router.post('/login', authLimiter, login);
router.get('/me', requireAuth, me);
router.put('/password', requireAuth, authLimiter, auth.changePassword);
router.post('/logout-all', requireAuth, auth.logoutAll);

module.exports = router;