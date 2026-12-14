const mongoose = require('mongoose');

const bookSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Book title is required'],
      trim: true,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    isbn: {
      type: String,
      required: [true, 'ISBN is required'],
      unique: true,
      trim: true,
    },
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Author',
      required: [true, 'Author is required'],
    },
    publisher: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Publisher',
      required: [true, 'Publisher is required'],
    },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Category',
      required: [true, 'Category is required'],
    },
    description: {
      type: String,
      required: [true, 'Book description is required'],
      trim: true,
    },
    coverImage: {
      type: String,
      required: [true, 'Cover image is required'],
    },
    coverPublicId: {
      type: String,
      default: '',
    },
    price: {
      type: Number,
      required: [true, 'Price is required'],
      min: [0, 'Price cannot be negative'],
    },
    discountPercent: {
      type: Number,
      default: 0,
      min: 0,
      max: 90,
    },
    language: {
      type: String,
      default: 'English',
      trim: true,
    },
    pages: {
      type: Number,
      required: [true, 'Number of pages is required'],
      min: [1, 'Pages must be at least 1'],
    },
    publicationDate: {
      type: Date,
      required: [true, 'Publication date is required'],
    },
    format: {
      type: String,
      enum: ['Hardcover', 'Paperback', 'Trade Paperback'],
      default: 'Paperback',
    },
    // Strictly separated Online Store inventory
    storeStock: {
      type: Number,
      required: true,
      default: 0,
      min: [0, 'Store stock cannot be negative'],
    },
    // Strictly separated Physical Library inventory
    libraryTotalCopies: {
      type: Number,
      required: true,
      default: 0,
      min: [0, 'Library total copies cannot be negative'],
    },
    libraryAvailableCopies: {
      type: Number,
      required: true,
      default: 0,
      min: [0, 'Available library copies cannot be negative'],
    },
    libraryBorrowedCopies: {
      type: Number,
      required: true,
      default: 0,
      min: [0, 'Borrowed library copies cannot be negative'],
    },
    shelfLocation: {
      type: String,
      default: 'Main Reading Room',
      trim: true,
    },
    ratingAverage: {
      type: Number,
      default: 0,
      min: 0,
      max: 5,
    },
    ratingCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    salesCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    borrowCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    isFeatured: {
      type: Boolean,
      default: false,
    },
    isBestSeller: {
      type: Boolean,
      default: false,
    },
    isTrending: {
      type: Boolean,
      default: false,
    },
    isSpecialOffer: {
      type: Boolean,
      default: false,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

bookSchema.virtual('effectivePrice').get(function () {
  const discount = this.discountPercent || 0;
  return Number((this.price * (1 - discount / 100)).toFixed(2));
});

bookSchema.pre('validate', function (next) {
  if (this.libraryAvailableCopies + this.libraryBorrowedCopies > this.libraryTotalCopies) {
    return next(
      new Error('Available + borrowed library copies cannot exceed total physical library copies')
    );
  }
  next();
});

bookSchema.index({ title: 'text', description: 'text', isbn: 'text' });
bookSchema.index({ category: 1, price: 1, ratingAverage: -1 });
bookSchema.index({ isFeatured: 1, isBestSeller: 1, isTrending: 1, isSpecialOffer: 1 });

module.exports = mongoose.model('Book', bookSchema);
