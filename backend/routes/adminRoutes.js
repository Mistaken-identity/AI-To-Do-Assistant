import express from 'express';
import {
  getAllLandlords,
  approveLandlord,
  disableLandlord,
  getAllPayments,
  getAllProperties,
  approveProperty,
  rejectProperty,
  getDashboardStats,
} from '../controllers/adminController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

// All admin routes require authentication and admin role
router.use(protect);
router.use(authorize('admin'));

// Landlord management
router.get('/landlords', getAllLandlords);
router.put('/approve-landlord/:id', approveLandlord);
router.put('/disable-landlord/:id', disableLandlord);

// Payment management
router.get('/payments', getAllPayments);

// Property management
router.get('/properties', getAllProperties);
router.put('/approve-property/:id', approveProperty);
router.put('/reject-property/:id', rejectProperty);

// Dashboard stats
router.get('/stats', getDashboardStats);

export default router;
