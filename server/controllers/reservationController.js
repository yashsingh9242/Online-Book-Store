const Reservation = require('../models/Reservation');
const Book = require('../models/Book');
const BorrowRecord = require('../models/BorrowRecord');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { createNotification } = require('../services/notificationService');

const createReservation = asyncHandler(async (req, res) => {
  const { bookId, notes = '' } = req.body;
  const book = await Book.findById(bookId);
  if (!book || !book.isActive) throw new ApiError(404, 'Book not found');

  if (book.libraryTotalCopies < 1) {
    throw new ApiError(400, 'This title is not part of the physical lending library.');
  }
  if (book.libraryAvailableCopies > 0) {
    throw new ApiError(
      400,
      'Copies are currently available on shelf. Submit a borrow request directly.'
    );
  }

  const [existingActive, existingBorrow] = await Promise.all([
    Reservation.findOne({
      user: req.user._id,
      book: bookId,
      status: { $in: ['waiting', 'ready'] },
    }),
    BorrowRecord.findOne({
      user: req.user._id,
      book: bookId,
      status: { $in: ['borrowed', 'overdue'] },
    }),
  ]);

  if (existingActive) throw new ApiError(400, 'You already have an active reservation for this book.');
  if (existingBorrow) throw new ApiError(400, 'You currently have this book borrowed.');

  const queueCount = await Reservation.countDocuments({
    book: bookId,
    status: { $in: ['waiting', 'ready'] },
  });

  const reservation = await Reservation.create({
    user: req.user._id,
    book: bookId,
    queuePosition: queueCount + 1,
    notes,
  });

  res.status(201).json({
    success: true,
    message: `Reserved! You are #${reservation.queuePosition} in the waiting list.`,
    reservation,
  });
});

const getMyReservations = asyncHandler(async (req, res) => {
  const reservations = await Reservation.find({ user: req.user._id })
    .populate({
      path: 'book',
      select: 'title coverImage isbn libraryAvailableCopies author',
      populate: { path: 'author', select: 'name' },
    })
    .sort({ createdAt: -1 });

  res.json({ success: true, reservations });
});

const cancelReservation = asyncHandler(async (req, res) => {
  const reservation = await Reservation.findById(req.params.id);
  if (!reservation) throw new ApiError(404, 'Reservation not found');

  if (
    !['admin', 'librarian'].includes(req.user.role) &&
    String(reservation.user) !== String(req.user._id)
  ) {
    throw new ApiError(403, 'Not authorized to cancel this reservation');
  }

  reservation.status = 'cancelled';
  await reservation.save();
  res.json({ success: true, reservation });
});

const getAllReservations = asyncHandler(async (req, res) => {
  const { status } = req.query;
  const query = status ? { status } : {};

  const reservations = await Reservation.find(query)
    .populate('user', 'name email libraryCardNumber')
    .populate('book', 'title isbn libraryAvailableCopies libraryTotalCopies')
    .sort({ book: 1, queuePosition: 1, createdAt: 1 });

  res.json({ success: true, reservations });
});

const updateReservationStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  const reservation = await Reservation.findById(req.params.id).populate('book', 'title');
  if (!reservation) throw new ApiError(404, 'Reservation not found');

  reservation.status = status;
  if (status === 'ready') {
    reservation.notifiedAt = new Date();
    reservation.expiresAt = new Date(Date.now() + 48 * 60 * 60 * 1000);
    await createNotification({
      user: reservation.user,
      title: 'Reserved Book Ready',
      message: `Your reserved copy of "${reservation.book?.title}" is ready at the library desk.`,
      type: 'reservation',
      link: '/my-reservations',
    });
  }
  await reservation.save();

  res.json({ success: true, reservation });
});

module.exports = {
  createReservation,
  getMyReservations,
  cancelReservation,
  getAllReservations,
  updateReservationStatus,
};
