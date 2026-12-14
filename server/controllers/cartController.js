const Cart = require('../models/Cart');
const Book = require('../models/Book');
const Coupon = require('../models/Coupon');
const SiteSetting = require('../models/SiteSetting');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');

const computeCouponDiscount = (coupon, subtotal) => {
  if (!coupon || !coupon.isActive || new Date(coupon.expiresAt) < new Date()) return 0;
  if (coupon.usedCount >= coupon.usageLimit) return 0;
  if (subtotal < coupon.minOrderAmount) return 0;

  let discount = 0;
  if (coupon.discountType === 'percentage') {
    discount = (subtotal * coupon.discountValue) / 100;
    if (coupon.maxDiscountAmount > 0) {
      discount = Math.min(discount, coupon.maxDiscountAmount);
    }
  } else {
    discount = coupon.discountValue;
  }
  return Number(Math.min(discount, subtotal).toFixed(2));
};

const formatCartResponse = async (cart) => {
  const settings = await SiteSetting.findOne({ key: 'global' });
  const shippingBase = settings?.shippingFee ?? 60;
  const freeThreshold = settings?.freeShippingThreshold ?? 799;

  const validItems = cart.items.filter((item) => item.book && item.book.isActive);
  let subtotal = 0;

  const items = validItems.map((item) => {
    const book = item.book;
    const unitPrice = book.price;
    const discountPercent = book.discountPercent || 0;
    const effectiveUnitPrice = Number((unitPrice * (1 - discountPercent / 100)).toFixed(2));
    const lineTotal = Number((effectiveUnitPrice * item.quantity).toFixed(2));
    subtotal += lineTotal;
    return {
      book: {
        _id: book._id,
        title: book.title,
        slug: book.slug,
        isbn: book.isbn,
        coverImage: book.coverImage,
        price: book.price,
        discountPercent: book.discountPercent,
        effectivePrice: effectiveUnitPrice,
        storeStock: book.storeStock,
        author: book.author,
      },
      quantity: item.quantity,
      lineTotal,
    };
  });

  subtotal = Number(subtotal.toFixed(2));

  let coupon = null;
  let discountAmount = 0;
  if (cart.couponCode) {
    coupon = await Coupon.findOne({ code: cart.couponCode.toUpperCase() });
    discountAmount = computeCouponDiscount(coupon, subtotal);
    if (discountAmount === 0) {
      cart.couponCode = '';
      await cart.save();
      coupon = null;
    }
  }

  const discountedSubtotal = Math.max(0, subtotal - discountAmount);
  const shippingFee =
    items.length === 0 ? 0 : discountedSubtotal >= freeThreshold ? 0 : shippingBase;
  const totalAmount = Number((discountedSubtotal + shippingFee).toFixed(2));

  return {
    items,
    couponCode: cart.couponCode || '',
    subtotal,
    discountAmount,
    shippingFee,
    freeShippingThreshold: freeThreshold,
    totalAmount,
  };
};

const getOrCreateCart = async (userId) => {
  let cart = await Cart.findOne({ user: userId }).populate({
    path: 'items.book',
    populate: { path: 'author', select: 'name' },
  });
  if (!cart) {
    cart = await Cart.create({ user: userId, items: [] });
  }
  return cart;
};

const getCart = asyncHandler(async (req, res) => {
  const cart = await getOrCreateCart(req.user._id);
  const summary = await formatCartResponse(cart);
  res.json({ success: true, cart: summary });
});

