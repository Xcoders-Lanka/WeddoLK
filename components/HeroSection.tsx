// src/components/HeroSection.tsx
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function HeroSection() {
  const [searchTerm, setSearchTerm] = useState('');
  const router = useRouter();

  // Handle Search Submission
  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchTerm.trim()) {
      // Redirect to home with search query in URL
      router.push(`/?search=${encodeURIComponent(searchTerm.trim())}`);
    }
  };

  return (
    <section className="relative w-full h-[450px] md:h-[550px] flex items-center justify-center bg-gray-900 text-white overflow-hidden">
      
      {/* Background Image with Dark Overlay */}
      <div 
        className="absolute inset-0 bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: `url('/background.jpg')` }}
      >
        {/* Dark Gradient Overlay to ensure text readability */}
        <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/60 to-black/0" />
      </div>

      {/* Hero Content */}
      <div className="relative z-10 max-w-4xl mx-auto px-4 text-center">
        
        <h1 className="text-3xl md:text-5xl font-extrabold tracking-tight mb-3">
          Sri Lanka&apos;s
        </h1>
        <p className="text-xl md:text-3xl font-bold text-gray-200 mb-8">
          Most Trusted Construction Marketplace
        </p>

        {/* Search Bar Form */}
        <form onSubmit={handleSearch} className="max-w-2xl mx-auto flex flex-col sm:flex-row gap-2 sm:gap-0 bg-white p-2 rounded-lg shadow-2xl">
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search for Mason, Electrician, Plumber..."
            className="w-full px-4 py-3 text-gray-800 placeholder-gray-500 rounded-lg sm:rounded-r-none outline-none text-sm md:text-base"
          />
          <button
            type="submit"
            className="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-8 py-3 rounded-lg sm:rounded-l-none transition duration-200 text-sm md:text-base flex items-center justify-center gap-2"
          >
            <span>Search</span>
          </button>
        </form>

      </div>
    </section>
  );
}