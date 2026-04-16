const express = require('express');
const router = express.Router();
const Campaign = require('../models/Campaign');
const Coupon = require('../models/Coupon');
const { ReturnRequest, ExchangeRequest, WhatsAppNotification } = require('../models/Secondary');
const { asyncHandler } = require('../middleware/errorHandler');
const { protect, admin } = require('../middleware/auth');
const { upload } = require('../middleware/upload');
const whatsappService = require('../services/whatsapp');

// ═══════════════ CAMPAIGNS ═══════════════

// Get active campaigns (public)
router.get('/campaigns/active', asyncHandler(async (req, res) => {
  const now = new Date();
  const { type, device } = req.query;
  const query = { activeStatus: true, startDate: { $lte: now }, endDate: { $gte: now } };
  if (type) query.campaignType = type;
  if (device) query.deviceTarget = { $in: [device, 'both'] };
  const campaigns = await Campaign.find(query).sort({ priority: -1 });
  res.json({ success: true, campaigns });
}));

// Track campaign impression
router.post('/campaigns/:id/impression', asyncHandler(async (req, res) => {
  await Campaign.findByIdAndUpdate(req.params.id, { $inc: { impressions: 1 } });
  res.json({ success: true });
}));

// Track campaign click
router.post('/campaigns/:id/click', asyncHandler(async (req, res) => {
  await Campaign.findByIdAndUpdate(req.params.id, { $inc: { clicks: 1 } });
  res.json({ success: true });
}));

// Admin: CRUD Campaigns
router.get('/campaigns', protect, admin, asyncHandler(async (req, res) => {
  const campaigns = await Campaign.find().sort({ createdAt: -1 });
  res.json({ success: true, campaigns });
}));

router.post('/campaigns', protect, admin, upload.single('bannerImage'), asyncHandler(async (req, res) => {
  const data = req.body;
  if (req.file) data.bannerImage = { url: req.file.path, publicId: req.file.filename };
  if (data.targetProducts && typeof data.targetProducts === 'string') data.targetProducts = JSON.parse(data.targetProducts);
  if (data.targetCategories && typeof data.targetCategories === 'string') data.targetCategories = JSON.parse(data.targetCategories);
  if (data.festiveColors && typeof data.festiveColors === 'string') data.festiveColors = JSON.parse(data.festiveColors);
  const campaign = await Campaign.create(data);
  res.status(201).json({ success: true, campaign });
}));

router.put('/campaigns/:id', protect, admin, upload.single('bannerImage'), asyncHandler(async (req, res) => {
  const data = req.body;
  if (req.file) data.bannerImage = { url: req.file.path, publicId: req.file.filename };
  if (data.targetProducts && typeof data.targetProducts === 'string') data.targetProducts = JSON.parse(data.targetProducts);
  if (data.targetCategories && typeof data.targetCategories === 'string') data.targetCategories = JSON.parse(data.targetCategories);
  const campaign = await Campaign.findByIdAndUpdate(req.params.id, data, { new: true });
  if (!campaign) return res.status(404).json({ message: 'Campaign not found' });
  res.json({ success: true, campaign });
}));

router.delete('/campaigns/:id', protect, admin, asyncHandler(async (req, res) => {
  await Campaign.findByIdAndDelete(req.params.id);
  res.json({ success: true, message: 'Campaign deleted' });
}));

router.put('/campaigns/:id/toggle', protect, admin, asyncHandler(async (req, res) => {
  const campaign = await Campaign.findById(req.params.id);
  if (!campaign) return res.status(404).json({ message: 'Campaign not found' });
  campaign.activeStatus = !campaign.activeStatus;
  await campaign.save();
  res.json({ success: true, campaign });
}));

