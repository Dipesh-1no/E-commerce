'use client';

import { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { motion } from 'framer-motion';
import { SlidersHorizontal, Grid3X3, LayoutList, X, ChevronDown } from 'lucide-react';
import ProductCard from '@/components/ui/ProductCard';
import type { Product } from '@/types';

const filterOptions = {
  categories: ['men', 'women', 'kids', 'accessories', 'footwear'],
  sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
  colors: ['Black', 'White', 'Navy', 'Beige', 'Brown', 'Red', 'Blue', 'Green'],
  priceRanges: [
    { label: 'Under ₹1,000', min: 0, max: 999 },
    { label: '₹1,000 - ₹2,500', min: 1000, max: 2500 },
    { label: '₹2,500 - ₹5,000', min: 2500, max: 5000 },
    { label: 'Above ₹5,000', min: 5000, max: 99999 },
  ],
  sortOptions: [
    { value: 'newest', label: 'Newest First' },
    { value: 'price_asc', label: 'Price: Low to High' },
    { value: 'price_desc', label: 'Price: High to Low' },
    { value: 'rating', label: 'Top Rated' },
    { value: 'popularity', label: 'Most Popular' },
  ],
};

// Demo products  
const allProducts: Product[] = [
  { _id: '1', name: 'Premium Linen Shirt', slug: 'premium-linen-shirt', description: 'A premium linen shirt crafted from the finest fabrics.', shortDescription: 'Premium linen for everyday luxury', price: 2499, salePrice: 1799, images: [{ url: 'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=600', publicId: '' }], category: 'men', subcategory: 'shirts', tags: ['linen', 'casual'], variants: [{ _id: 'v1', size: 'M', color: 'White', stock: 8, sku: '' }], sizeChart: [], totalStock: 8, sold: 45, rating: 4.5, numReviews: 23, featured: true, isNew: true, isTrending: false, material: 'Linen', careInstructions: 'Machine wash cold', returnPolicy: '7 days return', exchangePolicy: 'Free exchange', codAvailable: true, freeShipping: true, freeShippingAbove: 999, active: true, createdAt: '2026-04-01' },
  { _id: '2', name: 'Classic Silk Blazer', slug: 'classic-silk-blazer', description: 'An elegant silk blazer perfect for any occasion.', shortDescription: '', price: 5999, salePrice: null, images: [{ url: 'https://images.unsplash.com/photo-1594938298603-c8148c4dae35?w=600', publicId: '' }], category: 'men', subcategory: 'blazers', tags: [], variants: [{ _id: 'v2', size: 'L', color: 'Navy', stock: 3, sku: '' }], sizeChart: [], totalStock: 3, sold: 18, rating: 4.8, numReviews: 12, featured: true, isNew: false, isTrending: true, material: 'Silk', careInstructions: '', returnPolicy: '7 days return', exchangePolicy: 'Free exchange', codAvailable: true, freeShipping: true, freeShippingAbove: 999, active: true, createdAt: '2026-03-15' },
  { _id: '3', name: 'Elegant Wrap Dress', slug: 'elegant-wrap-dress', description: 'A stunning wrap dress designed for elegance.', shortDescription: '', price: 3499, salePrice: 2499, images: [{ url: 'https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=600', publicId: '' }], category: 'women', subcategory: 'dresses', tags: [], variants: [{ _id: 'v3', size: 'S', color: 'Black', stock: 12, sku: '' }], sizeChart: [], totalStock: 12, sold: 67, rating: 4.6, numReviews: 34, featured: true, isNew: true, isTrending: true, material: 'Crepe', careInstructions: '', returnPolicy: '7 days return', exchangePolicy: 'Free exchange', codAvailable: true, freeShipping: true, freeShippingAbove: 999, active: true, createdAt: '2026-04-05' },
  { _id: '4', name: 'Cashmere Crew Neck', slug: 'cashmere-crew-neck', description: 'Ultra-soft cashmere sweater for ultimate comfort.', shortDescription: '', price: 4299, salePrice: 3199, images: [{ url: 'https://images.unsplash.com/photo-1434389677669-e08b4cda3a27?w=600', publicId: '' }], category: 'men', subcategory: 'knitwear', tags: [], variants: [{ _id: 'v4', size: 'M', color: 'Beige', stock: 15, sku: '' }], sizeChart: [], totalStock: 15, sold: 30, rating: 4.7, numReviews: 19, featured: true, isNew: false, isTrending: false, material: 'Cashmere', careInstructions: '', returnPolicy: '7 days return', exchangePolicy: 'Free exchange', codAvailable: true, freeShipping: true, freeShippingAbove: 999, active: true, createdAt: '2026-02-20' },
  { _id: '5', name: 'Tailored Linen Pants', slug: 'tailored-linen-pants', description: 'Perfectly tailored linen pants.', shortDescription: '', price: 2899, salePrice: null, images: [{ url: 'https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?w=600', publicId: '' }], category: 'women', subcategory: 'pants', tags: [], variants: [{ _id: 'v5', size: 'M', color: 'Khaki', stock: 20, sku: '' }], sizeChart: [], totalStock: 20, sold: 55, rating: 4.4, numReviews: 28, featured: true, isNew: false, isTrending: false, material: 'Linen', careInstructions: '', returnPolicy: '7 days return', exchangePolicy: 'Free exchange', codAvailable: true, freeShipping: false, freeShippingAbove: 999, active: true, createdAt: '2026-03-01' },
  { _id: '6', name: 'Leather Crossbody Bag', slug: 'leather-crossbody-bag', description: 'Genuine leather crossbody bag.', shortDescription: '', price: 3999, salePrice: 2999, images: [{ url: 'https://images.unsplash.com/photo-1548036328-c9fa89b128fa?w=600', publicId: '' }], category: 'accessories', subcategory: 'bags', tags: [], variants: [{ _id: 'v6', size: 'One Size', color: 'Brown', stock: 7, sku: '' }], sizeChart: [], totalStock: 7, sold: 42, rating: 4.9, numReviews: 41, featured: true, isNew: true, isTrending: true, material: 'Leather', careInstructions: '', returnPolicy: '7 days return', exchangePolicy: 'Free exchange', codAvailable: true, freeShipping: true, freeShippingAbove: 999, active: true, createdAt: '2026-04-10' },
];

function ProductsContent() {
  const searchParams = useSearchParams();
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [gridCols, setGridCols] = useState(3);
  const [selectedCategory, setSelectedCategory] = useState(searchParams.get('category') || '');
  const [selectedSort, setSelectedSort] = useState(searchParams.get('sort') || 'newest');
  const [products, setProducts] = useState(allProducts);

  useEffect(() => {
    let filtered = allProducts;
    if (selectedCategory) filtered = filtered.filter(p => p.category === selectedCategory);
    if (selectedSort === 'price_asc') filtered.sort((a, b) => (a.salePrice || a.price) - (b.salePrice || b.price));
    if (selectedSort === 'price_desc') filtered.sort((a, b) => (b.salePrice || b.price) - (a.salePrice || a.price));
    if (selectedSort === 'rating') filtered.sort((a, b) => b.rating - a.rating);
    if (selectedSort === 'popularity') filtered.sort((a, b) => b.sold - a.sold);
    setProducts([...filtered]);
  }, [selectedCategory, selectedSort]);

  return (
    <div className="min-h-screen bg-cream">
      {/* Header */}
      <div className="bg-white border-b border-luxe-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <h1 className="font-display text-3xl sm:text-4xl font-bold text-charcoal">
              {selectedCategory ? selectedCategory.charAt(0).toUpperCase() + selectedCategory.slice(1) : 'All Products'}
            </h1>
            <p className="text-sm text-luxe-500 mt-2">{products.length} products found</p>
          </motion.div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Toolbar */}
        <div className="flex items-center justify-between mb-6 gap-4">
          <button onClick={() => setFiltersOpen(!filtersOpen)}
            className="flex items-center gap-2 px-4 py-2.5 bg-white border border-luxe-200 rounded-xl text-sm font-medium hover:border-gold transition-colors">
            <SlidersHorizontal className="w-4 h-4" /> Filters
          </button>
          <div className="flex items-center gap-3">
            {/* Category quick filters */}
            <div className="hidden md:flex items-center gap-2">
              <button onClick={() => setSelectedCategory('')}
                className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all ${!selectedCategory ? 'bg-charcoal text-white' : 'bg-white text-luxe-600 hover:bg-luxe-100'}`}>
                All
              </button>
              {filterOptions.categories.map(cat => (
                <button key={cat} onClick={() => setSelectedCategory(cat)}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all capitalize ${selectedCategory === cat ? 'bg-charcoal text-white' : 'bg-white text-luxe-600 hover:bg-luxe-100'}`}>
                  {cat}
                </button>
              ))}
            </div>
            {/* Sort */}
            <select value={selectedSort} onChange={(e) => setSelectedSort(e.target.value)}
              className="px-4 py-2.5 bg-white border border-luxe-200 rounded-xl text-sm focus:outline-none focus:border-gold">
              {filterOptions.sortOptions.map(opt => (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Filter Panel */}
        {filtersOpen && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }}
            className="bg-white rounded-2xl p-6 mb-6 border border-luxe-200">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              <div>
                <h4 className="text-sm font-semibold mb-3">Category</h4>
                <div className="space-y-2">
                  {filterOptions.categories.map(cat => (
                    <label key={cat} className="flex items-center gap-2 text-sm cursor-pointer">
                      <input type="radio" name="cat" checked={selectedCategory === cat} onChange={() => setSelectedCategory(cat)}
                        className="accent-gold" />
                      <span className="capitalize">{cat}</span>
                    </label>
                  ))}
                </div>
              </div>
              <div>
                <h4 className="text-sm font-semibold mb-3">Size</h4>
                <div className="flex flex-wrap gap-2">
                  {filterOptions.sizes.map(size => (
                    <button key={size} className="px-3 py-1.5 border border-luxe-200 rounded-lg text-xs hover:border-gold hover:text-gold transition-colors">
                      {size}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <h4 className="text-sm font-semibold mb-3">Color</h4>
                <div className="flex flex-wrap gap-2">
                  {filterOptions.colors.map(color => (
                    <button key={color} className="px-3 py-1.5 border border-luxe-200 rounded-lg text-xs hover:border-gold hover:text-gold transition-colors">
                      {color}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <h4 className="text-sm font-semibold mb-3">Price Range</h4>
                <div className="space-y-2">
                  {filterOptions.priceRanges.map(range => (
                    <label key={range.label} className="flex items-center gap-2 text-sm cursor-pointer">
                      <input type="checkbox" className="accent-gold" />
                      <span>{range.label}</span>
                    </label>
                  ))}
                </div>
              </div>
            </div>
            <div className="flex justify-end mt-4 pt-4 border-t border-luxe-200">
              <button onClick={() => { setSelectedCategory(''); setFiltersOpen(false); }}
                className="text-sm text-luxe-500 hover:text-charcoal mr-4">Clear All</button>
              <button onClick={() => setFiltersOpen(false)} className="btn-luxe text-xs py-2 px-6 rounded-lg">Apply Filters</button>
            </div>
          </motion.div>
        )}

        {/* Products Grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
          {products.map((product, i) => (
            <ProductCard key={product._id} product={product} index={i} />
          ))}
        </div>

        {products.length === 0 && (
          <div className="text-center py-20">
            <h3 className="font-display text-2xl text-charcoal mb-2">No products found</h3>
            <p className="text-luxe-500 text-sm">Try adjusting your filters</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default function ProductsPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-cream flex items-center justify-center">Loading products...</div>}>
      <ProductsContent />
    </Suspense>
  );
}
