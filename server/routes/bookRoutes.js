const express = require('express');
const router = express.Router();
const {
  getBooks,
  getBookById,
  createBook,
  updateBook,
  deleteBook,
} = require('../controllers/bookController');
const { protect, optionalAuth, authorizeRoles } = require('../middleware/authMiddleware');
const { upload } = require('../middleware/uploadMiddleware');
const { bookValidation } = require('../validators/bookValidator');
const { validateRequest } = require('../middleware/validateMiddleware');

router.get('/', optionalAuth, getBooks);
router.get('/:id', getBookById);
router.post(
  '/',
  protect,
  authorizeRoles('admin', 'librarian'),
  upload.single('cover'),
  bookValidation,
  validateRequest,
  createBook
);
router.put(
  '/:id',
  protect,
  authorizeRoles('admin', 'librarian'),
  upload.single('cover'),
  updateBook
);
router.delete('/:id', protect, authorizeRoles('admin'), deleteBook);

module.exports = router;
