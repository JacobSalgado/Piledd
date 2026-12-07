const rateLimit = require('express-rate-limit');
const logger = require('../utils/logger');

function limiter({ windowMs, limit, message, skipSuccessfulRequests = false}) {
    return rateLimit({
        windowMs,
        limit,
        skipSuccessfulRequests,
        standardHeaders: true,
        legacyHeaders: false,
        handler: (req, res, next, options) => {
            logger.warn('Rate limit exceeded', { ip: req.ip, path: req.originalUrl});
            res.status(options.statusCode).json({message});
        },
    });
}

// every /api request there is a ceiling so no single client can hog the server
const apiLimiter = limiter({ windowMs: 60 * 1000, limit: 120, message: 'TOO MANY REQUESTS. Please slow down'});

// login, register, MFA, password change: only FAILED attempts count
const authLimiter = limiter({
    windowMs: 15 * 60 * 1000,
    limit: 10,
    skipSuccessfulRequests: true,
    message: 'Too many attempts. Please try again later.',
});

// anything that calls an external API
const searchLimiter = limiter({ windowMs: 60 * 1000, limit: 30, message: 'Too many searches. Please slow down.'});

module.exports = { apiLimiter, authLimiter, searchLimiter };