const mongoose = require('mongoose');

const correctiveActionSchema = new mongoose.Schema({
  description: String,
  responsibleUser: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  dueDate: Date,
  completedAt: Date,
  status: { type: String, enum: ['open', 'in_progress', 'completed', 'verified'], default: 'open' },
  verifiedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
});

const nonConformanceSchema = new mongoose.Schema({
  tenantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant', required: true },
  ncNumber: { type: String, required: true },
  supplierId: { type: mongoose.Schema.Types.ObjectId, ref: 'Supplier' },
  poId: { type: mongoose.Schema.Types.ObjectId, ref: 'PurchaseOrder' },
  invoiceId: { type: mongoose.Schema.Types.ObjectId, ref: 'Invoice' },
  type: {
    type: String,
    enum: ['quality', 'delivery', 'documentation', 'pricing', 'compliance', 'other'],
    required: true
  },
  severity: { type: String, enum: ['low', 'medium', 'high', 'critical'], default: 'medium' },
  description: { type: String, required: true },
  affectedQuantity: Number,
  estimatedCostImpact: Number,
  astmStandard: String,
  rootCause: String,
  aiRootCauseAnalysis: String,
  correctiveActions: [correctiveActionSchema],
  status: {
    type: String,
    enum: ['open', 'under_investigation', 'corrective_action', 'verification', 'closed'],
    default: 'open'
  },
  reportedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  closedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  closedAt: Date,
}, { timestamps: true });

nonConformanceSchema.index({ tenantId: 1, ncNumber: 1 }, { unique: true });

module.exports = mongoose.model('NonConformance', nonConformanceSchema);
