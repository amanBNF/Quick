const mongoose = require('mongoose');

const ServiceSchema = new mongoose.Schema({
  name:        { type: String, required: true, trim: true },
  category:    { type: String, required: true, trim: true },
  description: { type: String, trim: true },
  icon:        { type: String, default: '🔧' },
  basePrice:   { type: Number, default: 0 },
  priceUnit:   { type: String, enum: ['per_hour', 'per_job', 'per_day'], default: 'per_hour' },
  isActive:    { type: Boolean, default: true },
  image:       { type: String, default: '' },
  tags:        [{ type: String }],
}, { timestamps: true });

module.exports = mongoose.model('Service', ServiceSchema);
