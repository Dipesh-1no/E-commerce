'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Heart, ShoppingBag, Star, Truck, RefreshCw, Shield, Ruler, ChevronRight, Minus, Plus, Check } from 'lucide-react';
import { useCartStore, useWishlistStore } from '@/lib/store';
import { formatPrice, getDiscountPercent, cn } from '@/lib/utils';
import SizeChart from '@/components/ui/SizeChart';
import ProductCard from '@/components/ui/ProductCard';
import toast from 'react-hot-toast';
import type { Product } from '@/types';

// Demo product
const product: Product = {
  _id: '1', name: 'Premium Linen Shirt', slug: 'premium-linen-shirt',
  description: 'Crafted from the finest French linen, this premium shirt offers unmatched comfort and sophisticated style. The relaxed fit drapes beautifully, making it perfect for both casual outings and semi-formal occasions. Features mother-of-pearl buttons, a classic collar, and a gently curved hem.',
  shortDescription: 'Premium French linen shirt with relaxed fit',
  price: 2499, salePrice: 1799,
  images: [
    { url: 'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=800', publicId: '' },
    { url: 'https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?w=800', publicId: '' },
    { url: 'https://images.unsplash.com/photo-1594938298603-c8148c4dae35?w=800', publicId: '' },
  ],
  category: 'men', subcategory: 'shirts', tags: ['linen', 'casual', 'premium'],
  variants: [
    { _id: 'v1', size: 'S', color: 'White', stock: 5, sku: 'LS-S-W' },
    { _id: 'v2', size: 'M', color: 'White', stock: 8, sku: 'LS-M-W' },
    { _id: 'v3', size: 'L', color: 'White', stock: 3, sku: 'LS-L-W' },
    { _id: 'v4', size: 'XL', color: 'White', stock: 6, sku: 'LS-XL-W' },
    { _id: 'v5', size: 'M', color: 'Blue', stock: 0, sku: 'LS-M-B' },
  ],
  sizeChart: [], totalStock: 22, sold: 45, rating: 4.5, numReviews: 23,
  featured: true, isNew: true, isTrending: false, material: '100% French Linen',
  careInstructions: 'Machine wash cold, tumble dry low, iron on medium heat',
  returnPolicy: '7 days easy return', exchangePolicy: 'Free exchange within 7 days',
  codAvailable: true, freeShipping: true, freeShippingAbove: 999, active: true, createdAt: '2026-04-01',
};

const relatedProducts: Product[] = [
  { ...product, _id: '2', name: 'Classic Silk Blazer', slug: 'classic-silk-blazer', price: 5999, salePrice: null, images: [{ url: 'https://images.unsplash.com/photo-1594938298603-c8148c4dae35?w=600', publicId: '' }], rating: 4.8, numReviews: 12, isNew: false, isTrending: true, totalStock: 3 },
  { ...product, _id: '3', name: 'Elegant Wrap Dress', slug: 'elegant-wrap-dress', price: 3499, salePrice: 2499, category: 'women', images: [{ url: 'https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=600', publicId: '' }], rating: 4.6, numReviews: 34, isNew: true, isTrending: true },
  { ...product, _id: '4', name: 'Cashmere Crew Neck', slug: 'cashmere-crew-neck', price: 4299, salePrice: 3199, images: [{ url: 'https://images.unsplash.com/photo-1434389677669-e08b4cda3a27?w=600', publicId: '' }], rating: 4.7, numReviews: 19, isNew: false },
  { ...product, _id: '5', name: 'Leather Crossbody Bag', slug: 'leather-crossbody-bag', price: 3999, salePrice: 2999, category: 'accessories', images: [{ url: 'https://images.unsplash.com/photo-1548036328-c9fa89b128fa?w=600', publicId: '' }], rating: 4.9, numReviews: 41, isNew: true },
];

