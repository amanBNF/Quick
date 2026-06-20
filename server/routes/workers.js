const express = require('express');
const router = express.Router();
const Worker = require('../models/Worker');
const User = require('../models/User');
const { protect, authorize } = require('../middleware/auth');

// Find nearby workers for a service
router.get('/nearby', async (req, res) => {
  try {
    const { lng, lat, serviceId, maxDistance = 10000 } = req.query; // maxDistance in meters
    const query = { isOnline: true, isApproved: true };
    if (serviceId) query.services = serviceId;

    let workers;
    if (lng && lat) {
      workers = await Worker.find({
        ...query,
        location: {
          $near: {
            $geometry: { type: 'Point', coordinates: [parseFloat(lng), parseFloat(lat)] },
            $maxDistance: parseInt(maxDistance),
          },
        },
      }).populate('user', 'name avatar phone').populate('services', 'name icon');
    } else {
      workers = await Worker.find(query)
        .populate('user', 'name avatar phone')
        .populate('services', 'name icon')
        .limit(20);
    }
    res.json(workers);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// Get worker public profile
router.get('/:id', async (req, res) => {
  try {
    const w = await Worker.findById(req.params.id)
      .populate('user', 'name avatar phone address')
      .populate('services', 'name icon category basePrice');
    if (!w) return res.status(404).json({ message: 'Worker not found' });
    res.json(w);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// Get my worker profile
router.get('/me/profile', protect, authorize('worker'), async (req, res) => {
  try {
    const w = await Worker.findOne({ user: req.user._id })
      .populate('services', 'name icon category basePrice priceUnit');
    if (!w) return res.status(404).json({ message: 'Worker profile not found' });
    res.json(w);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// Update my worker profile
router.put('/me/profile', protect, authorize('worker'), async (req, res) => {
  try {
    const allowed = ['bio', 'skills', 'services', 'experience', 'hourlyRate', 'availability'];
    const updates = {};
    allowed.forEach(f => { if (req.body[f] !== undefined) updates[f] = req.body[f]; });

    const w = await Worker.findOneAndUpdate(
      { user: req.user._id },
      updates,
      { new: true }
    ).populate('services', 'name icon category basePrice priceUnit');
    res.json(w);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// Toggle online / offline
router.put('/me/status', protect, authorize('worker'), async (req, res) => {
  try {
    const { isOnline, lat, lng } = req.body;
    const updates = { isOnline };
    if (lat && lng) updates.location = { type: 'Point', coordinates: [lng, lat] };

    const w = await Worker.findOneAndUpdate({ user: req.user._id }, updates, { new: true });
    res.json({ isOnline: w.isOnline, location: w.location });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// Worker earnings summary
router.get('/me/earnings', protect, authorize('worker'), async (req, res) => {
  try {
    const w = await Worker.findOne({ user: req.user._id });
    const Booking = require('../models/Booking');
    const bookings = await Booking.find({
      worker: req.user._id, status: 'completed',
    }).sort({ createdAt: -1 }).populate('service', 'name icon');

    const thisMonth = bookings.filter(b => {
      const d = new Date(b.completedAt);
      const now = new Date();
      return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
    });

    res.json({
      totalEarnings: w.totalEarnings,
      completedJobs: w.completedJobs,
      rating: w.rating,
      totalReviews: w.totalReviews,
      thisMonthEarnings: thisMonth.reduce((s, b) => s + b.price, 0),
      thisMonthJobs: thisMonth.length,
      recentBookings: bookings.slice(0, 10),
    });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

module.exports = router;
