const mongoose = require('mongoose');

const complianceDocumentSchema = new mongoose.Schema({
  tenantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant', required: true },
  title: { type: String, required: true },
  type: {
    type: String,
    enum: ['process', 'procedure', 'policy', 'record', 'form', 'specification'],
    required: true
  },
  standard: { type: String, enum: ['ISO9001', 'ASTM', 'CMMC', 'internal'] },
  version: { type: String, default: '1.0' },
  content: String,
  documentUrl: String,
  status: { type: String, enum: ['draft', 'under_review', 'approved', 'obsolete'], default: 'draft' },
  owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  approvedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  approvedAt: Date,
  reviewDueDate: Date,
  changeHistory: [{
    version: String,
    changedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    changedAt: Date,
    summary: String,
  }],
}, { timestamps: true });

module.exports = mongoose.model('ComplianceDocument', complianceDocumentSchema);
