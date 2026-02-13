import express from 'express';
import {
  registerTenant,
  registerLandlord,
  loginUser,
  getMe,
} from '../controllers/authController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

// Public routes
router.post('/register', registerTenant);
router.post('/register-landlord', registerLandlord);
router.post('/login', loginUser);

// Protected routes
router.get('/me', protect, getMe);

export default router;
