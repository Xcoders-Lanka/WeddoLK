// src/components/Navbar.tsx
'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import type { User } from '@supabase/supabase-js';
import { supabase } from '@/lib/supabaseClient';

interface UserProfile {
  full_name: string | null;
  avatar_url: string | null;
  account_type: string | null;
}

export default function Navbar() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [authLoaded, setAuthLoaded] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement | null>(null);

  const loadUserAndProfile = async (currentUser: User | null) => {
    setUser(currentUser);

    if (!currentUser) {
      setProfile(null);
      setAuthLoaded(true);
      return;
    }

    const { data } = await supabase
      .from('profiles')
      .select('full_name, avatar_url, account_type')
      .eq('id', currentUser.id)
      .maybeSingle();

    setProfile(data ?? null);
    setAuthLoaded(true);
  };

  useEffect(() => {
    let isMounted = true;

    const initAuth = async () => {
      const { data } = await supabase.auth.getUser();
      if (isMounted) {
        await loadUserAndProfile(data.user ?? null);
      }
    };

    initAuth();

    const { data: authListener } = supabase.auth.onAuthStateChange((_event, session) => {
      if (isMounted) {
        void loadUserAndProfile(session?.user ?? null);
      }
    });

    return () => {
      isMounted = false;
      authListener.subscription.unsubscribe();
    };
  }, []);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handlePostAdClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    setIsMobileMenuOpen(false);
    setIsDropdownOpen(false);
    if (!user) {
      e.preventDefault();
      router.push('/login?redirect=/post-ad');
    }
  };

  const handleLogout = async () => {
    setIsDropdownOpen(false);
    setIsMobileMenuOpen(false);
    await supabase.auth.signOut();
    setUser(null);
    setProfile(null);
    router.refresh();
  };

  const avatarSrc =
    profile?.avatar_url ||
    (typeof user?.user_metadata?.avatar_url === 'string'
      ? user.user_metadata.avatar_url
      : null);

  const displayName =
    profile?.full_name?.trim() ||
    (typeof user?.user_metadata?.full_name === 'string'
      ? user.user_metadata.full_name
      : null) ||
    user?.email?.split('@')[0] ||
    'User';

  const initials = displayName
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('') || 'U';

  return (
    <header className="bg-black text-white sticky top-0 z-50 shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo Section */}
          <div className="flex items-center space-x-2">
            <Link href="/" className="flex items-center gap-2">
              <Image
                src="/logo.png"
                alt="Weddo.LK Logo"
                width={40}
                height={40}
                className="rounded-md object-contain"
                priority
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

          {/* Desktop Action Buttons / Profile Dropdown */}
          <div className="hidden md:flex items-center space-x-3">
            {!authLoaded ? (
              <div className="h-9 w-28 rounded-md bg-gray-800 animate-pulse" />
            ) : user ? (
              <>
                <Link
                  href="/post-ad"
                  className="bg-orange-500 hover:bg-orange-600 text-white font-semibold text-sm px-4 py-2 rounded-md transition shadow"
                >
                  + Post An Ad
                </Link>

                {/* Profile Avatar & Dropdown */}
                <div className="relative" ref={dropdownRef}>
                  <button
                    type="button"
                    onClick={() => setIsDropdownOpen((prev) => !prev)}
                    className="flex items-center gap-2 pl-1.5 pr-2.5 py-1 rounded-full bg-gray-900 hover:bg-gray-800 border border-gray-700 transition cursor-pointer"
                    aria-expanded={isDropdownOpen}
                    aria-haspopup="menu"
                  >
                    {avatarSrc ? (
                      <img
                        src={avatarSrc}
                        alt={displayName}
                        className="w-8 h-8 rounded-full object-cover border border-orange-500"
                      />
                    ) : (
                      <span className="w-8 h-8 rounded-full bg-orange-500 text-white text-xs font-bold flex items-center justify-center">
                        {initials}
                      </span>
                    )}
                    <span className="text-xs font-semibold text-gray-200 max-w-[110px] truncate">
                      {displayName}
                    </span>
                    <svg
                      className={`w-4 h-4 text-gray-400 transition-transform ${
                        isDropdownOpen ? 'rotate-180' : ''
                      }`}
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2"
                        d="M19 9l-7 7-7-7"
                      />
                    </svg>
                  </button>

                  {isDropdownOpen && (
                    <div
                      role="menu"
                      className="absolute right-0 mt-2 w-60 rounded-xl bg-gray-900 border border-gray-800 shadow-xl py-2 z-50"
                    >
                      {/* User Info Header */}
                      <div className="px-4 py-2.5 border-b border-gray-800">
                        <p className="text-sm font-bold text-white truncate">{displayName}</p>
                        <p className="text-xs text-gray-400 truncate">{user.email}</p>
                        {profile?.account_type && (
                          <span className="inline-block mt-1 px-2 py-0.5 text-[10px] font-semibold uppercase rounded bg-orange-500/20 text-orange-400">
                            {profile.account_type}
                          </span>
                        )}
                      </div>

                      {/* Dropdown Menu Options */}
                      <div className="py-1 text-sm">
                        <Link
                          href="/profile"
                          onClick={() => setIsDropdownOpen(false)}
                          className="flex items-center gap-2.5 px-4 py-2 text-gray-200 hover:bg-gray-800 hover:text-orange-400 transition"
                        >
                          <span>My Profile</span>
                        </Link>
                        <Link
                          href="/post-ad"
                          onClick={() => setIsDropdownOpen(false)}
                          className="flex items-center gap-2.5 px-4 py-2 text-gray-200 hover:bg-gray-800 hover:text-orange-400 transition"
                        >
                          <span>Post An Ad</span>
                        </Link>
                      </div>

                      <div className="border-t border-gray-800 pt-1">
                        <button
                          type="button"
                          onClick={handleLogout}
                          className="w-full text-left flex items-center gap-2.5 px-4 py-2 text-sm font-medium text-red-400 hover:bg-gray-800 transition cursor-pointer"
                        >
                          <span>Logout</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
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
                  onClick={handlePostAdClick}
                  className="bg-orange-500 hover:bg-orange-600 text-white font-semibold text-sm px-4 py-2 rounded-md transition shadow"
                >
                  Post An Ad
                </Link>
              </>
            )}
          </div>

          {/* Mobile Menu Toggle Button */}
          <div className="md:hidden flex items-center gap-2">
            {authLoaded && user && (
              <Link
                href="/profile"
                onClick={() => setIsMobileMenuOpen(false)}
                className="flex items-center"
                title="My Profile"
              >
                {avatarSrc ? (
                  <img
                    src={avatarSrc}
                    alt={displayName}
                    className="w-8 h-8 rounded-full object-cover border border-orange-500"
                  />
                ) : (
                  <span className="w-8 h-8 rounded-full bg-orange-500 text-white text-xs font-bold flex items-center justify-center">
                    {initials}
                  </span>
                )}
              </Link>
            )}
            <button
              type="button"
              onClick={() => setIsMobileMenuOpen((prev) => !prev)}
              className="text-gray-300 hover:text-white focus:outline-none p-2"
              aria-label="Toggle Navigation Menu"
              aria-expanded={isMobileMenuOpen}
            >
              <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                {isMobileMenuOpen ? (
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M6 18L18 6M6 6l12 12"
                  />
                ) : (
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M4 6h16M4 12h16M4 18h16"
                  />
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
            href="/#services"
            onClick={() => setIsMobileMenuOpen(false)}
            className="block text-gray-300 hover:text-orange-500 py-2 text-base font-medium"
          >
            Services
          </Link>
          <Link
            href="/#featured-ads"
            onClick={() => setIsMobileMenuOpen(false)}
            className="block text-gray-300 hover:text-orange-500 py-2 text-base font-medium"
          >
            Featured Ads
          </Link>
          <Link
            href="/why-us"
            onClick={() => setIsMobileMenuOpen(false)}
            className="block text-gray-300 hover:text-orange-500 py-2 text-base font-medium"
          >
            Why Us
          </Link>

          <div className="pt-2 border-t border-gray-800 flex flex-col gap-2">
            {!authLoaded ? (
              <div className="h-9 w-full rounded-md bg-gray-800 animate-pulse" />
            ) : user ? (
              <>
                <div className="flex items-center gap-3 px-2 py-2 bg-gray-800/60 rounded-lg">
                  {avatarSrc ? (
                    <img
                      src={avatarSrc}
                      alt={displayName}
                      className="w-9 h-9 rounded-full object-cover border border-orange-500"
                    />
                  ) : (
                    <span className="w-9 h-9 rounded-full bg-orange-500 text-white text-xs font-bold flex items-center justify-center">
                      {initials}
                    </span>
                  )}
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-white truncate">{displayName}</p>
                    <p className="text-xs text-gray-400 truncate">{user.email}</p>
                  </div>
                </div>

                <Link
                  href="/profile"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="text-gray-200 hover:text-orange-400 py-2 px-2 text-sm font-medium rounded-md hover:bg-gray-800"
                >
                  My Profile
                </Link>
                <Link
                  href="/post-ad"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="bg-orange-500 text-center text-white py-2 rounded-md font-semibold text-sm"
                >
                  + Post An Ad
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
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
                  onClick={handlePostAdClick}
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