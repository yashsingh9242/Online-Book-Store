const Category = require('../models/Category');
const Author = require('../models/Author');
const Publisher = require('../models/Publisher');
const Book = require('../models/Book');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { toSlug } = require('../utils/slugify');

// Categories
const getCategories = asyncHandler(async (req, res) => {
  const categories = await Category.find().sort({ sortOrder: 1, name: 1 });
  const counts = await Book.aggregate([
    { $match: { isActive: true } },
    { $group: { _id: '$category', count: { $sum: 1 } } },
  ]);
  const countMap = new Map(counts.map((c) => [String(c._id), c.count]));
  const enriched = categories.map((cat) => ({
    ...cat.toObject(),
    bookCount: countMap.get(String(cat._id)) || 0,
  }));
  res.json({ success: true, categories: enriched });
});

const createCategory = asyncHandler(async (req, res) => {
  const { name, description, image, sortOrder = 0 } = req.body;
  if (!name) throw new ApiError(400, 'Category name is required');
  const category = await Category.create({
    name: name.trim(),
    slug: toSlug(name),
    description: description || '',
    image: image || '',
    sortOrder: Number(sortOrder) || 0,
  });
  res.status(201).json({ success: true, category });
});

const updateCategory = asyncHandler(async (req, res) => {
  const category = await Category.findById(req.params.id);
  if (!category) throw new ApiError(404, 'Category not found');
  if (req.body.name) {
    category.name = req.body.name.trim();
    category.slug = toSlug(req.body.name);
  }
  if (req.body.description !== undefined) category.description = req.body.description;
  if (req.body.image !== undefined) category.image = req.body.image;
  if (req.body.isActive !== undefined) category.isActive = req.body.isActive;
  if (req.body.sortOrder !== undefined) category.sortOrder = Number(req.body.sortOrder);
  await category.save();
  res.json({ success: true, category });
});

const deleteCategory = asyncHandler(async (req, res) => {
  const linked = await Book.countDocuments({ category: req.params.id });
  if (linked > 0) {
    throw new ApiError(400, `Cannot delete category used by ${linked} book(s).`);
  }
  const deleted = await Category.findByIdAndDelete(req.params.id);
  if (!deleted) throw new ApiError(404, 'Category not found');
  res.json({ success: true, message: 'Category deleted' });
});

// Authors
const getAuthors = asyncHandler(async (req, res) => {
  const authors = await Author.find().sort({ name: 1 });
  res.json({ success: true, authors });
});

const createAuthor = asyncHandler(async (req, res) => {
  const { name, bio, nationality, photo, website } = req.body;
  if (!name) throw new ApiError(400, 'Author name is required');
  const baseSlug = toSlug(name);
  const exists = await Author.findOne({ slug: baseSlug });
  const slug = exists ? `${baseSlug}-${Date.now().toString().slice(-4)}` : baseSlug;
  const author = await Author.create({
    name: name.trim(),
    slug,
    bio: bio || '',
    nationality: nationality || '',
    photo: photo || '',
    website: website || '',
  });
  res.status(201).json({ success: true, author });
});

const updateAuthor = asyncHandler(async (req, res) => {
  const author = await Author.findById(req.params.id);
  if (!author) throw new ApiError(404, 'Author not found');
  ['name', 'bio', 'nationality', 'photo', 'website', 'isActive'].forEach((field) => {
    if (req.body[field] !== undefined) author[field] = req.body[field];
  });
  if (req.body.name) author.slug = toSlug(req.body.name);
  await author.save();
  res.json({ success: true, author });
});

const deleteAuthor = asyncHandler(async (req, res) => {
  const linked = await Book.countDocuments({ author: req.params.id });
  if (linked > 0) {
    throw new ApiError(400, `Cannot delete author linked to ${linked} book(s).`);
  }
  const deleted = await Author.findByIdAndDelete(req.params.id);
  if (!deleted) throw new ApiError(404, 'Author not found');
  res.json({ success: true, message: 'Author deleted' });
});

// Publishers
const getPublishers = asyncHandler(async (req, res) => {
  const publishers = await Publisher.find().sort({ name: 1 });
  res.json({ success: true, publishers });
});

const createPublisher = asyncHandler(async (req, res) => {
  const { name, description, country, website, contactEmail } = req.body;
  if (!name) throw new ApiError(400, 'Publisher name is required');
  const publisher = await Publisher.create({
    name: name.trim(),
    slug: toSlug(name),
    description: description || '',
    country: country || '',
    website: website || '',
    contactEmail: contactEmail || '',
  });
  res.status(201).json({ success: true, publisher });
});

const updatePublisher = asyncHandler(async (req, res) => {
  const publisher = await Publisher.findById(req.params.id);
  if (!publisher) throw new ApiError(404, 'Publisher not found');
  ['name', 'description', 'country', 'website', 'contactEmail', 'isActive'].forEach((field) => {
    if (req.body[field] !== undefined) publisher[field] = req.body[field];
  });
  if (req.body.name) publisher.slug = toSlug(req.body.name);
  await publisher.save();
  res.json({ success: true, publisher });
});

const deletePublisher = asyncHandler(async (req, res) => {
  const linked = await Book.countDocuments({ publisher: req.params.id });
  if (linked > 0) {
    throw new ApiError(400, `Cannot delete publisher linked to ${linked} book(s).`);
  }
  const deleted = await Publisher.findByIdAndDelete(req.params.id);
  if (!deleted) throw new ApiError(404, 'Publisher not found');
  res.json({ success: true, message: 'Publisher deleted' });
});

module.exports = {
  getCategories,
  createCategory,
  updateCategory,
  deleteCategory,
  getAuthors,
  createAuthor,
  updateAuthor,
  deleteAuthor,
  getPublishers,
  createPublisher,
  updatePublisher,
  deletePublisher,
};
