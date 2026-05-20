const jwt = require('jsonwebtoken');
const User = require('../models/User');

const ROLE_HIERARCHY = { viewer: 0, buyer: 1, manager: 2, director: 3, cfo: 4, admin: 5 };

function authenticate(req, res, next) {
  const header = req.headers.authorization;
  if (!header?.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Missing token' });
  }

  try {
    const payload = jwt.verify(header.slice(7), process.env.JWT_SECRET);
    req.user = payload;
    next();
  } catch {
    res.status(401).json({ error: 'Invalid token' });
  }
}

function requireRole(minRole) {
  return (req, res, next) => {
    const userLevel = ROLE_HIERARCHY[req.user?.role] ?? -1;
    const requiredLevel = ROLE_HIERARCHY[minRole] ?? 99;
    if (userLevel < requiredLevel) {
      return res.status(403).json({ error: `Requires ${minRole} role or higher` });
    }
    next();
  };
}

module.exports = { authenticate, requireRole };
