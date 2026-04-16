require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const { connectDB } = require('../config');
const User = require('../models/User');
const Product = require('../models/Product');
const Campaign = require('../models/Campaign');
const Coupon = require('../models/Coupon');

const seedData = async () => {
  try {
    await connectDB();
    console.log('🌱 Seeding database...\n');

    // ─── Admin User ───
    const existingAdmin = await User.findOne({ email: 'admin@luxestore.com' });
    if (!existingAdmin) {
      await User.create({
        name: 'LUXE Admin',
        email: 'admin@luxestore.com',
        password: 'admin123',
        phone: '+919876543210',
        role: 'admin',
      });
      console.log('✅ Admin user created (admin@luxestore.com / admin123)');
    }

    // ─── Demo User ───
    const existingUser = await User.findOne({ email: 'demo@luxestore.com' });
    if (!existingUser) {
      await User.create({
        name: 'Demo User',
        email: 'demo@luxestore.com',
        password: 'demo123',
        phone: '+919876543211',
        role: 'user',
        addresses: [{
          fullName: 'Demo User', phone: '+919876543211',
          line1: '123 Fashion Street', line2: 'Luxury Lane',
          city: 'Mumbai', state: 'Maharashtra', pincode: '400001', isDefault: true,
        }],
      });
      console.log('✅ Demo user created (demo@luxestore.com / demo123)');
    }

    // ─── Products ───
    const productCount = await Product.countDocuments();
    if (productCount === 0) {
      const products = [
        { name: 'Premium Linen Shirt', slug: 'premium-linen-shirt', description: 'Crafted from the finest French linen, this premium shirt offers unmatched comfort and sophisticated style. The relaxed fit drapes beautifully, making it perfect for both casual outings and semi-formal occasions.', shortDescription: 'Premium French linen shirt with relaxed fit', price: 2499, salePrice: 1799, images: [{ url: 'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=800', publicId: 'linen-shirt' }], category: 'men', subcategory: 'shirts', tags: ['linen', 'casual', 'premium'], variants: [{ size: 'S', color: 'White', stock: 5 }, { size: 'M', color: 'White', stock: 8 }, { size: 'L', color: 'White', stock: 3 }, { size: 'XL', color: 'White', stock: 6 }], material: '100% French Linen', featured: true, isNew: true, freeShipping: true },
        { name: 'Classic Silk Blazer', slug: 'classic-silk-blazer', description: 'An elegant silk blazer that makes a statement. Perfect tailoring meets luxury fabric for a timeless look.', shortDescription: 'Elegant silk blazer for any occasion', price: 5999, salePrice: null, images: [{ url: 'https://images.unsplash.com/photo-1594938298603-c8148c4dae35?w=800', publicId: 'silk-blazer' }], category: 'men', subcategory: 'blazers', tags: ['silk', 'formal'], variants: [{ size: 'M', color: 'Navy', stock: 3 }, { size: 'L', color: 'Navy', stock: 4 }, { size: 'XL', color: 'Navy', stock: 2 }], material: 'Premium Silk', featured: true, isTrending: true, freeShipping: true },
        { name: 'Elegant Wrap Dress', slug: 'elegant-wrap-dress', description: 'A stunning wrap dress designed for the modern woman. Flattering silhouette in premium crepe fabric.', shortDescription: 'Stunning wrap dress in premium crepe', price: 3499, salePrice: 2499, images: [{ url: 'https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=800', publicId: 'wrap-dress' }], category: 'women', subcategory: 'dresses', tags: ['dress', 'elegant'], variants: [{ size: 'XS', color: 'Black', stock: 4 }, { size: 'S', color: 'Black', stock: 8 }, { size: 'M', color: 'Black', stock: 6 }], material: 'Premium Crepe', featured: true, isNew: true, isTrending: true, freeShipping: true },
        { name: 'Cashmere Crew Neck', slug: 'cashmere-crew-neck', description: 'Ultra-soft cashmere sweater for ultimate comfort and warmth. A wardrobe essential.', shortDescription: 'Ultra-soft cashmere sweater', price: 4299, salePrice: 3199, images: [{ url: 'https://images.unsplash.com/photo-1434389677669-e08b4cda3a27?w=800', publicId: 'cashmere' }], category: 'men', subcategory: 'knitwear', tags: ['cashmere', 'winter'], variants: [{ size: 'M', color: 'Beige', stock: 10 }, { size: 'L', color: 'Beige', stock: 8 }, { size: 'XL', color: 'Beige', stock: 5 }], material: '100% Cashmere', featured: true, freeShipping: true },
        { name: 'Tailored Linen Pants', slug: 'tailored-linen-pants', description: 'Perfectly tailored linen pants that balance comfort with style. Ideal for warm weather.', shortDescription: 'Tailored linen pants for warm weather', price: 2899, salePrice: null, images: [{ url: 'https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?w=800', publicId: 'linen-pants' }], category: 'women', subcategory: 'pants', tags: ['linen', 'tailored'], variants: [{ size: 'S', color: 'Khaki', stock: 12 }, { size: 'M', color: 'Khaki', stock: 15 }, { size: 'L', color: 'Khaki', stock: 8 }], material: 'Premium Linen', featured: true },
        { name: 'Leather Crossbody Bag', slug: 'leather-crossbody-bag', description: 'Handcrafted genuine leather crossbody bag. Perfect blend of style and functionality.', shortDescription: 'Handcrafted genuine leather crossbody', price: 3999, salePrice: 2999, images: [{ url: 'https://images.unsplash.com/photo-1548036328-c9fa89b128fa?w=800', publicId: 'leather-bag' }], category: 'accessories', subcategory: 'bags', tags: ['leather', 'bag'], variants: [{ size: 'One Size', color: 'Brown', stock: 7 }], material: 'Genuine Leather', featured: true, isNew: true, isTrending: true, freeShipping: true },
        { name: 'Oversized Cotton Tee', slug: 'oversized-cotton-tee', description: 'Premium oversized cotton t-shirt. The perfect everyday essential.', shortDescription: 'Premium oversized cotton essential', price: 1299, salePrice: 899, images: [{ url: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=800', publicId: 'cotton-tee' }], category: 'men', subcategory: 'tshirts', tags: ['cotton', 'casual'], variants: [{ size: 'M', color: 'White', stock: 25 }, { size: 'L', color: 'White', stock: 20 }, { size: 'XL', color: 'White', stock: 15 }], material: '100% Organic Cotton', isNew: false },
        { name: 'Satin Midi Skirt', slug: 'satin-midi-skirt', description: 'Luxurious satin midi skirt with a flowing silhouette. Perfect for evening events.', shortDescription: 'Luxurious satin midi skirt', price: 2799, salePrice: null, images: [{ url: 'https://images.unsplash.com/photo-1583496661160-fb5886a0afe0?w=800', publicId: 'satin-skirt' }], category: 'women', subcategory: 'skirts', tags: ['satin', 'evening'], variants: [{ size: 'XS', color: 'Champagne', stock: 3 }, { size: 'S', color: 'Champagne', stock: 5 }, { size: 'M', color: 'Champagne', stock: 4 }], material: 'Premium Satin', isNew: true, freeShipping: true },
      ];
      await Product.insertMany(products);
      console.log(`✅ ${products.length} products seeded`);
    }

    // ─── Campaigns ───
    const campaignCount = await Campaign.countDocuments();
    if (campaignCount === 0) {
      const now = new Date();
      const endOfYear = new Date('2026-12-31');
      await Campaign.insertMany([
        { title: 'Summer Sale 2026', subtitle: 'Up to 50% off on premium fashion', campaignType: 'hero_banner', displayType: 'hero_banner', ctaText: 'Shop Sale', ctaUrl: '/products?sort=sale', couponCode: 'SUMMER50', discountType: 'percentage', discountValue: 50, startDate: now, endDate: endOfYear, priority: 10, activeStatus: true, deviceTarget: 'both', targetAudience: 'all' },
        { title: '🎉 FREE SHIPPING on orders above ₹999!', subtitle: '', campaignType: 'free_shipping', displayType: 'sticky_strip', ctaText: 'Shop Now', ctaUrl: '/products', discountType: 'freeShipping', startDate: now, endDate: endOfYear, priority: 5, activeStatus: true, deviceTarget: 'both', targetAudience: 'all' },
        { title: 'Welcome to LUXE!', subtitle: 'Get 15% off your first order', campaignType: 'first_order', displayType: 'popup_modal', couponCode: 'WELCOME15', discountType: 'percentage', discountValue: 15, startDate: now, endDate: endOfYear, priority: 20, activeStatus: true, deviceTarget: 'both', targetAudience: 'new_users', popupDelay: 5000 },
      ]);
      console.log('✅ 3 campaigns seeded');
    }

    // ─── Coupons ───
    const couponCount = await Coupon.countDocuments();
    if (couponCount === 0) {
      await Coupon.insertMany([
        { code: 'SUMMER50', description: '50% off Summer Collection', discountType: 'percentage', discountValue: 50, minCartValue: 1999, maxDiscount: 1000, maxUsage: 500, startDate: new Date(), endDate: new Date('2026-12-31'), active: true },
        { code: 'WELCOME15', description: '15% off first order', discountType: 'percentage', discountValue: 15, minCartValue: 999, maxDiscount: 500, startDate: new Date(), endDate: new Date('2026-12-31'), active: true, isFirstOrderOnly: true },
        { code: 'FLAT500', description: 'Flat ₹500 off', discountType: 'flat', discountValue: 500, minCartValue: 2999, startDate: new Date(), endDate: new Date('2026-12-31'), active: true },
      ]);
      console.log('✅ 3 coupons seeded');
    }

    console.log('\n🎉 Seed complete! You can now start the server.\n');
    process.exit(0);
  } catch (error) {
    console.error('❌ Seed failed:', error.message);
    process.exit(1);
  }
};

seedData();
