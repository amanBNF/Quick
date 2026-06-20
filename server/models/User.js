const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const UserSchema = new mongoose.Schema({
  name:     { type: String, required: true, trim: true },
  email:    { type: String, required: true, unique: true, lowercase: true },
  phone:    { type: String, trim: true },
  password: { type: String, required: true, minlength: 6 },
  role:     { type: String, enum: ['customer', 'worker', 'admin'], default: 'customer' },
  avatar:   { type: String, default: '' },
  address:  { type: String, trim: true },
  location: {
    type:        { type: String, enum: ['Point'], default: 'Point' },
    coordinates: { type: [Number], default: [0, 0] }, // [lng, lat]
  },
  isActive:   { type: Boolean, default: true },
  isApproved: { type: Boolean, default: true }, // workers need approval
}, { timestamps: true });

UserSchema.index({ location: '2dsphere' });

UserSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 10);
  next();
});

UserSchema.methods.matchPassword = function(pass) {
  return bcrypt.compare(pass, this.password);
};

UserSchema.methods.toSafe = function() {
  const o = this.toObject();
  delete o.password;
  return o;
};

module.exports = mongoose.model('User', UserSchema);
