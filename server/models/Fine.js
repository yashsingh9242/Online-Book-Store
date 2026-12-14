const mongoose = require('mongoose');

const fineSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    borrowRecord: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'BorrowRecord',
      required: true,
      unique: true,
    },
    book: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Book',
      required: true,
    },
    overdueDays: {
      type: Number,
      required: true,
      min: 1,
    },
    ratePerDay: {
      type: Number,
      required: true,
      default: 10,
      min: 1,
    },
    amount: {
      type: Number,
      required: true,
      min: 0,
    },
    paidAmount: {
      type: Number,
      default: 0,
      min: 0,
    },
    status: {
      type: String,
      enum: ['unpaid', 'paid', 'waived'],
      default: 'unpaid',
    },
    paymentMethod: {
      type: String,
      enum: ['cash', 'upi', 'card', 'razorpay', 'waived', ''],
      default: '',
    },
    paidAt: Date,
    collectedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    notes: {
      type: String,
      default: '',
    },
  },
  { timestamps: true }
);

fineSchema.index({ user: 1, status: 1 });

module.exports = mongoose.model('Fine', fineSchema);
