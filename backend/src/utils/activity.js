const { Activity } = require('react');
const ActivityLog = require('../models/ActivityLog');
const logger = require('./logger');

function logActivity(req, action, { user = null, username = null, details = {}} = {}) {
    const entry = {
        user: user?._id ?? null,
        username: user?.username ?? username,
        action,
        ip: req.ip,
        details,
    };

    const level = action.endsWith('_FAILED') ? 'warn' : 'info';
    logger[level]('User activity', { ...entry, user: entry.user?.toString() ?? null});

    ActivityLog.create(entry).catch((err) => {
        logger.error('Failed to save activity log', {action, error: err.message});
    });
}

module.exports = logActivity;