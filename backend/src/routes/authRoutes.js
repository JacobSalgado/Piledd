const express = require('express');
const rateLimit = require('express-rate-limit');
const { register, login, me, changePassword, logoutAll } = require('../controllers/authController');
// const mfa = require('../controllers/mfaController');
const { requireAuth } = require('../middleware/auth');
const logger = require('../utils/logger');

const router = express.Router();

const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 10,
    skipSuccessfulRequests: true,
    standardHeaders: true,
    legacyHeaders: false,
    handler: (req, res, next, options) => {
        logger.warn('Rate limit exceeded', { ip: req.ip, path: req.originalUrl });
        res.status(options.statusCode).json({message: 'Too many attempts. Please try again later'});
    }
})

router.post('/register', authLimiter, register);
router.post('/login', authLimiter, login);
router.get('/me', requireAuth, me);
router.put('/password', requireAuth, authLimiter, changePassword);
router.post('/logout-all', requireAuth, logoutAll);

module.exports = router;