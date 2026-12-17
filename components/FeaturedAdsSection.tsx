// src/components/FeaturedAds.tsx
'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  type Ad,
  fetchPublicAds,
  formatDailyRate,
  getAdCoverImage,
  getCallLink,
  getWhatsAppLink,
  FALLBACK_AD_IMAGE,
  TEMPLATE_ADS,
} from '@/lib/ads';

export default function FeaturedAds() {
  const [ads, setAds] = useState<Ad[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;

    async function loadAds() {
      try {
        const data = await fetchPublicAds(4);
        // Post කරපු ads නැත්නම් විතරක් TEMPLATE_ADS පෙන්වයි
        if (isMounted) {
          setAds(data.length > 0 ? data : TEMPLATE_ADS.slice(0, 4));
        }
      } catch {
        if (isMounted) setAds(TEMPLATE_ADS.slice(0, 4));
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    loadAds();

    return () => {
      isMounted = false;
    };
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
            href="/featured-ads"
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
            {ads.map((ad) => (
              <div
                key={ad.id}
                className="bg-white rounded-md border border-gray-200 overflow-hidden shadow-sm hover:shadow-md transition-shadow duration-200 flex flex-col justify-between"
              >
                <Link href={`/ads/${ad.id}`} className="group block flex-1">
                  {/* Card Image Container */}
                  <div className="w-full h-48 bg-gray-100 overflow-hidden relative">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={getAdCoverImage(ad)}
                      alt={ad.title}
                      onError={(e) => {
                        e.currentTarget.src = FALLBACK_AD_IMAGE;
                      }}
                      className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-200"
                    />
                  </div>

                  {/* Card Content */}
                  <div className="p-4">
                    <h3 className="font-bold text-gray-900 group-hover:text-orange-600 transition-colors text-lg line-clamp-1">
                      {ad.title}
                    </h3>
                    <p className="text-sm font-semibold text-gray-600 mt-0.5">
                      {formatDailyRate(ad.daily_rate)}
                    </p>
                    <p className="text-xs text-gray-500 mt-2 line-clamp-2 leading-relaxed">
                      {ad.description}
                    </p>
                  </div>
                </Link>

                {/* Direct Action Buttons (WhatsApp & Call) */}
                <div className="p-4 pt-0 flex gap-2">
                  <a
                    href={getWhatsAppLink(ad)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 bg-emerald-500 hover:bg-emerald-600 text-white text-center py-1.5 rounded text-xs font-semibold transition"
                  >
                    Whatsapp
                  </a>
                  <a
                    href={getCallLink(ad)}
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