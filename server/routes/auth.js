const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const { body, validationResult } = require('express-validator');
const User = require('../models/User');
const Worker = require('../models/Worker');
const { protect } = require('../middleware/auth');

const sign = id => jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRE });

// Register
router.post('/register', [
  body('name').notEmpty(),
  body('email').isEmail(),
  body('password').isLength({ min: 6 }),
  body('role').isIn(['customer', 'worker', 'admin']),
], async (req, res) => {
  const errs = validationResult(req);
  if (!errs.isEmpty()) return res.status(400).json({ errors: errs.array() });

  const { name, email, password, phone, role, address } = req.body;
  try {
    if (await User.findOne({ email }))
      return res.status(400).json({ message: 'Email already registered' });

    const user = await User.create({ name, email, password, phone, role, address,
      isApproved: role !== 'worker', // workers need admin approval
    });

    // Create worker profile automatically
    if (role === 'worker') {
      await Worker.create({ user: user._id, services: [], skills: [] });
    }

    res.status(201).json({ token: sign(user._id), user: user.toSafe() });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Login
router.post('/login', [
  body('email').isEmail(),
  body('password').notEmpty(),
], async (req, res) => {
  const errs = validationResult(req);
  if (!errs.isEmpty()) return res.status(400).json({ errors: errs.array() });

  const { email, password } = req.body;
  try {
    const user = await User.findOne({ email });
    if (!user || !(await user.matchPassword(password)))
      return res.status(401).json({ message: 'Invalid credentials' });
    if (!user.isActive)
      return res.status(401).json({ message: 'Account deactivated' });

    res.json({ token: sign(user._id), user: user.toSafe() });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get me
router.get('/me', protect, async (req, res) => {
  let profile = null;
  if (req.user.role === 'worker') {
    profile = await Worker.findOne({ user: req.user._id }).populate('services');
  }
  res.json({ user: req.user, profile });
});

module.exports = router;
