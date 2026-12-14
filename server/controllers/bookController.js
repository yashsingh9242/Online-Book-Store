const Book = require('../models/Book');
const Author = require('../models/Author');
const Category = require('../models/Category');
const Publisher = require('../models/Publisher');
const InventoryTransaction = require('../models/InventoryTransaction');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { toSlug } = require('../utils/slugify');
const { cleanIsbn, isValidIsbn } = require('../utils/isbnValidator');
const { uploadImageFile } = require('../middleware/uploadMiddleware');
const { logActivity } = require('../services/activityService');

const getBooks = asyncHandler(async (req, res) => {
  const {
    search,
    category,
    author,
    publisher,
    minPrice,
    maxPrice,
    minRating,
    availability,
    featured,
    bestSeller,
    trending,
    specialOffer,
    sort = 'newest',
    page = 1,
    limit = 12,
    includeInactive,
  } = req.query;

  const query = {};
  if (!includeInactive || !req.user || !['admin', 'librarian'].includes(req.user.role)) {
    query.isActive = true;
  }

  if (search && search.trim()) {
    const term = search.trim();
    const matchingAuthors = await Author.find({
      name: { $regex: term, $options: 'i' },
    }).select('_id');
    const authorIds = matchingAuthors.map((a) => a._id);

    query.$or = [
      { title: { $regex: term, $options: 'i' } },
      { isbn: { $regex: term.replace(/[-\s]/g, ''), $options: 'i' } },
      { author: { $in: authorIds } },
    ];
  }

  if (category) {
    const catDoc = await Category.findOne({
      $or: [
        ...(category.match(/^[0-9a-fA-F]{24}$/) ? [{ _id: category }] : []),
        { slug: category.toLowerCase() },
      ],
    });
    if (catDoc) query.category = catDoc._id;
    else if (category.match(/^[0-9a-fA-F]{24}$/)) query.category = category;
    else query.category = null;
  }

  if (author) query.author = author;
  if (publisher) query.publisher = publisher;

  if (minPrice !== undefined || maxPrice !== undefined) {
    query.price = {};
    if (minPrice !== undefined && minPrice !== '') query.price.$gte = Number(minPrice);
    if (maxPrice !== undefined && maxPrice !== '') query.price.$lte = Number(maxPrice);
  }

  if (minRating) {
    query.ratingAverage = { $gte: Number(minRating) };
  }

  if (availability === 'store') {
    query.storeStock = { $gt: 0 };
  } else if (availability === 'library') {
    query.libraryAvailableCopies = { $gt: 0 };
  } else if (availability === 'out_of_stock') {
    query.storeStock = 0;
  }

  if (featured === 'true') query.isFeatured = true;
  if (bestSeller === 'true') query.isBestSeller = true;
  if (trending === 'true') query.isTrending = true;
  if (specialOffer === 'true') query.isSpecialOffer = true;

  const sortMap = {
    newest: { createdAt: -1 },
    price_asc: { price: 1 },
    price_desc: { price: -1 },
    rating: { ratingAverage: -1, ratingCount: -1 },
    popular: { salesCount: -1, borrowCount: -1 },
    title: { title: 1 },
  };
  const sortOption = sortMap[sort] || sortMap.newest;

  const pageNum = Math.max(1, Number(page) || 1);
  const limitNum = Math.min(50, Math.max(1, Number(limit) || 12));
  const skip = (pageNum - 1) * limitNum;

  const [books, total] = await Promise.all([
    Book.find(query)
      .populate('author', 'name slug nationality')
      .populate('category', 'name slug')
      .populate('publisher', 'name slug')
      .sort(sortOption)
      .skip(skip)
      .limit(limitNum),
    Book.countDocuments(query),
  ]);

  res.json({
    success: true,
    books,
    pagination: {
      total,
      page: pageNum,
      limit: limitNum,
      pages: Math.ceil(total / limitNum),
    },
  });
});

