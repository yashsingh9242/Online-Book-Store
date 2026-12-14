const express = require('express');
const router = express.Router();
const {
  getBookReviews,
  getAllReviews,
  upsertReview,
  toggleReviewApproval,
  deleteReview,
} = require('../controllers/reviewController');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');

router.get('/book/:bookId', getBookReviews);
router.get('/', protect, authorizeRoles('admin'), getAllReviews);
router.post('/book/:bookId', protect, upsertReview);
router.put('/:id/approval', protect, authorizeRoles('admin'), toggleReviewApproval);
router.delete('/:id', protect, deleteReview);

module.exports = router;
