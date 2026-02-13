const express = require('express');
const { body } = require('express-validator');
const Payment = require('../models/Payment');
const User = require('../models/User');
const { initiateSTKPush } = require('../utils/mpesa');
const { protect } = require('../middleware/auth');
const validate = require('../middleware/validate');

const router = express.Router();

/**
 * POST /api/payment/stkpush
 * Initiate M-Pesa STK Push for landlord signup
 */
router.post(
  '/stkpush',
  protect,
  [body('phoneNumber').trim().notEmpty().withMessage('Phone number is required')],
  validate,
  async (req, res, next) => {
    try {
      const { phoneNumber } = req.body;
      const user = req.user;

      if (user.paymentStatus === 'paid') {
        return res.status(400).json({ message: 'Payment already completed' });
      }

      const amount = parseInt(process.env.LANDLORD_SIGNUP_FEE) || 2000;

      // Initiate STK Push
      const stkResponse = await initiateSTKPush({
        phoneNumber,
        amount,
        accountReference: `NYUMBA-${user._id.toString().slice(-6).toUpperCase()}`,
        description: 'Nyumba Landlord Signup Fee',
      });

      if (stkResponse.ResponseCode === '0') {
        // Create payment record
        const payment = await Payment.create({
          userId: user._id,
          phoneNumber,
          amount,
          merchantRequestId: stkResponse.MerchantRequestID,
          checkoutRequestId: stkResponse.CheckoutRequestID,
          status: 'pending',
        });

        // Update user payment status
        await User.findByIdAndUpdate(user._id, { paymentStatus: 'pending' });

        res.json({
          message: 'STK Push sent to your phone. Please enter your M-Pesa PIN.',
          paymentId: payment._id,
          checkoutRequestId: stkResponse.CheckoutRequestID,
        });
      } else {
        res.status(400).json({
          message: 'Failed to initiate payment. Please try again.',
          details: stkResponse.ResponseDescription,
        });
      }
    } catch (error) {
      // Handle M-Pesa API errors gracefully
      if (error.response) {
        return res.status(400).json({
          message: 'M-Pesa service error. Please try again later.',
          details: error.response.data?.errorMessage || error.message,
        });
      }
      next(error);
    }
  }
);

/**
 * POST /api/payment/callback
 * M-Pesa callback endpoint (called by Safaricom)
 */
router.post('/callback', async (req, res) => {
  try {
    const { Body } = req.body;

    if (!Body || !Body.stkCallback) {
      return res.json({ ResultCode: 0, ResultDesc: 'Accepted' });
    }

    const { MerchantRequestID, CheckoutRequestID, ResultCode, ResultDesc, CallbackMetadata } =
      Body.stkCallback;

    // Find the payment record
    const payment = await Payment.findOne({ checkoutRequestId: CheckoutRequestID });

    if (!payment) {
      console.error('Payment not found for CheckoutRequestID:', CheckoutRequestID);
      return res.json({ ResultCode: 0, ResultDesc: 'Accepted' });
    }

    payment.resultCode = ResultCode;
    payment.resultDesc = ResultDesc;

    if (ResultCode === 0) {
      // Payment successful
      payment.status = 'completed';

      // Extract M-Pesa receipt from callback metadata
      if (CallbackMetadata && CallbackMetadata.Item) {
        const receiptItem = CallbackMetadata.Item.find(
          (item) => item.Name === 'MpesaReceiptNumber'
        );
        if (receiptItem) {
          payment.mpesaReceipt = receiptItem.Value;
        }
      }

      await payment.save();

      // Activate landlord account
      await User.findByIdAndUpdate(payment.userId, {
        paymentStatus: 'paid',
        isVerified: true,
      });

      console.log(`Payment completed for user ${payment.userId}. Receipt: ${payment.mpesaReceipt}`);
    } else {
      // Payment failed or cancelled
      payment.status = ResultCode === 1032 ? 'cancelled' : 'failed';
      await payment.save();

      await User.findByIdAndUpdate(payment.userId, { paymentStatus: 'unpaid' });

      console.log(`Payment failed for user ${payment.userId}. Reason: ${ResultDesc}`);
    }

    // Always respond with success to Safaricom
    res.json({ ResultCode: 0, ResultDesc: 'Accepted' });
  } catch (error) {
    console.error('Payment callback error:', error);
    res.json({ ResultCode: 0, ResultDesc: 'Accepted' });
  }
});

/**
 * GET /api/payment/status/:checkoutRequestId
 * Check payment status
 */
router.get('/status/:checkoutRequestId', protect, async (req, res, next) => {
  try {
    const payment = await Payment.findOne({
      checkoutRequestId: req.params.checkoutRequestId,
      userId: req.user._id,
    });

    if (!payment) {
      return res.status(404).json({ message: 'Payment not found' });
    }

    // Refresh user data
    const user = await User.findById(req.user._id);

    res.json({
      status: payment.status,
      mpesaReceipt: payment.mpesaReceipt,
      paymentStatus: user.paymentStatus,
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
