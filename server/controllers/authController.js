const crypto = require('crypto');
const User = require('../models/User');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { generateToken } = require('../middleware/authMiddleware');
const { sendEmail } = require('../services/emailService');
const { logActivity } = require('../services/activityService');

const sanitizeUser = (user) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  phone: user.phone,
  avatar: user.avatar,
  libraryCardNumber: user.libraryCardNumber,
  maxBorrowLimit: user.maxBorrowLimit,
  membershipStatus: user.membershipStatus,
  isActive: user.isActive,
  createdAt: user.createdAt,
});

const register = asyncHandler(async (req, res) => {
  const { name, email, password, phone } = req.body;
  const existing = await User.findOne({ email: email.toLowerCase() });
  if (existing) {
    throw new ApiError(409, 'An account with this email already exists.');
  }

  const user = await User.create({
    name,
    email,
    password,
    phone: phone || '',
    role: 'customer',
  });

  const token = generateToken(user);

  await logActivity({
    user,
    action: 'USER_REGISTERED',
    entityType: 'User',
    entityId: user._id,
    description: `New customer registered: ${user.email}`,
    ipAddress: req.ip,
  });

  await sendEmail({
    to: user.email,
    subject: 'Welcome to BookNest',
    html: `<p>Welcome ${user.name}, your BookNest account and Library Card (${user.libraryCardNumber}) are ready.</p>`,
    text: `Welcome ${user.name}, your BookNest account and Library Card (${user.libraryCardNumber}) are ready.`,
  });

  res.status(201).json({
    success: true,
    token,
    user: sanitizeUser(user),
  });
});

const login = asyncHandler(async (req, res) => {
  const { email, password, portal } = req.body;
  const user = await User.findOne({ email: email.toLowerCase() }).select('+password');

  if (!user || !(await user.comparePassword(password))) {
    throw new ApiError(401, 'Invalid email or password.');
  }
  if (!user.isActive) {
    throw new ApiError(403, 'Account is deactivated. Please contact support.');
  }
  if (portal === 'admin' && user.role !== 'admin') {
    throw new ApiError(403, 'Admin portal access requires an administrator account.');
  }
  if (portal === 'librarian' && !['librarian', 'admin'].includes(user.role)) {
    throw new ApiError(403, 'Librarian portal access requires librarian or admin credentials.');
  }

  const token = generateToken(user);

  await logActivity({
    user,
    action: 'USER_LOGIN',
    entityType: 'User',
    entityId: user._id,
    description: `${user.role} signed in (${user.email})`,
    ipAddress: req.ip,
  });

  res.json({
    success: true,
    token,
    user: sanitizeUser(user),
  });
});

const getMe = asyncHandler(async (req, res) => {
  res.json({
    success: true,
    user: sanitizeUser(req.user),
  });
});

const updateProfile = asyncHandler(async (req, res) => {
  const { name, phone } = req.body;
  const user = await User.findById(req.user._id);
  if (!user) throw new ApiError(404, 'User not found');

  if (name) user.name = name.trim();
  if (phone !== undefined) user.phone = String(phone).trim();
  await user.save();

  res.json({
    success: true,
    message: 'Profile updated successfully',
    user: sanitizeUser(user),
  });
});

const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  if (!currentPassword || !newPassword || newPassword.length < 6) {
    throw new ApiError(400, 'Current password and a new password (min 6 chars) are required.');
  }

  const user = await User.findById(req.user._id).select('+password');
  if (!(await user.comparePassword(currentPassword))) {
    throw new ApiError(401, 'Current password is incorrect.');
  }

  user.password = newPassword;
  await user.save();

  res.json({
    success: true,
    message: 'Password updated successfully.',
  });
});

const forgotPassword = asyncHandler(async (req, res) => {
  const { email } = req.body;
  const user = await User.findOne({ email: email.toLowerCase() });

  if (!user) {
    return res.json({
      success: true,
      message: 'If an account matches this email, password reset instructions have been sent.',
    });
  }

  const rawToken = crypto.randomBytes(24).toString('hex');
  const hashedToken = crypto.createHash('sha256').update(rawToken).digest('hex');
  user.resetPasswordToken = hashedToken;
  user.resetPasswordExpire = Date.now() + 30 * 60 * 1000;
  await user.save({ validateBeforeSave: false });

  const clientUrl = process.env.CLIENT_URL || 'http://localhost:5173';
  const resetUrl = `${clientUrl}/reset-password/${rawToken}`;

  const emailResult = await sendEmail({
    to: user.email,
    subject: 'BookNest Password Reset',
    html: `<p>Click below to reset your BookNest password (valid for 30 minutes):</p><p><a href="${resetUrl}">${resetUrl}</a></p>`,
    text: `Reset your BookNest password: ${resetUrl}`,
  });

  res.json({
    success: true,
    message: emailResult.sent
      ? 'Password reset instructions sent to your email.'
      : 'Password reset token generated. Email delivery requires SMTP credentials in server/.env.',
    emailConfigured: emailResult.sent,
    ...(process.env.NODE_ENV !== 'production' && !emailResult.sent
      ? { devResetUrl: resetUrl }
      : {}),
  });
});

const resetPassword = asyncHandler(async (req, res) => {
  const hashedToken = crypto.createHash('sha256').update(req.params.token).digest('hex');
  const user = await User.findOne({
    resetPasswordToken: hashedToken,
    resetPasswordExpire: { $gt: Date.now() },
  });

  if (!user) {
    throw new ApiError(400, 'Password reset link is invalid or has expired.');
  }

  user.password = req.body.password;
  user.resetPasswordToken = undefined;
  user.resetPasswordExpire = undefined;
  await user.save();

  res.json({
    success: true,
    message: 'Password has been reset successfully. You can now sign in.',
  });
});

module.exports = {
  register,
  login,
  getMe,
  updateProfile,
  changePassword,
  forgotPassword,
  resetPassword,
};
