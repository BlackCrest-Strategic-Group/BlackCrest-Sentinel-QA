const { log } = require('../services/auditService');

function tenantMiddleware(req, res, next) {
  const tenantId = req.headers['x-tenant-id'];
  if (!tenantId) {
    return res.status(400).json({ error: 'x-tenant-id header required' });
  }
  req.tenantId = tenantId;

  // ISO 9001 - intercept all mutating operations for audit trail
  const original = res.json.bind(res);
  res.json = function(body) {
    if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method) && res.statusCode < 400) {
      const resourceParts = req.path.split('/').filter(Boolean);
      const resource = resourceParts[0] || 'unknown';
      const resourceId = body?._id || body?.id || resourceParts[1];

      log({
        tenantId,
        userId: req.user?.id,
        userEmail: req.user?.email,
        action: req.method,
        resource,
        resourceId,
        details: { path: req.path, query: req.query },
        req,
        outcome: 'success',
      });
    }
    return original(body);
  };

  next();
}

module.exports = tenantMiddleware;