// Campaign analytics
router.get('/campaigns/:id/analytics', protect, admin, asyncHandler(async (req, res) => {
  const campaign = await Campaign.findById(req.params.id);
  if (!campaign) return res.status(404).json({ message: 'Campaign not found' });
  const ctr = campaign.impressions > 0 ? ((campaign.clicks / campaign.impressions) * 100).toFixed(2) : 0;
  const convRate = campaign.clicks > 0 ? ((campaign.conversions / campaign.clicks) * 100).toFixed(2) : 0;
  res.json({ success: true, analytics: { impressions: campaign.impressions, clicks: campaign.clicks, conversions: campaign.conversions, revenue: campaign.revenue, ctr, convRate } });
}));

// ═══════════════ COUPONS ═══════════════

router.get('/coupons', protect, admin, asyncHandler(async (req, res) => {
  const coupons = await Coupon.find().sort({ createdAt: -1 });
  res.json({ success: true, coupons });
}));

router.post('/coupons', protect, admin, asyncHandler(async (req, res) => {
  const coupon = await Coupon.create(req.body);
  res.status(201).json({ success: true, coupon });
}));

router.put('/coupons/:id', protect, admin, asyncHandler(async (req, res) => {
  const coupon = await Coupon.findByIdAndUpdate(req.params.id, req.body, { new: true });
  res.json({ success: true, coupon });
}));

router.delete('/coupons/:id', protect, admin, asyncHandler(async (req, res) => {
  await Coupon.findByIdAndDelete(req.params.id);
  res.json({ success: true, message: 'Coupon deleted' });
}));

// Validate coupon (public)
router.post('/coupons/validate', protect, asyncHandler(async (req, res) => {
  const { code, cartValue } = req.body;
  const coupon = await Coupon.findOne({ code: code.toUpperCase() });
  if (!coupon) return res.status(404).json({ message: 'Invalid coupon code' });
  const validation = coupon.isValid(cartValue, req.user._id, req.user.isFirstOrder);
  if (!validation.valid) return res.status(400).json({ message: validation.message });
  const discount = coupon.calculateDiscount(cartValue);
  res.json({ success: true, discount, coupon: { code: coupon.code, discountType: coupon.discountType, discountValue: coupon.discountValue } });
}));

// ═══════════════ RETURNS ═══════════════

router.post('/returns', protect, asyncHandler(async (req, res) => {
  const returnReq = await ReturnRequest.create({ ...req.body, user: req.user._id, timeline: [{ status: 'requested', message: 'Return request submitted' }] });
  res.status(201).json({ success: true, returnRequest: returnReq });
}));

router.get('/returns/my', protect, asyncHandler(async (req, res) => {
  const returns = await ReturnRequest.find({ user: req.user._id }).populate('order').sort({ createdAt: -1 });
  res.json({ success: true, returns });
}));

router.get('/returns', protect, admin, asyncHandler(async (req, res) => {
  const returns = await ReturnRequest.find().populate('order user', 'orderNumber name email').sort({ createdAt: -1 });
  res.json({ success: true, returns });
}));

router.put('/returns/:id', protect, admin, asyncHandler(async (req, res) => {
  const ret = await ReturnRequest.findById(req.params.id);
  if (!ret) return res.status(404).json({ message: 'Return request not found' });
  Object.assign(ret, req.body);
  ret.timeline.push({ status: req.body.status, message: req.body.adminNotes || `Status updated to ${req.body.status}` });
  await ret.save();
  res.json({ success: true, returnRequest: ret });
}));

// ═══════════════ EXCHANGES ═══════════════

router.post('/exchanges', protect, asyncHandler(async (req, res) => {
  const exchange = await ExchangeRequest.create({ ...req.body, user: req.user._id, timeline: [{ status: 'requested', message: 'Exchange request submitted' }] });
  res.status(201).json({ success: true, exchangeRequest: exchange });
}));

router.get('/exchanges/my', protect, asyncHandler(async (req, res) => {
  const exchanges = await ExchangeRequest.find({ user: req.user._id }).populate('order').sort({ createdAt: -1 });
  res.json({ success: true, exchanges });
}));

router.get('/exchanges', protect, admin, asyncHandler(async (req, res) => {
  const exchanges = await ExchangeRequest.find().populate('order user', 'orderNumber name email').sort({ createdAt: -1 });
  res.json({ success: true, exchanges });
}));

