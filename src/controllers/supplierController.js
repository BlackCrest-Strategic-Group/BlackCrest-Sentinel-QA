const Supplier = require('../models/Supplier');

async function list(req, res) {
  const { status, category } = req.query;
  const filter = { tenantId: req.tenantId };
  if (status) filter.status = status;
  if (category) filter.category = category;
  const suppliers = await Supplier.find(filter).sort({ name: 1 });
  res.json(suppliers);
}

async function create(req, res) {
  const supplier = await Supplier.create({ ...req.body, tenantId: req.tenantId });
  res.status(201).json(supplier);
}

async function get(req, res) {
  const supplier = await Supplier.findOne({ _id: req.params.id, tenantId: req.tenantId });
  if (!supplier) return res.status(404).json({ error: 'Supplier not found' });
  res.json(supplier);
}

async function update(req, res) {
  const supplier = await Supplier.findOneAndUpdate(
    { _id: req.params.id, tenantId: req.tenantId },
    req.body,
    { new: true, runValidators: true }
  );
  if (!supplier) return res.status(404).json({ error: 'Supplier not found' });
  res.json(supplier);
}

async function approve(req, res) {
  const supplier = await Supplier.findOneAndUpdate(
    { _id: req.params.id, tenantId: req.tenantId },
    { status: 'approved', approvedBy: req.user.id, approvedAt: new Date() },
    { new: true }
  );
  if (!supplier) return res.status(404).json({ error: 'Supplier not found' });
  res.json(supplier);
}

async function addCertification(req, res) {
  const supplier = await Supplier.findOne({ _id: req.params.id, tenantId: req.tenantId });
  if (!supplier) return res.status(404).json({ error: 'Supplier not found' });
  supplier.certifications.push(req.body);
  await supplier.save();
  res.json(supplier);
}

module.exports = { list, create, get, update, approve, addCertification };
