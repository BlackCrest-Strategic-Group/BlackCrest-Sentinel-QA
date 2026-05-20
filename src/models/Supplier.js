const mongoose = require('mongoose');

const certificationSchema = new mongoose.Schema({
  standard: String,       // e.g. "ASTM A370", "ISO 9001"
  certNumber: String,
  issuedBy: String,
  issuedAt: Date,
  expiresAt: Date,
  documentUrl: String,
  status: { type: String, enum: ['active', 'expired', 'pending'], default: 'active' },
});

const supplierSchema = new mongoose.Schema({
  tenantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant', required: true },
  name: { type: String, required: true },
  code: { type: String, required: true },
  country: String,
  category: [String],
  contactName: String,
  contactEmail: String,
  contactPhone: String,
  certifications: [certificationSchema],
  qualityScore: { type: Number, min: 0, max: 100 },
  onTimeDeliveryRate: { type: Number, min: 0, max: 100 },
  defectRate: { type: Number, min: 0, max: 100 },
  financialScore: Number,
  status: { type: String, enum: ['approved', 'pending', 'suspended', 'disqualified'], default: 'pending' },
  approvedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  approvedAt: Date,
  notes: String,
}, { timestamps: true });

supplierSchema.index({ tenantId: 1, code: 1 }, { unique: true });

module.exports = mongoose.model('Supplier', supplierSchema);
