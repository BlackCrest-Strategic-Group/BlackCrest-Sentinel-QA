const NonConformance = require('../models/NonConformance');
const ComplianceDocument = require('../models/ComplianceDocument');
const AuditLog = require('../models/AuditLog');
const Counter = require('../models/Counter');
const complianceService = require('../services/complianceService');
const aiService = require('../services/aiService');

async function getAuditLog(req, res) {
  const { resource, startDate, endDate, limit = 100 } = req.query;
  const filter = { tenantId: req.tenantId };
  if (resource) filter.resource = resource;
  if (startDate || endDate) {
    filter.timestamp = {};
    if (startDate) filter.timestamp.$gte = new Date(startDate);
    if (endDate) filter.timestamp.$lte = new Date(endDate);
  }
  const logs = await AuditLog.find(filter).sort({ timestamp: -1 }).limit(Number(limit));
  res.json(logs);
}

async function getKPIs(req, res) {
  const kpis = await complianceService.getKPIs(req.tenantId);
  res.json(kpis);
}

async function getManagementReview(req, res) {
  const review = await complianceService.generateManagementReview(req.tenantId);
  res.json(review);
}

async function getCertificationAlerts(req, res) {
  const days = Number(req.query.days) || 90;
  const alerts = await complianceService.getExpiringCertifications(req.tenantId, days);
  res.json(alerts);
}

async function listNonConformances(req, res) {
  const { status, severity, supplierId } = req.query;
  const filter = { tenantId: req.tenantId };
  if (status) filter.status = status;
  if (severity) filter.severity = severity;
  if (supplierId) filter.supplierId = supplierId;
  const ncs = await NonConformance.find(filter)
    .sort({ createdAt: -1 })
    .populate('supplierId', 'name code')
    .populate('reportedBy', 'email firstName lastName');
  res.json(ncs);
}

async function createNonConformance(req, res) {
  const seq = await Counter.next(`nc:${req.tenantId}`);
  const ncNumber = `NC-${String(seq).padStart(5, '0')}`;
  const nc = await NonConformance.create({ ...req.body, tenantId: req.tenantId, ncNumber, reportedBy: req.user.id });
  res.status(201).json(nc);
}

async function analyzeNonConformance(req, res) {
  const nc = await NonConformance.findOne({ _id: req.params.id, tenantId: req.tenantId })
    .populate('supplierId');
  if (!nc) return res.status(404).json({ error: 'Non-conformance not found' });

  const supplierHistory = await NonConformance.find({
    tenantId: req.tenantId,
    supplierId: nc.supplierId,
    _id: { $ne: nc._id },
  }).sort({ createdAt: -1 }).limit(10);

  const analysis = await aiService.analyzeNonConformanceRootCause(nc, supplierHistory);

  nc.aiRootCauseAnalysis = JSON.stringify(analysis);
  nc.rootCause = analysis.rootCause;
  await nc.save();

  res.json({ nc, analysis });
}

async function listDocuments(req, res) {
  const docs = await ComplianceDocument.find({ tenantId: req.tenantId })
    .sort({ title: 1 })
    .populate('owner', 'email firstName lastName');
  res.json(docs);
}

async function createDocument(req, res) {
  const doc = await ComplianceDocument.create({ ...req.body, tenantId: req.tenantId, owner: req.user.id });
  res.status(201).json(doc);
}

async function approveDocument(req, res) {
  const doc = await ComplianceDocument.findOne({ _id: req.params.id, tenantId: req.tenantId });
  if (!doc) return res.status(404).json({ error: 'Document not found' });

  const vParts = doc.version.split('.');
  vParts[vParts.length - 1] = String(Number(vParts[vParts.length - 1]) + 1);

  doc.changeHistory.push({
    version: doc.version,
    changedBy: req.user.id,
    changedAt: new Date(),
    summary: req.body.changeSummary || 'Approved',
  });
  doc.version = vParts.join('.');
  doc.status = 'approved';
  doc.approvedBy = req.user.id;
  doc.approvedAt = new Date();
  await doc.save();

  res.json(doc);
}

module.exports = {
  getAuditLog, getKPIs, getManagementReview, getCertificationAlerts,
  listNonConformances, createNonConformance, analyzeNonConformance,
  listDocuments, createDocument, approveDocument,
};
