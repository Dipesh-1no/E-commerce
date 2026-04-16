'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowRight, Truck, RefreshCw, Shield, Headphones, Star, TrendingUp, Sparkles } from 'lucide-react';
import HeroBanner from '@/components/promo/HeroBanner';
import { PromoStrip, CountdownTimer } from '@/components/promo/PromoComponents';
import ProductCard from '@/components/ui/ProductCard';
import type { Product, Campaign } from '@/types';

// Demo products for display
const demoProducts: Product[] = [
  { _id: '1', name: 'Premium Linen Shirt', slug: 'premium-linen-shirt', description: '', shortDescription: '', price: 2499, salePrice: 1799, images: [{ url: 'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=600&q=60&auto=format', publicId: '' }], category: 'men', subcategory: 'shirts', tags: [], variants: [{ _id: 'v1', size: 'M', color: 'White', stock: 8, sku: '' }], sizeChart: [], totalStock: 8, sold: 45, rating: 4.5, numReviews: 23, featured: true, isNew: true, isTrending: false, material: 'Linen', careInstructions: '', returnPolicy: '7 days', exchangePolicy: 'Free exchange', codAvailable: true, freeShipping: true, freeShippingAbove: 999, active: true, createdAt: '' },
  { _id: '2', name: 'Classic Silk Blazer', slug: 'classic-silk-blazer', description: '', shortDescription: '', price: 5999, salePrice: null, images: [{ url: 'https://images.unsplash.com/photo-1594938298603-c8148c4dae35?w=600&q=60&auto=format', publicId: '' }], category: 'men', subcategory: 'blazers', tags: [], variants: [{ _id: 'v2', size: 'L', color: 'Navy', stock: 3, sku: '' }], sizeChart: [], totalStock: 3, sold: 18, rating: 4.8, numReviews: 12, featured: true, isNew: false, isTrending: true, material: 'Silk', careInstructions: '', returnPolicy: '7 days', exchangePolicy: 'Free exchange', codAvailable: true, freeShipping: true, freeShippingAbove: 999, active: true, createdAt: '' },
  { _id: '3', name: 'Elegant Wrap Dress', slug: 'elegant-wrap-dress', description: '', shortDescription: '', price: 3499, salePrice: 2499, images: [{ url: 'https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=600&q=60&auto=format', publicId: '' }], category: 'women', subcategory: 'dresses', tags: [], variants: [{ _id: 'v3', size: 'S', color: 'Black', stock: 12, sku: '' }], sizeChart: [], totalStock: 12, sold: 67, rating: 4.6, numReviews: 34, featured: true, isNew: true, isTrending: true, material: 'Crepe', careInstructions: '', returnPolicy: '7 days', exchangePolicy: 'Free exchange', codAvailable: true, freeShipping: true, freeShippingAbove: 999, active: true, createdAt: '' },
  { _id: '4', name: 'Cashmere Crew Neck', slug: 'cashmere-crew-neck', description: '', shortDescription: '', price: 4299, salePrice: 3199, images: [{ url: 'https://images.unsplash.com/photo-1434389677669-e08b4cda3a27?w=600&q=60&auto=format', publicId: '' }], category: 'men', subcategory: 'knitwear', tags: [], variants: [{ _id: 'v4', size: 'M', color: 'Beige', stock: 15, sku: '' }], sizeChart: [], totalStock: 15, sold: 30, rating: 4.7, numReviews: 19, featured: true, isNew: false, isTrending: false, material: 'Cashmere', careInstructions: '', returnPolicy: '7 days', exchangePolicy: 'Free exchange', codAvailable: true, freeShipping: true, freeShippingAbove: 999, active: true, createdAt: '' },
  { _id: '5', name: 'Tailored Linen Pants', slug: 'tailored-linen-pants', description: '', shortDescription: '', price: 2899, salePrice: null, images: [{ url: 'https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?w=600&q=60&auto=format', publicId: '' }], category: 'women', subcategory: 'pants', tags: [], variants: [{ _id: 'v5', size: 'M', color: 'Khaki', stock: 20, sku: '' }], sizeChart: [], totalStock: 20, sold: 55, rating: 4.4, numReviews: 28, featured: true, isNew: false, isTrending: false, material: 'Linen', careInstructions: '', returnPolicy: '7 days', exchangePolicy: 'Free exchange', codAvailable: true, freeShipping: false, freeShippingAbove: 999, active: true, createdAt: '' },
  { _id: '6', name: 'Leather Crossbody Bag', slug: 'leather-crossbody-bag', description: '', shortDescription: '', price: 3999, salePrice: 2999, images: [{ url: 'https://images.unsplash.com/photo-1548036328-c9fa89b128fa?w=600&q=60&auto=format', publicId: '' }], category: 'accessories', subcategory: 'bags', tags: [], variants: [{ _id: 'v6', size: 'One Size', color: 'Brown', stock: 7, sku: '' }], sizeChart: [], totalStock: 7, sold: 42, rating: 4.9, numReviews: 41, featured: true, isNew: true, isTrending: true, material: 'Genuine Leather', careInstructions: '', returnPolicy: '7 days', exchangePolicy: 'Free exchange', codAvailable: true, freeShipping: true, freeShippingAbove: 999, active: true, createdAt: '' },
  { _id: '7', name: 'Oversized Cotton Tee', slug: 'oversized-cotton-tee', description: '', shortDescription: '', price: 1299, salePrice: 899, images: [{ url: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=600&q=60&auto=format', publicId: '' }], category: 'men', subcategory: 'tshirts', tags: [], variants: [{ _id: 'v7', size: 'XL', color: 'White', stock: 50, sku: '' }], sizeChart: [], totalStock: 50, sold: 120, rating: 4.3, numReviews: 56, featured: true, isNew: false, isTrending: false, material: 'Cotton', careInstructions: '', returnPolicy: '7 days', exchangePolicy: 'Free exchange', codAvailable: true, freeShipping: false, freeShippingAbove: 999, active: true, createdAt: '' },
  { _id: '8', name: 'Satin Midi Skirt', slug: 'satin-midi-skirt', description: '', shortDescription: '', price: 2799, salePrice: null, images: [{ url: 'https://images.unsplash.com/photo-1583496661160-fb5886a0afe0?w=600&q=60&auto=format', publicId: '' }], category: 'women', subcategory: 'skirts', tags: [], variants: [{ _id: 'v8', size: 'S', color: 'Champagne', stock: 10, sku: '' }], sizeChart: [], totalStock: 10, sold: 25, rating: 4.6, numReviews: 15, featured: true, isNew: true, isTrending: false, material: 'Satin', careInstructions: '', returnPolicy: '7 days', exchangePolicy: 'Free exchange', codAvailable: true, freeShipping: true, freeShippingAbove: 999, active: true, createdAt: '' },
];

const categories = [
  { name: 'Men', image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&q=60&auto=format', href: '/products?category=men' },
  { name: 'Women', image: 'https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?w=400&q=60&auto=format', href: '/products?category=women' },
  { name: 'Kids', image: 'https://images.unsplash.com/photo-1503919545889-aef636e10ad4?w=400&q=60&auto=format', href: '/products?category=kids' },
  { name: 'Accessories', image: 'https://images.unsplash.com/photo-1523170335258-f5ed11844a49?w=400&q=60&auto=format', href: '/products?category=accessories' },
];

const features = [
  { icon: Truck, title: 'Free Shipping', desc: 'On orders above ₹999' },
  { icon: RefreshCw, title: 'Easy Returns', desc: '7-day return policy' },
  { icon: Shield, title: 'Secure Payment', desc: 'Razorpay protected' },
  { icon: Headphones, title: 'WhatsApp Support', desc: '24/7 assistance' },
];

export default function HomePage() {
  return (
    <div>
      {/* Promo Strip */}
      <PromoStrip campaign={{ _id: 'strip1', title: '🎉 SUMMER SALE LIVE — Up to 50% Off on Selected Styles', subtitle: '', description: '', bannerImage: { url: '', publicId: '' }, campaignType: 'announcement_strip', displayType: 'sticky_strip', ctaText: 'Shop Sale', ctaUrl: '/products?sort=sale', couponCode: 'SUMMER50', discountType: 'percentage', discountValue: 50, minCartValue: 0, maxUsage: 0, usageCount: 0, targetProducts: [], targetCategories: [], targetAudience: 'all', deviceTarget: 'both', startDate: '2026-01-01', endDate: '2026-12-31', priority: 1, activeStatus: true, popupDelay: 5000, popupFrequency: 'once', festiveTheme: '', festiveColors: { primary: '', secondary: '', accent: '' }, impressions: 0, clicks: 0, conversions: 0, revenue: 0, isLive: true, createdAt: '' }} />
      
      {/* Hero Banner */}
      <HeroBanner campaigns={[]} />

      {/* Features Strip */}
      <section className="py-6 sm:py-8 border-b border-luxe-200 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
            {features.map((f, i) => (
              <motion.div key={f.title} initial={{ opacity: 0, y: 15 }} whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }} transition={{ delay: i * 0.1 }}
                className="flex items-center gap-3 sm:gap-4">
                <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-luxe-50 flex items-center justify-center flex-shrink-0">
                  <f.icon className="w-5 h-5 text-gold" />
                </div>
                <div>
                  <h4 className="text-xs sm:text-sm font-semibold text-charcoal">{f.title}</h4>
                  <p className="text-[10px] sm:text-xs text-luxe-500">{f.desc}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="py-12 sm:py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
            className="text-center mb-10">
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-charcoal">Shop by Category</h2>
            <p className="text-luxe-500 mt-2 text-sm">Explore our curated collections</p>
          </motion.div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
            {categories.map((cat, i) => (
              <motion.div key={cat.name} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }} transition={{ delay: i * 0.1 }}>
                <Link href={cat.href} className="group block relative aspect-[3/4] rounded-2xl overflow-hidden luxe-shadow">
                  <img src={cat.image} alt={cat.name} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" loading="lazy" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
                  <div className="absolute bottom-0 left-0 right-0 p-5 sm:p-6">
                    <h3 className="font-display text-xl sm:text-2xl text-white font-semibold">{cat.name}</h3>
                    <span className="text-xs text-white/70 flex items-center gap-1 mt-1 group-hover:text-gold transition-colors">
                      Explore <ArrowRight className="w-3 h-3" />
                    </span>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Flash Sale */}
      <section className="py-12 sm:py-16 bg-gradient-to-br from-charcoal via-soft-black to-charcoal text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6 mb-10">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <Sparkles className="w-5 h-5 text-gold" />
                <span className="text-xs uppercase tracking-widest text-gold font-semibold">Limited Time</span>
              </div>
              <h2 className="font-display text-3xl sm:text-4xl font-bold">Flash Sale</h2>
              <p className="text-white/60 mt-1 text-sm">Up to 50% off on premium essentials</p>
            </div>
            <CountdownTimer endDate="2026-04-30T23:59:59" label="Ends in" />
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
            {demoProducts.filter(p => p.salePrice).slice(0, 4).map((product, i) => (
              <ProductCard key={product._id} product={product} index={i} />
            ))}
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="py-12 sm:py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
            className="flex items-end justify-between mb-10">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <Star className="w-4 h-4 text-gold fill-gold" />
                <span className="text-xs uppercase tracking-widest text-gold font-semibold">Handpicked</span>
              </div>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-charcoal">Featured Collection</h2>
            </div>
            <Link href="/products?featured=true" className="text-sm font-medium text-gold hover:text-luxe-700 flex items-center gap-1 transition-colors">
              View All <ArrowRight className="w-4 h-4" />
            </Link>
          </motion.div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
            {demoProducts.slice(0, 8).map((product, i) => (
              <ProductCard key={product._id} product={product} index={i} />
            ))}
          </div>
        </div>
      </section>

      {/* Trending */}
      <section className="py-12 sm:py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
            className="flex items-end justify-between mb-10">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <TrendingUp className="w-4 h-4 text-gold" />
                <span className="text-xs uppercase tracking-widest text-gold font-semibold">Hot Right Now</span>
              </div>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-charcoal">Trending Products</h2>
            </div>
            <Link href="/products?isTrending=true" className="text-sm font-medium text-gold hover:text-luxe-700 flex items-center gap-1 transition-colors">
              View All <ArrowRight className="w-4 h-4" />
            </Link>
          </motion.div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
            {demoProducts.filter(p => p.isTrending || p.isNew).slice(0, 4).map((product, i) => (
              <ProductCard key={product._id} product={product} index={i} />
            ))}
          </div>
        </div>
      </section>

      {/* CTA Banner */}
      <section className="py-16 sm:py-24 bg-gradient-to-r from-luxe-900 via-luxe-800 to-luxe-900 text-white text-center">
        <div className="max-w-3xl mx-auto px-4">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold mb-4">Elevate Your Style</h2>
            <p className="text-white/70 text-base sm:text-lg font-light mb-8">
              Join thousands who choose LUXE for premium fashion. First order? Get 15% off!
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
              <Link href="/products" className="btn-gold rounded-full">Shop the Collection</Link>
              <Link href="/auth/register" className="btn-luxe-outline border-white/30 text-white hover:bg-white hover:text-charcoal rounded-full">
                Join LUXE Club
              </Link>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
