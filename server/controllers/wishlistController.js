const Wishlist = require('../models/Wishlist');
const Book = require('../models/Book');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');

const getWishlist = asyncHandler(async (req, res) => {
  let wishlist = await Wishlist.findOne({ user: req.user._id }).populate({
    path: 'books',
    populate: [
      { path: 'author', select: 'name slug' },
      { path: 'category', select: 'name slug' },
    ],
  });

  if (!wishlist) {
    wishlist = await Wishlist.create({ user: req.user._id, books: [] });
  }

  res.json({ success: true, books: wishlist.books });
});

const toggleWishlist = asyncHandler(async (req, res) => {
  const { bookId } = req.params;
  const book = await Book.findById(bookId);
  if (!book) throw new ApiError(404, 'Book not found');

  let wishlist = await Wishlist.findOne({ user: req.user._id });
  if (!wishlist) wishlist = await Wishlist.create({ user: req.user._id, books: [] });

  const exists = wishlist.books.some((id) => String(id) === String(bookId));
  if (exists) {
    wishlist.books = wishlist.books.filter((id) => String(id) !== String(bookId));
  } else {
    wishlist.books.push(bookId);
  }
  await wishlist.save();

  const populated = await Wishlist.findById(wishlist._id).populate({
    path: 'books',
    populate: [
      { path: 'author', select: 'name slug' },
      { path: 'category', select: 'name slug' },
    ],
  });

  res.json({
    success: true,
    added: !exists,
    message: exists ? 'Removed from wishlist' : 'Saved to wishlist',
    books: populated.books,
  });
});

module.exports = { getWishlist, toggleWishlist };
