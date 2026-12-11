const mongoose = require('mongoose');

// fixed vocabulary to make logs countable and filterable
const ACTIONS = [
  'REGISTER', 'LOGIN_SUCCESS', 'LOGIN_FAILED', 'PASSWORD_CHANGED', 'LOGOUT_ALL',
  'REVIEW_SAVED', 'REVIEW_DELETED', 'ADMIN_REVIEW_DELETED',
  'FAVORITE_ADDED', 'FAVORITE_REMOVED',
  'MFA_ENABLED', 'MFA_DISABLED', 'MFA_FAILED',
];

const activitySchema = new mongoose.Schema({
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    username: { type: String, default: null },
    action: { type: String, enum: ACTIONS, required: true },
    ip: { type: String, default: null },
    details: { type: Object, default: {} },
    createdAt: { type: Date, default: Date.now },
});

// TIME TO LIVE index, mongoDB will delete entries automatically after 90 days
activitySchema.index({createdAt: 1}, { expireAfterSeconds: 60 * 60 * 24 * 90});

activitySchema.index({ action: 1, createdAt: -1});
activitySchema.index({ username: 1, createdAt: -1});

module.exports = mongoose.model('ActivityLog', activitySchema);
module.exports.ACTIONS = ACTIONS;