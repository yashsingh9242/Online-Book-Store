const BorrowRequest = require('../models/BorrowRequest');
const BorrowRecord = require('../models/BorrowRecord');
const Book = require('../models/Book');
const User = require('../models/User');
const Reservation = require('../models/Reservation');
const Fine = require('../models/Fine');
const SiteSetting = require('../models/SiteSetting');
const InventoryTransaction = require('../models/InventoryTransaction');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const {
  calculateOverdueDays,
  getFineRatePerDay,
  syncOverdueRecordsAndFines,
} = require('../services/fineService');
const { createNotification } = require('../services/notificationService');
const { logActivity } = require('../services/activityService');

const issueLibraryCopyInternal = async ({
  member,
  book,
  issuedBy,
  requestedDays = 14,
  borrowRequest = null,
  ipAddress = '',
}) => {
  if (member.membershipStatus !== 'active' || !member.isActive) {
    throw new ApiError(400, 'Member library account is suspended or inactive.');
  }
  if (book.libraryAvailableCopies < 1) {
    throw new ApiError(400, `No physical library copies available for "${book.title}".`);
  }

  const activeBorrows = await BorrowRecord.countDocuments({
    user: member._id,
    status: { $in: ['borrowed', 'overdue'] },
  });
  if (activeBorrows >= (member.maxBorrowLimit || 4)) {
    throw new ApiError(
      400,
      `Member has reached the borrowing limit (${member.maxBorrowLimit || 4} active books).`
    );
  }

  const duplicateBorrow = await BorrowRecord.findOne({
    user: member._id,
    book: book._id,
    status: { $in: ['borrowed', 'overdue'] },
  });
  if (duplicateBorrow) {
    throw new ApiError(400, 'Member already has an active borrow for this title.');
  }

  const prevAvailable = book.libraryAvailableCopies;
  book.libraryAvailableCopies = prevAvailable - 1;
  book.libraryBorrowedCopies += 1;
  book.borrowCount += 1;
  await book.save();

  const dueDate = new Date();
  dueDate.setDate(dueDate.getDate() + Number(requestedDays || 14));

  const record = await BorrowRecord.create({
    user: member._id,
    book: book._id,
    borrowRequest: borrowRequest?._id || null,
    issuedBy: issuedBy._id,
    issueDate: new Date(),
    dueDate,
    status: 'borrowed',
  });

  await InventoryTransaction.create({
    book: book._id,
    inventoryType: 'library',
    action: 'issue',
    quantityChange: -1,
    previousValue: prevAvailable,
    newValue: book.libraryAvailableCopies,
    referenceModel: 'BorrowRecord',
    referenceId: record._id,
    performedBy: issuedBy._id,
    note: `Issued to ${member.name} (${member.libraryCardNumber || member.email})`,
  });

  // Fulfill any ready reservation for this member & book
  await Reservation.findOneAndUpdate(
    { user: member._id, book: book._id, status: 'ready' },
    { status: 'fulfilled' }
  );

  await createNotification({
    user: member._id,
    title: 'Book Issued',
    message: `"${book.title}" has been issued to your library card. Due date: ${dueDate.toLocaleDateString()}.`,
    type: 'borrow',
    link: '/my-borrowed',
  });

  await logActivity({
    user: issuedBy,
    action: 'LIBRARY_BOOK_ISSUED',
    entityType: 'BorrowRecord',
    entityId: record._id,
    description: `Issued "${book.title}" to ${member.email}`,
    ipAddress,
  });

  return record;
};

