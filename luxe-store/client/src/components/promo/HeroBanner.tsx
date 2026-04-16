'use client';

import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import Link from 'next/link';
import type { Campaign } from '@/types';

interface HeroBannerProps {
  campaigns: Campaign[];
}

// Default demo banners when no campaigns
const defaultBanners = [
  { title: 'Summer Collection 2026', subtitle: 'Elevate your wardrobe with timeless pieces', ctaText: 'Shop Now', ctaUrl: '/products?sort=newest', gradient: 'from-[#2d2d2d] via-[#4a3f35] to-[#2d2d2d]' },
  { title: 'Flat 40% Off', subtitle: 'On all premium essentials this season', ctaText: 'Explore Sale', ctaUrl: '/products?sort=sale', gradient: 'from-[#1a1a2e] via-[#16213e] to-[#1a1a2e]' },
  { title: 'New Arrivals', subtitle: 'Fresh styles just dropped for your perfect look', ctaText: 'Discover', ctaUrl: '/products?sort=newest', gradient: 'from-[#2d1b00] via-[#4a3520] to-[#2d1b00]' },
];

export default function HeroBanner({ campaigns }: HeroBannerProps) {
  const [current, setCurrent] = useState(0);
  const items = campaigns.length > 0 ? campaigns : null;
  const total = items ? items.length : defaultBanners.length;

  const next = useCallback(() => setCurrent((p) => (p + 1) % total), [total]);
  const prev = () => setCurrent((p) => (p - 1 + total) % total);

  useEffect(() => {
    const timer = setInterval(next, 5000);
    return () => clearInterval(timer);
  }, [next]);

  return (
    <div className="relative w-full overflow-hidden bg-charcoal" style={{ height: 'clamp(400px, 70vh, 700px)' }}>
      <AnimatePresence mode="wait">
        {items ? (
          <motion.div key={current} initial={{ opacity: 0, scale: 1.1 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}
            transition={{ duration: 0.8 }} className="absolute inset-0">
            {items[current].bannerImage?.url ? (
              <img src={items[current].bannerImage.url} alt={items[current].title}
                className="w-full h-full object-cover" />
            ) : (
              <div className={`w-full h-full bg-gradient-to-r ${defaultBanners[current % 3].gradient}`} />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/30 to-transparent" />
            <div className="absolute inset-0 flex items-center">
              <div className="max-w-7xl mx-auto px-4 sm:px-8 w-full">
                <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3, duration: 0.6 }}
                  className="max-w-2xl">
                  <h2 className="font-display text-4xl sm:text-5xl lg:text-6xl text-white font-bold leading-tight">
                    {items[current].title}
                  </h2>
                  <p className="text-lg sm:text-xl text-white/80 mt-4 font-light">
                    {items[current].subtitle || items[current].description}
                  </p>
                  {items[current].couponCode && (
                    <div className="mt-4 inline-flex items-center gap-2 px-4 py-2 bg-gold/20 border border-gold/40 rounded-full">
                      <span className="text-sm text-gold font-medium">Use code:</span>
                      <span className="text-sm text-white font-bold tracking-wider">{items[current].couponCode}</span>
                    </div>
                  )}
                  <div className="mt-6 flex flex-wrap gap-3">
                    <Link href={items[current].ctaUrl || '/products'} className="btn-gold rounded-full">
                      {items[current].ctaText || 'Shop Now'}
                    </Link>
                  </div>
                </motion.div>
              </div>
            </div>
          </motion.div>
        ) : (
          <motion.div key={current} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            transition={{ duration: 0.8 }} className="absolute inset-0">
            <div className={`w-full h-full bg-gradient-to-r ${defaultBanners[current].gradient}`} />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
            <div className="absolute inset-0 flex items-center">
              <div className="max-w-7xl mx-auto px-4 sm:px-8 w-full">
                <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
                  className="max-w-2xl">
                  <h2 className="font-display text-4xl sm:text-5xl lg:text-6xl text-white font-bold leading-tight">
                    {defaultBanners[current].title}
                  </h2>
                  <p className="text-lg sm:text-xl text-white/80 mt-4 font-light">{defaultBanners[current].subtitle}</p>
                  <div className="mt-6">
                    <Link href={defaultBanners[current].ctaUrl} className="btn-gold rounded-full">{defaultBanners[current].ctaText}</Link>
                  </div>
                </motion.div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Navigation */}
      {total > 1 && (
        <>
          <button onClick={prev} className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/10 backdrop-blur-sm flex items-center justify-center hover:bg-white/20 transition-colors z-10">
            <ChevronLeft className="w-5 h-5 text-white" />
          </button>
          <button onClick={next} className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/10 backdrop-blur-sm flex items-center justify-center hover:bg-white/20 transition-colors z-10">
            <ChevronRight className="w-5 h-5 text-white" />
          </button>
          <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-2 z-10">
            {Array.from({ length: total }).map((_, i) => (
              <button key={i} onClick={() => setCurrent(i)}
                className={`h-1.5 rounded-full transition-all ${i === current ? 'w-8 bg-gold' : 'w-1.5 bg-white/40'}`} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
