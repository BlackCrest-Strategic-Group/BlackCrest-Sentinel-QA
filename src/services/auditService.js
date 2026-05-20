const AuditLog = require('../models/AuditLog');

async function log({ tenantId, userId, userEmail, action, resource, resourceId, details, req, outcome = 'success' }) {
  try {
    await AuditLog.create({
      tenantId,
      userId,
      userEmail,
      action,
      resource,
      resourceId: resourceId ? String(resourceId) : undefined,
      details,
      ipAddress: req?.ip,
      userAgent: req?.get('user-agent'),
      outcome,
    });
  } catch (err) {
    console.error('Audit log write failed:', err.message);
  }
}

module.exports = { log };
