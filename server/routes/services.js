const express = require('express');
const router = express.Router();
const Service = require('../models/Service');
const { protect, authorize } = require('../middleware/auth');

// Get all active services (public)
router.get('/', async (req, res) => {
  try {
    const { category } = req.query;
    const query = { isActive: true };
    if (category) query.category = category;
    const services = await Service.find(query).sort({ category: 1, name: 1 });
    res.json(services);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// Get categories
router.get('/categories', async (req, res) => {
  try {
    const cats = await Service.distinct('category', { isActive: true });
    res.json(cats);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// Get one
router.get('/:id', async (req, res) => {
  try {
    const s = await Service.findById(req.params.id);
    if (!s) return res.status(404).json({ message: 'Service not found' });
    res.json(s);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// Create (admin only)
router.post('/', protect, authorize('admin'), async (req, res) => {
  try {
    const service = await Service.create(req.body);
    res.status(201).json(service);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// Update (admin only)
router.put('/:id', protect, authorize('admin'), async (req, res) => {
  try {
    const service = await Service.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!service) return res.status(404).json({ message: 'Not found' });
    res.json(service);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// Delete (admin only)
router.delete('/:id', protect, authorize('admin'), async (req, res) => {
  try {
    await Service.findByIdAndDelete(req.params.id);
    res.json({ message: 'Service deleted' });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

module.exports = router;