const requestBorrow = asyncHandler(async (req, res) => {
  const { bookId, requestedDays = 14, requestNote = '' } = req.body;
  const user = req.user;

  if (user.membershipStatus !== 'active') {
    throw new ApiError(403, 'Your library membership is suspended. Please settle any dues.');
  }

  const unpaidFines = await Fine.countDocuments({ user: user._id, status: 'unpaid' });
  if (unpaidFines > 0) {
    throw new ApiError(400, 'Please clear unpaid library fines before requesting a new book.');
  }

  const book = await Book.findById(bookId);
  if (!book || !book.isActive) throw new ApiError(404, 'Book not found');

  if (book.libraryAvailableCopies < 1) {
    throw new ApiError(
      400,
      'All physical library copies are currently borrowed. You can place a reservation instead.'
    );
  }

  const [activeBorrows, pendingRequests, existingReq, existingBorrow] = await Promise.all([
    BorrowRecord.countDocuments({ user: user._id, status: { $in: ['borrowed', 'overdue'] } }),
    BorrowRequest.countDocuments({ user: user._id, status: 'pending' }),
    BorrowRequest.findOne({ user: user._id, book: bookId, status: 'pending' }),
    BorrowRecord.findOne({
      user: user._id,
      book: bookId,
      status: { $in: ['borrowed', 'overdue'] },
    }),
  ]);

  if (existingReq) throw new ApiError(400, 'You already have a pending request for this book.');
  if (existingBorrow) throw new ApiError(400, 'You currently have this book borrowed.');
  if (activeBorrows + pendingRequests >= (user.maxBorrowLimit || 4)) {
    throw new ApiError(
      400,
      `Borrowing limit of ${user.maxBorrowLimit || 4} books (including pending requests) reached.`
    );
  }

  const settings = await SiteSetting.findOne({ key: 'global' });
  const days = Math.min(30, Math.max(1, Number(requestedDays) || settings?.defaultBorrowDays || 14));

  const request = await BorrowRequest.create({
    user: user._id,
    book: bookId,
    requestedDays: days,
    requestNote,
  });

  await logActivity({
    user,
    action: 'BORROW_REQUEST_CREATED',
    entityType: 'BorrowRequest',
    entityId: request._id,
    description: `Borrow request submitted for "${book.title}"`,
    ipAddress: req.ip,
  });

  res.status(201).json({
    success: true,
    message: 'Borrow request submitted for librarian approval.',
    request,
  });
});

const getMyBorrowRequests = asyncHandler(async (req, res) => {
  const requests = await BorrowRequest.find({ user: req.user._id })
    .populate({
      path: 'book',
      select: 'title coverImage isbn author libraryAvailableCopies',
      populate: { path: 'author', select: 'name' },
    })
    .sort({ createdAt: -1 });

  res.json({ success: true, requests });
});

const cancelBorrowRequest = asyncHandler(async (req, res) => {
  const request = await BorrowRequest.findOne({ _id: req.params.id, user: req.user._id });
  if (!request) throw new ApiError(404, 'Borrow request not found');
  if (request.status !== 'pending') {
    throw new ApiError(400, 'Only pending requests can be cancelled.');
  }
  request.status = 'cancelled';
  await request.save();
  res.json({ success: true, request });
});

const getMyBorrows = asyncHandler(async (req, res) => {
  await syncOverdueRecordsAndFines();
  const records = await BorrowRecord.find({
    user: req.user._id,
    status: { $in: ['borrowed', 'overdue'] },
  })
    .populate({
      path: 'book',
      select: 'title coverImage isbn shelfLocation author',
      populate: { path: 'author', select: 'name' },
    })
    .sort({ dueDate: 1 });

  res.json({ success: true, records });
});

const getMyBorrowHistory = asyncHandler(async (req, res) => {
  await syncOverdueRecordsAndFines();
  const records = await BorrowRecord.find({ user: req.user._id })
    .populate({
      path: 'book',
      select: 'title coverImage isbn author',
      populate: { path: 'author', select: 'name' },
    })
    .sort({ createdAt: -1 });

  res.json({ success: true, records });
});

const renewBorrow = asyncHandler(async (req, res) => {
  await syncOverdueRecordsAndFines();
  const record = await BorrowRecord.findOne({
    _id: req.params.id,
    user: req.user._id,
  }).populate('book', 'title');

  if (!record) throw new ApiError(404, 'Borrow record not found');
  if (record.status === 'returned') {
    throw new ApiError(400, 'Returned books cannot be renewed.');
  }
  if (record.status === 'overdue') {
    throw new ApiError(400, 'Overdue books cannot be renewed online. Please return to the library.');
  }
  if (record.renewalCount >= record.maxRenewals) {
    throw new ApiError(400, `Maximum renewals (${record.maxRenewals}) reached for this borrow.`);
  }

  const waitingReservations = await Reservation.countDocuments({
    book: record.book._id,
    status: 'waiting',
  });
  if (waitingReservations > 0) {
    throw new ApiError(
      400,
      'Renewal unavailable because another member is waiting in the reservation queue.'
    );
  }

  const nextDue = new Date(record.dueDate);
  nextDue.setDate(nextDue.getDate() + 7);
  record.dueDate = nextDue;
  record.renewalCount += 1;
  await record.save();

  await logActivity({
    user: req.user,
    action: 'BORROW_RENEWED',
    entityType: 'BorrowRecord',
    entityId: record._id,
    description: `Renewed "${record.book?.title}" until ${nextDue.toDateString()}`,
    ipAddress: req.ip,
  });

  res.json({ success: true, message: 'Book renewed for 7 additional days.', record });
});

