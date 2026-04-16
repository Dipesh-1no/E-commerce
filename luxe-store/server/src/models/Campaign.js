const mongoose = require('mongoose');

const campaignSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  subtitle: { type: String, default: '' },
  description: { type: String, default: '' },
  bannerImage: { url: String, publicId: String },
  campaignType: {
    type: String,
    required: true,
    enum: [
      'hero_banner',
      'announcement_strip',
      'popup_discount',
      'flash_sale',
      'category_sale',
      'first_order',
      'bogo',
      'combo_offer',
      'cart_upsell',
      'festival',
      'coupon_banner',
      'referral_reward',
      'whatsapp_promo',
      'free_shipping',
      'countdown_sale',
      'stock_urgency',
      'abandoned_cart',
      'exit_intent',
      'mobile_promo_slider',
      'category_tile',
    ],
  },
  displayType: {
    type: String,
    enum: [
      'hero_banner',
      'popup_modal',
      'sticky_strip',
      'product_badge',
      'cart_suggestion',
      'checkout_popup',
      'exit_popup',
      'whatsapp_message',
      'mobile_slider',
      'category_tile',
    ],
    default: 'hero_banner',
  },
  ctaText: { type: String, default: 'Shop Now' },
  ctaUrl: { type: String, default: '/' },
  couponCode: { type: String, default: '' },
  discountType: { type: String, enum: ['flat', 'percentage', 'bogo', 'freeShipping'], default: 'percentage' },
  discountValue: { type: Number, default: 0 },
  minCartValue: { type: Number, default: 0 },
  maxUsage: { type: Number, default: 0 },
  usageCount: { type: Number, default: 0 },
  targetProducts: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Product' }],
  targetCategories: [String],
  targetAudience: { type: String, enum: ['all', 'new_users', 'returning_users'], default: 'all' },
  deviceTarget: { type: String, enum: ['mobile', 'desktop', 'both'], default: 'both' },
  startDate: { type: Date, required: true },
  endDate: { type: Date, required: true },
  priority: { type: Number, default: 0 },
  activeStatus: { type: Boolean, default: true },
  // Popup settings
  popupDelay: { type: Number, default: 5000 },
  popupFrequency: { type: String, enum: ['once', 'per_session', 'always'], default: 'once' },
  // Festival theme
  festiveTheme: { type: String, default: '' },
  festiveColors: { primary: String, secondary: String, accent: String },
  // Analytics
  impressions: { type: Number, default: 0 },
  clicks: { type: Number, default: 0 },
  conversions: { type: Number, default: 0 },
  revenue: { type: Number, default: 0 },
}, { timestamps: true });

campaignSchema.index({ activeStatus: 1, startDate: 1, endDate: 1 });
campaignSchema.index({ campaignType: 1 });
campaignSchema.index({ priority: -1 });

// Virtual: is currently active
campaignSchema.virtual('isLive').get(function () {
  const now = new Date();
  return this.activeStatus && this.startDate <= now && this.endDate >= now;
});

campaignSchema.set('toJSON', { virtuals: true });

module.exports = mongoose.model('Campaign', campaignSchema);
