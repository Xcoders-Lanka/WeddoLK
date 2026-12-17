// src/components/Footer.tsx
'use client';

import Link from 'next/link';
import Image from 'next/image';

export default function Footer() {
  return (
    <footer className="bg-black text-gray-400 border-t border-gray-800 transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          
          {/* Brand Info */}
          <div className="space-y-4">
            <Link href="/" className="flex items-center gap-2">
              <Image 
                src="/logo.png" 
                alt="Weddo.LK Logo" 
                width={36} 
                height={36} 
                className="rounded-md object-contain"
              />
              <span className="text-xl font-extrabold text-white tracking-wide">
                Weddo<span className="text-orange-500">.LK</span>
              </span>
            </Link>
            <p className="text-sm text-gray-400 leading-relaxed">
              Sri Lanka&apos;s most trusted construction and skilled worker marketplace. Connecting clients with reliable professionals easily.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-white font-semibold text-base mb-4">Quick Links</h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/" className="hover:text-orange-500 transition">
                  Home
                </Link>
              </li>
              <li>
                <Link href="/#services" className="hover:text-orange-500 transition">
                  Our Services
                </Link>
              </li>
              <li>
                <Link href="/featured-ads" className="hover:text-orange-500 transition">
                  Featured Ads
                </Link>
              </li>
              <li>
                <Link href="/post-ad" className="hover:text-orange-500 transition">
                  Post Your Ad
                </Link>
              </li>
            </ul>
          </div>

          {/* Popular Categories */}
          <div>
            <h3 className="text-white font-semibold text-base mb-4">Popular Services</h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/?category=mason" className="hover:text-orange-500 transition">
                  Mason Works
                </Link>
              </li>
              <li>
                <Link href="/?category=electrician" className="hover:text-orange-500 transition">
                  Electricians
                </Link>
              </li>
              <li>
                <Link href="/?category=plumber" className="hover:text-orange-500 transition">
                  Plumbing Services
                </Link>
              </li>
              <li>
                <Link href="/?category=graphic-design" className="hover:text-orange-500 transition">
                  Graphic Design
                </Link>
              </li>
              <li>
                <Link href="/?category=web-development" className="hover:text-orange-500 transition">
                  Web Development
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact & Social Links */}
          <div>
            <h3 className="text-white font-semibold text-base mb-4">Connect With Us</h3>
            <p className="text-sm text-gray-400 mb-4">
              Have questions or need support? Reach out to our community team.
            </p>
            <div className="flex flex-wrap gap-x-4 gap-y-2 text-gray-400">
              <a href="#" className="hover:text-orange-500 transition" aria-label="Facebook">
                Facebook
              </a>
              <a href="#" className="hover:text-orange-500 transition" aria-label="Twitter">
                Twitter
              </a>
              <a href="#" className="hover:text-orange-500 transition" aria-label="Instagram">
                Instagram
              </a>
            </div>
          </div>

        </div>

        {/* Bottom Bar matching original UI style */}
        <div className="mt-12 pt-6 border-t border-gray-800 text-center text-xs text-gray-500 space-y-2">
          <p>
            Proudly powered by <span className="text-orange-500 font-semibold">Weddo.LK</span>
          </p>
          <p>
            Copyright &copy; {new Date().getFullYear()} Weddo.LK. All Rights Reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}