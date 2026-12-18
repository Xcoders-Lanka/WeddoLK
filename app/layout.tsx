// src/app/layout.tsx
import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { GlobalLoaderProvider } from '@/components/GlobalLoader';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: "Weddo.LK | Sri Lanka's Most Trusted Construction Marketplace",
  description: 'Find skilled workers, masons, electricians, and post service advertisements in Sri Lanka.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        suppressHydrationWarning
        className={`${inter.className} bg-white text-gray-900 flex flex-col min-h-screen`}
      >
        <GlobalLoaderProvider>
          <Navbar />
          <div className="flex-grow bg-white">
            {children}
          </div>
          <Footer />
        </GlobalLoaderProvider>
      </body>
    </html>
  );
}