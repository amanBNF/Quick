const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Worker = require('../models/Worker');
const Booking = require('../models/Booking');
const Service = require('../models/Service');
const Review = require('../models/Review');
const { protect, authorize } = require('../middleware/auth');

const guard = [protect, authorize('admin')];

// Dashboard stats
router.get('/stats', guard, async (req, res) => {
  try {
    const [totalUsers, totalWorkers, totalBookings, activeBookings, totalServices, totalReviews] = await Promise.all([
      User.countDocuments({ role: 'customer' }),
      User.countDocuments({ role: 'worker' }),
      Booking.countDocuments(),
      Booking.countDocuments({ status: { $in: ['pending', 'accepted', 'on_the_way', 'in_progress'] } }),
      Service.countDocuments({ isActive: true }),
      Review.countDocuments(),
    ]);
    const revenue = await Booking.aggregate([
      { $match: { status: 'completed', isPaid: true } },
      { $group: { _id: null, total: { $sum: '$price' } } },
    ]);
    const pendingWorkers = await Worker.countDocuments({ isApproved: false });
    res.json({ totalUsers, totalWorkers, totalBookings, activeBookings, totalServices, totalReviews, pendingWorkers, revenue: revenue[0]?.total || 0 });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// All users
router.get('/users', guard, async (req, res) => {
  try {
    const { role, search } = req.query;
    const q = {};
    if (role) q.role = role;
    if (search) q.$or = [{ name: new RegExp(search, 'i') }, { email: new RegExp(search, 'i') }];
    const users = await User.find(q).select('-password').sort({ createdAt: -1 });
    res.json(users);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// Toggle user active
router.put('/users/:id/toggle', guard, async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'Not found' });
    user.isActive = !user.isActive;
    await user.save();
    res.json({ isActive: user.isActive });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// Pending worker approvals
router.get('/workers/pending', guard, async (req, res) => {
  try {
    const workers = await Worker.find({ isApproved: false })
      .populate('user', 'name email phone avatar createdAt')
      .populate('services', 'name icon');
    res.json(workers);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// All workers
router.get('/workers', guard, async (req, res) => {
  try {
    const workers = await Worker.find()
      .populate('user', 'name email phone avatar isActive')
      .populate('services', 'name icon')
      .sort({ createdAt: -1 });
    res.json(workers);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// Approve / reject worker
router.put('/workers/:id/approve', guard, async (req, res) => {
  try {
    const { approved } = req.body;
    const worker = await Worker.findByIdAndUpdate(req.params.id, { isApproved: approved }, { new: true });
    if (!worker) return res.status(404).json({ message: 'Not found' });
    res.json(worker);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// All bookings
router.get('/bookings', guard, async (req, res) => {
  try {
    const { status } = req.query;
    const q = {};
    if (status) q.status = status;
    const bookings = await Booking.find(q)
      .populate('customer', 'name phone')
      .populate('worker', 'name phone')
      .populate('service', 'name icon category')
      .sort({ createdAt: -1 })
      .limit(100);
    res.json(bookings);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// Revenue by month
router.get('/revenue', guard, async (req, res) => {
  try {
    const data = await Booking.aggregate([
      { $match: { status: 'completed' } },
      { $group: {
        _id: { year: { $year: '$completedAt' }, month: { $month: '$completedAt' } },
        total: { $sum: '$price' }, count: { $sum: 1 },
      }},
      { $sort: { '_id.year': 1, '_id.month': 1 } },
      { $limit: 12 },
    ]);
    res.json(data);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

module.exports = router;
