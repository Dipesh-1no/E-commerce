'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { LayoutDashboard, Package, ShoppingCart, RefreshCw, Repeat, Tag, Megaphone, MessageSquare, ChevronLeft, Menu, Store, Shield, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAuthStore } from '@/lib/store';

const menuItems = [
  { icon: LayoutDashboard, label: 'Dashboard', href: '/admin' },
  { icon: Package, label: 'Products', href: '/admin/products' },
  { icon: ShoppingCart, label: 'Orders', href: '/admin/orders' },
  { icon: RefreshCw, label: 'Returns', href: '/admin/returns' },
  { icon: Repeat, label: 'Exchanges', href: '/admin/exchanges' },
  { icon: Tag, label: 'Coupons', href: '/admin/coupons' },
  { icon: Megaphone, label: 'Campaigns', href: '/admin/campaigns' },
  { icon: MessageSquare, label: 'WhatsApp', href: '/admin/whatsapp' },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [checking, setChecking] = useState(true);
  const pathname = usePathname();
  const router = useRouter();
  const { user, isAuthenticated } = useAuthStore();

  // ─── Admin Access Protection ───
  useEffect(() => {
    // Small delay to let store hydrate from localStorage
    const timer = setTimeout(() => {
      if (!isAuthenticated || !user) {
        router.replace('/auth/login');
        return;
      }
      if (user.role !== 'admin') {
        router.replace('/');
        return;
      }
      setChecking(false);
    }, 300);
    return () => clearTimeout(timer);
  }, [isAuthenticated, user, router]);

  // Show loading while checking auth
  if (checking) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-8 h-8 text-gold animate-spin mx-auto mb-3" />
          <p className="text-sm text-gray-500">Verifying admin access...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Sidebar — Desktop */}
      <aside className={cn('hidden md:flex flex-col bg-charcoal text-white transition-all duration-300 fixed h-full z-40',
        collapsed ? 'w-16' : 'w-60')}>
        <div className="p-4 flex items-center justify-between border-b border-white/10">
          {!collapsed && <Link href="/admin" className="font-display text-xl font-bold tracking-[0.15em] text-gold">LUXE</Link>}
          <button onClick={() => setCollapsed(!collapsed)} className="p-1.5 hover:bg-white/10 rounded-lg transition-colors">
            <ChevronLeft className={cn('w-4 h-4 transition-transform', collapsed && 'rotate-180')} />
          </button>
        </div>
        {/* Admin badge */}
        {!collapsed && (
          <div className="px-4 py-2 border-b border-white/10">
            <div className="flex items-center gap-2">
              <Shield className="w-3.5 h-3.5 text-gold" />
              <span className="text-xs text-gold font-medium">{user?.name || 'Admin'}</span>
            </div>
            <p className="text-[10px] text-white/40 mt-0.5">{user?.email}</p>
          </div>
        )}
        <nav className="flex-1 py-4 space-y-1 px-2 overflow-y-auto">
          {menuItems.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link key={item.href} href={item.href}
                className={cn('flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all',
                  isActive ? 'bg-gold/20 text-gold' : 'text-white/60 hover:text-white hover:bg-white/5',
                  collapsed && 'justify-center')}>
                <item.icon className="w-4 h-4 flex-shrink-0" />
                {!collapsed && <span className="font-medium">{item.label}</span>}
              </Link>
            );
          })}
        </nav>
        <div className="p-2 border-t border-white/10 space-y-1">
          <Link href="/" className={cn('flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-white/60 hover:text-white hover:bg-white/5', collapsed && 'justify-center')}>
            <Store className="w-4 h-4" />{!collapsed && 'View Store'}
          </Link>
        </div>
      </aside>

      {/* Mobile Header */}
      <div className="md:hidden fixed top-0 left-0 right-0 z-50 bg-charcoal text-white px-4 py-3 flex items-center justify-between">
        <button onClick={() => setMobileOpen(true)} className="p-1"><Menu className="w-5 h-5" /></button>
        <span className="font-display text-lg font-bold tracking-[0.15em] text-gold">LUXE Admin</span>
        <Link href="/"><Store className="w-5 h-5" /></Link>
      </div>

      {/* Mobile Sidebar */}
      {mobileOpen && (
        <>
          <div className="fixed inset-0 bg-black/50 z-[60] md:hidden" onClick={() => setMobileOpen(false)} />
          <div className="fixed left-0 top-0 bottom-0 w-60 bg-charcoal z-[70] md:hidden p-4">
            <div className="flex items-center justify-between mb-4">
              <span className="font-display text-xl font-bold text-gold">LUXE</span>
              <button onClick={() => setMobileOpen(false)} className="text-white/60">✕</button>
            </div>
            <div className="flex items-center gap-2 mb-4 pb-4 border-b border-white/10">
              <Shield className="w-3.5 h-3.5 text-gold" />
              <div>
                <span className="text-xs text-gold font-medium">{user?.name}</span>
                <p className="text-[10px] text-white/40">{user?.email}</p>
              </div>
            </div>
            <nav className="space-y-1">
              {menuItems.map((item) => (
                <Link key={item.href} href={item.href} onClick={() => setMobileOpen(false)}
                  className={cn('flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all',
                    pathname === item.href ? 'bg-gold/20 text-gold' : 'text-white/60 hover:text-white')}>
                  <item.icon className="w-4 h-4" /><span>{item.label}</span>
                </Link>
              ))}
            </nav>
          </div>
        </>
      )}

      {/* Main Content */}
      <main className={cn('flex-1 transition-all duration-300 pt-14 md:pt-0',
        collapsed ? 'md:ml-16' : 'md:ml-60')}>
        <div className="p-4 sm:p-6 lg:p-8">
          {children}
        </div>
      </main>
    </div>
  );
}
