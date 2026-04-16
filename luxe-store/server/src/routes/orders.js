const express = require('express');
const router = express.Router();
const crypto = require('crypto');
const Order = require('../models/Order');
const Cart = require('../models/Cart');
const Coupon = require('../models/Coupon');
const Product = require('../models/Product');
const { Payment } = require('../models/Secondary');
const { asyncHandler } = require('../middleware/errorHandler');
const { protect, admin } = require('../middleware/auth');
const { razorpayInstance } = require('../config');
const whatsappService = require('../services/whatsapp');
const { generateUPIQRCode } = require('../utils/qrcode');

// ─── Create Razorpay Order ───
router.post('/create-razorpay-order', protect, asyncHandler(async (req, res) => {
  const { shippingAddress } = req.body;
  const cart = await Cart.findOne({ user: req.user._id });
  if (!cart || cart.items.length === 0) return res.status(400).json({ message: 'Cart is empty' });

  const subtotal = cart.items.reduce((sum, item) => sum + (item.salePrice || item.price) * item.quantity, 0);
  const shippingCharge = subtotal >= 999 ? 0 : 99;
  const discount = cart.couponDiscount || 0;
  const totalAmount = subtotal + shippingCharge - discount;

  if (!razorpayInstance) {
    return res.status(500).json({ message: 'Payment gateway not configured' });
  }

  const razorpayOrder = await razorpayInstance.orders.create({
    amount: Math.round(totalAmount * 100),
    currency: 'INR',
    receipt: 'LX' + Date.now(),
  });

  res.json({ success: true, razorpayOrder, totalAmount, shippingCharge, discount });
}));

// ─── Verify Payment & Create Order ───
router.post('/verify-payment', protect, asyncHandler(async (req, res) => {
  const { razorpayOrderId, razorpayPaymentId, razorpaySignature, shippingAddress } = req.body;

  // Verify signature
  const body = razorpayOrderId + '|' + razorpayPaymentId;
  const expectedSignature = crypto
    .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
    .update(body.toString())
    .digest('hex');

  if (expectedSignature !== razorpaySignature) {
    return res.status(400).json({ message: 'Payment verification failed' });
  }

  const cart = await Cart.findOne({ user: req.user._id });
  const subtotal = cart.items.reduce((sum, item) => sum + (item.salePrice || item.price) * item.quantity, 0);
  const shippingCharge = subtotal >= 999 ? 0 : 99;
  const discount = cart.couponDiscount || 0;
  const totalAmount = subtotal + shippingCharge - discount;

  const order = await Order.create({
    user: req.user._id,
    items: cart.items,
    shippingAddress,
    subtotal,
    shippingCharge,
    discount,
    couponCode: cart.couponCode,
    totalAmount,
    paymentMethod: 'razorpay',
    paymentStatus: 'paid',
    razorpayOrderId,
    razorpayPaymentId,
    razorpaySignature,
    orderStatus: 'confirmed',
    timeline: [{ status: 'placed', message: 'Order placed successfully' }, { status: 'confirmed', message: 'Payment confirmed' }],
  });

  // Create payment record
  await Payment.create({ order: order._id, user: req.user._id, razorpayOrderId, razorpayPaymentId, razorpaySignature, amount: totalAmount, method: 'razorpay', status: 'captured' });

  // Update coupon usage
  if (cart.couponCode) {
    await Coupon.findOneAndUpdate({ code: cart.couponCode }, { $inc: { usedCount: 1 }, $push: { usedBy: req.user._id } });
  }

  // Update product stock
  for (const item of cart.items) {
    await Product.findByIdAndUpdate(item.product, { $inc: { sold: item.quantity } });
  }

  // Clear cart
  cart.items = [];
  cart.couponCode = '';
  cart.couponDiscount = 0;
  await cart.save();

  // Update first order status
  await require('../models/User').findByIdAndUpdate(req.user._id, { isFirstOrder: false });

  // Send WhatsApp notification
  if (req.user.phone) {
    whatsappService.sendOrderConfirmation(req.user.phone, order.orderNumber, totalAmount, req.user._id).catch(console.error);
  }

  res.status(201).json({ success: true, order });
}));