const addToCart = asyncHandler(async (req, res) => {
  const { bookId, quantity = 1 } = req.body;
  const qty = Math.max(1, Number(quantity) || 1);

  const book = await Book.findById(bookId);
  if (!book || !book.isActive) throw new ApiError(404, 'Book not found');
  if (book.storeStock < qty) {
    throw new ApiError(400, `Only ${book.storeStock} copy/copies available in store stock.`);
  }

  let cart = await Cart.findOne({ user: req.user._id });
  if (!cart) cart = await Cart.create({ user: req.user._id, items: [] });

  const idx = cart.items.findIndex((i) => String(i.book) === String(bookId));
  if (idx > -1) {
    const newQty = cart.items[idx].quantity + qty;
    if (newQty > book.storeStock) {
      throw new ApiError(400, `Cannot exceed available store stock (${book.storeStock}).`);
    }
    cart.items[idx].quantity = newQty;
  } else {
    cart.items.push({ book: bookId, quantity: qty });
  }

  await cart.save();
  cart = await getOrCreateCart(req.user._id);
  const summary = await formatCartResponse(cart);
  res.json({ success: true, message: 'Added to cart', cart: summary });
});

const updateCartItem = asyncHandler(async (req, res) => {
  const { bookId } = req.params;
  const qty = Number(req.body.quantity);
  if (!Number.isInteger(qty) || qty < 1) {
    throw new ApiError(400, 'Quantity must be at least 1');
  }

  const book = await Book.findById(bookId);
  if (!book) throw new ApiError(404, 'Book not found');
  if (qty > book.storeStock) {
    throw new ApiError(400, `Only ${book.storeStock} copy/copies available in store stock.`);
  }

  let cart = await Cart.findOne({ user: req.user._id });
  if (!cart) throw new ApiError(404, 'Cart not found');

  const idx = cart.items.findIndex((i) => String(i.book) === String(bookId));
  if (idx === -1) throw new ApiError(404, 'Item not in cart');

  cart.items[idx].quantity = qty;
  await cart.save();

  cart = await getOrCreateCart(req.user._id);
  const summary = await formatCartResponse(cart);
  res.json({ success: true, cart: summary });
});

const removeCartItem = asyncHandler(async (req, res) => {
  let cart = await Cart.findOne({ user: req.user._id });
  if (!cart) throw new ApiError(404, 'Cart not found');

  cart.items = cart.items.filter((i) => String(i.book) !== String(req.params.bookId));
  await cart.save();

  cart = await getOrCreateCart(req.user._id);
  const summary = await formatCartResponse(cart);
  res.json({ success: true, cart: summary });
});

const clearCart = asyncHandler(async (req, res) => {
  let cart = await Cart.findOne({ user: req.user._id });
  if (cart) {
    cart.items = [];
    cart.couponCode = '';
    await cart.save();
  }
  const fresh = await getOrCreateCart(req.user._id);
  const summary = await formatCartResponse(fresh);
  res.json({ success: true, cart: summary });
});

const applyCoupon = asyncHandler(async (req, res) => {
  const code = String(req.body.code || '').trim().toUpperCase();
  let cart = await getOrCreateCart(req.user._id);

  if (!code) {
    cart.couponCode = '';
    await cart.save();
    const summary = await formatCartResponse(cart);
    return res.json({ success: true, message: 'Coupon removed', cart: summary });
  }

  const coupon = await Coupon.findOne({ code });
  if (!coupon || !coupon.isActive) {
    throw new ApiError(404, 'Invalid or inactive coupon code.');
  }
  if (new Date(coupon.expiresAt) < new Date()) {
    throw new ApiError(400, 'This coupon has expired.');
  }
  if (coupon.usedCount >= coupon.usageLimit) {
    throw new ApiError(400, 'This coupon has reached its usage limit.');
  }

  const preSummary = await formatCartResponse(cart);
  if (preSummary.subtotal < coupon.minOrderAmount) {
    throw new ApiError(
      400,
      `Minimum order subtotal of ₹${coupon.minOrderAmount} required for this coupon.`
    );
  }

  cart.couponCode = code;
  await cart.save();

  const summary = await formatCartResponse(cart);
  res.json({
    success: true,
    message: `Coupon ${code} applied!`,
    cart: summary,
  });
});

module.exports = {
  getCart,
  addToCart,
  updateCartItem,
  removeCartItem,
  clearCart,
  applyCoupon,
  computeCouponDiscount,
};
