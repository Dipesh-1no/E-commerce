'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { Heart, ShoppingBag, Star, Eye } from 'lucide-react';
import { formatPrice, getDiscountPercent, cn } from '@/lib/utils';
import { useCartStore, useWishlistStore } from '@/lib/store';
import type { Product } from '@/types';

interface ProductCardProps {
  product: Product;
  index?: number;
}

export default function ProductCard({ product, index = 0 }: ProductCardProps) {
  const { toggle, has } = useWishlistStore();
  const isWished = has(product._id);
  
  const discount = product.salePrice ? getDiscountPercent(product.price, product.salePrice) : 0;
  const mainImage = product.images?.[0]?.url || '/placeholder.jpg';
  const hoverImage = product.images?.[1]?.url || mainImage;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05, duration: 0.5 }}
      className="product-card group relative bg-white rounded-2xl overflow-hidden luxe-shadow"
    >
      {/* Image Container */}
      <Link href={`/products/${product.slug}`} className="block relative aspect-[3/4] overflow-hidden">
        <div className="absolute inset-0 bg-luxe-100">
          <img src={mainImage} alt={product.name}
            className="product-image w-full h-full object-cover group-hover:opacity-0 transition-opacity duration-500" loading="lazy" />
          <img src={hoverImage} alt={product.name}
            className="absolute inset-0 w-full h-full object-cover opacity-0 group-hover:opacity-100 transition-opacity duration-500" loading="lazy" />
        </div>

        {/* Badges */}
        <div className="absolute top-3 left-3 flex flex-col gap-1.5 z-10">
          {discount > 0 && (
            <span className="px-2.5 py-1 bg-red-500 text-white text-[10px] font-bold rounded-full tracking-wider">
              -{discount}%
            </span>
          )}
          {product.isNew && (
            <span className="px-2.5 py-1 bg-charcoal text-white text-[10px] font-bold rounded-full tracking-wider">
              NEW
            </span>
          )}
          {product.isTrending && (
            <span className="px-2.5 py-1 bg-gold text-charcoal text-[10px] font-bold rounded-full tracking-wider">
              TRENDING
            </span>
          )}
          {product.totalStock <= 5 && product.totalStock > 0 && (
            <span className="px-2.5 py-1 bg-orange-500 text-white text-[10px] font-bold rounded-full tracking-wider">
              Only {product.totalStock} left
            </span>
          )}
        </div>

        {/* Quick Actions */}
        <div className="quick-actions absolute bottom-3 left-3 right-3 z-10 flex gap-2">
          <Link href={`/products/${product.slug}`}
            className="flex-1 py-2.5 bg-charcoal/90 backdrop-blur-sm text-white text-xs font-medium tracking-wider text-center rounded-lg hover:bg-gold hover:text-charcoal transition-all">
            <Eye className="w-3.5 h-3.5 inline mr-1.5" />VIEW
          </Link>
        </div>
      </Link>

      {/* Wishlist Button */}
      <button onClick={() => toggle(product._id)}
        className="absolute top-3 right-3 z-10 w-9 h-9 rounded-full bg-white/90 backdrop-blur-sm flex items-center justify-center shadow-sm hover:scale-110 transition-transform">
        <Heart className={cn('w-4 h-4 transition-colors', isWished ? 'fill-red-500 text-red-500' : 'text-gray-500')} />
      </button>

      {/* Info */}
      <div className="p-4">
        <p className="text-[10px] text-luxe-500 uppercase tracking-widest font-medium mb-1">{product.category}</p>
        <Link href={`/products/${product.slug}`}>
          <h3 className="text-sm font-medium text-charcoal line-clamp-1 hover:text-gold transition-colors">
            {product.name}
          </h3>
        </Link>
        
        {/* Rating */}
        {product.rating > 0 && (
          <div className="flex items-center gap-1 mt-1.5">
            <div className="flex">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className={cn('w-3 h-3', i < Math.round(product.rating) ? 'fill-gold text-gold' : 'text-gray-200')} />
              ))}
            </div>
            <span className="text-[10px] text-gray-400">({product.numReviews})</span>
          </div>
        )}

        {/* Price */}
        <div className="flex items-baseline gap-2 mt-2">
          <span className="text-base font-semibold text-charcoal">
            {formatPrice(product.salePrice || product.price)}
          </span>
          {product.salePrice && (
            <span className="text-xs text-gray-400 line-through">
              {formatPrice(product.price)}
            </span>
          )}
        </div>

        {/* Free Shipping Badge */}
        {product.freeShipping && (
          <p className="text-[10px] text-green-600 font-medium mt-1.5">Free Shipping</p>
        )}
      </div>
    </motion.div>
  );
}
