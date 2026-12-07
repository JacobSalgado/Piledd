const User = require('../models/User');
const { verifyAccessToken } = require('../utils/tokens');

const SESSION_EXPIRED = { message: 'Session expired. Please log in again'};

async function requireAuth(req, res, next) {
    const [scheme, token] = (req.headers.authorization || '').split(' ');
    if (scheme !== 'Bearer' || !token) {
        return res.status(401).json({message: 'Not authenticated'});
    }

    let payload;
    try {
        payload = verifyAccessToken(token); // checks signature, expiry, algorithm, audience
    } catch {
        return res.status(401).json({SESSION_EXPIRED});
    }

    // look the user up so deleted users
    const user = await User.findById(payload.id);
    if (!user || user.tokenVersion !== payload.v) {
        return res.status(401).json(SESSION_EXPIRED);
    }

    req.user = user;
    req.userId = user._id.toString();
    next();
}

// use AFTER requireAuth
function requireAdmin(req, res, next) {
  if (req.user?.role !== 'admin') {
    return res.status(403).json({ message: 'Admin access required.' });
  }
  next();
}
module.exports = {requireAuth, requireAdmin};