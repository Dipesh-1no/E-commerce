const express = require('express');
const router = express.Router();
const Cart = require('../models/Cart');
const Coupon = require('../models/Coupon');
const Product = require('../models/Product');
const { asyncHandler } = require('../middleware/errorHandler');
const { protect } = require('../middleware/auth');

// ─── Get Cart ───
router.get('/', protect, asyncHandler(async (req, res) => {
  let cart = await Cart.findOne({ user: req.user._id }).populate('items.product', 'name slug images price salePrice totalStock');
  if (!cart) cart = await Cart.create({ user: req.user._id, items: [] });
  res.json({ success: true, cart });
}));

// ─── Add to Cart ───
router.post('/add', protect, asyncHandler(async (req, res) => {
  const { productId, size, color, quantity = 1 } = req.body;
  const product = await Product.findById(productId);
  if (!product) return res.status(404).json({ message: 'Product not found' });

  let cart = await Cart.findOne({ user: req.user._id });
  if (!cart) cart = await Cart.create({ user: req.user._id, items: [] });

  const existingIdx = cart.items.findIndex(
    item => item.product.toString() === productId && item.size === size && item.color === (color || '')
  );

  if (existingIdx > -1) {
    cart.items[existingIdx].quantity += quantity;
  } else {
    cart.items.push({
      product: productId,
      name: product.name,
      image: product.images[0]?.url || '',
      size,
      color: color || '',
      quantity,
      price: product.price,
      salePrice: product.salePrice,
    });
  }

  await cart.save();
  res.json({ success: true, cart });
}));

// ─── Update Cart Item Quantity ───
router.put('/update', protect, asyncHandler(async (req, res) => {
  const { itemId, quantity } = req.body;
  const cart = await Cart.findOne({ user: req.user._id });
  if (!cart) return res.status(404).json({ message: 'Cart not found' });

  const item = cart.items.id(itemId);
  if (!item) return res.status(404).json({ message: 'Item not found in cart' });

  if (quantity <= 0) {
    cart.items.pull(itemId);
  } else {
    item.quantity = quantity;
  }

  await cart.save();
  res.json({ success: true, cart });
}));

// ─── Remove from Cart ───
router.delete('/remove/:itemId', protect, asyncHandler(async (req, res) => {
  const cart = await Cart.findOne({ user: req.user._id });
  if (!cart) return res.status(404).json({ message: 'Cart not found' });
  cart.items.pull(req.params.itemId);
  await cart.save();
  res.json({ success: true, cart });
}));

// ─── Apply Coupon ───
router.post('/apply-coupon', protect, asyncHandler(async (req, res) => {
  const { code } = req.body;
  const cart = await Cart.findOne({ user: req.user._id });
  if (!cart || cart.items.length === 0) return res.status(400).json({ message: 'Cart is empty' });

  const coupon = await Coupon.findOne({ code: code.toUpperCase() });
  if (!coupon) return res.status(404).json({ message: 'Invalid coupon code' });

  const cartValue = cart.items.reduce((sum, item) => sum + (item.salePrice || item.price) * item.quantity, 0);
  const validation = coupon.isValid(cartValue, req.user._id, req.user.isFirstOrder);
  if (!validation.valid) return res.status(400).json({ message: validation.message });

  const discount = coupon.calculateDiscount(cartValue);
  cart.couponCode = coupon.code;
  cart.couponDiscount = discount;
  await cart.save();

  res.json({ success: true, cart, discount, message: `Coupon applied! You save ₹${discount}` });
}));

// ─── Remove Coupon ───
router.delete('/remove-coupon', protect, asyncHandler(async (req, res) => {
  const cart = await Cart.findOne({ user: req.user._id });
  if (cart) {
    cart.couponCode = '';
    cart.couponDiscount = 0;
    await cart.save();
  }
  res.json({ success: true, cart });
}));

// ─── Clear Cart ───
router.delete('/clear', protect, asyncHandler(async (req, res) => {
  await Cart.findOneAndUpdate({ user: req.user._id }, { items: [], couponCode: '', couponDiscount: 0 });
  res.json({ success: true, message: 'Cart cleared' });
}));

module.exports = router;
