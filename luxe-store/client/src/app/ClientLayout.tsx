'use client';

import { Toaster } from 'react-hot-toast';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import MobileNav from '@/components/layout/MobileNav';
import CartDrawer from '@/components/ui/CartDrawer';
import { WhatsAppButton } from '@/components/promo/PromoComponents';
import { usePathname } from 'next/navigation';

export default function ClientLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isAdmin = pathname.startsWith('/admin');

  return (
    <>
      <Toaster position="top-center" toastOptions={{
        duration: 3000,
        style: { fontFamily: 'var(--font-body)', borderRadius: '12px', padding: '12px 20px', fontSize: '14px' },
        success: { iconTheme: { primary: '#c9a96e', secondary: '#fff' } },
      }} />
      
      {!isAdmin && <Navbar />}
      <main className={isAdmin ? '' : 'min-h-screen'}>
        {children}
      </main>
      {!isAdmin && <Footer />}
      {!isAdmin && <MobileNav />}
      {!isAdmin && <CartDrawer />}
      {!isAdmin && <WhatsAppButton />}
    </>
  );
}
