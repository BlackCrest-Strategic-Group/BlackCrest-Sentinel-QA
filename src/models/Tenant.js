const mongoose = require('mongoose');

const tenantSchema = new mongoose.Schema({
  name: { type: String, required: true },
  slug: { type: String, required: true, unique: true },
  plan: { type: String, enum: ['starter', 'professional', 'enterprise'], default: 'starter' },
  iso9001Enabled: { type: Boolean, default: false },
  astmEnabled: { type: Boolean, default: false },
  cmmcEnabled: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now },
}, { timestamps: true });

module.exports = mongoose.model('Tenant', tenantSchema);