// Librarian & Admin actions
const getAllBorrowRequests = asyncHandler(async (req, res) => {
  const { status } = req.query;
  const query = status ? { status } : {};

  const requests = await BorrowRequest.find(query)
    .populate('user', 'name email libraryCardNumber membershipStatus maxBorrowLimit')
    .populate({
      path: 'book',
      select: 'title isbn coverImage libraryAvailableCopies libraryTotalCopies shelfLocation',
      populate: { path: 'author', select: 'name' },
    })
    .sort({ createdAt: -1 });

  res.json({ success: true, requests });
});

const approveBorrowRequest = asyncHandler(async (req, res) => {
  const request = await BorrowRequest.findById(req.params.id);
  if (!request) throw new ApiError(404, 'Borrow request not found');
  if (request.status !== 'pending') {
    throw new ApiError(400, `Request is already ${request.status}.`);
  }

  const [member, book] = await Promise.all([
    User.findById(request.user),
    Book.findById(request.book),
  ]);
  if (!member) throw new ApiError(404, 'Member not found');
  if (!book) throw new ApiError(404, 'Book not found');

  const record = await issueLibraryCopyInternal({
    member,
    book,
    issuedBy: req.user,
    requestedDays: request.requestedDays,
    borrowRequest: request,
    ipAddress: req.ip,
  });

  request.status = 'approved';
  request.reviewedBy = req.user._id;
  request.reviewedAt = new Date();
  await request.save();

  res.json({ success: true, message: 'Borrow request approved and book issued.', request, record });
});

const rejectBorrowRequest = asyncHandler(async (req, res) => {
  const request = await BorrowRequest.findById(req.params.id).populate('book', 'title');
  if (!request) throw new ApiError(404, 'Borrow request not found');
  if (request.status !== 'pending') {
    throw new ApiError(400, `Request is already ${request.status}.`);
  }

  request.status = 'rejected';
  request.reviewedBy = req.user._id;
  request.reviewedAt = new Date();
  request.rejectionReason = req.body.reason || 'Declined by librarian';
  await request.save();

  await createNotification({
    user: request.user,
    title: 'Borrow Request Declined',
    message: `Your request for "${request.book?.title}" was declined: ${request.rejectionReason}`,
    type: 'borrow',
    link: '/borrowing-history',
  });

  res.json({ success: true, request });
});

const directIssueBook = asyncHandler(async (req, res) => {
  const { userId, libraryCardNumber, bookId, days = 14 } = req.body;

  const member = userId
    ? await User.findById(userId)
    : await User.findOne({ libraryCardNumber: String(libraryCardNumber || '').trim() });
  if (!member) throw new ApiError(404, 'Library member not found');

  const book = await Book.findById(bookId);
  if (!book) throw new ApiError(404, 'Book not found');

  const record = await issueLibraryCopyInternal({
    member,
    book,
    issuedBy: req.user,
    requestedDays: days,
    ipAddress: req.ip,
  });

  res.status(201).json({ success: true, message: 'Book issued successfully.', record });
});