// ─── COD Order ───
router.post('/cod-order', protect, asyncHandler(async (req, res) => {
  const { shippingAddress } = req.body;
  const cart = await Cart.findOne({ user: req.user._id });
  if (!cart || cart.items.length === 0) return res.status(400).json({ message: 'Cart is empty' });

  const subtotal = cart.items.reduce((sum, item) => sum + (item.salePrice || item.price) * item.quantity, 0);
  const shippingCharge = subtotal >= 999 ? 0 : 99;
  const discount = cart.couponDiscount || 0;
  const totalAmount = subtotal + shippingCharge - discount;

  const order = await Order.create({
    user: req.user._id,
    items: cart.items,
    shippingAddress,
    subtotal,
    shippingCharge,
    discount,
    couponCode: cart.couponCode,
    totalAmount,
    paymentMethod: 'cod',
    paymentStatus: 'pending',
    orderStatus: 'placed',
    timeline: [{ status: 'placed', message: 'Order placed — Cash on Delivery' }],
  });

  await Payment.create({ order: order._id, user: req.user._id, amount: totalAmount, method: 'cod', status: 'created' });

  if (cart.couponCode) {
    await Coupon.findOneAndUpdate({ code: cart.couponCode }, { $inc: { usedCount: 1 }, $push: { usedBy: req.user._id } });
  }
  for (const item of cart.items) {
    await Product.findByIdAndUpdate(item.product, { $inc: { sold: item.quantity } });
  }

  cart.items = [];
  cart.couponCode = '';
  cart.couponDiscount = 0;
  await cart.save();
  await require('../models/User').findByIdAndUpdate(req.user._id, { isFirstOrder: false });

  if (req.user.phone) {
    whatsappService.sendOrderConfirmation(req.user.phone, order.orderNumber, totalAmount, req.user._id).catch(console.error);
  }

  res.status(201).json({ success: true, order });
}));

// ─── UPI QR Order ───
router.post('/upi-order', protect, asyncHandler(async (req, res) => {
  const { shippingAddress } = req.body;
  const cart = await Cart.findOne({ user: req.user._id });
  if (!cart || cart.items.length === 0) return res.status(400).json({ message: 'Cart is empty' });

  const subtotal = cart.items.reduce((sum, item) => sum + (item.salePrice || item.price) * item.quantity, 0);
  const shippingCharge = subtotal >= 999 ? 0 : 99;
  const discount = cart.couponDiscount || 0;
  const totalAmount = subtotal + shippingCharge - discount;

  // Generate UPI QR Code
  const { qrDataUrl, upiLink } = await generateUPIQRCode(totalAmount, 'LX' + Date.now().toString().slice(-8));

  const order = await Order.create({
    user: req.user._id,
    items: cart.items,
    shippingAddress,
    subtotal,
    shippingCharge,
    discount,
    couponCode: cart.couponCode,
    totalAmount,
    paymentMethod: 'upi_qr',
    paymentStatus: 'pending',
    orderStatus: 'placed',
    upiQrCode: qrDataUrl,
    upiLink: upiLink,
    timeline: [{ status: 'placed', message: 'Order placed — UPI QR Payment pending' }],
  });

  await Payment.create({ order: order._id, user: req.user._id, amount: totalAmount, method: 'upi_qr', status: 'created' });

  if (cart.couponCode) {
    await Coupon.findOneAndUpdate({ code: cart.couponCode }, { $inc: { usedCount: 1 }, $push: { usedBy: req.user._id } });
  }
  for (const item of cart.items) {
    await Product.findByIdAndUpdate(item.product, { $inc: { sold: item.quantity } });
  }

  cart.items = [];
  cart.couponCode = '';
  cart.couponDiscount = 0;
  await cart.save();
  await require('../models/User').findByIdAndUpdate(req.user._id, { isFirstOrder: false });

  // Send WhatsApp with payment details
  if (req.user.phone) {
    whatsappService.sendPaymentQR(req.user.phone, order.orderNumber, totalAmount, upiLink, req.user._id).catch(console.error);
  }

  res.status(201).json({ success: true, order });
}));

