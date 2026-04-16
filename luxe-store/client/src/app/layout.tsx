import type { Metadata } from 'next';
import './globals.css';
import ClientLayout from './ClientLayout';

export const metadata: Metadata = {
  title: 'LUXE | Premium Fashion Store',
  description: 'Discover premium fashion at LUXE. Shop curated collections of luxury clothing, accessories, and footwear with free shipping, easy returns, and COD.',
  keywords: 'luxury fashion, premium clothing, designer wear, online shopping, LUXE store',
  openGraph: {
    title: 'LUXE | Premium Fashion Store',
    description: 'Discover premium fashion at LUXE.',
    type: 'website',
    siteName: 'LUXE',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="font-body antialiased">
        <ClientLayout>{children}</ClientLayout>
      </body>
    </html>
  );
}
