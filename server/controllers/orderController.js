const Order = require('../models/Order');
const Cart = require('../models/Cart');
const Book = require('../models/Book');
const Address = require('../models/Address');
const Coupon = require('../models/Coupon');
const Payment = require('../models/Payment');
const SiteSetting = require('../models/SiteSetting');
const InventoryTransaction = require('../models/InventoryTransaction');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { computeCouponDiscount } = require('./cartController');
const { createNotification } = require('../services/notificationService');
const { sendEmail } = require('../services/emailService');
const { logActivity } = require('../services/activityService');
const { streamOrderInvoicePdf } = require('../services/invoiceService');

const buildOrderSummary = async ({ userId, addressId, couponCode, buyNowItem }) => {
  const address = await Address.findOne({ _id: addressId, user: userId });
  if (!address) {
    throw new ApiError(404, 'Selected delivery address was not found.');
  }

  let sourceItems = [];
  let fromCart = false;

  if (buyNowItem && buyNowItem.bookId) {
    const book = await Book.findById(buyNowItem.bookId);
    if (!book || !book.isActive) throw new ApiError(404, 'Book not found.');
    sourceItems = [{ book, quantity: Math.max(1, Number(buyNowItem.quantity) || 1) }];
  } else {
    fromCart = true;
    const cart = await Cart.findOne({ user: userId }).populate('items.book');
    if (!cart || cart.items.length === 0) {
      throw new ApiError(400, 'Your shopping cart is empty.');
    }
    sourceItems = cart.items.filter((i) => i.book && i.book.isActive);
    if (!couponCode && cart.couponCode) {
      couponCode = cart.couponCode;
    }
  }

  if (sourceItems.length === 0) {
    throw new ApiError(400, 'No valid books available for checkout.');
  }

  let subtotal = 0;
  const orderItems = [];

  for (const entry of sourceItems) {
    const book = entry.book;
    if (book.storeStock < entry.quantity) {
      throw new ApiError(
        400,
        `Insufficient store stock for "${book.title}". Available: ${book.storeStock}.`
      );
    }
    const effectiveUnitPrice = Number(
      (book.price * (1 - (book.discountPercent || 0) / 100)).toFixed(2)
    );
    const lineTotal = Number((effectiveUnitPrice * entry.quantity).toFixed(2));
    subtotal += lineTotal;

    orderItems.push({
      book: book._id,
      title: book.title,
      isbn: book.isbn,
      coverImage: book.coverImage,
      quantity: entry.quantity,
      unitPrice: book.price,
      discountPercent: book.discountPercent || 0,
      effectiveUnitPrice,
      lineTotal,
      _bookDoc: book,
    });
  }

  subtotal = Number(subtotal.toFixed(2));
  let appliedCoupon = null;
  let discountAmount = 0;

  if (couponCode) {
    appliedCoupon = await Coupon.findOne({ code: String(couponCode).trim().toUpperCase() });
    discountAmount = computeCouponDiscount(appliedCoupon, subtotal);
  }

  const settings = await SiteSetting.findOne({ key: 'global' });
  const shippingBase = settings?.shippingFee ?? 60;
  const freeThreshold = settings?.freeShippingThreshold ?? 799;
  const taxRate = settings?.taxRatePercent ?? 0;

  const discountedSubtotal = Math.max(0, subtotal - discountAmount);
  const shippingFee = discountedSubtotal >= freeThreshold ? 0 : shippingBase;
  const taxAmount = Number(((discountedSubtotal * taxRate) / 100).toFixed(2));
  const totalAmount = Number((discountedSubtotal + shippingFee + taxAmount).toFixed(2));

  return {
    address,
    orderItems,
    fromCart,
    subtotal,
    discountAmount,
    appliedCoupon,
    shippingFee,
    taxAmount,
    totalAmount,
  };
};

