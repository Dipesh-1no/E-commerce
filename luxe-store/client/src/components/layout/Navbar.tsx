'use client';

import Link from 'next/link';
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, ShoppingBag, Heart, User, Menu, X, ChevronDown } from 'lucide-react';
import { useAuthStore, useCartStore } from '@/lib/store';
import { cn } from '@/lib/utils';

const categories = [
  { name: 'New Arrivals', href: '/products?sort=newest' },
  { name: 'Men', href: '/products?category=men' },
  { name: 'Women', href: '/products?category=women' },
  { name: 'Kids', href: '/products?category=kids' },
  { name: 'Accessories', href: '/products?category=accessories' },
  { name: 'Sale', href: '/products?sort=sale', highlight: true },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const { isAuthenticated, user } = useAuthStore();
  const { openCart, itemCount } = useCartStore();
  const count = itemCount();

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <>
      <nav className={cn(
        'fixed top-0 left-0 right-0 z-50 transition-all duration-500',
        scrolled ? 'glass shadow-lg py-2' : 'bg-cream/90 backdrop-blur-sm py-4'
      )}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between">
            {/* Mobile Menu Button */}
            <button onClick={() => setMobileOpen(true)} className="lg:hidden p-2 hover:bg-luxe-100 rounded-lg transition-colors" aria-label="Open menu">
              <Menu className="w-5 h-5" />
            </button>

            {/* Logo */}
            <Link href="/" className="flex-shrink-0">
              <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-[0.2em] text-charcoal">
                LUXE
              </h1>
            </Link>

            {/* Desktop Navigation */}
            <div className="hidden lg:flex items-center gap-8">
              {categories.map((cat) => (
                <Link key={cat.name} href={cat.href}
                  className={cn(
                    'text-sm font-medium tracking-wider uppercase transition-colors hover:text-gold relative group',
                    cat.highlight ? 'text-red-600' : 'text-charcoal/80'
                  )}>
                  {cat.name}
                  <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-gold transition-all duration-300 group-hover:w-full" />
                </Link>
              ))}
            </div>

            {/* Right Actions */}
            <div className="flex items-center gap-1 sm:gap-3">
              <button onClick={() => setSearchOpen(!searchOpen)} className="p-2 hover:bg-luxe-100 rounded-lg transition-colors" aria-label="Search">
                <Search className="w-5 h-5" />
              </button>
              <Link href={isAuthenticated ? '/account' : '/auth/login'}
                className="p-2 hover:bg-luxe-100 rounded-lg transition-colors hidden sm:block" aria-label="Account">
                <User className="w-5 h-5" />
              </Link>
              <Link href="/account?tab=wishlist" className="p-2 hover:bg-luxe-100 rounded-lg transition-colors hidden sm:block" aria-label="Wishlist">
                <Heart className="w-5 h-5" />
              </Link>
              <button onClick={openCart} className="p-2 hover:bg-luxe-100 rounded-lg transition-colors relative" aria-label="Cart">
                <ShoppingBag className="w-5 h-5" />
                {count > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 w-5 h-5 bg-gold text-charcoal text-[10px] font-bold rounded-full flex items-center justify-center">
                    {count}
                  </span>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Search Bar */}
        <AnimatePresence>
          {searchOpen && (
            <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden border-t border-luxe-200">
              <div className="max-w-3xl mx-auto px-4 py-4">
                <form action="/products" className="relative">
                  <input type="text" name="search" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search for products..." autoFocus
                    className="w-full px-5 py-3 bg-white rounded-full border border-luxe-200 focus:border-gold focus:outline-none focus:ring-2 focus:ring-gold/20 font-light text-sm" />
                  <button type="submit" className="absolute right-4 top-1/2 -translate-y-1/2 text-luxe-400 hover:text-gold transition-colors">
                    <Search className="w-5 h-5" />
                  </button>
                </form>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>

      {/* Mobile Menu Overlay */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/50 z-[60]" onClick={() => setMobileOpen(false)} />
            <motion.div initial={{ x: '-100%' }} animate={{ x: 0 }} exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed left-0 top-0 bottom-0 w-80 bg-cream z-[70] shadow-2xl">
              <div className="p-6">
                <div className="flex items-center justify-between mb-10">
                  <h2 className="font-display text-2xl font-bold tracking-[0.2em]">LUXE</h2>
                  <button onClick={() => setMobileOpen(false)} className="p-2 hover:bg-luxe-100 rounded-lg">
                    <X className="w-5 h-5" />
                  </button>
                </div>
                <div className="space-y-1">
                  {categories.map((cat) => (
                    <Link key={cat.name} href={cat.href} onClick={() => setMobileOpen(false)}
                      className={cn(
                        'block px-4 py-3 rounded-lg text-sm font-medium tracking-wider uppercase transition-colors hover:bg-luxe-100',
                        cat.highlight ? 'text-red-600' : 'text-charcoal/80'
                      )}>
                      {cat.name}
                    </Link>
                  ))}
                </div>
                <div className="mt-10 pt-6 border-t border-luxe-200 space-y-1">
                  <Link href={isAuthenticated ? '/account' : '/auth/login'} onClick={() => setMobileOpen(false)}
                    className="flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium hover:bg-luxe-100">
                    <User className="w-4 h-4" /> {isAuthenticated ? 'My Account' : 'Login / Register'}
                  </Link>
                  <Link href="/account?tab=wishlist" onClick={() => setMobileOpen(false)}
                    className="flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium hover:bg-luxe-100">
                    <Heart className="w-4 h-4" /> Wishlist
                  </Link>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Spacer for fixed navbar */}
      <div className={cn(scrolled ? 'h-16' : 'h-20', 'transition-all duration-500')} />
    </>
  );
}
