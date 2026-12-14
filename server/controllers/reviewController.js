const Review = require('../models/Review');
const Book = require('../models/Book');
const Order = require('../models/Order');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');

const recalculateBookRating = async (bookId) => {
  const stats = await Review.aggregate([
    { $match: { book: bookId, isApproved: true } },
    {
      $group: {
        _id: '$book',
        avgRating: { $avg: '$rating' },
        count: { $sum: 1 },
      },
    },
  ]);

  if (stats.length > 0) {
    await Book.findByIdAndUpdate(bookId, {
      ratingAverage: Number(stats[0].avgRating.toFixed(1)),
      ratingCount: stats[0].count,
    });
  } else {
    await Book.findByIdAndUpdate(bookId, {
      ratingAverage: 0,
      ratingCount: 0,
    });
  }
};

const getBookReviews = asyncHandler(async (req, res) => {
  const reviews = await Review.find({ book: req.params.bookId, isApproved: true })
    .populate('user', 'name avatar')
    .sort({ createdAt: -1 });
  res.json({ success: true, reviews });
});

const getAllReviews = asyncHandler(async (req, res) => {
  const reviews = await Review.find()
    .populate('user', 'name email')
    .populate('book', 'title isbn')
    .sort({ createdAt: -1 });
  res.json({ success: true, reviews });
});

const upsertReview = asyncHandler(async (req, res) => {
  const { bookId } = req.params;
  const { rating, title = '', comment } = req.body;

  const book = await Book.findById(bookId);
  if (!book) throw new ApiError(404, 'Book not found');

  const purchased = await Order.exists({
    user: req.user._id,
    'items.book': book._id,
    orderStatus: { $ne: 'cancelled' },
  });

  const review = await Review.findOneAndUpdate(
    { user: req.user._id, book: book._id },
    {
      rating: Number(rating),
      title,
      comment,
      isVerifiedPurchase: Boolean(purchased),
      isApproved: true,
    },
    { upsert: true, new: true, runValidators: true }
  ).populate('user', 'name avatar');

  await recalculateBookRating(book._id);

  res.status(201).json({ success: true, review });
});

const toggleReviewApproval = asyncHandler(async (req, res) => {
  const review = await Review.findById(req.params.id);
  if (!review) throw new ApiError(404, 'Review not found');

  review.isApproved = req.body.isApproved !== undefined ? req.body.isApproved : !review.isApproved;
  await review.save();
  await recalculateBookRating(review.book);

  res.json({ success: true, review });
});

const deleteReview = asyncHandler(async (req, res) => {
  const review = await Review.findById(req.params.id);
  if (!review) throw new ApiError(404, 'Review not found');

  if (
    req.user.role !== 'admin' &&
    String(review.user) !== String(req.user._id)
  ) {
    throw new ApiError(403, 'Not authorized to delete this review');
  }

  const bookId = review.book;
  await review.deleteOne();
  await recalculateBookRating(bookId);

  res.json({ success: true, message: 'Review deleted' });
});

module.exports = {
  getBookReviews,
  getAllReviews,
  upsertReview,
  toggleReviewApproval,
  deleteReview,
};
