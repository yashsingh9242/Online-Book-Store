const express = require('express');
const router = express.Router();
const {
  createOrder,
  getMyOrders,
  getAllOrders,
  getOrderById,
  updateOrderStatus,
  cancelOrder,
  downloadInvoice,
} = require('../controllers/orderController');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');

router.use(protect);
router.post('/', createOrder);
router.get('/my', getMyOrders);
router.get('/', authorizeRoles('admin'), getAllOrders);
router.get('/:id', getOrderById);
router.get('/:id/invoice', downloadInvoice);
router.put('/:id/status', authorizeRoles('admin'), updateOrderStatus);
router.put('/:id/cancel', cancelOrder);

module.exports = router;
