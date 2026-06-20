const express = require('express');
const router = express.Router();
const Review = require('../models/Review');
const Booking = require('../models/Booking');
const Worker = require('../models/Worker');
const { protect, authorize } = require('../middleware/auth');

// Customer: submit review
router.post('/', protect, authorize('customer'), async (req, res) => {
  try {
    const { bookingId, rating, comment, tags } = req.body;
    if (!bookingId || !rating) return res.status(400).json({ message: 'Booking and rating required' });

    const booking = await Booking.findById(bookingId);
    if (!booking) return res.status(404).json({ message: 'Booking not found' });
    if (!booking.customer.equals(req.user._id)) return res.status(403).json({ message: 'Not your booking' });
    if (booking.status !== 'completed') return res.status(400).json({ message: 'Job must be completed first' });
    if (booking.isReviewed) return res.status(400).json({ message: 'Already reviewed' });

    const review = await Review.create({
      booking: bookingId,
      customer: req.user._id,
      worker: booking.worker,
      rating, comment, tags,
    });

    // Update worker average rating
    const allReviews = await Review.find({ worker: booking.worker });
    const avg = allReviews.reduce((s, r) => s + r.rating, 0) / allReviews.length;
    await Worker.findOneAndUpdate(
      { user: booking.worker },
      { rating: Math.round(avg * 10) / 10, totalReviews: allReviews.length }
    );

    booking.isReviewed = true;
    await booking.save();

    await review.populate('customer', 'name avatar');
    res.status(201).json(review);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// Get reviews for a worker
router.get('/worker/:workerId', async (req, res) => {
  try {
    const reviews = await Review.find({ worker: req.params.workerId })
      .populate('customer', 'name avatar')
      .sort({ createdAt: -1 });
    res.json(reviews);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

module.exports = router;
