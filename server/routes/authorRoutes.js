const express = require('express');
const router = express.Router();
const {
  getAuthors,
  createAuthor,
  updateAuthor,
  deleteAuthor,
} = require('../controllers/taxonomyController');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');

router.get('/', getAuthors);
router.post('/', protect, authorizeRoles('admin', 'librarian'), createAuthor);
router.put('/:id', protect, authorizeRoles('admin', 'librarian'), updateAuthor);
router.delete('/:id', protect, authorizeRoles('admin'), deleteAuthor);

module.exports = router;
