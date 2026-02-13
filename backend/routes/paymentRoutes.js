import express from 'express';
import {
  initiatePayment,
  mpesaCallback,
  checkPaymentStatus,
  getPaymentHistory,
} from '../controllers/paymentController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

// Public routes
router.post('/stkpush', initiatePayment);
router.post('/callback', mpesaCallback);
router.get('/status/:checkoutRequestID', checkPaymentStatus);

// Protected routes
router.get('/history', protect, getPaymentHistory);

export default router;
