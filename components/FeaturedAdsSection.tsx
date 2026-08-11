// src/components/FeaturedAds.tsx
'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { supabase } from '@/lib/supabaseClient';

// Sample ads fallback using reliable direct image URLs
const sampleAds = [
  {
    id: 'sample-1',
    title: 'Masson',
    daily_rate: '1500.00',
    description: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod.',
    whatsapp_number: '94771234567',
    image_url: 'https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&q=80&w=600',
  },
  {
    id: 'sample-2',
    title: 'Masson',
    daily_rate: '1500.00',
    description: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod.',
    whatsapp_number: '94771234567',
    image_url: 'https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&q=80&w=600',
  },
  {
    id: 'sample-3',
    title: 'Masson',
    daily_rate: '1500.00',
    description: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod.',
    whatsapp_number: '94771234567',
    image_url: 'https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&q=80&w=600',
  },
  {
    id: 'sample-4',
    title: 'Masson',
    daily_rate: '1500.00',
    description: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod.',
    whatsapp_number: '94771234567',
    image_url: 'https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&q=80&w=600',
  },
];

export default function FeaturedAds() {
  const [ads, setAds] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchAds() {
      const { data } = await supabase
        .from('ads')
        .select('*')
        .eq('status', 'active')
        .order('created_at', { ascending: false })
        .limit(4);

      if (data && data.length > 0) {
        setAds(data);
      } else {
        setAds(sampleAds);
      }
      setLoading(false);
    }

    fetchAds();
  }, []);

  return (
    <section id="featured-ads" className="py-12 bg-white border-b border-gray-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header with Title and Show All Button */}
        <div className="flex justify-between items-center mb-8">
          <h2 className="text-2xl md:text-3xl font-extrabold text-gray-900 tracking-tight">
            Featured Ads
          </h2>
          <Link
            href="/ads"
            className="bg-orange-500 hover:bg-orange-600 text-white font-semibold text-xs sm:text-sm px-5 py-2 rounded transition shadow-sm"
          >
            Show All
          </Link>
        </div>

        {/* Featured Ads Grid */}
        {loading ? (
          <div className="text-center py-12 text-gray-500">Loading ads...</div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {ads.length === 0 ? null : ads.map((ad) => (
              <div
                key={ad.id}
                className="bg-white rounded-md border border-gray-200 overflow-hidden shadow-sm hover:shadow-md transition-shadow duration-200 flex flex-col justify-between"
              >
                <div>
                  {/* Card Image Container */}
                  <div className="w-full h-48 bg-gray-100 overflow-hidden relative">
                    <img
                      src={ad.image_url}
                      alt={ad.title}
                      className="w-full h-full object-cover"
                    />
                  </div>

                  {/* Card Content */}
                  <div className="p-4">
                    <h3 className="font-bold text-gray-900 text-lg">{ad.title}</h3>
                    <p className="text-sm font-semibold text-gray-600 mt-0.5">
                      Rs. {ad.daily_rate} Day
                    </p>
                    <p className="text-xs text-gray-500 mt-2 line-clamp-2 leading-relaxed">
                      {ad.description}
                    </p>
                  </div>
                </div>

                {/* Direct Action Buttons (WhatsApp & Call) */}
                <div className="p-4 pt-0 flex gap-2">
                  <a
                    href={`https://wa.me/${ad.whatsapp_number}?text=Hi, I am contacting you regarding your ${ad.title} ad on Weddo.LK`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 bg-emerald-500 hover:bg-emerald-600 text-white text-center py-1.5 rounded text-xs font-semibold transition"
                  >
                    Whatsapp
                  </a>
                  <a
                    href={`tel:${ad.whatsapp_number}`}
                    className="flex-1 bg-blue-600 hover:bg-blue-700 text-white text-center py-1.5 rounded text-xs font-semibold transition"
                  >
                    Call Now
                  </a>
                </div>
              </div>
            ))}
          </div>
        )}

      </div>
    </section>
  );
}