const finalizeOrderCreation = async ({
  user,
  summary,
  paymentMethod,
  paymentStatus,
  razorpayMeta = null,
  ipAddress = '',
}) => {
  const uniqueSuffix = `${Date.now().toString().slice(-6)}${Math.floor(100 + Math.random() * 900)}`;
  const orderNumber = `BN-ORD-${uniqueSuffix}`;
  const invoiceNumber = `INV-${uniqueSuffix}`;

  const cleanItems = summary.orderItems.map(({ _bookDoc, ...rest }) => rest);

  const order = await Order.create({
    orderNumber,
    invoiceNumber,
    user: user._id,
    items: cleanItems,
    shippingAddress: {
      fullName: summary.address.fullName,
      phone: summary.address.phone,
      line1: summary.address.line1,
      line2: summary.address.line2,
      city: summary.address.city,
      state: summary.address.state,
      postalCode: summary.address.postalCode,
      country: summary.address.country,
    },
    paymentMethod,
    paymentStatus,
    orderStatus: 'confirmed',
    subtotal: summary.subtotal,
    discountAmount: summary.discountAmount,
    couponCode: summary.appliedCoupon?.code || '',
    shippingFee: summary.shippingFee,
    taxAmount: summary.taxAmount,
    totalAmount: summary.totalAmount,
    trackingNumber: `TRK-${uniqueSuffix}`,
    trackingHistory: [
      {
        status: 'confirmed',
        note:
          paymentMethod === 'cod'
            ? 'Order confirmed with Cash on Delivery'
            : 'Order confirmed & online payment verified',
        updatedBy: user._id,
      },
    ],
  });

  // Deduct online store stock ONLY (never library copies)
  for (const item of summary.orderItems) {
    const book = item._bookDoc;
    const prevStock = book.storeStock;
    book.storeStock = Math.max(0, prevStock - item.quantity);
    book.salesCount += item.quantity;
    await book.save();

    await InventoryTransaction.create({
      book: book._id,
      inventoryType: 'store',
      action: 'sale',
      quantityChange: -item.quantity,
      previousValue: prevStock,
      newValue: book.storeStock,
      referenceModel: 'Order',
      referenceId: order._id,
      performedBy: user._id,
      note: `Order ${order.orderNumber}`,
    });
  }

  await Payment.create({
    user: user._id,
    order: order._id,
    paymentType: 'order',
    gateway: paymentMethod,
    amount: order.totalAmount,
    status: paymentStatus === 'paid' ? 'paid' : 'created',
    razorpayOrderId: razorpayMeta?.razorpayOrderId || '',
    razorpayPaymentId: razorpayMeta?.razorpayPaymentId || '',
    razorpaySignature: razorpayMeta?.razorpaySignature || '',
    notes: `Order ${order.orderNumber}`,
  });

  if (summary.appliedCoupon) {
    summary.appliedCoupon.usedCount += 1;
    await summary.appliedCoupon.save();
  }

  if (summary.fromCart) {
    await Cart.findOneAndUpdate(
      { user: user._id },
      { items: [], couponCode: '' }
    );
  }

  await createNotification({
    user: user._id,
    title: 'Order Confirmed',
    message: `Your order ${order.orderNumber} for ₹${order.totalAmount.toFixed(2)} has been confirmed.`,
    type: 'order',
    link: `/orders/${order._id}/tracking`,
  });

  await sendEmail({
    to: user.email,
    subject: `BookNest Order Confirmed — ${order.orderNumber}`,
    html: `<p>Thank you ${user.name}! Your order <strong>${order.orderNumber}</strong> totaling ₹${order.totalAmount.toFixed(2)} is confirmed.</p>`,
    text: `Thank you ${user.name}! Your order ${order.orderNumber} totaling Rs.${order.totalAmount.toFixed(2)} is confirmed.`,
  });

  await logActivity({
    user,
    action: 'ORDER_PLACED',
    entityType: 'Order',
    entityId: order._id,
    description: `Order ${order.orderNumber} placed via ${paymentMethod} (₹${order.totalAmount})`,
    ipAddress,
  });

  return order;
};

const createOrder = asyncHandler(async (req, res) => {
  const { addressId, paymentMethod = 'cod', couponCode, buyNowItem } = req.body;

  if (paymentMethod !== 'cod') {
    throw new ApiError(
      400,
      'Online payments must be verified through the Razorpay payment verification endpoint.'
    );
  }

  const settings = await SiteSetting.findOne({ key: 'global' });
  if (settings && settings.enableCod === false) {
    throw new ApiError(400, 'Cash on Delivery is currently disabled.');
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
    paymentMethod: 'cod',
    paymentStatus: 'pending',
    ipAddress: req.ip,
  });

  res.status(201).json({ success: true, order });
});

const getMyOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
  res.json({ success: true, orders });
});

const getAllOrders = asyncHandler(async (req, res) => {
  const { status, search, page = 1, limit = 20 } = req.query;
  const query = {};
  if (status) query.orderStatus = status;
  if (search) {
    query.$or = [
      { orderNumber: { $regex: search, $options: 'i' } },
      { invoiceNumber: { $regex: search, $options: 'i' } },
      { 'shippingAddress.fullName': { $regex: search, $options: 'i' } },
    ];
  }

  const skip = (Number(page) - 1) * Number(limit);
  const [orders, total] = await Promise.all([
    Order.find(query)
      .populate('user', 'name email')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit)),
    Order.countDocuments(query),
  ]);

  res.json({
    success: true,
    orders,
    pagination: { total, page: Number(page), pages: Math.ceil(total / Number(limit)) },
  });
});

