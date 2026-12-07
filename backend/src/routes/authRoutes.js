const express = require('express');
const rateLimit = require('express-rate-limit');
const { auth } = require('../controllers/authController');
// const mfa = require('../controllers/mfaController');
const requireAuth = require('../middleware/auth');
const authLimiter = require('../middleware/rateLimits');

const router = express.Router();

router.post('/register', authLimiter, auth.register);
router.post('/login', authLimiter, auth.login);
router.get('/me', requireAuth, auth.me);
router.put('/password', requireAuth, authLimiter, auth.changePassword);
router.post('/logout-all', requireAuth, auth.logoutAll);

module.exports = router;