const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Tenant = require('../models/Tenant');
const { log } = require('../services/auditService');

async function register(req, res) {
  const { tenantName, tenantSlug, email, password, firstName, lastName } = req.body;

  let tenant = await Tenant.findOne({ slug: tenantSlug });
  if (!tenant) {
    tenant = await Tenant.create({ name: tenantName, slug: tenantSlug });
  }

  const passwordHash = await User.hashPassword(password);
  const user = await User.create({
    tenantId: tenant._id,
    email,
    passwordHash,
    firstName,
    lastName,
    role: 'admin',
  });

  const token = jwt.sign(
    { id: user._id, tenantId: tenant._id, email, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: '8h' }
  );

  res.status(201).json({ token, user: { id: user._id, email, role: user.role, tenantId: tenant._id } });
}

async function login(req, res) {
  const { email, password, tenantSlug } = req.body;

  const tenant = await Tenant.findOne({ slug: tenantSlug });
  if (!tenant) return res.status(401).json({ error: 'Invalid credentials' });

  const user = await User.findOne({ tenantId: tenant._id, email, isActive: true });
  if (!user) return res.status(401).json({ error: 'Invalid credentials' });

  if (user.lockedUntil && user.lockedUntil > new Date()) {
    return res.status(401).json({ error: 'Account locked. Try again later.' });
  }

  const valid = await user.comparePassword(password);
  if (!valid) {
    user.failedLoginAttempts += 1;
    if (user.failedLoginAttempts >= 5) {
      user.lockedUntil = new Date(Date.now() + 15 * 60 * 1000);
    }
    await user.save();
    await log({ tenantId: tenant._id, userId: user._id, userEmail: email, action: 'LOGIN', resource: 'auth', outcome: 'failure', req });
    return res.status(401).json({ error: 'Invalid credentials' });
  }

  user.failedLoginAttempts = 0;
  user.lockedUntil = undefined;
  user.lastLogin = new Date();
  await user.save();

  const token = jwt.sign(
    { id: user._id, tenantId: tenant._id, email, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: '8h' }
  );

  await log({ tenantId: tenant._id, userId: user._id, userEmail: email, action: 'LOGIN', resource: 'auth', outcome: 'success', req });

  res.json({ token, user: { id: user._id, email, role: user.role, tenantId: tenant._id } });
}

module.exports = { register, login };
