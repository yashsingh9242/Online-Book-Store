const BorrowRecord = require('../models/BorrowRecord');
const Fine = require('../models/Fine');
const SiteSetting = require('../models/SiteSetting');
const { createNotification } = require('./notificationService');

const getFineRatePerDay = async () => {
  const settings = await SiteSetting.findOne({ key: 'global' });
  return settings?.finePerDay || 10;
};

const calculateOverdueDays = (dueDate, referenceDate = new Date()) => {
  const due = new Date(dueDate);
  const ref = new Date(referenceDate);
  const diffMs = ref.setHours(0, 0, 0, 0) - due.setHours(0, 0, 0, 0);
  if (diffMs <= 0) return 0;
  return Math.ceil(diffMs / (1000 * 60 * 60 * 24));
};

/**
 * Scans active borrow records that have passed dueDate, marks them overdue,
 * and creates or updates unpaid Fine records based on SiteSetting.finePerDay.
 */
const syncOverdueRecordsAndFines = async () => {
  const now = new Date();
  const ratePerDay = await getFineRatePerDay();

  const candidates = await BorrowRecord.find({
    status: { $in: ['borrowed', 'overdue'] },
    dueDate: { $lt: now },
  }).populate('book', 'title');

  let updatedCount = 0;

  for (const record of candidates) {
    const overdueDays = calculateOverdueDays(record.dueDate, now);
    if (overdueDays <= 0) continue;

    if (record.status !== 'overdue') {
      record.status = 'overdue';
      await record.save();
    }

    const expectedAmount = overdueDays * ratePerDay;
    const existingFine = await Fine.findOne({ borrowRecord: record._id });

    if (!existingFine) {
      await Fine.create({
        user: record.user,
        borrowRecord: record._id,
        book: record.book?._id || record.book,
        overdueDays,
        ratePerDay,
        amount: expectedAmount,
        status: 'unpaid',
      });
      await createNotification({
        user: record.user,
        title: 'Library Book Overdue',
        message: `"${record.book?.title || 'Borrowed book'}" is overdue by ${overdueDays} day(s). Current fine: ₹${expectedAmount}.`,
        type: 'fine',
        link: '/fines',
      });
      updatedCount += 1;
    } else if (existingFine.status === 'unpaid' && existingFine.overdueDays !== overdueDays) {
      existingFine.overdueDays = overdueDays;
      existingFine.ratePerDay = ratePerDay;
      existingFine.amount = expectedAmount;
      await existingFine.save();
      updatedCount += 1;
    }
  }

  return { checked: candidates.length, updated: updatedCount };
};

module.exports = {
  getFineRatePerDay,
  calculateOverdueDays,
  syncOverdueRecordsAndFines,
};
