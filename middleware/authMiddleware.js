const { verifyAccessToken } = require('../utils/tokens');

function verifyToken(req, res, next) {
  const authHeader = req.headers['authorization'] || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.substring(7) : null;
  if (!token) {
    return res.status(401).json({ message: 'Authorization token missing' });
  }
  try {
    const decoded = verifyAccessToken(token);
    req.user = decoded;
    return next();
  } catch (error) {
    return res.status(401).json({ message: 'Invalid or expired token' });
  }
}

function rejectUsername(req, res, next) {
  if (typeof req.body === 'object' && req.body && 'username' in req.body) {
    return res.status(400).json({ message: 'Username is not allowed. Use email only.' });
  }
  return next();
}

module.exports = { verifyToken, rejectUsername };


