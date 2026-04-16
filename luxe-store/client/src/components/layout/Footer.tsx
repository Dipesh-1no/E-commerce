'use client';

import Link from 'next/link';
import { Instagram, Facebook, Twitter, Mail, Phone, MapPin } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-charcoal text-white/80 pb-24 md:pb-0">
      {/* Newsletter */}
      <div className="bg-soft-black">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16">
          <div className="text-center max-w-xl mx-auto">
            <h3 className="font-display text-2xl md:text-3xl text-white mb-3">Join the LUXE Club</h3>
            <p className="text-white/60 text-sm mb-6">Subscribe for exclusive access to new arrivals, offers, and style tips.</p>
            <form className="flex gap-2" onSubmit={(e) => e.preventDefault()}>
              <input type="email" placeholder="Your email address"
                className="flex-1 px-5 py-3 bg-white/10 border border-white/20 rounded-full text-white placeholder:text-white/40 text-sm focus:outline-none focus:border-gold transition-colors" />
              <button type="submit" className="px-6 py-3 bg-gold text-charcoal font-semibold rounded-full text-sm tracking-wider hover:bg-gold-light transition-colors">
                Subscribe
              </button>
            </form>
          </div>
        </div>
      </div>

      {/* Links */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 md:gap-12">
          <div>
            <h4 className="font-display text-xl text-white mb-5">LUXE</h4>
            <p className="text-sm text-white/50 leading-relaxed">
              Premium fashion for the modern individual. Curated collections that blend luxury with everyday style.
            </p>
            <div className="flex gap-3 mt-5">
              {[Instagram, Facebook, Twitter].map((Icon, i) => (
                <a key={i} href="#" className="w-9 h-9 rounded-full bg-white/10 flex items-center justify-center hover:bg-gold hover:text-charcoal transition-all">
                  <Icon className="w-4 h-4" />
                </a>
              ))}
            </div>
          </div>
          <div>
            <h5 className="text-sm font-semibold uppercase tracking-wider text-white mb-4">Shop</h5>
            <div className="space-y-2.5">
              {['New Arrivals', 'Men', 'Women', 'Kids', 'Accessories', 'Sale'].map((item) => (
                <Link key={item} href="/products" className="block text-sm text-white/50 hover:text-gold transition-colors">
                  {item}
                </Link>
              ))}
            </div>
          </div>
          <div>
            <h5 className="text-sm font-semibold uppercase tracking-wider text-white mb-4">Help</h5>
            <div className="space-y-2.5">
              {['Track Order', 'Returns & Exchanges', 'Shipping Info', 'Size Guide', 'FAQs', 'Contact Us'].map((item) => (
                <Link key={item} href="#" className="block text-sm text-white/50 hover:text-gold transition-colors">
                  {item}
                </Link>
              ))}
            </div>
          </div>
          <div>
            <h5 className="text-sm font-semibold uppercase tracking-wider text-white mb-4">Contact</h5>
            <div className="space-y-3">
              <div className="flex items-start gap-2.5">
                <Phone className="w-4 h-4 mt-0.5 text-gold" />
                <span className="text-sm text-white/50">+91 98765 43210</span>
              </div>
              <div className="flex items-start gap-2.5">
                <Mail className="w-4 h-4 mt-0.5 text-gold" />
                <span className="text-sm text-white/50">hello@luxestore.com</span>
              </div>
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 mt-0.5 text-gold" />
                <span className="text-sm text-white/50">Mumbai, Maharashtra, India</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom */}
      <div className="border-t border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col md:flex-row items-center justify-between gap-3">
          <p className="text-xs text-white/40">&copy; {new Date().getFullYear()} LUXE. All rights reserved.</p>
          <div className="flex gap-5 text-xs text-white/40">
            <Link href="#" className="hover:text-gold transition-colors">Privacy Policy</Link>
            <Link href="#" className="hover:text-gold transition-colors">Terms of Service</Link>
            <Link href="#" className="hover:text-gold transition-colors">Refund Policy</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
