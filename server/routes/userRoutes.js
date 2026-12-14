const express = require('express');
const router = express.Router();
const {
  getUsers,
  getUserById,
  createStaffUser,
  updateUser,
  deleteUser,
} = require('../controllers/userController');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');

router.use(protect, authorizeRoles('admin', 'librarian'));
router.get('/', getUsers);
router.get('/:id', getUserById);
router.post('/', authorizeRoles('admin'), createStaffUser);
router.put('/:id', updateUser);
router.delete('/:id', authorizeRoles('admin'), deleteUser);

module.exports = router;