const getOrderById = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id).populate('user', 'name email phone');
  if (!order) throw new ApiError(404, 'Order not found');

  if (
    req.user.role !== 'admin' &&
    String(order.user?._id || order.user) !== String(req.user._id)
  ) {
    throw new ApiError(403, 'Not authorized to view this order');
  }

  res.json({ success: true, order });
});

const updateOrderStatus = asyncHandler(async (req, res) => {
  const { orderStatus, paymentStatus, note = '', trackingNumber } = req.body;
  const order = await Order.findById(req.params.id);
  if (!order) throw new ApiError(404, 'Order not found');

  const prevStatus = order.orderStatus;

  if (orderStatus) {
    if (orderStatus === 'cancelled' && prevStatus !== 'cancelled') {
      for (const item of order.items) {
        const book = await Book.findById(item.book);
        if (book) {
          const prev = book.storeStock;
          book.storeStock += item.quantity;
          await book.save();
          await InventoryTransaction.create({
            book: book._id,
            inventoryType: 'store',
            action: 'order_cancel',
            quantityChange: item.quantity,
            previousValue: prev,
            newValue: book.storeStock,
            referenceModel: 'Order',
            referenceId: order._id,
            performedBy: req.user._id,
            note: `Admin cancelled order ${order.orderNumber}`,
          });
        }
      }
      order.cancelledAt = new Date();
    }

    order.orderStatus = orderStatus;
    if (orderStatus === 'delivered') {
      order.deliveredAt = new Date();
      if (order.paymentMethod === 'cod' && order.paymentStatus === 'pending') {
        order.paymentStatus = 'paid';
        await Payment.findOneAndUpdate(
          { order: order._id },
          { status: 'paid', recordedBy: req.user._id }
        );
      }
    }

    order.trackingHistory.push({
      status: orderStatus,
      note: note || `Order status updated to ${orderStatus}`,
      updatedBy: req.user._id,
    });
  }

  if (paymentStatus) order.paymentStatus = paymentStatus;
  if (trackingNumber) order.trackingNumber = trackingNumber;

  await order.save();

  await createNotification({
    user: order.user,
    title: 'Order Status Updated',
    message: `Order ${order.orderNumber} is now "${order.orderStatus}".`,
    type: 'order',
    link: `/orders/${order._id}/tracking`,
  });

  await logActivity({
    user: req.user,
    action: 'ORDER_STATUS_UPDATED',
    entityType: 'Order',
    entityId: order._id,
    description: `Order ${order.orderNumber} status -> ${order.orderStatus}`,
    ipAddress: req.ip,
  });

  res.json({ success: true, order });
});

const cancelOrder = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order) throw new ApiError(404, 'Order not found');

  if (
    req.user.role !== 'admin' &&
    String(order.user) !== String(req.user._id)
  ) {
    throw new ApiError(403, 'Not authorized to cancel this order');
  }

  if (!['pending', 'confirmed'].includes(order.orderStatus)) {
    throw new ApiError(400, `Orders in "${order.orderStatus}" stage cannot be cancelled.`);
  }

  for (const item of order.items) {
    const book = await Book.findById(item.book);
    if (book) {
      const prev = book.storeStock;
      book.storeStock += item.quantity;
      await book.save();
      await InventoryTransaction.create({
        book: book._id,
        inventoryType: 'store',
        action: 'order_cancel',
        quantityChange: item.quantity,
        previousValue: prev,
        newValue: book.storeStock,
        referenceModel: 'Order',
        referenceId: order._id,
        performedBy: req.user._id,
        note: `Order cancelled: ${order.orderNumber}`,
      });
    }
  }

  order.orderStatus = 'cancelled';
  order.cancellationReason = req.body.reason || 'Cancelled by customer';
  order.cancelledAt = new Date();
  if (order.paymentStatus === 'paid') {
    order.paymentStatus = 'refunded';
    await Payment.findOneAndUpdate({ order: order._id }, { status: 'refunded' });
  }
  order.trackingHistory.push({
    status: 'cancelled',
    note: order.cancellationReason,
    updatedBy: req.user._id,
  });

  await order.save();

  await logActivity({
    user: req.user,
    action: 'ORDER_CANCELLED',
    entityType: 'Order',
    entityId: order._id,
    description: `Order ${order.orderNumber} cancelled`,
    ipAddress: req.ip,
  });

  res.json({ success: true, order });
});

const downloadInvoice = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order) throw new ApiError(404, 'Order not found');

  if (
    req.user.role !== 'admin' &&
    String(order.user) !== String(req.user._id)
  ) {
    throw new ApiError(403, 'Not authorized to download this invoice');
  }

  streamOrderInvoicePdf(order, res);
});

module.exports = {
  buildOrderSummary,
  finalizeOrderCreation,
  createOrder,
  getMyOrders,
  getAllOrders,
  getOrderById,
  updateOrderStatus,
  cancelOrder,
  downloadInvoice,
};
