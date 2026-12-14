const mongoose = require('mongoose');

const borrowRecordSchema = new mongoose.Schema(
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
    borrowRequest: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'BorrowRequest',
    },
    issuedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    returnedTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    issueDate: {
      type: Date,
      default: Date.now,
    },
    dueDate: {
      type: Date,
      required: true,
    },
    returnDate: Date,
    renewalCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    maxRenewals: {
      type: Number,
      default: 2,
    },
    status: {
      type: String,
      enum: ['borrowed', 'overdue', 'returned'],
      default: 'borrowed',
    },
    conditionOnReturn: {
      type: String,
      enum: ['good', 'worn', 'damaged', ''],
      default: '',
    },
    notes: {
      type: String,
      default: '',
    },
  },
  { timestamps: true }
);

borrowRecordSchema.index({ user: 1, status: 1 });
borrowRecordSchema.index({ book: 1, status: 1 });
borrowRecordSchema.index({ status: 1, dueDate: 1 });

module.exports = mongoose.model('BorrowRecord', borrowRecordSchema);
