const logger = require('./logger');

// NEVER put passwords, tokens, or MFA codes in 'details'
function recordActivity(req, action, {userId = req.userId, ...details } = {}) {
    const level = action === 'auth.login_failed' || action === 'auth.locked' ? 'warn' :
    logger[level]('User activity', {action, userId: userId ? String(userId) : null, ip: req.ip, ...details});
}

module.exports = { recordActivity };