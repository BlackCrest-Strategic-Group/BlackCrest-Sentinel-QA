const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  tenantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant', required: true },
  email: { type: String, required: true },
  passwordHash: { type: String, required: true },
  firstName: { type: String, required: true },
  lastName: { type: String, required: true },
  role: {
    type: String,
    enum: ['viewer', 'buyer', 'manager', 'director', 'cfo', 'admin'],
    default: 'buyer'
  },
  mfaEnabled: { type: Boolean, default: false },
  lastLogin: Date,
  failedLoginAttempts: { type: Number, default: 0 },
  lockedUntil: Date,
  isActive: { type: Boolean, default: true },
}, { timestamps: true });

userSchema.index({ tenantId: 1, email: 1 }, { unique: true });

userSchema.methods.comparePassword = async function(password) {
  return bcrypt.compare(password, this.passwordHash);
};

userSchema.statics.hashPassword = async function(password) {
  return bcrypt.hash(password, 12);
};

module.exports = mongoose.model('User', userSchema);
