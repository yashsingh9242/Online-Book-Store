const express = require('express');
const router = express.Router();
const {
  getMyFines,
  getAllFines,
  recordFinePayment,
  waiveFine,
} = require('../controllers/fineController');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');

router.use(protect);
router.get('/my', getMyFines);
router.get('/', authorizeRoles('admin', 'librarian'), getAllFines);
router.put('/:id/pay', authorizeRoles('admin', 'librarian'), recordFinePayment);
router.put('/:id/waive', authorizeRoles('admin', 'librarian'), waiveFine);

module.exports = router;
