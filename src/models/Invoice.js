const mongoose = require('mongoose');

const invoiceSchema = new mongoose.Schema({
  tenantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant', required: true },
  invoiceNumber: { type: String, required: true },
  supplierId: { type: mongoose.Schema.Types.ObjectId, ref: 'Supplier', required: true },
  poId: { type: mongoose.Schema.Types.ObjectId, ref: 'PurchaseOrder' },
  amount: Number,
  currency: { type: String, default: 'USD' },
  invoiceDate: Date,
  dueDate: Date,
  lineItems: [mongoose.Schema.Types.Mixed],
  threeWayMatchStatus: {
    type: String,
    enum: ['pending', 'matched', 'discrepancy', 'approved'],
    default: 'pending'
  },
  anomalyFlags: [String],
  aiAnomalyAnalysis: String,
  status: {
    type: String,
    enum: ['received', 'under_review', 'approved', 'rejected', 'paid'],
    default: 'received'
  },
  approvedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  approvedAt: Date,
  paidAt: Date,
}, { timestamps: true });

invoiceSchema.index({ tenantId: 1, invoiceNumber: 1 }, { unique: true });

module.exports = mongoose.model('Invoice', invoiceSchema);
