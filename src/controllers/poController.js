const PurchaseOrder = require('../models/PurchaseOrder');
const Counter = require('../models/Counter');

async function list(req, res) {
  const { status, supplierId } = req.query;
  const filter = { tenantId: req.tenantId };
  if (status) filter.status = status;
  if (supplierId) filter.supplierId = supplierId;
  const pos = await PurchaseOrder.find(filter).sort({ createdAt: -1 }).populate('supplierId', 'name code');
  res.json(pos);
}

async function create(req, res) {
  const seq = await Counter.next(`po:${req.tenantId}`);
  const poNumber = `PO-${String(seq).padStart(5, '0')}`;
  const po = await PurchaseOrder.create({ ...req.body, tenantId: req.tenantId, poNumber, createdBy: req.user.id });
  res.status(201).json(po);
}

async function get(req, res) {
  const po = await PurchaseOrder.findOne({ _id: req.params.id, tenantId: req.tenantId })
    .populate('supplierId', 'name code country')
    .populate('createdBy', 'email firstName lastName');
  if (!po) return res.status(404).json({ error: 'PO not found' });
  res.json(po);
}

async function approve(req, res) {
  const po = await PurchaseOrder.findOneAndUpdate(
    { _id: req.params.id, tenantId: req.tenantId },
    { status: 'approved', approvedBy: req.user.id, approvedAt: new Date() },
    { new: true }
  );
  if (!po) return res.status(404).json({ error: 'PO not found' });
  res.json(po);
}

module.exports = { list, create, get, approve };
