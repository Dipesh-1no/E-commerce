const express = require('express');
const router = express.Router();
const Product = require('../models/Product');
const { Review } = require('../models/Secondary');
const { asyncHandler } = require('../middleware/errorHandler');
const { protect, admin, optionalAuth } = require('../middleware/auth');
const { upload } = require('../middleware/upload');

// ─── Get All Products (with filters) ───
router.get('/', asyncHandler(async (req, res) => {
  const { category, subcategory, search, minPrice, maxPrice, size, color, sort, page = 1, limit = 12, featured, isNew, isTrending } = req.query;
  
  const query = { active: true };
  if (category) query.category = category;
  if (subcategory) query.subcategory = subcategory;
  if (featured) query.featured = true;
  if (isNew) query.isNew = true;
  if (isTrending) query.isTrending = true;
  if (search) query.$text = { $search: search };
  if (minPrice || maxPrice) {
    query.price = {};
    if (minPrice) query.price.$gte = Number(minPrice);
    if (maxPrice) query.price.$lte = Number(maxPrice);
  }
  if (size) query['variants.size'] = { $in: size.split(',') };
  if (color) query['variants.color'] = { $in: color.split(',') };

  let sortObj = { createdAt: -1 };
  if (sort === 'price_asc') sortObj = { price: 1 };
  if (sort === 'price_desc') sortObj = { price: -1 };
  if (sort === 'rating') sortObj = { rating: -1 };
  if (sort === 'popularity') sortObj = { sold: -1 };
  if (sort === 'newest') sortObj = { createdAt: -1 };

  const skip = (Number(page) - 1) * Number(limit);
  const total = await Product.countDocuments(query);
  const products = await Product.find(query).sort(sortObj).skip(skip).limit(Number(limit));

  res.json({
    success: true,
    products,
    pagination: {
      page: Number(page),
      limit: Number(limit),
      total,
      pages: Math.ceil(total / Number(limit)),
    },
  });
}));

// ─── Get Featured Products ───
router.get('/featured', asyncHandler(async (req, res) => {
  const products = await Product.find({ active: true, featured: true }).limit(8).sort({ createdAt: -1 });
  res.json({ success: true, products });
}));

// ─── Get Single Product ───
router.get('/:slug', asyncHandler(async (req, res) => {
  const product = await Product.findOne({ slug: req.params.slug, active: true });
  if (!product) return res.status(404).json({ message: 'Product not found' });
  
  const reviews = await Review.find({ product: product._id }).populate('user', 'name avatar').sort({ createdAt: -1 }).limit(10);
  const relatedProducts = await Product.find({ category: product.category, _id: { $ne: product._id }, active: true }).limit(4);
  
  res.json({ success: true, product, reviews, relatedProducts });
}));

// ─── Create Product (Admin) ───
router.post('/', protect, admin, upload.array('images', 6), asyncHandler(async (req, res) => {
  const data = req.body;
  if (req.files?.length) {
    data.images = req.files.map(f => ({ url: f.path, publicId: f.filename }));
  }
  if (data.variants && typeof data.variants === 'string') {
    data.variants = JSON.parse(data.variants);
  }
  if (data.sizeChart && typeof data.sizeChart === 'string') {
    data.sizeChart = JSON.parse(data.sizeChart);
  }
  if (data.tags && typeof data.tags === 'string') {
    data.tags = data.tags.split(',').map(t => t.trim());
  }
  // Generate slug
  data.slug = data.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') + '-' + Date.now().toString(36);
  
  const product = await Product.create(data);
  res.status(201).json({ success: true, product });
}));

// ─── Update Product (Admin) ───
router.put('/:id', protect, admin, upload.array('images', 6), asyncHandler(async (req, res) => {
  const data = req.body;
  if (req.files?.length) {
    data.images = req.files.map(f => ({ url: f.path, publicId: f.filename }));
  }
  if (data.variants && typeof data.variants === 'string') data.variants = JSON.parse(data.variants);
  if (data.sizeChart && typeof data.sizeChart === 'string') data.sizeChart = JSON.parse(data.sizeChart);
  if (data.tags && typeof data.tags === 'string') data.tags = data.tags.split(',').map(t => t.trim());

  const product = await Product.findByIdAndUpdate(req.params.id, data, { new: true, runValidators: true });
  if (!product) return res.status(404).json({ message: 'Product not found' });
  res.json({ success: true, product });
}));

// ─── Delete Product (Admin) ───
router.delete('/:id', protect, admin, asyncHandler(async (req, res) => {
  const product = await Product.findByIdAndDelete(req.params.id);
  if (!product) return res.status(404).json({ message: 'Product not found' });
  res.json({ success: true, message: 'Product deleted' });
}));

// ─── Create Review ───
router.post('/:id/reviews', protect, asyncHandler(async (req, res) => {
  const { rating, title, comment } = req.body;
  const existing = await Review.findOne({ user: req.user._id, product: req.params.id });
  if (existing) return res.status(400).json({ message: 'Already reviewed' });

  const review = await Review.create({ user: req.user._id, product: req.params.id, rating, title, comment });

  // Update product rating
  const reviews = await Review.find({ product: req.params.id });
  const avgRating = reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length;
  await Product.findByIdAndUpdate(req.params.id, { rating: Math.round(avgRating * 10) / 10, numReviews: reviews.length });

  res.status(201).json({ success: true, review });
}));

module.exports = router;