router.put('/exchanges/:id', protect, admin, asyncHandler(async (req, res) => {
  const exc = await ExchangeRequest.findById(req.params.id);
  if (!exc) return res.status(404).json({ message: 'Exchange request not found' });
  Object.assign(exc, req.body);
  exc.timeline.push({ status: req.body.status, message: req.body.adminNotes || `Status updated to ${req.body.status}` });
  await exc.save();
  res.json({ success: true, exchangeRequest: exc });
}));

// ═══════════════ WHATSAPP ═══════════════

router.post('/whatsapp/send', protect, admin, asyncHandler(async (req, res) => {
  const { phone, message } = req.body;
  const result = await whatsappService.sendMessage(phone, message, 'support');
  res.json({ success: true, notification: result });
}));

router.post('/whatsapp/campaign', protect, admin, asyncHandler(async (req, res) => {
  const { phones, message, campaignId } = req.body;
  const results = await whatsappService.sendCampaignBulk(phones, message, campaignId);
  if (campaignId) {
    await Campaign.findByIdAndUpdate(campaignId, { $inc: { impressions: phones.length } });
  }
  res.json({ success: true, results });
}));

router.get('/whatsapp/logs', protect, admin, asyncHandler(async (req, res) => {
  const { page = 1, limit = 20 } = req.query;
  const skip = (Number(page) - 1) * Number(limit);
  const total = await WhatsAppNotification.countDocuments();
  const logs = await WhatsAppNotification.find().populate('user', 'name email').sort({ createdAt: -1 }).skip(skip).limit(Number(limit));
  res.json({ success: true, logs, pagination: { page: Number(page), total, pages: Math.ceil(total / Number(limit)) } });
}));

// ═══════════════ ANALYTICS ═══════════════

router.get('/analytics/dashboard', protect, admin, asyncHandler(async (req, res) => {
  const Order = require('../models/Order');
  const User = require('../models/User');
  const Product = require('../models/Product');

  const totalOrders = await Order.countDocuments();
  const totalRevenue = await Order.aggregate([{ $match: { paymentStatus: 'paid' } }, { $group: { _id: null, total: { $sum: '$totalAmount' } } }]);
  const totalCustomers = await User.countDocuments({ role: 'user' });
  const totalProducts = await Product.countDocuments({ active: true });
  const pendingOrders = await Order.countDocuments({ orderStatus: { $in: ['placed', 'confirmed', 'processing'] } });
  const pendingReturns = await ReturnRequest.countDocuments({ status: 'requested' });
  const pendingExchanges = await ExchangeRequest.countDocuments({ status: 'requested' });

  // Revenue last 7 days
  const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
  const revenueChart = await Order.aggregate([
    { $match: { paymentStatus: 'paid', createdAt: { $gte: sevenDaysAgo } } },
    { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } }, revenue: { $sum: '$totalAmount' }, count: { $sum: 1 } } },
    { $sort: { _id: 1 } },
  ]);

  // Top products
  const topProducts = await Order.aggregate([
    { $unwind: '$items' },
    { $group: { _id: '$items.product', name: { $first: '$items.name' }, totalSold: { $sum: '$items.quantity' }, revenue: { $sum: { $multiply: ['$items.price', '$items.quantity'] } } } },
    { $sort: { totalSold: -1 } },
    { $limit: 5 },
  ]);

  // Recent orders
  const recentOrders = await Order.find().populate('user', 'name email').sort({ createdAt: -1 }).limit(5);

  // Active campaigns
  const now = new Date();
  const activeCampaigns = await Campaign.countDocuments({ activeStatus: true, startDate: { $lte: now }, endDate: { $gte: now } });

  res.json({
    success: true,
    stats: { totalOrders, totalRevenue: totalRevenue[0]?.total || 0, totalCustomers, totalProducts, pendingOrders, pendingReturns, pendingExchanges, activeCampaigns },
    revenueChart,
    topProducts,
    recentOrders,
  });
}));

module.exports = router;
