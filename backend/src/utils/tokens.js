const jwt = require('jsonwebtoken');

const ALGORITHM = 'HS256';
const API_AUDIENCE = 'api';

// full session token: accepted by requireAuth
function createAccessToken(user) {
  return jwt.sign(
    { id: user._id.toString(), v: user.tokenVersion, typ: 'access' },
    process.env.JWT_SECRET,
    { algorithm: 'HS256', expiresIn: '2h' }
  );
}

function verifyAccessToken(token) {
    return jwt.verify(token, process.env.JWT_SECRET, { algorithms: [ALGORITHM], audience: API_AUDIENCE})
}

module.exports = { createAccessToken, verifyAccessToken };