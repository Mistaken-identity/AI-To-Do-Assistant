const mongoose = require('mongoose');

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
    },
    amount: {
      type: Number,
      required: [true, 'Amount is required'],
    },
    mpesaReceipt: {
      type: String,
      default: null,
    },
    merchantRequestId: {
      type: String,
    },
    checkoutRequestId: {
      type: String,
    },
    status: {
      type: String,
      enum: ['pending', 'completed', 'failed', 'cancelled'],
      default: 'pending',
    },
    resultCode: {
      type: Number,
    },
    resultDesc: {
      type: String,
    },
  },
  {
    timestamps: true,
  }
);

paymentSchema.index({ userId: 1 });
paymentSchema.index({ checkoutRequestId: 1 });
paymentSchema.index({ status: 1 });

module.exports = mongoose.model('Payment', paymentSchema);
