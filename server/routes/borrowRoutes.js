const express = require('express');
const router = express.Router();
const {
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
} = require('../controllers/borrowController');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');

router.use(protect);

// Customer endpoints
router.post('/request', requestBorrow);
router.get('/requests/my', getMyBorrowRequests);
router.put('/requests/:id/cancel', cancelBorrowRequest);
router.get('/my', getMyBorrows);
router.get('/history', getMyBorrowHistory);
router.put('/:id/renew', renewBorrow);

// Librarian & Admin endpoints
router.get('/requests', authorizeRoles('admin', 'librarian'), getAllBorrowRequests);
router.put('/requests/:id/approve', authorizeRoles('admin', 'librarian'), approveBorrowRequest);
router.put('/requests/:id/reject', authorizeRoles('admin', 'librarian'), rejectBorrowRequest);
router.post('/issue', authorizeRoles('admin', 'librarian'), directIssueBook);
router.put('/:id/return', authorizeRoles('admin', 'librarian'), returnBook);
router.get('/records', authorizeRoles('admin', 'librarian'), getAllBorrowRecords);
router.post('/overdue-sync', authorizeRoles('admin', 'librarian'), runOverdueCheck);

module.exports = router;
