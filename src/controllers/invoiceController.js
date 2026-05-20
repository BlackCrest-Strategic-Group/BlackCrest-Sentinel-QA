const Invoice = require('../models/Invoice');
const NonConformance = require('../models/NonConformance');
const aiService = require('../services/aiService');

async function list(req, res) {
  const invoices = await Invoice.find({ tenantId: req.tenantId })
    .sort({ createdAt: -1 })
    .populate('supplierId', 'name code');
  res.json(invoices);
}

async function create(req, res) {
  const invoice = await Invoice.create({ ...req.body, tenantId: req.tenantId });
  res.status(201).json(invoice);
}

async function get(req, res) {
  const invoice = await Invoice.findOne({ _id: req.params.id, tenantId: req.tenantId })
    .populate('supplierId', 'name code');
  if (!invoice) return res.status(404).json({ error: 'Invoice not found' });
  res.json(invoice);
}

async function analyzeAnomalies(req, res) {
  const invoice = await Invoice.findOne({ _id: req.params.id, tenantId: req.tenantId })
    .populate('supplierId');
  if (!invoice) return res.status(404).json({ error: 'Invoice not found' });

  const recentInvoices = await Invoice.find({
    tenantId: req.tenantId,
    supplierId: invoice.supplierId,
    _id: { $ne: invoice._id },
  }).sort({ createdAt: -1 }).limit(10);

  const analysis = await aiService.analyzeInvoiceAnomalies(invoice, recentInvoices);

  invoice.aiAnomalyAnalysis = JSON.stringify(analysis);
  if (analysis.flags?.length) invoice.anomalyFlags = analysis.flags;
  await invoice.save();

  res.json({ invoice, analysis });
}

async function approve(req, res) {
  const invoice = await Invoice.findOneAndUpdate(
    { _id: req.params.id, tenantId: req.tenantId },
    { status: 'approved', approvedBy: req.user.id, approvedAt: new Date() },
    { new: true }
  );
  if (!invoice) return res.status(404).json({ error: 'Invoice not found' });
  res.json(invoice);
}

module.exports = { list, create, get, analyzeAnomalies, approve };
