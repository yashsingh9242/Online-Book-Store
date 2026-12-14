const Book = require('../models/Book');
const User = require('../models/User');
const BorrowRequest = require('../models/BorrowRequest');
const BorrowRecord = require('../models/BorrowRecord');
const Reservation = require('../models/Reservation');
const Fine = require('../models/Fine');
const asyncHandler = require('../utils/asyncHandler');
const { syncOverdueRecordsAndFines } = require('../services/fineService');

const getLibrarianDashboard = asyncHandler(async (req, res) => {
  await syncOverdueRecordsAndFines();

  const [
    totalLibraryTitles,
    copyTotals,
    activeBorrows,
    overdueBooks,
    pendingRequests,
    waitingReservations,
    unpaidFinesAgg,
    totalMembers,
    recentRequests,
    overdueRecords,
  ] = await Promise.all([
    Book.countDocuments({ libraryTotalCopies: { $gt: 0 }, isActive: true }),
    Book.aggregate([
      { $match: { isActive: true } },
      {
        $group: {
          _id: null,
          totalCopies: { $sum: '$libraryTotalCopies' },
          availableCopies: { $sum: '$libraryAvailableCopies' },
          borrowedCopies: { $sum: '$libraryBorrowedCopies' },
        },
      },
    ]),
    BorrowRecord.countDocuments({ status: { $in: ['borrowed', 'overdue'] } }),
    BorrowRecord.countDocuments({ status: 'overdue' }),
    BorrowRequest.countDocuments({ status: 'pending' }),
    Reservation.countDocuments({ status: { $in: ['waiting', 'ready'] } }),
    Fine.aggregate([
      { $match: { status: 'unpaid' } },
      { $group: { _id: null, total: { $sum: '$amount' }, count: { $sum: 1 } } },
    ]),
    User.countDocuments({ role: 'customer', isActive: true }),
    BorrowRequest.find({ status: 'pending' })
      .populate('user', 'name email libraryCardNumber')
      .populate('book', 'title isbn libraryAvailableCopies')
      .sort({ createdAt: -1 })
      .limit(8),
    BorrowRecord.find({ status: 'overdue' })
      .populate('user', 'name email libraryCardNumber phone')
      .populate('book', 'title isbn')
      .sort({ dueDate: 1 })
      .limit(8),
  ]);

  res.json({
    success: true,
    stats: {
      totalLibraryTitles,
      totalCopies: copyTotals[0]?.totalCopies || 0,
      availableCopies: copyTotals[0]?.availableCopies || 0,
      borrowedCopies: copyTotals[0]?.borrowedCopies || 0,
      activeBorrows,
      overdueBooks,
      pendingRequests,
      waitingReservations,
      unpaidFinesAmount: unpaidFinesAgg[0]?.total || 0,
      unpaidFinesCount: unpaidFinesAgg[0]?.count || 0,
      totalMembers,
    },
    recentRequests,
    overdueRecords,
  });
});

module.exports = { getLibrarianDashboard };
