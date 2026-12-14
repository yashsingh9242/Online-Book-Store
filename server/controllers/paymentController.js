const crypto = require('crypto');
const Payment = require('../models/Payment');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { getRazorpayInstance, isRazorpayConfigured } = require('../config/razorpay');
const { buildOrderSummary, finalizeOrderCreation } = require('./orderController');

const getPaymentConfig = asyncHandler(async (req, res) => {
  res.json({
    success: true,
    razorpayConfigured: isRazorpayConfigured(),
    razorpayKeyId: isRazorpayConfigured() ? process.env.RAZORPAY_KEY_ID : '',
  });
});

const createRazorpayOrder = asyncHandler(async (req, res) => {
  if (!isRazorpayConfigured()) {
    throw new ApiError(
      503,
      'Razorpay credentials are not configured on the server. Please add RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in server/.env or choose Cash on Delivery.'
    );
  }

  const { addressId, couponCode, buyNowItem } = req.body;
  const summary = await buildOrderSummary({
    userId: req.user._id,
    addressId,
    couponCode,
    buyNowItem,
  });

  const razorpay = getRazorpayInstance();
  const rpOrder = await razorpay.orders.create({
    amount: Math.round(summary.totalAmount * 100),
    currency: 'INR',
    receipt: `rcpt_${Date.now()}`,
  });

  res.json({
    success: true,
    razorpayOrder: rpOrder,
    keyId: process.env.RAZORPAY_KEY_ID,
    amount: summary.totalAmount,
  });
});

const verifyRazorpayPayment = asyncHandler(async (req, res) => {
  if (!isRazorpayConfigured()) {
    throw new ApiError(503, 'Razorpay is not configured on the server.');
  }

  const {
    razorpay_order_id,
    razorpay_payment_id,
    razorpay_signature,
    addressId,
    couponCode,
    buyNowItem,
  } = req.body;

  if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
    throw new ApiError(400, 'Missing Razorpay payment verification parameters.');
  }

  const expectedSignature = crypto
    .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
    .update(`${razorpay_order_id}|${razorpay_payment_id}`)
    .digest('hex');

  if (expectedSignature !== razorpay_signature) {
    throw new ApiError(400, 'Razorpay payment signature verification failed.');
  }

  const summary = await buildOrderSummary({
    userId: req.user._id,
    addressId,
    couponCode,
    buyNowItem,
  });

  const order = await finalizeOrderCreation({
    user: req.user,
    summary,
    paymentMethod: 'razorpay',
    paymentStatus: 'paid',
    razorpayMeta: {
      razorpayOrderId: razorpay_order_id,
      razorpayPaymentId: razorpay_payment_id,
      razorpaySignature: razorpay_signature,
    },
    ipAddress: req.ip,
  });

  res.status(201).json({ success: true, order });
});

const getMyPayments = asyncHandler(async (req, res) => {
  const payments = await Payment.find({ user: req.user._id })
    .populate('order', 'orderNumber orderStatus')
    .populate('fine', 'amount status')
    .sort({ createdAt: -1 });
  res.json({ success: true, payments });
});

const getAllPayments = asyncHandler(async (req, res) => {
  const payments = await Payment.find()
    .populate('user', 'name email')
    .populate('order', 'orderNumber orderStatus')
    .populate('fine', 'amount status')
    .sort({ createdAt: -1 })
    .limit(200);
  res.json({ success: true, payments });
});

module.exports = {
  getPaymentConfig,
  createRazorpayOrder,
  verifyRazorpayPayment,
  getMyPayments,
  getAllPayments,
};
