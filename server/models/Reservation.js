const mongoose = require('mongoose');

const reservationSchema = new mongoose.Schema(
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
    queuePosition: {
      type: Number,
      required: true,
      min: 1,
    },
    status: {
      type: String,
      enum: ['waiting', 'ready', 'fulfilled', 'cancelled', 'expired'],
      default: 'waiting',
    },
    notifiedAt: Date,
    expiresAt: Date,
    notes: {
      type: String,
      default: '',
    },
  },
  { timestamps: true }
);

reservationSchema.index({ book: 1, status: 1, queuePosition: 1 });
reservationSchema.index({ user: 1, status: 1 });

module.exports = mongoose.model('Reservation', reservationSchema);