const getBookById = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const query = id.match(/^[0-9a-fA-F]{24}$/) ? { _id: id } : { slug: id };

  const book = await Book.findOne(query)
    .populate('author', 'name slug bio nationality photo')
    .populate('category', 'name slug description')
    .populate('publisher', 'name slug country website');

  if (!book) throw new ApiError(404, 'Book not found');

  const relatedBooks = await Book.find({
    _id: { $ne: book._id },
    category: book.category?._id,
    isActive: true,
  })
    .populate('author', 'name slug')
    .populate('category', 'name slug')
    .limit(4);

  res.json({
    success: true,
    book,
    relatedBooks,
  });
});

const createBook = asyncHandler(async (req, res) => {
  const {
    title,
    isbn,
    author,
    publisher,
    category,
    description,
    price,
    discountPercent = 0,
    language = 'English',
    pages,
    publicationDate,
    format = 'Paperback',
    storeStock = 0,
    libraryTotalCopies = 0,
    shelfLocation = 'Main Reading Room',
    isFeatured = false,
    isBestSeller = false,
    isTrending = false,
    isSpecialOffer = false,
    coverImage: coverUrlInput,
  } = req.body;

  const normalizedIsbn = cleanIsbn(isbn);
  if (!isValidIsbn(normalizedIsbn)) {
    throw new ApiError(400, 'Please enter a valid ISBN-10 or ISBN-13');
  }

  let coverImage = coverUrlInput || '';
  let coverPublicId = '';

  if (req.file) {
    const uploaded = await uploadImageFile(req.file, 'books');
    coverImage = uploaded.url;
    coverPublicId = uploaded.publicId;
  }

  if (!coverImage) {
    throw new ApiError(400, 'Book cover image (file upload or URL) is required');
  }

  const baseSlug = toSlug(title);
  const existingSlug = await Book.findOne({ slug: baseSlug });
  const slug = existingSlug ? `${baseSlug}-${Date.now().toString().slice(-4)}` : baseSlug;

  const libTotal = Math.max(0, Number(libraryTotalCopies) || 0);
  const sStock = Math.max(0, Number(storeStock) || 0);

  const book = await Book.create({
    title: title.trim(),
    slug,
    isbn: normalizedIsbn,
    author,
    publisher,
    category,
    description,
    coverImage,
    coverPublicId,
    price: Number(price),
    discountPercent: Number(discountPercent) || 0,
    language,
    pages: Number(pages),
    publicationDate,
    format,
    storeStock: sStock,
    libraryTotalCopies: libTotal,
    libraryAvailableCopies: libTotal,
    libraryBorrowedCopies: 0,
    shelfLocation,
    isFeatured: isFeatured === true || isFeatured === 'true',
    isBestSeller: isBestSeller === true || isBestSeller === 'true',
    isTrending: isTrending === true || isTrending === 'true',
    isSpecialOffer: isSpecialOffer === true || isSpecialOffer === 'true',
  });

  if (sStock > 0) {
    await InventoryTransaction.create({
      book: book._id,
      inventoryType: 'store',
      action: 'restock',
      quantityChange: sStock,
      previousValue: 0,
      newValue: sStock,
      performedBy: req.user._id,
      note: 'Initial bookstore stock on creation',
    });
  }

  if (libTotal > 0) {
    await InventoryTransaction.create({
      book: book._id,
      inventoryType: 'library',
      action: 'restock',
      quantityChange: libTotal,
      previousValue: 0,
      newValue: libTotal,
      performedBy: req.user._id,
      note: 'Initial physical library copies on creation',
    });
  }

  await logActivity({
    user: req.user,
    action: 'BOOK_CREATED',
    entityType: 'Book',
    entityId: book._id,
    description: `Added book "${book.title}" (ISBN: ${book.isbn})`,
    ipAddress: req.ip,
  });

  const populated = await Book.findById(book._id)
    .populate('author', 'name slug')
    .populate('category', 'name slug')
    .populate('publisher', 'name slug');

  res.status(201).json({ success: true, book: populated });
});

