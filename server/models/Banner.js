const mongoose = require('mongoose');

const bannerSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Banner title is required'],
      trim: true,
    },
    subtitle: {
      type: String,
      default: '',
      trim: true,
    },
    badgeText: {
      type: String,
      default: 'Curated Collection',
      trim: true,
    },
    ctaText: {
      type: String,
      default: 'Explore Catalog',
      trim: true,
    },
    ctaLink: {
      type: String,
      default: '/books',
      trim: true,
    },
    image: {
      type: String,
      default: '',
    },
    placement: {
      type: String,
      enum: ['hero', 'offer', 'promo'],
      default: 'hero',
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    sortOrder: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

bannerSchema.index({ placement: 1, isActive: 1, sortOrder: 1 });

module.exports = mongoose.model('Banner', bannerSchema);
