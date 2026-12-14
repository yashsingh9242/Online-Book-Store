const mongoose = require('mongoose');

const siteSettingSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      required: true,
      unique: true,
      default: 'global',
    },
    storeName: { type: String, default: 'BookNest' },
    tagline: { type: String, default: 'Independent Bookstore & Lending Library' },
    contactEmail: { type: String, default: 'concierge@booknest.local' },
    contactPhone: { type: String, default: '+91 80 4120 8890' },
    address: { type: String, default: '42 Heritage Arcade, Church Street, Bengaluru 560001' },
    currencySymbol: { type: String, default: '₹' },
    shippingFee: { type: Number, default: 60 },
    freeShippingThreshold: { type: Number, default: 799 },
    taxRatePercent: { type: Number, default: 0 },
    defaultBorrowDays: { type: Number, default: 14 },
    finePerDay: { type: Number, default: 10 },
    defaultMaxBorrowLimit: { type: Number, default: 4 },
    reservationHoldHours: { type: Number, default: 48 },
    enableCod: { type: Boolean, default: true },
    enableRazorpay: { type: Boolean, default: true },
    announcementText: {
      type: String,
      default: 'Complimentary shipping on bookstore orders above ₹799 · 14-day library lending',
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('SiteSetting', siteSettingSchema);