const updateBook = asyncHandler(async (req, res) => {
  const book = await Book.findById(req.params.id);
  if (!book) throw new ApiError(404, 'Book not found');

  const prevStoreStock = book.storeStock;
  const prevLibraryTotal = book.libraryTotalCopies;

  if (req.body.isbn) {
    const normalizedIsbn = cleanIsbn(req.body.isbn);
    if (!isValidIsbn(normalizedIsbn)) {
      throw new ApiError(400, 'Please enter a valid ISBN-10 or ISBN-13');
    }
    book.isbn = normalizedIsbn;
  }

  if (req.file) {
    const uploaded = await uploadImageFile(req.file, 'books');
    book.coverImage = uploaded.url;
    book.coverPublicId = uploaded.publicId;
  } else if (req.body.coverImage) {
    book.coverImage = req.body.coverImage;
  }

  const scalarFields = [
    'title',
    'author',
    'publisher',
    'category',
    'description',
    'language',
    'format',
    'shelfLocation',
    'publicationDate',
  ];
  scalarFields.forEach((field) => {
    if (req.body[field] !== undefined) book[field] = req.body[field];
  });

  if (req.body.price !== undefined) book.price = Number(req.body.price);
  if (req.body.discountPercent !== undefined) book.discountPercent = Number(req.body.discountPercent);
  if (req.body.pages !== undefined) book.pages = Number(req.body.pages);

  if (req.body.storeStock !== undefined) {
    book.storeStock = Math.max(0, Number(req.body.storeStock));
  }

  if (req.body.libraryTotalCopies !== undefined) {
    const newTotal = Math.max(0, Number(req.body.libraryTotalCopies));
    if (newTotal < book.libraryBorrowedCopies) {
      throw new ApiError(
        400,
        `Cannot reduce total library copies below currently borrowed count (${book.libraryBorrowedCopies}).`
      );
    }
    book.libraryTotalCopies = newTotal;
    book.libraryAvailableCopies = newTotal - book.libraryBorrowedCopies;
  }

  ['isFeatured', 'isBestSeller', 'isTrending', 'isSpecialOffer', 'isActive'].forEach((flag) => {
    if (req.body[flag] !== undefined) {
      book[flag] = req.body[flag] === true || req.body[flag] === 'true';
    }
  });

  await book.save();

  if (book.storeStock !== prevStoreStock) {
    await InventoryTransaction.create({
      book: book._id,
      inventoryType: 'store',
      action: 'adjustment',
      quantityChange: book.storeStock - prevStoreStock,
      previousValue: prevStoreStock,
      newValue: book.storeStock,
      performedBy: req.user._id,
      note: 'Updated store stock via book edit',
    });
  }

  if (book.libraryTotalCopies !== prevLibraryTotal) {
    await InventoryTransaction.create({
      book: book._id,
      inventoryType: 'library',
      action: 'adjustment',
      quantityChange: book.libraryTotalCopies - prevLibraryTotal,
      previousValue: prevLibraryTotal,
      newValue: book.libraryTotalCopies,
      performedBy: req.user._id,
      note: 'Updated library copies via book edit',
    });
  }

  await logActivity({
    user: req.user,
    action: 'BOOK_UPDATED',
    entityType: 'Book',
    entityId: book._id,
    description: `Updated book "${book.title}"`,
    ipAddress: req.ip,
  });

  const populated = await Book.findById(book._id)
    .populate('author', 'name slug')
    .populate('category', 'name slug')
    .populate('publisher', 'name slug');

  res.json({ success: true, book: populated });
});

const deleteBook = asyncHandler(async (req, res) => {
  const book = await Book.findById(req.params.id);
  if (!book) throw new ApiError(404, 'Book not found');

  if (book.libraryBorrowedCopies > 0) {
    throw new ApiError(400, 'Cannot delete a book while physical library copies are borrowed.');
  }

  await book.deleteOne();

  await logActivity({
    user: req.user,
    action: 'BOOK_DELETED',
    entityType: 'Book',
    entityId: req.params.id,
    description: `Deleted book "${book.title}"`,
    ipAddress: req.ip,
  });

  res.json({ success: true, message: 'Book deleted successfully' });
});

module.exports = {
  getBooks,
  getBookById,
  createBook,
  updateBook,
  deleteBook,
};
