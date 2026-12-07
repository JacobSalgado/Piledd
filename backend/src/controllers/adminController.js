const ActivityLog = require('../models/ActivityLog');
const User = require('../models/User');

// GET
exports.listActivity = async (req, res) => {
    const { action, username } = req.query;
    const filter = {};

    // Allowlist
    if (typeof action === 'string' && ActivityLog.ACTIONS.includes(action)) {
        filter.action = action;
    }
    if (typeof username === 'string' && username.trim()) {
        filter.username = username.trim().toLowerCase();
    }

    const entries = await ActivityLog.find(filter).sort({ createdAt: -1}).limit(100).lean();
    res.json({entries, actions: ActivityLog.ACTIONS});
};

// GET /api/admin/stats
exports.getStats = async (req, res) => {
  const since = new Date(Date.now() - 24 * 60 * 60 * 1000);

  // Promise.all runs the three queries at the same time instead of one after another
  const [userCount, last24h, topFailedIps] = await Promise.all([
    User.countDocuments(),
    ActivityLog.aggregate([
      { $match: { createdAt: { $gte: since } } },
      { $group: { _id: '$action', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]),
    ActivityLog.aggregate([
      { $match: { action: 'LOGIN_FAILED', createdAt: { $gte: since } } },
      { $group: { _id: '$ip', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 5 },
    ]),
  ]);

  res.json({ userCount, last24h, topFailedIps });
};