import Payment from '../models/Payment.js';
import User from '../models/User.js';
import { initiateSTKPush, querySTKPushStatus } from '../utils/mpesa.js';

// @desc    Initiate M-Pesa STK Push for landlord signup
// @route   POST /api/payment/stkpush
// @access  Public
export const initiatePayment = async (req, res) => {
  try {
    const { userId, phoneNumber } = req.body;

    // Validation
    if (!userId || !phoneNumber) {
      return res.status(400).json({ message: 'User ID and phone number are required' });
    }

    // Check if user exists
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Check if user is a landlord
    if (user.role !== 'landlord') {
      return res.status(400).json({ message: 'Only landlords need to make payments' });
    }

    // Check if user has already paid
    if (user.paymentStatus === 'paid') {
      return res.status(400).json({ message: 'Payment already completed' });
    }

    const amount = parseInt(process.env.LANDLORD_SIGNUP_FEE) || 500;

    // Initiate STK Push
    const stkResponse = await initiateSTKPush(
      phoneNumber,
      amount,
      `LANDLORD-${user._id}`
    );

    // Create payment record
    const payment = await Payment.create({
      userId: user._id,
      phoneNumber,
      amount,
      merchantRequestID: stkResponse.MerchantRequestID,
      checkoutRequestID: stkResponse.CheckoutRequestID,
      status: 'pending',
    });

    res.status(200).json({
      message: 'STK Push initiated. Please enter your M-Pesa PIN on your phone.',
      merchantRequestID: stkResponse.MerchantRequestID,
      checkoutRequestID: stkResponse.CheckoutRequestID,
      paymentId: payment._id,
    });
  } catch (error) {
    console.error('Payment initiation error:', error);
    res.status(500).json({ message: error.message || 'Payment initiation failed' });
  }
};

// @desc    M-Pesa callback endpoint
// @route   POST /api/payment/callback
// @access  Public (M-Pesa)
export const mpesaCallback = async (req, res) => {
  try {
    console.log('M-Pesa Callback Received:', JSON.stringify(req.body, null, 2));

    const {
      Body: {
        stkCallback: {
          MerchantRequestID,
          CheckoutRequestID,
          ResultCode,
          ResultDesc,
          CallbackMetadata,
        },
      },
    } = req.body;

    // Find payment record
    const payment = await Payment.findOne({ checkoutRequestID: CheckoutRequestID });

    if (!payment) {
      console.error('Payment not found for CheckoutRequestID:', CheckoutRequestID);
      return res.status(404).json({ message: 'Payment record not found' });
    }

    // Update payment record
    payment.resultCode = ResultCode.toString();
    payment.resultDesc = ResultDesc;

    if (ResultCode === 0) {
      // Payment successful
      payment.status = 'success';

      // Extract callback metadata
      if (CallbackMetadata && CallbackMetadata.Item) {
        const metadata = CallbackMetadata.Item;

        const receiptNumber = metadata.find((item) => item.Name === 'MpesaReceiptNumber');
        const transactionDate = metadata.find((item) => item.Name === 'TransactionDate');

        if (receiptNumber) {
          payment.mpesaReceiptNumber = receiptNumber.Value;
        }

        if (transactionDate) {
          // Convert M-Pesa timestamp (YYYYMMDDHHmmss) to Date
          const dateStr = transactionDate.Value.toString();
          const year = dateStr.substring(0, 4);
          const month = dateStr.substring(4, 6);
          const day = dateStr.substring(6, 8);
          const hour = dateStr.substring(8, 10);
          const minute = dateStr.substring(10, 12);
          const second = dateStr.substring(12, 14);
          payment.transactionDate = new Date(
            `${year}-${month}-${day}T${hour}:${minute}:${second}`
          );
        }
      }

      await payment.save();

      // Update user payment status
      await User.findByIdAndUpdate(payment.userId, {
        paymentStatus: 'paid',
        isVerified: true,
      });

      console.log('Payment successful for user:', payment.userId);
    } else {
      // Payment failed
      payment.status = 'failed';
      await payment.save();

      await User.findByIdAndUpdate(payment.userId, {
        paymentStatus: 'failed',
      });

      console.log('Payment failed for user:', payment.userId, 'Reason:', ResultDesc);
    }

    // Always return success to M-Pesa
    res.status(200).json({ ResultCode: 0, ResultDesc: 'Accepted' });
  } catch (error) {
    console.error('M-Pesa callback error:', error);
    // Still return success to M-Pesa to avoid retries
    res.status(200).json({ ResultCode: 0, ResultDesc: 'Accepted' });
  }
};

// @desc    Check payment status
// @route   GET /api/payment/status/:checkoutRequestID
// @access  Public
export const checkPaymentStatus = async (req, res) => {
  try {
    const { checkoutRequestID } = req.params;

    const payment = await Payment.findOne({ checkoutRequestID });

    if (!payment) {
      return res.status(404).json({ message: 'Payment not found' });
    }

    // If still pending, try to query M-Pesa
    if (payment.status === 'pending') {
      try {
        const mpesaStatus = await querySTKPushStatus(checkoutRequestID);

        if (mpesaStatus.ResultCode === '0') {
          payment.status = 'success';
          payment.resultCode = '0';
          payment.resultDesc = mpesaStatus.ResultDesc;
          await payment.save();

          await User.findByIdAndUpdate(payment.userId, {
            paymentStatus: 'paid',
            isVerified: true,
          });
        }
      } catch (error) {
        console.error('Error querying M-Pesa status:', error.message);
      }
    }

    res.json({
      status: payment.status,
      amount: payment.amount,
      mpesaReceiptNumber: payment.mpesaReceiptNumber,
      resultDesc: payment.resultDesc,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get user's payment history
// @route   GET /api/payment/history
// @access  Private
export const getPaymentHistory = async (req, res) => {
  try {
    const payments = await Payment.find({ userId: req.user._id }).sort({ createdAt: -1 });

    res.json(payments);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
