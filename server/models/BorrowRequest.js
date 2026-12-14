const mongoose = require('mongoose');

const borrowRequestSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    book: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Book',
      required: true,
    },
    status: {
      type: String,
      enum: ['pending', 'approved', 'rejected', 'cancelled'],
      default: 'pending',
    },
    requestedDays: {
      type: Number,
      default: 14,
      min: 1,
      max: 30,
    },
    requestNote: {
      type: String,
      default: '',
      trim: true,
    },
    reviewedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    reviewedAt: Date,
    rejectionReason: {
      type: String,
      default: '',
    },
  },
  { timestamps: true }
);

borrowRequestSchema.index({ user: 1, status: 1 });
borrowRequestSchema.index({ book: 1, status: 1 });

module.exports = mongoose.model('BorrowRequest', borrowRequestSchema);
