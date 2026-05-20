const mongoose = require('mongoose');

const poLineSchema = new mongoose.Schema({
  lineNumber: Number,
  description: String,
  quantity: Number,
  unit: String,
  unitPrice: Number,
  totalPrice: Number,
  astmStandards: [String],
  deliveryDate: Date,
});

const purchaseOrderSchema = new mongoose.Schema({
  tenantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant', required: true },
  poNumber: { type: String, required: true },
  supplierId: { type: mongoose.Schema.Types.ObjectId, ref: 'Supplier', required: true },
  rfqId: { type: mongoose.Schema.Types.ObjectId, ref: 'RFQ' },
  lines: [poLineSchema],
  totalAmount: Number,
  currency: { type: String, default: 'USD' },
  paymentTerms: String,
  deliveryAddress: String,
  status: {
    type: String,
    enum: ['draft', 'pending_approval', 'approved', 'sent', 'acknowledged', 'partially_received', 'received', 'cancelled'],
    default: 'draft'
  },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  approvedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  approvedAt: Date,
  sentAt: Date,
}, { timestamps: true });

purchaseOrderSchema.index({ tenantId: 1, poNumber: 1 }, { unique: true });

module.exports = mongoose.model('PurchaseOrder', purchaseOrderSchema);
