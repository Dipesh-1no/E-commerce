const mongoose = require('mongoose');

const variantSchema = new mongoose.Schema({
  size: { type: String, required: true },
  color: { type: String, default: '' },
  stock: { type: Number, required: true, default: 0 },
  sku: { type: String, unique: true, sparse: true },
});

const sizeChartSchema = new mongoose.Schema({
  size: String,
  chest: String,
  waist: String,
  hip: String,
  length: String,
  shoulder: String,
});

const productSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  slug: { type: String, required: true, unique: true, lowercase: true },
  description: { type: String, required: true },
  shortDescription: { type: String, default: '' },
  price: { type: Number, required: true },
  salePrice: { type: Number, default: null },
  images: [{ url: String, publicId: String }],
  category: { type: String, required: true, enum: ['men', 'women', 'kids', 'accessories', 'footwear'] },
  subcategory: { type: String, default: '' },
  tags: [String],
  variants: [variantSchema],
  sizeChart: [sizeChartSchema],
  totalStock: { type: Number, default: 0 },
  sold: { type: Number, default: 0 },
  rating: { type: Number, default: 0 },
  numReviews: { type: Number, default: 0 },
  featured: { type: Boolean, default: false },
  isNew: { type: Boolean, default: true },
  isTrending: { type: Boolean, default: false },
  material: { type: String, default: '' },
  careInstructions: { type: String, default: '' },
  returnPolicy: { type: String, default: '7 days easy return' },
  exchangePolicy: { type: String, default: 'Free exchange within 7 days' },
  codAvailable: { type: Boolean, default: true },
  freeShipping: { type: Boolean, default: false },
  freeShippingAbove: { type: Number, default: 999 },
  active: { type: Boolean, default: true },
}, { timestamps: true });

// Generate slug from name
productSchema.pre('save', function (next) {
  if (this.isModified('name') && !this.slug) {
    this.slug = this.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '')
      + '-' + Date.now().toString(36);
  }
  // Calculate total stock from variants
  if (this.variants && this.variants.length > 0) {
    this.totalStock = this.variants.reduce((sum, v) => sum + v.stock, 0);
  }
  next();
});

// Text index for search
productSchema.index({ name: 'text', description: 'text', tags: 'text' });
productSchema.index({ category: 1, active: 1 });
productSchema.index({ slug: 1 });

module.exports = mongoose.model('Product', productSchema);
