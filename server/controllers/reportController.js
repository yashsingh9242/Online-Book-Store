const Order = require('../models/Order');
const Book = require('../models/Book');
const BorrowRecord = require('../models/BorrowRecord');
const Fine = require('../models/Fine');
const User = require('../models/User');
const asyncHandler = require('../utils/asyncHandler');

const getReportsSummary = asyncHandler(async (req, res) => {
  const [
    ordersByStatus,
    revenueByPaymentMethod,
    topSellingBooks,
    topBorrowedBooks,
    fineSummary,
    lowStoreStock,
  ] = await Promise.all([
    Order.aggregate([
      { $group: { _id: '$orderStatus', count: { $sum: 1 }, amount: { $sum: '$totalAmount' } } },
    ]),
    Order.aggregate([
      { $match: { orderStatus: { $ne: 'cancelled' } } },
      { $group: { _id: '$paymentMethod', count: { $sum: 1 }, amount: { $sum: '$totalAmount' } } },
    ]),
    Book.find({ isActive: true })
      .populate('author', 'name')
      .populate('category', 'name')
      .sort({ salesCount: -1 })
      .limit(10)
      .select('title isbn price salesCount storeStock'),
    Book.find({ isActive: true })
      .populate('author', 'name')
      .sort({ borrowCount: -1 })
      .limit(10)
      .select('title isbn borrowCount libraryTotalCopies libraryAvailableCopies libraryBorrowedCopies'),
    Fine.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 }, totalAmount: { $sum: '$amount' } } },
    ]),
    Book.find({ isActive: true, storeStock: { $lte: 5 } })
      .sort({ storeStock: 1 })
      .limit(10)
      .select('title isbn storeStock libraryAvailableCopies'),
  ]);

  const [totalCustomers, activeBorrowsCount, overdueCount] = await Promise.all([
    User.countDocuments({ role: 'customer' }),
    BorrowRecord.countDocuments({ status: 'borrowed' }),
    BorrowRecord.countDocuments({ status: 'overdue' }),
  ]);

  res.json({
    success: true,
    reports: {
      ordersByStatus,
      revenueByPaymentMethod,
      topSellingBooks,
      topBorrowedBooks,
      fineSummary,
      lowStoreStock,
      totals: {
        totalCustomers,
        activeBorrowsCount,
        overdueCount,
      },
    },
  });
});

module.exports = { getReportsSummary };
