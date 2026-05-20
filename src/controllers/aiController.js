const aiService = require('../services/aiService');
const Supplier = require('../models/Supplier');
const NonConformance = require('../models/NonConformance');

async function rfqAssistant(req, res) {
  const result = await aiService.generateRFQ(req.body);
  res.json(result);
}

async function supplierIntelligence(req, res) {
  const supplier = await Supplier.findOne({ _id: req.params.id, tenantId: req.tenantId });
  if (!supplier) return res.status(404).json({ error: 'Supplier not found' });

  const history = await NonConformance.find({ tenantId: req.tenantId, supplierId: supplier._id })
    .sort({ createdAt: -1 })
    .limit(20);

  const result = await aiService.generateSupplierIntelligence(supplier, history);
  res.json({ supplier: { id: supplier._id, name: supplier.name }, intelligence: result });
}

async function tariffImpact(req, res) {
  const result = await aiService.modelTariffImpact(req.body);
  res.json(result);
}

module.exports = { rfqAssistant, supplierIntelligence, tariffImpact };
