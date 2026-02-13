import User from '../models/User.js';
import generateToken from '../utils/generateToken.js';

// @desc    Register a new tenant (free)
// @route   POST /api/auth/register
// @access  Public
export const registerTenant = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    // Validation
    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Please provide all required fields' });
    }

    // Check if user exists
    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ message: 'User already exists with this email' });
    }

    // Create tenant user
    const user = await User.create({
      name,
      email,
      password,
      role: 'tenant',
      paymentStatus: 'paid', // Tenants don't need to pay
      isVerified: true,
    });

    if (user) {
      res.status(201).json({
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        token: generateToken(user._id),
      });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Login user
// @route   POST /api/auth/login
// @access  Public
export const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validation
    if (!email || !password) {
      return res.status(400).json({ message: 'Please provide email and password' });
    }

    // Check for user (include password field)
    const user = await User.findOne({ email }).select('+password');

    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    // Check if password matches
    const isMatch = await user.comparePassword(password);

    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    // Check if landlord has paid
    if (user.role === 'landlord' && user.paymentStatus !== 'paid') {
      return res.status(403).json({
        message: 'Your landlord account is pending payment. Please complete payment to activate.',
        requiresPayment: true,
        userId: user._id,
      });
    }

    res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      paymentStatus: user.paymentStatus,
      token: generateToken(user._id),
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get current user profile
// @route   GET /api/auth/me
// @access  Private
export const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);

    res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      paymentStatus: user.paymentStatus,
      isVerified: user.isVerified,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Register landlord (creates account, requires payment)
// @route   POST /api/auth/register-landlord
// @access  Public
export const registerLandlord = async (req, res) => {
  try {
    const { name, email, password, phoneNumber } = req.body;

    // Validation
    if (!name || !email || !password || !phoneNumber) {
      return res.status(400).json({ message: 'Please provide all required fields' });
    }

    // Check if user exists
    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ message: 'User already exists with this email' });
    }

    // Create landlord user (payment pending)
    const user = await User.create({
      name,
      email,
      password,
      phoneNumber,
      role: 'landlord',
      paymentStatus: 'pending',
      isVerified: false,
    });

    if (user) {
      res.status(201).json({
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        phoneNumber: user.phoneNumber,
        paymentStatus: user.paymentStatus,
        message: 'Landlord account created. Please complete payment to activate.',
      });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
