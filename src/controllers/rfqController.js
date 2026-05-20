const RFQ = require('../models/RFQ');
const Counter = require('../models/Counter');

async function list(req, res) {
  const rfqs = await RFQ.find({ tenantId: req.tenantId }).sort({ createdAt: -1 }).populate('createdBy', 'email firstName lastName');
  res.json(rfqs);
}

async function create(req, res) {
  const seq = await Counter.next(`rfq:${req.tenantId}`);
  const rfqNumber = `RFQ-${String(seq).padStart(5, '0')}`;
  const rfq = await RFQ.create({ ...req.body, tenantId: req.tenantId, rfqNumber, createdBy: req.user.id });
  res.status(201).json(rfq);
}

async function get(req, res) {
  const rfq = await RFQ.findOne({ _id: req.params.id, tenantId: req.tenantId })
    .populate('createdBy', 'email firstName lastName')
    .populate('invitedSuppliers', 'name code country');
  if (!rfq) return res.status(404).json({ error: 'RFQ not found' });
  res.json(rfq);
}

async function update(req, res) {
  const rfq = await RFQ.findOneAndUpdate(
    { _id: req.params.id, tenantId: req.tenantId },
    req.body,
    { new: true, runValidators: true }
  );
  if (!rfq) return res.status(404).json({ error: 'RFQ not found' });
  res.json(rfq);
}

async function approve(req, res) {
  const rfq = await RFQ.findOneAndUpdate(
    { _id: req.params.id, tenantId: req.tenantId },
    { status: 'issued', approvedBy: req.user.id, approvedAt: new Date() },
    { new: true }
  );
  if (!rfq) return res.status(404).json({ error: 'RFQ not found' });
  res.json(rfq);
}

module.exports = { list, create, get, update, approve };
