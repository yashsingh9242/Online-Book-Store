const Fine = require('../models/Fine');
const Payment = require('../models/Payment');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { syncOverdueRecordsAndFines } = require('../services/fineService');
const { createNotification } = require('../services/notificationService');
const { logActivity } = require('../services/activityService');

const getMyFines = asyncHandler(async (req, res) => {
  await syncOverdueRecordsAndFines();
  const fines = await Fine.find({ user: req.user._id })
    .populate('book', 'title isbn coverImage')
    .populate('borrowRecord', 'issueDate dueDate returnDate status')
    .sort({ createdAt: -1 });

  res.json({ success: true, fines });
});

const getAllFines = asyncHandler(async (req, res) => {
  await syncOverdueRecordsAndFines();
  const { status } = req.query;
  const query = status ? { status } : {};

  const fines = await Fine.find(query)
    .populate('user', 'name email libraryCardNumber')
    .populate('book', 'title isbn')
    .populate('borrowRecord', 'issueDate dueDate returnDate status')
    .sort({ createdAt: -1 });

  res.json({ success: true, fines });
});

const recordFinePayment = asyncHandler(async (req, res) => {
  const { paymentMethod = 'cash', notes = '' } = req.body;
  const fine = await Fine.findById(req.params.id).populate('book', 'title');
  if (!fine) throw new ApiError(404, 'Fine record not found');
  if (fine.status !== 'unpaid') {
    throw new ApiError(400, `Fine is already marked as ${fine.status}.`);
  }

  fine.status = 'paid';
  fine.paidAmount = fine.amount;
  fine.paymentMethod = paymentMethod;
  fine.paidAt = new Date();
  fine.collectedBy = req.user._id;
  if (notes) fine.notes = notes;
  await fine.save();

  await Payment.create({
    user: fine.user,
    fine: fine._id,
    paymentType: 'fine',
    gateway: ['cash', 'card', 'upi', 'razorpay'].includes(paymentMethod) ? paymentMethod : 'cash',
    amount: fine.amount,
    status: 'paid',
    recordedBy: req.user._id,
    notes: `Library overdue fine for "${fine.book?.title || 'Book'}"`,
  });

  await createNotification({
    user: fine.user,
    title: 'Fine Payment Recorded',
    message: `Payment of ₹${fine.amount} for "${fine.book?.title}" has been recorded.`,
    type: 'fine',
    link: '/fines',
  });

  await logActivity({
    user: req.user,
    action: 'FINE_PAID',
    entityType: 'Fine',
    entityId: fine._id,
    description: `Collected ₹${fine.amount} fine (${paymentMethod})`,
    ipAddress: req.ip,
  });

  res.json({ success: true, message: 'Fine payment recorded.', fine });
});

const waiveFine = asyncHandler(async (req, res) => {
  const fine = await Fine.findById(req.params.id);
  if (!fine) throw new ApiError(404, 'Fine record not found');

  fine.status = 'waived';
  fine.paymentMethod = 'waived';
  fine.collectedBy = req.user._id;
  fine.notes = req.body.notes || 'Waived by staff';
  await fine.save();

  await logActivity({
    user: req.user,
    action: 'FINE_WAIVED',
    entityType: 'Fine',
    entityId: fine._id,
    description: `Waived fine of ₹${fine.amount}`,
    ipAddress: req.ip,
  });

  res.json({ success: true, message: 'Fine waived.', fine });
});

module.exports = {
  getMyFines,
  getAllFines,
  recordFinePayment,
  waiveFine,
};
