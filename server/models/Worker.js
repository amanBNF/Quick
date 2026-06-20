const mongoose = require('mongoose');

const WorkerSchema = new mongoose.Schema({
  user:       { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  bio:        { type: String, trim: true, default: '' },
  skills:     [{ type: String }],         // service IDs or names
  services:   [{ type: mongoose.Schema.Types.ObjectId, ref: 'Service' }],
  isOnline:   { type: Boolean, default: false },
  isApproved: { type: Boolean, default: false },
  location: {
    type:        { type: String, enum: ['Point'], default: 'Point' },
    coordinates: { type: [Number], default: [0, 0] },
  },
  rating:         { type: Number, default: 0 },
  totalReviews:   { type: Number, default: 0 },
  totalEarnings:  { type: Number, default: 0 },
  completedJobs:  { type: Number, default: 0 },
  idProof:        { type: String, default: '' },
  experience:     { type: String, default: '' }, // e.g. "3 years"
  hourlyRate:     { type: Number, default: 0 },
  availability: {
    mon: { type: Boolean, default: true },
    tue: { type: Boolean, default: true },
    wed: { type: Boolean, default: true },
    thu: { type: Boolean, default: true },
    fri: { type: Boolean, default: true },
    sat: { type: Boolean, default: true },
    sun: { type: Boolean, default: false },
  },
}, { timestamps: true });

WorkerSchema.index({ location: '2dsphere' });

module.exports = mongoose.model('Worker', WorkerSchema);
