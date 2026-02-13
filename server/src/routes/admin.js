const express = require('express');
const User = require('../models/User');
const Property = require('../models/Property');
const Payment = require('../models/Payment');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// All admin routes require authentication + admin role
router.use(protect, authorize('admin'));

/**
 * GET /api/admin/stats
 * Dashboard statistics
 */
router.get('/stats', async (req, res, next) => {
  try {
    const [totalUsers, totalLandlords, totalProperties, totalPayments, recentPayments] =
      await Promise.all([
        User.countDocuments(),
        User.countDocuments({ role: 'landlord' }),
        Property.countDocuments(),
        Payment.countDocuments({ status: 'completed' }),
        Payment.find({ status: 'completed' })
          .sort({ createdAt: -1 })
          .limit(5)
          .populate('userId', 'name email')
          .lean(),
      ]);

    const totalRevenue = await Payment.aggregate([
      { $match: { status: 'completed' } },
      { $group: { _id: null, total: { $sum: '$amount' } } },
    ]);

    res.json({
      stats: {
        totalUsers,
        totalLandlords,
        totalProperties,
        totalPayments,
        totalRevenue: totalRevenue[0]?.total || 0,
      },
      recentPayments,
    });
  } catch (error) {
    next(error);
  }
});

/**
 * GET /api/admin/landlords
 * List all landlords
 */
router.get('/landlords', async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;

    const filter = { role: 'landlord' };

    if (req.query.status === 'paid') filter.paymentStatus = 'paid';
    else if (req.query.status === 'unpaid') filter.paymentStatus = 'unpaid';

    const [landlords, total] = await Promise.all([
      User.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
      User.countDocuments(filter),
    ]);

    res.json({
      landlords,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    });
  } catch (error) {
    next(error);
  }
});

/**
 * PUT /api/admin/approve/:id
 * Approve or disable a landlord
 */
router.put('/approve/:id', async (req, res, next) => {
  try {
    const { isVerified, isActive } = req.body;
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (user.role !== 'landlord') {
      return res.status(400).json({ message: 'User is not a landlord' });
    }

    if (typeof isVerified === 'boolean') user.isVerified = isVerified;
    if (typeof isActive === 'boolean') user.isActive = isActive;

    await user.save();

    res.json({ message: 'Landlord updated', user: user.toJSON() });
  } catch (error) {
    next(error);
  }
});

/**
 * GET /api/admin/payments
 * List all payments
 */
router.get('/payments', async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;

    const filter = {};
    if (req.query.status) filter.status = req.query.status;

    const [payments, total] = await Promise.all([
      Payment.find(filter)
        .populate('userId', 'name email phone')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Payment.countDocuments(filter),
    ]);

    res.json({
      payments,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    });
  } catch (error) {
    next(error);
  }
});

/**
 * GET /api/admin/properties
 * List all properties (including unapproved)
 */
router.get('/properties', async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;

    const [properties, total] = await Promise.all([
      Property.find()
        .populate('landlordId', 'name email')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Property.countDocuments(),
    ]);

    res.json({
      properties,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    });
  } catch (error) {
    next(error);
  }
});

/**
 * PUT /api/admin/properties/:id/approve
 * Approve or reject a property
 */
router.put('/properties/:id/approve', async (req, res, next) => {
  try {
    const { isApproved } = req.body;
    const property = await Property.findByIdAndUpdate(
      req.params.id,
      { isApproved },
      { new: true }
    ).populate('landlordId', 'name email');

    if (!property) {
      return res.status(404).json({ message: 'Property not found' });
    }

    res.json({ message: `Property ${isApproved ? 'approved' : 'rejected'}`, property });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
