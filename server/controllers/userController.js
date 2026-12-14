const User = require('../models/User');
const BorrowRecord = require('../models/BorrowRecord');
const Fine = require('../models/Fine');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { logActivity } = require('../services/activityService');

const getUsers = asyncHandler(async (req, res) => {
  const { role, search, page = 1, limit = 20 } = req.query;
  const query = {};
  if (role) query.role = role;
  if (req.user.role === 'librarian') {
    query.role = 'customer';
  }
  if (search) {
    query.$or = [
      { name: { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } },
      { libraryCardNumber: { $regex: search, $options: 'i' } },
    ];
  }

  const skip = (Number(page) - 1) * Number(limit);
  const [users, total] = await Promise.all([
    User.find(query)
      .select('-password -resetPasswordToken -resetPasswordExpire')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit)),
    User.countDocuments(query),
  ]);

  res.json({
    success: true,
    users,
    pagination: {
      total,
      page: Number(page),
      pages: Math.ceil(total / Number(limit)),
    },
  });
});

const getUserById = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id).select('-password');
  if (!user) throw new ApiError(404, 'User not found');

  const [activeBorrows, unpaidFines] = await Promise.all([
    BorrowRecord.countDocuments({ user: user._id, status: { $in: ['borrowed', 'overdue'] } }),
    Fine.find({ user: user._id, status: 'unpaid' }),
  ]);

  const totalUnpaidFine = unpaidFines.reduce((sum, f) => sum + f.amount, 0);

  res.json({
    success: true,
    user,
    librarySummary: { activeBorrows, totalUnpaidFine },
  });
});

const createStaffUser = asyncHandler(async (req, res) => {
  const { name, email, password, phone, role = 'librarian' } = req.body;
  if (!['librarian', 'admin', 'customer'].includes(role)) {
    throw new ApiError(400, 'Invalid user role');
  }
  const existing = await User.findOne({ email: email.toLowerCase() });
  if (existing) {
    throw new ApiError(409, 'Email is already registered');
  }

  const user = await User.create({
    name,
    email,
    password: password || 'Staff@12345',
    phone: phone || '',
    role,
  });

  await logActivity({
    user: req.user,
    action: 'USER_CREATED',
    entityType: 'User',
    entityId: user._id,
    description: `Admin created ${role} account: ${user.email}`,
    ipAddress: req.ip,
  });

  res.status(201).json({
    success: true,
    user: {
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      phone: user.phone,
      libraryCardNumber: user.libraryCardNumber,
      isActive: user.isActive,
      createdAt: user.createdAt,
    },
  });
});

const updateUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) throw new ApiError(404, 'User not found');

  const { name, phone, isActive, membershipStatus, maxBorrowLimit, role } = req.body;

  if (req.user.role === 'librarian') {
    if (user.role !== 'customer') {
      throw new ApiError(403, 'Librarians can only update library member profiles.');
    }
    if (membershipStatus) user.membershipStatus = membershipStatus;
    if (maxBorrowLimit !== undefined) user.maxBorrowLimit = Number(maxBorrowLimit);
  } else {
    if (name) user.name = name;
    if (phone !== undefined) user.phone = phone;
    if (isActive !== undefined) user.isActive = isActive;
    if (membershipStatus) user.membershipStatus = membershipStatus;
    if (maxBorrowLimit !== undefined) user.maxBorrowLimit = Number(maxBorrowLimit);
    if (role && ['customer', 'librarian', 'admin'].includes(role)) user.role = role;
  }

  await user.save();

  await logActivity({
    user: req.user,
    action: 'USER_UPDATED',
    entityType: 'User',
    entityId: user._id,
    description: `Updated user ${user.email}`,
    ipAddress: req.ip,
  });

  res.json({ success: true, user });
});

const deleteUser = asyncHandler(async (req, res) => {
  if (String(req.user._id) === req.params.id) {
    throw new ApiError(400, 'You cannot delete your own account.');
  }
  const user = await User.findById(req.params.id);
  if (!user) throw new ApiError(404, 'User not found');

  await user.deleteOne();
  await logActivity({
    user: req.user,
    action: 'USER_DELETED',
    entityType: 'User',
    entityId: req.params.id,
    description: `Deleted user ${user.email}`,
    ipAddress: req.ip,
  });

  res.json({ success: true, message: 'User removed successfully' });
});

module.exports = {
  getUsers,
  getUserById,
  createStaffUser,
  updateUser,
  deleteUser,
};
