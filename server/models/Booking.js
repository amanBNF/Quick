const mongoose = require('mongoose');

const BookingSchema = new mongoose.Schema({
  customer:    { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  worker:      { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  workerProfile: { type: mongoose.Schema.Types.ObjectId, ref: 'Worker', default: null },
  service:     { type: mongoose.Schema.Types.ObjectId, ref: 'Service', required: true },
  status: {
    type: String,
    enum: ['pending', 'accepted', 'on_the_way', 'in_progress', 'completed', 'cancelled'],
    default: 'pending',
  },
  address:     { type: String, required: true },
  location: {
    type:        { type: String, enum: ['Point'], default: 'Point' },
    coordinates: { type: [Number], default: [0, 0] },
  },
  notes:       { type: String, default: '' },
  scheduledAt: { type: Date, default: null }, // null = ASAP
  startedAt:   { type: Date },
  completedAt: { type: Date },
  price:       { type: Number, default: 0 },
  isPaid:      { type: Boolean, default: false },
  paymentMethod: { type: String, enum: ['cash', 'upi', 'card'], default: 'cash' },
  cancelReason:  { type: String, default: '' },
  isReviewed:    { type: Boolean, default: false },
}, { timestamps: true });

BookingSchema.index({ location: '2dsphere' });

module.exports = mongoose.model('Booking', BookingSchema);
