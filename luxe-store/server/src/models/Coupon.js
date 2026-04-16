const mongoose = require('mongoose');

const couponSchema = new mongoose.Schema({
  code: { type: String, required: true, unique: true, uppercase: true, trim: true },
  description: { type: String, default: '' },
  discountType: { type: String, enum: ['flat', 'percentage', 'freeShipping'], required: true },
  discountValue: { type: Number, required: true },
  minCartValue: { type: Number, default: 0 },
  maxDiscount: { type: Number, default: 0 },
  maxUsage: { type: Number, default: 0 },
  usedCount: { type: Number, default: 0 },
  usedBy: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  applicableCategories: [String],
  applicableProducts: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Product' }],
  startDate: { type: Date, required: true },
  endDate: { type: Date, required: true },
  active: { type: Boolean, default: true },
  isFirstOrderOnly: { type: Boolean, default: false },
}, { timestamps: true });

couponSchema.methods.isValid = function (cartValue, userId, isFirstOrder) {
  const now = new Date();
  if (!this.active) return { valid: false, message: 'Coupon is inactive' };
  if (now < this.startDate || now > this.endDate) return { valid: false, message: 'Coupon has expired' };
  if (this.maxUsage > 0 && this.usedCount >= this.maxUsage) return { valid: false, message: 'Coupon usage limit reached' };
  if (cartValue < this.minCartValue) return { valid: false, message: `Minimum cart value ₹${this.minCartValue} required` };
  if (this.usedBy.includes(userId)) return { valid: false, message: 'Coupon already used' };
  if (this.isFirstOrderOnly && !isFirstOrder) return { valid: false, message: 'Valid for first order only' };
  return { valid: true, message: 'Coupon applied successfully' };
};

couponSchema.methods.calculateDiscount = function (cartValue) {
  if (this.discountType === 'flat') return Math.min(this.discountValue, cartValue);
  if (this.discountType === 'percentage') {
    const discount = (cartValue * this.discountValue) / 100;
    return this.maxDiscount > 0 ? Math.min(discount, this.maxDiscount) : discount;
  }
  if (this.discountType === 'freeShipping') return 0;
  return 0;
};

module.exports = mongoose.model('Coupon', couponSchema);
