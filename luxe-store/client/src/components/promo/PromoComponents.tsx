'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Tag } from 'lucide-react';
import Link from 'next/link';
import type { Campaign } from '@/types';

export function PromoStrip({ campaign }: { campaign: Campaign | null }) {
  const [visible, setVisible] = useState(true);
  if (!campaign || !visible) return null;

  return (
    <motion.div initial={{ height: 0 }} animate={{ height: 'auto' }} exit={{ height: 0 }}
      className="bg-charcoal text-white overflow-hidden relative z-[49]">
      <div className="max-w-7xl mx-auto px-4 py-2 flex items-center justify-center gap-3 text-center">
        <Tag className="w-3.5 h-3.5 text-gold hidden sm:block" />
        <p className="text-xs sm:text-sm font-medium tracking-wide">
          {campaign.title}
          {campaign.couponCode && (
            <span className="ml-2 px-2 py-0.5 bg-gold/20 text-gold rounded-full font-bold text-xs">{campaign.couponCode}</span>
          )}
        </p>
        {campaign.ctaUrl && (
          <Link href={campaign.ctaUrl} className="text-xs text-gold font-semibold hover:underline hidden sm:inline">{campaign.ctaText || 'Shop Now →'}</Link>
        )}
        <button onClick={() => setVisible(false)} className="absolute right-3 top-1/2 -translate-y-1/2 p-1 hover:bg-white/10 rounded">
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    </motion.div>
  );
}

export function PopupModal({ campaign, onClose }: { campaign: Campaign | null; onClose: () => void }) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!campaign) return;
    const timer = setTimeout(() => setVisible(true), campaign.popupDelay || 5000);
    return () => clearTimeout(timer);
  }, [campaign]);

  if (!campaign || !visible) return null;

  return (
    <AnimatePresence>
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/60 z-[200] flex items-center justify-center p-4" onClick={onClose}>
        <motion.div initial={{ opacity: 0, scale: 0.9, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9 }} onClick={(e) => e.stopPropagation()}
          className="bg-white rounded-2xl overflow-hidden max-w-sm w-full shadow-2xl">
          {campaign.bannerImage?.url && (
            <img src={campaign.bannerImage.url} alt={campaign.title} className="w-full h-48 object-cover" />
          )}
          {!campaign.bannerImage?.url && (
            <div className="w-full h-48 bg-gradient-to-br from-charcoal via-soft-black to-charcoal flex items-center justify-center">
              <div className="text-center">
                <span className="text-5xl font-bold text-gradient">{campaign.discountValue}%</span>
                <p className="text-gold text-sm mt-1">OFF</p>
              </div>
            </div>
          )}
          <div className="p-6 text-center">
            <h3 className="font-display text-xl font-bold mb-2">{campaign.title}</h3>
            <p className="text-sm text-luxe-500 mb-4">{campaign.subtitle || campaign.description}</p>
            {campaign.couponCode && (
              <div className="inline-flex items-center gap-2 px-4 py-2 bg-luxe-50 border border-dashed border-gold rounded-lg mb-4">
                <span className="text-xs text-luxe-500">Use code</span>
                <span className="font-bold text-gold tracking-wider">{campaign.couponCode}</span>
              </div>
            )}
            <div className="flex gap-2">
              <Link href={campaign.ctaUrl || '/products'} onClick={onClose}
                className="flex-1 py-3 bg-charcoal text-white text-sm font-medium rounded-xl hover:bg-gold hover:text-charcoal transition-all">
                {campaign.ctaText || 'Shop Now'}
              </Link>
              <button onClick={onClose} className="px-4 py-3 text-sm text-luxe-400 hover:text-charcoal transition-colors">
                Later
              </button>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}

export function CountdownTimer({ endDate, label }: { endDate: string; label?: string }) {
  const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });

  useEffect(() => {
    const tick = () => {
      const diff = new Date(endDate).getTime() - Date.now();
      if (diff <= 0) return;
      setTimeLeft({
        days: Math.floor(diff / (1000 * 60 * 60 * 24)),
        hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
        minutes: Math.floor((diff / (1000 * 60)) % 60),
        seconds: Math.floor((diff / 1000) % 60),
      });
    };
    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, [endDate]);

  return (
    <div className="text-center">
      {label && <p className="text-xs text-luxe-500 uppercase tracking-widest mb-2">{label}</p>}
      <div className="flex items-center justify-center gap-2">
        {[
          { value: timeLeft.days, label: 'Days' },
          { value: timeLeft.hours, label: 'Hrs' },
          { value: timeLeft.minutes, label: 'Min' },
          { value: timeLeft.seconds, label: 'Sec' },
        ].map((unit) => (
          <div key={unit.label} className="flex flex-col items-center">
            <span className="w-12 h-12 sm:w-14 sm:h-14 bg-charcoal text-white rounded-xl flex items-center justify-center text-lg sm:text-xl font-bold">
              {String(unit.value).padStart(2, '0')}
            </span>
            <span className="text-[10px] text-luxe-400 mt-1">{unit.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function WhatsAppButton() {
  return (
    <a href="https://wa.me/919876543210?text=Hi!%20I%20need%20help%20with%20my%20order" target="_blank" rel="noopener noreferrer"
      className="fixed bottom-20 md:bottom-6 right-4 md:right-6 z-[60] w-14 h-14 bg-[#25D366] rounded-full flex items-center justify-center shadow-lg hover:scale-110 transition-transform group">
      <svg className="w-7 h-7 text-white" viewBox="0 0 24 24" fill="currentColor">
        <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
      </svg>
      <span className="absolute right-full mr-3 px-3 py-1.5 bg-white text-charcoal text-xs font-medium rounded-lg shadow-lg opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
        Chat with us!
      </span>
    </a>
  );
}
