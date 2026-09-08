// src/components/Navbar.tsx
'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image'; // Import Next.js Image component
import { supabase } from '@/lib/supabaseClient';

export default function Navbar() {
  const [user, setUser] = useState<any>(null);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Check user authentication status on load
  useEffect(() => {
    const fetchUser = async () => {
      const { data } = await supabase.auth.getUser();
      setUser(data.user);
    };

    fetchUser();

    // Listen for auth state updates dynamically
    const { data: authListener } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    return () => {
      authListener.subscription.unsubscribe();
    };
  }, []);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setUser(null);
  };

  return (
    <header className="bg-black text-white sticky top-0 z-50 shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          
          {/* Logo Section */}
          <div className="flex items-center space-x-2">
            <Link href="/" className="flex items-center gap-2">
              <Image 
                src="/logo.png"          // Path relative to public folder
                alt="Weddo.LK Logo" 
                width={40}               // Set preferred width
                height={40}              // Set preferred height
                className="rounded-md object-contain"
                priority                 // Prioritizes loading the logo immediately
              />
              <span className="text-xl font-extrabold tracking-wide text-white">
                Weddo<span className="text-orange-500">.LK Demo</span>
              </span>
            </Link>
          </div>

          {/* Desktop Navigation Links */}
          <nav className="hidden md:flex items-center space-x-8 text-sm font-medium">
            <Link href="/" className="text-gray-300 hover:text-orange-500 transition">
              Home
            </Link>
            <Link href="/#services" className="text-gray-300 hover:text-orange-500 transition">
              Services
            </Link>
            <Link href="/#featured-ads" className="text-gray-300 hover:text-orange-500 transition">
              Featured Ads
            </Link>
            <Link href="/why-us" className="text-gray-300 hover:text-orange-500 transition">
              Why Us
            </Link>
          </nav>

          {/* Action Buttons */}
          <div className="hidden md:flex items-center space-x-4">
            {user ? (
              <>
                <Link
                  href="/post-ad"
                  className="bg-orange-500 hover:bg-orange-600 text-white font-semibold text-sm px-4 py-2 rounded-md transition shadow"
                >
                  + Post An Ad
                </Link>
                <button
                  onClick={handleLogout}
                  className="text-gray-300 hover:text-red-400 font-medium text-sm transition"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  className="text-gray-300 hover:text-white font-medium text-sm px-3 py-2 transition"
                >
                  Login
                </Link>
                <Link
                  href="/post-ad"
                  className="bg-orange-500 hover:bg-orange-600 text-white font-semibold text-sm px-4 py-2 rounded-md transition shadow"
                >
                  Post An Ad
                </Link>
              </>
            )}
          </div>

          {/* Mobile Menu Toggle Button */}
          <div className="md:hidden flex items-center">
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="text-gray-300 hover:text-white focus:outline-none p-2"
              aria-label="Toggle Navigation Menu"
            >
              <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                {isMobileMenuOpen ? (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                ) : (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
                )}
              </svg>
            </button>
          </div>

        </div>
      </div>

      {/* Mobile Menu Dropdown */}
      {isMobileMenuOpen && (
        <div className="md:hidden bg-gray-900 px-4 pt-2 pb-4 space-y-2 border-t border-gray-800">
          <Link
            href="/"
            onClick={() => setIsMobileMenuOpen(false)}
            className="block text-gray-300 hover:text-orange-500 py-2 text-base font-medium"
          >
            Home
          </Link>
          <Link
            href="#services"
            onClick={() => setIsMobileMenuOpen(false)}
            className="block text-gray-300 hover:text-orange-500 py-2 text-base font-medium"
          >
            Services
          </Link>
          <Link
            href="#featured-ads"
            onClick={() => setIsMobileMenuOpen(false)}
            className="block text-gray-300 hover:text-orange-500 py-2 text-base font-medium"
          >
            Featured Ads
          </Link>
          <Link
            href="#featured-ads"
            onClick={() => setIsMobileMenuOpen(false)}
            className="block text-gray-300 hover:text-orange-500 py-2 text-base font-medium"
          >
            Why Us
          </Link>

          <div className="pt-2 border-t border-gray-800 flex flex-col gap-2">
            {user ? (
              <>
                <Link
                  href="/post-ad"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="bg-orange-500 text-center text-white py-2 rounded-md font-semibold text-sm"
                >
                  + Post An Ad
                </Link>
                <button
                  onClick={() => {
                    handleLogout();
                    setIsMobileMenuOpen(false);
                  }}
                  className="text-red-400 text-center py-2 text-sm font-medium"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="text-center text-gray-300 hover:text-white py-2 text-sm font-medium"
                >
                  Login
                </Link>
                <Link
                  href="/post-ad"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="bg-orange-500 text-center text-white py-2 rounded-md font-semibold text-sm"
                >
                  Post An Ad
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}