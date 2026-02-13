const express = require('express');
const { body } = require('express-validator');
const User = require('../models/User');
const generateToken = require('../utils/generateToken');
const validate = require('../middleware/validate');
const { protect } = require('../middleware/auth');

const router = express.Router();

/**
 * POST /api/auth/register
 * Register a new tenant account (free)
 */
router.post(
  '/register',
  [
    body('name').trim().notEmpty().withMessage('Name is required'),
    body('email').isEmail().withMessage('Valid email is required'),
    body('password')
      .isLength({ min: 6 })
      .withMessage('Password must be at least 6 characters'),
    body('phone').optional().trim(),
  ],
  validate,
  async (req, res, next) => {
    try {
      const { name, email, password, phone } = req.body;

      const existingUser = await User.findOne({ email });
      if (existingUser) {
        return res.status(400).json({ message: 'Email already registered' });
      }

      const user = await User.create({
        name,
        email,
        password,
        phone,
        role: 'tenant',
        isVerified: true,
      });

      const token = generateToken(user._id);

      res.status(201).json({
        message: 'Registration successful',
        token,
        user: user.toJSON(),
      });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * POST /api/auth/register-landlord
 * Register a landlord account (payment required to activate)
 */
router.post(
  '/register-landlord',
  [
    body('name').trim().notEmpty().withMessage('Name is required'),
    body('email').isEmail().withMessage('Valid email is required'),
    body('password')
      .isLength({ min: 6 })
      .withMessage('Password must be at least 6 characters'),
    body('phone').trim().notEmpty().withMessage('Phone number is required'),
  ],
  validate,
  async (req, res, next) => {
    try {
      const { name, email, password, phone } = req.body;

      const existingUser = await User.findOne({ email });
      if (existingUser) {
        return res.status(400).json({ message: 'Email already registered' });
      }

      const user = await User.create({
        name,
        email,
        password,
        phone,
        role: 'landlord',
        paymentStatus: 'unpaid',
        isVerified: false,
      });

      const token = generateToken(user._id);

      res.status(201).json({
        message: 'Landlord account created. Please complete M-Pesa payment to activate.',
        token,
        user: user.toJSON(),
      });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * POST /api/auth/login
 */
router.post(
  '/login',
  [
    body('email').isEmail().withMessage('Valid email is required'),
    body('password').notEmpty().withMessage('Password is required'),
  ],
  validate,
  async (req, res, next) => {
    try {
      const { email, password } = req.body;

      const user = await User.findOne({ email }).select('+password');
      if (!user) {
        return res.status(401).json({ message: 'Invalid email or password' });
      }

      if (!user.isActive) {
        return res.status(403).json({ message: 'Account has been deactivated' });
      }

      const isMatch = await user.comparePassword(password);
      if (!isMatch) {
        return res.status(401).json({ message: 'Invalid email or password' });
      }

      const token = generateToken(user._id);

      res.json({
        message: 'Login successful',
        token,
        user: user.toJSON(),
      });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * GET /api/auth/me
 * Get current user profile
 */
router.get('/me', protect, async (req, res) => {
  res.json({ user: req.user });
});

module.exports = router;
