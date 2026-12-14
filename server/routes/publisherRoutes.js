const express = require('express');
const router = express.Router();
const {
  getPublishers,
  createPublisher,
  updatePublisher,
  deletePublisher,
} = require('../controllers/taxonomyController');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');

router.get('/', getPublishers);
router.post('/', protect, authorizeRoles('admin', 'librarian'), createPublisher);
router.put('/:id', protect, authorizeRoles('admin', 'librarian'), updatePublisher);
router.delete('/:id', protect, authorizeRoles('admin'), deletePublisher);

module.exports = router;
