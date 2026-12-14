const Book = require('../models/Book');
const User = require('../models/User');
const Order = require('../models/Order');
const BorrowRecord = require('../models/BorrowRecord');
const Banner = require('../models/Banner');
const SiteSetting = require('../models/SiteSetting');
const ActivityLog = require('../models/ActivityLog');
const InventoryTransaction = require('../models/InventoryTransaction');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { syncOverdueRecordsAndFines } = require('../services/fineService');
const { logActivity } = require('../services/activityService');

const getLast6MonthBuckets = () => {
  const buckets = [];
  const now = new Date();
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    const label = d.toLocaleDateString('en-US', { month: 'short', year: '2-digit' });
    buckets.push({ key, label });
  }
  return buckets;
};

const getAdminDashboard = asyncHandler(async (req, res) => {
  await syncOverdueRecordsAndFines();

  const sixMonthsAgo = new Date();
  sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 5);
  sixMonthsAgo.setDate(1);
  sixMonthsAgo.setHours(0, 0, 0, 0);

  const [
    totalBooks,
    totalUsers,
    totalLibraryMembers,
    totalOrders,
    pendingOrders,
    revenueAgg,
    inventoryAgg,
    activeBorrowings,
    overdueBooks,
    monthlyOrderAgg,
    monthlyRegAgg,
    popularBooks,
    mostBorrowedBooks,
    recentOrders,
    recentActivities,
  ] = await Promise.all([
    Book.countDocuments({ isActive: true }),
    User.countDocuments(),
    User.countDocuments({ role: 'customer', membershipStatus: 'active' }),
    Order.countDocuments(),
    Order.countDocuments({ orderStatus: { $in: ['pending', 'confirmed', 'processing'] } }),
    Order.aggregate([
      { $match: { orderStatus: { $ne: 'cancelled' } } },
      { $group: { _id: null, total: { $sum: '$totalAmount' } } },
    ]),
    Book.aggregate([
      { $match: { isActive: true } },
      {
        $group: {
          _id: null,
          storeStock: { $sum: '$storeStock' },
          libraryAvailable: { $sum: '$libraryAvailableCopies' },
          libraryTotal: { $sum: '$libraryTotalCopies' },
        },
      },
    ]),
    BorrowRecord.countDocuments({ status: { $in: ['borrowed', 'overdue'] } }),
    BorrowRecord.countDocuments({ status: 'overdue' }),
    Order.aggregate([
      { $match: { createdAt: { $gte: sixMonthsAgo }, orderStatus: { $ne: 'cancelled' } } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m', date: '$createdAt' } },
          revenue: { $sum: '$totalAmount' },
          orders: { $sum: 1 },
        },
      },
    ]),
    User.aggregate([
      { $match: { role: 'customer', createdAt: { $gte: sixMonthsAgo } } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m', date: '$createdAt' } },
          customers: { $sum: 1 },
        },
      },
    ]),
    Book.find({ isActive: true })
      .sort({ salesCount: -1 })
      .limit(6)
      .select('title salesCount price storeStock'),
    Book.find({ isActive: true })
      .sort({ borrowCount: -1 })
      .limit(6)
      .select('title borrowCount libraryTotalCopies libraryAvailableCopies'),
    Order.find()
      .populate('user', 'name email')
      .sort({ createdAt: -1 })
      .limit(6),
    ActivityLog.find()
      .populate('user', 'name role')
      .sort({ createdAt: -1 })
      .limit(8),
  ]);

  const buckets = getLast6MonthBuckets();
  const orderMap = new Map(monthlyOrderAgg.map((m) => [m._id, m]));
  const regMap = new Map(monthlyRegAgg.map((m) => [m._id, m.customers]));

  const monthlyRevenue = buckets.map((b) => ({
    month: b.label,
    revenue: Number((orderMap.get(b.key)?.revenue || 0).toFixed(2)),
  }));

  const monthlyOrders = buckets.map((b) => ({
    month: b.label,
    orders: orderMap.get(b.key)?.orders || 0,
  }));

  const customerRegistrations = buckets.map((b) => ({
    month: b.label,
    customers: regMap.get(b.key) || 0,
  }));

  const storeStock = inventoryAgg[0]?.storeStock || 0;
  const libraryAvailable = inventoryAgg[0]?.libraryAvailable || 0;

  res.json({
    success: true,
    stats: {
      totalBooks,
      totalUsers,
      totalOrders,
      totalRevenue: Number((revenueAgg[0]?.total || 0).toFixed(2)),
      totalLibraryMembers,
      activeBorrowings,
      overdueBooks,
      pendingOrders,
      availableInventory: storeStock + libraryAvailable,
      storeStock,
      libraryAvailable,
      libraryTotal: inventoryAgg[0]?.libraryTotal || 0,
    },
    charts: {
      monthlyRevenue,
      monthlyOrders,
      popularBooks: popularBooks.map((b) => ({
        name: b.title.length > 20 ? `${b.title.slice(0, 18)}…` : b.title,
        sales: b.salesCount,
      })),
      mostBorrowedBooks: mostBorrowedBooks.map((b) => ({
        name: b.title.length > 20 ? `${b.title.slice(0, 18)}…` : b.title,
        borrows: b.borrowCount,
      })),
      customerRegistrations,
    },
    recentOrders,
    recentActivities,
  });
});

