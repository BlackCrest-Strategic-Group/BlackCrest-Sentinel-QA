const mongoose = require('mongoose');

const rfqLineSchema = new mongoose.Schema({
  lineNumber: Number,
  description: String,
  quantity: Number,
  unit: String,
  technicalSpecs: String,
  astmStandards: [String],
  targetPrice: Number,
});

const rfqSchema = new mongoose.Schema({
  tenantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant', required: true },
  rfqNumber: { type: String, required: true },
  title: String,
  lines: [rfqLineSchema],
  invitedSuppliers: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Supplier' }],
  dueDate: Date,
  status: {
    type: String,
    enum: ['draft', 'issued', 'under_review', 'awarded', 'cancelled'],
    default: 'draft'
  },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  approvedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  approvedAt: Date,
  aiAnalysis: String,
  aiOptions: mongoose.Schema.Types.Mixed,
}, { timestamps: true });

rfqSchema.index({ tenantId: 1, rfqNumber: 1 }, { unique: true });

module.exports = mongoose.model('RFQ', rfqSchema);
