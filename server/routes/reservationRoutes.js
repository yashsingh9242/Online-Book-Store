const express = require('express');
const router = express.Router();
const {
  createReservation,
  getMyReservations,
  cancelReservation,
  getAllReservations,
  updateReservationStatus,
} = require('../controllers/reservationController');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');

router.use(protect);
router.post('/', createReservation);
router.get('/my', getMyReservations);
router.put('/:id/cancel', cancelReservation);
router.get('/', authorizeRoles('admin', 'librarian'), getAllReservations);
router.put('/:id/status', authorizeRoles('admin', 'librarian'), updateReservationStatus);

module.exports = router;
