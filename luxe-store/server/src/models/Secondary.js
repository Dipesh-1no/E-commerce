const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
  rating: { type: Number, required: true, min: 1, max: 5 },
  title: { type: String, default: '' },
  comment: { type: String, default: '' },
  images: [{ url: String, publicId: String }],
  helpful: { type: Number, default: 0 },
  verified: { type: Boolean, default: false },
}, { timestamps: true });

reviewSchema.index({ product: 1, user: 1 }, { unique: true });

// ─── Return Request ───
const returnSchema = new mongoose.Schema({
  order: { type: mongoose.Schema.Types.ObjectId, ref: 'Order', required: true },
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  orderItemIndex: { type: Number, required: true },
  reason: { type: String, required: true, enum: ['defective', 'wrong_size', 'not_as_described', 'changed_mind', 'other'] },
  description: { type: String, default: '' },
  images: [{ url: String, publicId: String }],
  status: { type: String, enum: ['requested', 'approved', 'pickup_scheduled', 'picked_up', 'refund_initiated', 'refunded', 'rejected'], default: 'requested' },
  refundAmount: { type: Number, default: 0 },
  refundMethod: { type: String, enum: ['original', 'wallet', 'bank'], default: 'original' },
  adminNotes: { type: String, default: '' },
  timeline: [{ status: String, message: String, date: { type: Date, default: Date.now } }],
}, { timestamps: true });

// ─── Exchange Request ───
const exchangeSchema = new mongoose.Schema({
  order: { type: mongoose.Schema.Types.ObjectId, ref: 'Order', required: true },
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  orderItemIndex: { type: Number, required: true },
  reason: { type: String, required: true, enum: ['wrong_size', 'wrong_color', 'defective', 'other'] },
  description: { type: String, default: '' },
  newSize: { type: String, required: true },
  newColor: { type: String, default: '' },
  status: { type: String, enum: ['requested', 'approved', 'pickup_scheduled', 'picked_up', 'new_item_shipped', 'delivered', 'rejected'], default: 'requested' },
  adminNotes: { type: String, default: '' },
  newTrackingNumber: { type: String, default: '' },
  timeline: [{ status: String, message: String, date: { type: Date, default: Date.now } }],
}, { timestamps: true });

// ─── Payment ───
const paymentSchema = new mongoose.Schema({
  order: { type: mongoose.Schema.Types.ObjectId, ref: 'Order', required: true },
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  razorpayOrderId: String,
  razorpayPaymentId: String,
  razorpaySignature: String,
  amount: { type: Number, required: true },
  currency: { type: String, default: 'INR' },
  method: { type: String, enum: ['razorpay', 'cod'], required: true },
  status: { type: String, enum: ['created', 'authorized', 'captured', 'refunded', 'failed'], default: 'created' },
}, { timestamps: true });

// ─── WhatsApp Notification ───
const whatsappSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  phone: { type: String, required: true },
  messageType: { type: String, enum: ['order_confirm', 'shipping_update', 'delivery', 'promo', 'abandoned_cart', 'campaign', 'support'], required: true },
  templateName: { type: String, default: '' },
  messageBody: { type: String, default: '' },
  campaignId: { type: mongoose.Schema.Types.ObjectId, ref: 'Campaign' },
  status: { type: String, enum: ['pending', 'sent', 'delivered', 'read', 'failed'], default: 'pending' },
  sentAt: Date,
  error: String,
}, { timestamps: true });

const Review = mongoose.model('Review', reviewSchema);
const ReturnRequest = mongoose.model('ReturnRequest', returnSchema);
const ExchangeRequest = mongoose.model('ExchangeRequest', exchangeSchema);
const Payment = mongoose.model('Payment', paymentSchema);
const WhatsAppNotification = mongoose.model('WhatsAppNotification', whatsappSchema);

module.exports = { Review, ReturnRequest, ExchangeRequest, Payment, WhatsAppNotification };
