import mongoose from 'mongoose';

const paymentSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    phoneNumber: {
      type: String,
      required: [true, 'Phone number is required'],
      trim: true,
    },
    amount: {
      type: Number,
      required: [true, 'Amount is required'],
      min: 0,
    },
    mpesaReceiptNumber: {
      type: String,
      trim: true,
    },
    merchantRequestID: {
      type: String,
      trim: true,
    },
    checkoutRequestID: {
      type: String,
      trim: true,
    },
    status: {
      type: String,
      enum: ['pending', 'success', 'failed', 'cancelled'],
      default: 'pending',
    },
    resultCode: {
      type: String,
    },
    resultDesc: {
      type: String,
    },
    transactionDate: {
      type: Date,
    },
  },
  {
    timestamps: true,
  }
);

// Index for efficient queries
paymentSchema.index({ userId: 1, status: 1 });
paymentSchema.index({ checkoutRequestID: 1 });

const Payment = mongoose.model('Payment', paymentSchema);

export default Payment;