const returnBook = asyncHandler(async (req, res) => {
  const { conditionOnReturn = 'good', notes = '' } = req.body;
  const record = await BorrowRecord.findById(req.params.id);
  if (!record) throw new ApiError(404, 'Borrow record not found');
  if (record.status === 'returned') {
    throw new ApiError(400, 'This book has already been returned.');
  }

  const book = await Book.findById(record.book);
  if (!book) throw new ApiError(404, 'Book not found');

  const now = new Date();
  const overdueDays = calculateOverdueDays(record.dueDate, now);
  let fine = null;

  if (overdueDays > 0) {
    const ratePerDay = await getFineRatePerDay();
    const amount = overdueDays * ratePerDay;
    fine = await Fine.findOneAndUpdate(
      { borrowRecord: record._id },
      {
        user: record.user,
        borrowRecord: record._id,
        book: book._id,
        overdueDays,
        ratePerDay,
        amount,
        status: 'unpaid',
      },
      { upsert: true, new: true }
    );
  }

  record.status = 'returned';
  record.returnDate = now;
  record.returnedTo = req.user._id;
  record.conditionOnReturn = conditionOnReturn;
  if (notes) record.notes = notes;
  await record.save();

  const prevAvailable = book.libraryAvailableCopies;
  book.libraryAvailableCopies = Math.min(book.libraryTotalCopies, prevAvailable + 1);
  book.libraryBorrowedCopies = Math.max(0, book.libraryBorrowedCopies - 1);
  await book.save();

  await InventoryTransaction.create({
    book: book._id,
    inventoryType: 'library',
    action: 'return',
    quantityChange: 1,
    previousValue: prevAvailable,
    newValue: book.libraryAvailableCopies,
    referenceModel: 'BorrowRecord',
    referenceId: record._id,
    performedBy: req.user._id,
    note: `Returned (${conditionOnReturn})`,
  });

  // Notify next waiting reservation in queue if copy is now available
  if (book.libraryAvailableCopies > 0) {
    const nextRes = await Reservation.findOne({
      book: book._id,
      status: 'waiting',
    }).sort({ queuePosition: 1, createdAt: 1 });

    if (nextRes) {
      const settings = await SiteSetting.findOne({ key: 'global' });
      const holdHours = settings?.reservationHoldHours || 48;
      nextRes.status = 'ready';
      nextRes.notifiedAt = now;
      nextRes.expiresAt = new Date(now.getTime() + holdHours * 60 * 60 * 1000);
      await nextRes.save();

      await createNotification({
        user: nextRes.user,
        title: 'Reserved Book Available',
        message: `"${book.title}" is now ready for pickup! Reserved for ${holdHours} hours.`,
        type: 'reservation',
        link: '/my-reservations',
      });
    }
  }

  await createNotification({
    user: record.user,
    title: 'Book Returned',
    message: fine
      ? `"${book.title}" returned with ${overdueDays} overdue day(s). Fine generated: ₹${fine.amount}.`
      : `"${book.title}" has been returned to the library. Thank you!`,
    type: 'borrow',
    link: fine ? '/fines' : '/borrowing-history',
  });

  await logActivity({
    user: req.user,
    action: 'LIBRARY_BOOK_RETURNED',
    entityType: 'BorrowRecord',
    entityId: record._id,
    description: `Returned "${book.title}"${fine ? ` (Overdue fine ₹${fine.amount})` : ''}`,
    ipAddress: req.ip,
  });

  res.json({ success: true, message: 'Book returned successfully.', record, fine });
});

const getAllBorrowRecords = asyncHandler(async (req, res) => {
  await syncOverdueRecordsAndFines();
  const { status, search } = req.query;
  const query = {};
  if (status) query.status = status;

  let records = await BorrowRecord.find(query)
    .populate('user', 'name email libraryCardNumber phone')
    .populate({
      path: 'book',
      select: 'title isbn coverImage shelfLocation author',
      populate: { path: 'author', select: 'name' },
    })
    .sort({ createdAt: -1 });

  if (search) {
    const term = search.toLowerCase();
    records = records.filter(
      (r) =>
        r.book?.title?.toLowerCase().includes(term) ||
        r.book?.isbn?.toLowerCase().includes(term) ||
        r.user?.name?.toLowerCase().includes(term) ||
        r.user?.libraryCardNumber?.toLowerCase().includes(term)
    );
  }

  res.json({ success: true, records });
});

const runOverdueCheck = asyncHandler(async (req, res) => {
  const result = await syncOverdueRecordsAndFines();
  res.json({ success: true, ...result });
});

module.exports = {
  requestBorrow,
  getMyBorrowRequests,
  cancelBorrowRequest,
  getMyBorrows,
  getMyBorrowHistory,
  renewBorrow,
  getAllBorrowRequests,
  approveBorrowRequest,
  rejectBorrowRequest,
  directIssueBook,
  returnBook,
  getAllBorrowRecords,
  runOverdueCheck,
};
