const ContactMessage = require('../models/ContactMessage');
const Newsletter = require('../models/Newsletter');
const Banner = require('../models/Banner');
const SiteSetting = require('../models/SiteSetting');
const Review = require('../models/Review');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');

const submitContactMessage = asyncHandler(async (req, res) => {
  const { name, email, subject, message } = req.body;
  if (!name || !email || !subject || !message) {
    throw new ApiError(400, 'All fields are required.');
  }
  const doc = await ContactMessage.create({ name, email, subject, message });
  res.status(201).json({
    success: true,
    message: 'Thank you for reaching out. Our editorial & library desk will reply shortly.',
    contactMessage: doc,
  });
});

const getContactMessages = asyncHandler(async (req, res) => {
  const messages = await ContactMessage.find().sort({ createdAt: -1 });
  res.json({ success: true, messages });
});

const replyContactMessage = asyncHandler(async (req, res) => {
  const msg = await ContactMessage.findById(req.params.id);
  if (!msg) throw new ApiError(404, 'Message not found');
  msg.adminReply = req.body.adminReply || '';
  msg.status = req.body.status || 'replied';
  msg.repliedBy = req.user._id;
  await msg.save();
  res.json({ success: true, contactMessage: msg });
});

const subscribeNewsletter = asyncHandler(async (req, res) => {
  const { email } = req.body;
  if (!email) throw new ApiError(400, 'Email address is required.');

  const existing = await Newsletter.findOne({ email: email.toLowerCase().trim() });
  if (existing) {
    existing.isSubscribed = true;
    await existing.save();
    return res.json({
      success: true,
      message: 'You are subscribed to BookNest Literary Dispatches.',
    });
  }

  await Newsletter.create({ email: email.toLowerCase().trim() });
  res.status(201).json({
    success: true,
    message: 'Welcome to BookNest Literary Dispatches!',
  });
});

const getPublicSiteData = asyncHandler(async (req, res) => {
  const [banners, settings, testimonials] = await Promise.all([
    Banner.find({ isActive: true }).sort({ sortOrder: 1, createdAt: -1 }),
    SiteSetting.findOne({ key: 'global' }),
    Review.find({ isApproved: true, rating: { $gte: 4 } })
      .populate('user', 'name')
      .populate('book', 'title')
      .sort({ createdAt: -1 })
      .limit(6),
  ]);

  res.json({
    success: true,
    banners,
    settings,
    testimonials,
  });
});

module.exports = {
  submitContactMessage,
  getContactMessages,
  replyContactMessage,
  subscribeNewsletter,
  getPublicSiteData,
};
