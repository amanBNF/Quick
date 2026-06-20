const express = require('express');
const router = express.Router();
const Booking = require('../models/Booking');
const Worker = require('../models/Worker');
const { protect, authorize } = require('../middleware/auth');

// Customer: create booking
router.post('/', protect, authorize('customer'), async (req, res) => {
  try {
    const { serviceId, address, notes, scheduledAt, lat, lng, workerId } = req.body;
    if (!serviceId || !address) return res.status(400).json({ message: 'Service and address required' });

    let workerUser = null, workerProfile = null;
    if (workerId) {
      workerProfile = await Worker.findById(workerId);
      if (workerProfile) workerUser = workerProfile.user;
    }

    const booking = await Booking.create({
      customer: req.user._id,
      worker: workerUser,
      workerProfile: workerProfile?._id,
      service: serviceId,
      address,
      notes,
      scheduledAt: scheduledAt || null,
      location: lat && lng ? { type: 'Point', coordinates: [parseFloat(lng), parseFloat(lat)] } : undefined,
      status: workerUser ? 'accepted' : 'pending',
    });

    await booking.populate(['service', { path: 'worker', select: 'name phone avatar' }]);
    res.status(201).json(booking);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// Customer: my bookings
router.get('/my', protect, async (req, res) => {
  try {
    const { status } = req.query;
    const query = {};
    if (req.user.role === 'customer') query.customer = req.user._id;
    else if (req.user.role === 'worker') query.worker = req.user._id;
    if (status) query.status = status;

    const bookings = await Booking.find(query)
      .populate('service', 'name icon category basePrice priceUnit')
      .populate('customer', 'name phone avatar')
      .populate('worker', 'name phone avatar')
      .sort({ createdAt: -1 });
    res.json(bookings);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// Worker: available/pending bookings near them
router.get('/available', protect, authorize('worker'), async (req, res) => {
  try {
    const bookings = await Booking.find({ status: 'pending', worker: null })
      .populate('service', 'name icon category basePrice priceUnit')
      .populate('customer', 'name phone avatar')
      .sort({ createdAt: -1 })
      .limit(20);
    res.json(bookings);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// Get single booking
router.get('/:id', protect, async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id)
      .populate('service', 'name icon category basePrice priceUnit description')
      .populate('customer', 'name phone avatar address')
      .populate('worker', 'name phone avatar')
      .populate('workerProfile');
    if (!booking) return res.status(404).json({ message: 'Booking not found' });
    res.json(booking);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// Worker: accept booking
router.put('/:id/accept', protect, authorize('worker'), async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) return res.status(404).json({ message: 'Not found' });
    if (booking.status !== 'pending') return res.status(400).json({ message: 'Booking already taken' });

    const workerProfile = await Worker.findOne({ user: req.user._id });
    booking.worker = req.user._id;
    booking.workerProfile = workerProfile._id;
    booking.status = 'accepted';
    await booking.save();
    await booking.populate(['service', { path: 'customer', select: 'name phone' }]);
    res.json(booking);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// Worker: update booking status
router.put('/:id/status', protect, authorize('worker'), async (req, res) => {
  try {
    const { status, price } = req.body;
    const allowed = ['on_the_way', 'in_progress', 'completed'];
    if (!allowed.includes(status)) return res.status(400).json({ message: 'Invalid status' });

    const booking = await Booking.findById(req.params.id);
    if (!booking) return res.status(404).json({ message: 'Not found' });
    if (!booking.worker?.equals(req.user._id)) return res.status(403).json({ message: 'Not your booking' });

    booking.status = status;
    if (status === 'in_progress') booking.startedAt = new Date();
    if (status === 'completed') {
      booking.completedAt = new Date();
      if (price) booking.price = price;
      // Update worker stats
      await Worker.findOneAndUpdate(
        { user: req.user._id },
        { $inc: { completedJobs: 1, totalEarnings: price || 0 } }
      );
    }
    await booking.save();
    res.json(booking);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// Customer: cancel booking
router.put('/:id/cancel', protect, authorize('customer'), async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) return res.status(404).json({ message: 'Not found' });
    if (!booking.customer.equals(req.user._id)) return res.status(403).json({ message: 'Not your booking' });
    if (['completed', 'cancelled'].includes(booking.status))
      return res.status(400).json({ message: 'Cannot cancel this booking' });

    booking.status = 'cancelled';
    booking.cancelReason = req.body.reason || '';
    await booking.save();
    res.json(booking);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

module.exports = router;