// Banners CRUD
const getBanners = asyncHandler(async (req, res) => {
  const banners = await Banner.find().sort({ sortOrder: 1, createdAt: -1 });
  res.json({ success: true, banners });
});

const createBanner = asyncHandler(async (req, res) => {
  const banner = await Banner.create(req.body);
  res.status(201).json({ success: true, banner });
});

const updateBanner = asyncHandler(async (req, res) => {
  const banner = await Banner.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!banner) throw new ApiError(404, 'Banner not found');
  res.json({ success: true, banner });
});

const deleteBanner = asyncHandler(async (req, res) => {
  const banner = await Banner.findByIdAndDelete(req.params.id);
  if (!banner) throw new ApiError(404, 'Banner not found');
  res.json({ success: true, message: 'Banner deleted' });
});

// Website Settings
const getSiteSettings = asyncHandler(async (req, res) => {
  let settings = await SiteSetting.findOne({ key: 'global' });
  if (!settings) {
    settings = await SiteSetting.create({ key: 'global' });
  }
  res.json({ success: true, settings });
});

const updateSiteSettings = asyncHandler(async (req, res) => {
  const settings = await SiteSetting.findOneAndUpdate(
    { key: 'global' },
    { ...req.body, key: 'global' },
    { upsert: true, new: true, runValidators: true }
  );

  await logActivity({
    user: req.user,
    action: 'SETTINGS_UPDATED',
    entityType: 'SiteSetting',
    entityId: settings._id,
    description: 'Updated global website & library settings',
    ipAddress: req.ip,
  });

  res.json({ success: true, settings });
});

// Activity Logs
const getActivityLogs = asyncHandler(async (req, res) => {
  const logs = await ActivityLog.find()
    .populate('user', 'name email role')
    .sort({ createdAt: -1 })
    .limit(150);
  res.json({ success: true, logs });
});

// Inventory Transactions & Stock Adjustment
const getInventoryTransactions = asyncHandler(async (req, res) => {
  const { inventoryType } = req.query;
  const query = inventoryType ? { inventoryType } : {};
  const transactions = await InventoryTransaction.find(query)
    .populate('book', 'title isbn')
    .populate('performedBy', 'name role')
    .sort({ createdAt: -1 })
    .limit(150);
  res.json({ success: true, transactions });
});

const adjustInventory = asyncHandler(async (req, res) => {
  const { bookId, inventoryType, delta, note = '' } = req.body;
  const change = Number(delta);
  if (!Number.isInteger(change) || change === 0) {
    throw new ApiError(400, 'Adjustment delta must be a non-zero integer.');
  }

  const book = await Book.findById(bookId);
  if (!book) throw new ApiError(404, 'Book not found');

  if (inventoryType === 'store') {
    const prev = book.storeStock;
    const next = prev + change;
    if (next < 0) throw new ApiError(400, 'Online store stock cannot go below 0.');
    book.storeStock = next;
    await book.save();

    await InventoryTransaction.create({
      book: book._id,
      inventoryType: 'store',
      action: change > 0 ? 'restock' : 'adjustment',
      quantityChange: change,
      previousValue: prev,
      newValue: next,
      performedBy: req.user._id,
      note: note || 'Admin store stock adjustment',
    });
  } else if (inventoryType === 'library') {
    const prevTotal = book.libraryTotalCopies;
    const nextTotal = prevTotal + change;
    if (nextTotal < book.libraryBorrowedCopies) {
      throw new ApiError(
        400,
        `Total library copies cannot be less than currently borrowed copies (${book.libraryBorrowedCopies}).`
      );
    }
    book.libraryTotalCopies = nextTotal;
    book.libraryAvailableCopies = nextTotal - book.libraryBorrowedCopies;
    await book.save();

    await InventoryTransaction.create({
      book: book._id,
      inventoryType: 'library',
      action: change > 0 ? 'restock' : 'adjustment',
      quantityChange: change,
      previousValue: prevTotal,
      newValue: nextTotal,
      performedBy: req.user._id,
      note: note || 'Admin physical library copy adjustment',
    });
  } else {
    throw new ApiError(400, 'inventoryType must be "store" or "library".');
  }

  res.json({ success: true, book });
});

module.exports = {
  getAdminDashboard,
  getBanners,
  createBanner,
  updateBanner,
  deleteBanner,
  getSiteSettings,
  updateSiteSettings,
  getActivityLogs,
  getInventoryTransactions,
  adjustInventory,
};