// ─── Get My Orders ───
router.get('/my-orders', protect, asyncHandler(async (req, res) => {
  const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
  res.json({ success: true, orders });
}));

// ─── Get Order by ID ───
router.get('/:id', protect, asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id).populate('items.product', 'name slug images');
  if (!order) return res.status(404).json({ message: 'Order not found' });
  if (order.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Not authorized' });
  }
  res.json({ success: true, order });
}));

// ─── Cancel Order ───
router.put('/:id/cancel', protect, asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order) return res.status(404).json({ message: 'Order not found' });
  if (order.user.toString() !== req.user._id.toString()) return res.status(403).json({ message: 'Not authorized' });
  if (!['placed', 'confirmed'].includes(order.orderStatus)) {
    return res.status(400).json({ message: 'Order cannot be cancelled at this stage' });
  }
  order.orderStatus = 'cancelled';
  order.cancelledAt = new Date();
  order.cancelReason = req.body.reason || '';
  order.timeline.push({ status: 'cancelled', message: 'Order cancelled by customer' });
  await order.save();
  res.json({ success: true, order });
}));

// ─── Admin: Get All Orders ───
router.get('/admin/all', protect, admin, asyncHandler(async (req, res) => {
  const { status, page = 1, limit = 20 } = req.query;
  const query = {};
  if (status) query.orderStatus = status;
  const skip = (Number(page) - 1) * Number(limit);
  const total = await Order.countDocuments(query);
  const orders = await Order.find(query).populate('user', 'name email phone').sort({ createdAt: -1 }).skip(skip).limit(Number(limit));
  res.json({ success: true, orders, pagination: { page: Number(page), total, pages: Math.ceil(total / Number(limit)) } });
}));

// ─── Admin: Update Order Status ───
router.put('/admin/:id/status', protect, admin, asyncHandler(async (req, res) => {
  const { orderStatus, trackingNumber, trackingUrl, estimatedDelivery } = req.body;
  const order = await Order.findById(req.params.id);
  if (!order) return res.status(404).json({ message: 'Order not found' });

  order.orderStatus = orderStatus;
  if (trackingNumber) order.trackingNumber = trackingNumber;
  if (trackingUrl) order.trackingUrl = trackingUrl;
  if (estimatedDelivery) order.estimatedDelivery = estimatedDelivery;
  if (orderStatus === 'delivered') {
    order.deliveredAt = new Date();
    order.paymentStatus = 'paid';
  }
  order.timeline.push({ status: orderStatus, message: `Order ${orderStatus.replace('_', ' ')}` });
  await order.save();

  // Send WhatsApp update
  const user = await require('../models/User').findById(order.user);
  if (user?.phone && orderStatus === 'shipped' && trackingNumber) {
    whatsappService.sendShippingUpdate(user.phone, order.orderNumber, trackingNumber, user._id).catch(console.error);
  }

  res.json({ success: true, order });
}));

// ─── Admin: Confirm Payment (UPI/COD) ───
router.put('/admin/:id/confirm-payment', protect, admin, asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order) return res.status(404).json({ message: 'Order not found' });

  if (order.paymentStatus === 'paid') {
    return res.status(400).json({ message: 'Payment already confirmed' });
  }

  // Update payment status
  order.paymentStatus = 'paid';
  order.orderStatus = 'confirmed';
  order.adminConfirmedAt = new Date();
  order.adminConfirmedBy = req.user._id;
  order.timeline.push({ status: 'confirmed', message: 'Payment confirmed by admin' });
  await order.save();

  // Update payment record
  await Payment.findOneAndUpdate(
    { order: order._id },
    { status: 'captured', capturedAt: new Date() }
  );

  // Send WhatsApp confirmation to user
  const user = await require('../models/User').findById(order.user);
  let waLink = null;
  if (user?.phone) {
    try {
      const result = await whatsappService.sendPaymentConfirmed(
        user.phone, order.orderNumber, order.totalAmount, user._id
      );
      waLink = result.waLink;
    } catch (err) {
      console.error('WhatsApp notification failed:', err.message);
    }
  }

  res.json({ success: true, order, waLink });
}));

module.exports = router;
