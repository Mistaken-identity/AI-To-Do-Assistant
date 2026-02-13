import User from '../models/User.js';
import Property from '../models/Property.js';
import Payment from '../models/Payment.js';

// @desc    Get all landlords
// @route   GET /api/admin/landlords
// @access  Private (Admin only)
export const getAllLandlords = async (req, res) => {
  try {
    const landlords = await User.find({ role: 'landlord' })
      .select('-password')
      .sort({ createdAt: -1 });

    res.json(landlords);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Approve/verify a landlord
// @route   PUT /api/admin/approve-landlord/:id
// @access  Private (Admin only)
export const approveLandlord = async (req, res) => {
  try {
    const landlord = await User.findById(req.params.id);

    if (!landlord) {
      return res.status(404).json({ message: 'Landlord not found' });
    }

    if (landlord.role !== 'landlord') {
      return res.status(400).json({ message: 'User is not a landlord' });
    }

    landlord.isVerified = true;
    await landlord.save();

    res.json({
      message: 'Landlord approved successfully',
      landlord,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Disable/suspend a landlord
// @route   PUT /api/admin/disable-landlord/:id
// @access  Private (Admin only)
export const disableLandlord = async (req, res) => {
  try {
    const landlord = await User.findById(req.params.id);

    if (!landlord) {
      return res.status(404).json({ message: 'Landlord not found' });
    }

    if (landlord.role !== 'landlord') {
      return res.status(400).json({ message: 'User is not a landlord' });
    }

    landlord.isVerified = false;
    await landlord.save();

    // Also disable all their properties
    await Property.updateMany({ landlordId: landlord._id }, { isActive: false });

    res.json({
      message: 'Landlord disabled successfully',
      landlord,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all payments
// @route   GET /api/admin/payments
// @access  Private (Admin only)
export const getAllPayments = async (req, res) => {
  try {
    const payments = await Payment.find()
      .populate('userId', 'name email phoneNumber')
      .sort({ createdAt: -1 });

    res.json(payments);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all properties (including unapproved)
// @route   GET /api/admin/properties
// @access  Private (Admin only)
export const getAllProperties = async (req, res) => {
  try {
    const properties = await Property.find()
      .populate('landlordId', 'name email phoneNumber')
      .sort({ createdAt: -1 });

    res.json(properties);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Approve a property
// @route   PUT /api/admin/approve-property/:id
// @access  Private (Admin only)
export const approveProperty = async (req, res) => {
  try {
    const property = await Property.findById(req.params.id);

    if (!property) {
      return res.status(404).json({ message: 'Property not found' });
    }

    property.isApproved = true;
    await property.save();

    res.json({
      message: 'Property approved successfully',
      property,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Reject/disable a property
// @route   PUT /api/admin/reject-property/:id
// @access  Private (Admin only)
export const rejectProperty = async (req, res) => {
  try {
    const property = await Property.findById(req.params.id);

    if (!property) {
      return res.status(404).json({ message: 'Property not found' });
    }

    property.isApproved = false;
    property.isActive = false;
    await property.save();

    res.json({
      message: 'Property rejected successfully',
      property,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get dashboard statistics
// @route   GET /api/admin/stats
// @access  Private (Admin only)
export const getDashboardStats = async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalTenants = await User.countDocuments({ role: 'tenant' });
    const totalLandlords = await User.countDocuments({ role: 'landlord' });
    const verifiedLandlords = await User.countDocuments({
      role: 'landlord',
      isVerified: true,
    });
    const totalProperties = await Property.countDocuments();
    const activeProperties = await Property.countDocuments({
      isActive: true,
      isApproved: true,
    });
    const totalPayments = await Payment.countDocuments();
    const successfulPayments = await Payment.countDocuments({ status: 'success' });

    // Calculate total revenue
    const revenueResult = await Payment.aggregate([
      { $match: { status: 'success' } },
      { $group: { _id: null, total: { $sum: '$amount' } } },
    ]);

    const totalRevenue = revenueResult.length > 0 ? revenueResult[0].total : 0;

    res.json({
      users: {
        total: totalUsers,
        tenants: totalTenants,
        landlords: totalLandlords,
        verifiedLandlords,
      },
      properties: {
        total: totalProperties,
        active: activeProperties,
      },
      payments: {
        total: totalPayments,
        successful: successfulPayments,
        revenue: totalRevenue,
      },
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
