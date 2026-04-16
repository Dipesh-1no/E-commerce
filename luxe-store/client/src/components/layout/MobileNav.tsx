'use client';

import Link from 'next/link';
import { Home, Search, Heart, ShoppingBag, User } from 'lucide-react';
import { useCartStore, useAuthStore } from '@/lib/store';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';

const navItems = [
  { icon: Home, label: 'Home', href: '/' },
  { icon: Search, label: 'Shop', href: '/products' },
  { icon: Heart, label: 'Wishlist', href: '/account?tab=wishlist' },
  { icon: ShoppingBag, label: 'Cart', href: '#cart', isCart: true },
  { icon: User, label: 'Account', href: '/account' },
];

export default function MobileNav() {
  const pathname = usePathname();
  const { openCart, itemCount } = useCartStore();
  const count = itemCount();

  return (
    <div className="mobile-bottom-nav fixed bottom-0 left-0 right-0 z-50 md:hidden">
      <div className="glass-dark px-2 py-1 safe-area-bottom">
        <div className="flex items-center justify-around">
          {navItems.map((item) => {
            const isActive = item.href === '/' ? pathname === '/' : pathname.startsWith(item.href.split('?')[0]);
            const Icon = item.icon;
            
            if (item.isCart) {
              return (
                <button key={item.label} onClick={openCart}
                  className="flex flex-col items-center py-2 px-3 relative group">
                  <div className="relative">
                    <Icon className={cn('w-5 h-5 transition-colors', 'text-white/70 group-hover:text-gold')} />
                    {count > 0 && (
                      <span className="absolute -top-1.5 -right-2 w-4 h-4 bg-gold text-charcoal text-[9px] font-bold rounded-full flex items-center justify-center">
                        {count}
                      </span>
                    )}
                  </div>
                  <span className="text-[10px] mt-1 text-white/60">{item.label}</span>
                </button>
              );
            }

            return (
              <Link key={item.label} href={item.href}
                className="flex flex-col items-center py-2 px-3 group">
                <Icon className={cn('w-5 h-5 transition-colors',
                  isActive ? 'text-gold' : 'text-white/70 group-hover:text-gold')} />
                <span className={cn('text-[10px] mt-1 transition-colors',
                  isActive ? 'text-gold' : 'text-white/60')}>{item.label}</span>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