export default function ProductDetailPage() {
  const [selectedImage, setSelectedImage] = useState(0);
  const [selectedSize, setSelectedSize] = useState('');
  const [selectedColor, setSelectedColor] = useState('White');
  const [quantity, setQuantity] = useState(1);
  const [sizeChartOpen, setSizeChartOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('description');
  const { addItem, openCart } = useCartStore();
  const { toggle, has } = useWishlistStore();
  const isWished = has(product._id);
  const discount = getDiscountPercent(product.price, product.salePrice || product.price);
  const sizes = Array.from(new Set(product.variants.map(v => v.size)));
  const colors = Array.from(new Set(product.variants.map(v => v.color).filter(Boolean)));
  const selectedVariant = product.variants.find(v => v.size === selectedSize && v.color === selectedColor);

  const handleAddToCart = () => {
    if (!selectedSize) { toast.error('Please select a size'); return; }
    addItem({
      _id: Date.now().toString(),
      product: product._id,
      name: product.name,
      image: product.images[0]?.url || '',
      size: selectedSize,
      color: selectedColor,
      quantity,
      price: product.price,
      salePrice: product.salePrice,
    });
    toast.success('Added to bag!');
    openCart();
  };

  return (
    <div className="min-h-screen bg-cream">
      {/* Breadcrumb */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
        <div className="flex items-center gap-2 text-xs text-luxe-400">
          <a href="/" className="hover:text-gold transition-colors">Home</a>
          <ChevronRight className="w-3 h-3" />
          <a href="/products" className="hover:text-gold transition-colors">Products</a>
          <ChevronRight className="w-3 h-3" />
          <span className="capitalize hover:text-gold transition-colors">{product.category}</span>
          <ChevronRight className="w-3 h-3" />
          <span className="text-charcoal font-medium">{product.name}</span>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
        <div className="grid lg:grid-cols-2 gap-8 lg:gap-16">
          {/* Images */}
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
            <div className="aspect-[3/4] rounded-2xl overflow-hidden bg-luxe-100 mb-4">
              <img src={product.images[selectedImage]?.url} alt={product.name}
                className="w-full h-full object-cover" />
            </div>
            <div className="flex gap-3 overflow-x-auto pb-2">
              {product.images.map((img, i) => (
                <button key={i} onClick={() => setSelectedImage(i)}
                  className={cn('w-20 h-24 rounded-xl overflow-hidden flex-shrink-0 border-2 transition-all',
                    selectedImage === i ? 'border-gold' : 'border-transparent opacity-60 hover:opacity-100')}>
                  <img src={img.url} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          </motion.div>

          {/* Info */}
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="lg:py-4">
            {/* Badges */}
            <div className="flex gap-2 mb-3">
              {product.isNew && <span className="px-2.5 py-1 bg-charcoal text-white text-[10px] font-bold rounded-full tracking-wider">NEW ARRIVAL</span>}
              {discount > 0 && <span className="px-2.5 py-1 bg-red-500 text-white text-[10px] font-bold rounded-full tracking-wider">{discount}% OFF</span>}
            </div>

            <h1 className="font-display text-2xl sm:text-3xl lg:text-4xl font-bold text-charcoal">{product.name}</h1>
            <p className="text-sm text-luxe-500 mt-2">{product.shortDescription}</p>

            {/* Rating */}
            <div className="flex items-center gap-2 mt-3">
              <div className="flex">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className={cn('w-4 h-4', i < Math.round(product.rating) ? 'fill-gold text-gold' : 'text-gray-200')} />
                ))}
              </div>
              <span className="text-sm text-luxe-500">{product.rating} ({product.numReviews} reviews)</span>
            </div>

            {/* Price */}
            <div className="flex items-baseline gap-3 mt-4">
              <span className="text-3xl font-bold text-charcoal">{formatPrice(product.salePrice || product.price)}</span>
              {product.salePrice && (
                <>
                  <span className="text-lg text-gray-400 line-through">{formatPrice(product.price)}</span>
                  <span className="text-sm font-semibold text-green-600">You save {formatPrice(product.price - product.salePrice)}</span>
                </>
              )}
            </div>
            <p className="text-xs text-luxe-400 mt-1">Inclusive of all taxes</p>

            {/* Color */}
            {colors.length > 0 && (
              <div className="mt-6">
                <h4 className="text-sm font-semibold mb-3">Color: <span className="font-normal text-luxe-500">{selectedColor}</span></h4>
                <div className="flex gap-2">
                  {colors.map(color => (
                    <button key={color} onClick={() => setSelectedColor(color)}
                      className={cn('px-4 py-2 border rounded-lg text-sm transition-all',
                        selectedColor === color ? 'border-gold bg-gold/10 text-charcoal font-medium' : 'border-luxe-200 text-luxe-600 hover:border-gold')}>
                      {color}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Size */}
            <div className="mt-6">
              <div className="flex items-center justify-between mb-3">
                <h4 className="text-sm font-semibold">Size: <span className="font-normal text-luxe-500">{selectedSize || 'Select'}</span></h4>
                <button onClick={() => setSizeChartOpen(true)} className="text-xs text-gold font-medium flex items-center gap-1 hover:underline">
                  <Ruler className="w-3 h-3" /> Size Guide
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                {sizes.map(size => {
                  const variant = product.variants.find(v => v.size === size && v.color === selectedColor);
                  const outOfStock = variant ? variant.stock === 0 : false;
                  return (
                    <button key={size} onClick={() => !outOfStock && setSelectedSize(size)} disabled={outOfStock}
                      className={cn('w-14 h-12 border rounded-xl text-sm font-medium transition-all relative',
                        selectedSize === size ? 'border-gold bg-gold text-charcoal' : 'border-luxe-200 hover:border-gold',
                        outOfStock && 'opacity-40 cursor-not-allowed line-through')}>
                      {size}
                      {selectedSize === size && <Check className="w-3 h-3 absolute top-1 right-1" />}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Stock urgency */}
            {selectedVariant && selectedVariant.stock <= 5 && selectedVariant.stock > 0 && (
              <p className="text-sm text-orange-600 font-medium mt-3 animate-pulse">🔥 Only {selectedVariant.stock} left in stock!</p>
            )}

            {/* Quantity + Add to Cart */}
            <div className="flex items-center gap-4 mt-6">
              <div className="flex items-center border border-luxe-200 rounded-xl">
                <button onClick={() => quantity > 1 && setQuantity(q => q - 1)} className="p-3 hover:bg-luxe-100 transition-colors rounded-l-xl">
                  <Minus className="w-4 h-4" />
                </button>
                <span className="px-5 text-sm font-medium">{quantity}</span>
                <button onClick={() => setQuantity(q => q + 1)} className="p-3 hover:bg-luxe-100 transition-colors rounded-r-xl">
                  <Plus className="w-4 h-4" />
                </button>
              </div>
              <button onClick={handleAddToCart}
                className="flex-1 py-3.5 bg-charcoal text-white rounded-xl font-medium tracking-wider flex items-center justify-center gap-2 hover:bg-gold hover:text-charcoal transition-all text-sm uppercase">
                <ShoppingBag className="w-4 h-4" /> Add to Bag
              </button>
              <button onClick={() => toggle(product._id)}
                className={cn('w-12 h-12 rounded-xl border flex items-center justify-center transition-all',
                  isWished ? 'border-red-300 bg-red-50' : 'border-luxe-200 hover:border-gold')}>
                <Heart className={cn('w-5 h-5', isWished ? 'fill-red-500 text-red-500' : 'text-luxe-400')} />
              </button>
            </div>

            {/* Delivery Info */}
            <div className="mt-8 space-y-3">
              {[
                { icon: Truck, text: product.freeShipping ? 'Free Shipping' : `Free shipping above ${formatPrice(product.freeShippingAbove)}`, sub: 'Estimated delivery: 3-5 business days' },
                { icon: RefreshCw, text: product.returnPolicy, sub: product.exchangePolicy },
                { icon: Shield, text: product.codAvailable ? 'Cash on Delivery Available' : 'Prepaid Only', sub: 'Secure payment via Razorpay' },
              ].map((info) => (
                <div key={info.text} className="flex items-start gap-3 px-4 py-3 bg-white rounded-xl">
                  <info.icon className="w-4 h-4 text-gold mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="text-sm font-medium text-charcoal">{info.text}</p>
                    <p className="text-xs text-luxe-400">{info.sub}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Tabs */}
            <div className="mt-8 border-t border-luxe-200 pt-8">
              <div className="flex gap-6 border-b border-luxe-200">
                {['description', 'material', 'reviews'].map(tab => (
                  <button key={tab} onClick={() => setActiveTab(tab)}
                    className={cn('pb-3 text-sm font-medium capitalize transition-colors relative',
                      activeTab === tab ? 'text-charcoal' : 'text-luxe-400 hover:text-charcoal')}>
                    {tab}
                    {activeTab === tab && <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-gold" />}
                  </button>
                ))}
              </div>
              <div className="py-6 text-sm text-luxe-600 leading-relaxed">
                {activeTab === 'description' && <p>{product.description}</p>}
                {activeTab === 'material' && (
                  <div>
                    <p><strong>Material:</strong> {product.material}</p>
                    <p className="mt-2"><strong>Care:</strong> {product.careInstructions}</p>
                  </div>
                )}
                {activeTab === 'reviews' && (
                  <p className="text-luxe-400">Reviews will load from the backend. {product.numReviews} reviews • {product.rating} average rating.</p>
                )}
              </div>
            </div>
          </motion.div>
        </div>

        {/* Related Products */}
        <div className="mt-16 pt-16 border-t border-luxe-200">
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-charcoal mb-8">You May Also Like</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
            {relatedProducts.map((p, i) => (
              <ProductCard key={p._id} product={p} index={i} />
            ))}
          </div>
        </div>
      </div>

      <SizeChart isOpen={sizeChartOpen} onClose={() => setSizeChartOpen(false)} sizeChart={product.sizeChart} category={product.category} />
    </div>
  );
}
