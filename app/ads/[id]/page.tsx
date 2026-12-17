// src/app/ads/[id]/page.tsx
"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  Briefcase,
  CheckCircle2,
  MapPin,
  MessageCircle,
  Phone,
  Share2,
  ShieldCheck,
  Clock,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import {
  type Ad,
  FALLBACK_AD_IMAGE,
  TEMPLATE_ADS,
  formatDailyRate,
  getCallLink,
  getWhatsAppLink,
} from "@/lib/ads";
import { supabase } from "@/lib/supabaseClient";

function getAdGalleryImages(ad: Ad): string[] {
  const record = ad as Ad & {
    image_urls?: string[] | null;
    image_url?: string | null;
  };

  if (Array.isArray(record.image_urls) && record.image_urls.length > 0) {
    return record.image_urls.filter(Boolean);
  }
  if (record.image_url) {
    return [record.image_url];
  }
  return [FALLBACK_AD_IMAGE];
}

export default function AdDetailsPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const adId = params?.id;

  const [ad, setAd] = useState<Ad | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let isMounted = true;

    const loadAd = async () => {
      if (!adId) return;
      setLoading(true);
      setErrorMsg("");

      try {
        const { data, error } = await supabase
          .from("ads")
          .select("*")
          .eq("id", adId)
          .single();

        if (!isMounted) return;

        if (!error && data) {
          setAd(data as Ad);
          setLoading(false);
          return;
        }

        // Fallback to TEMPLATE_ADS if clicking a sample listing
        const templateMatch = TEMPLATE_ADS.find(
          (item) => String(item.id) === String(adId)
        );
        if (templateMatch) {
          setAd(templateMatch);
        } else {
          setErrorMsg("Listing not found or has been removed.");
        }
      } catch {
        if (!isMounted) return;
        const templateMatch = TEMPLATE_ADS.find(
          (item) => String(item.id) === String(adId)
        );
        if (templateMatch) {
          setAd(templateMatch);
        } else {
          setErrorMsg("Could not load this ad right now.");
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    loadAd();

    return () => {
      isMounted = false;
    };
  }, [adId]);

  const galleryImages = useMemo(() => (ad ? getAdGalleryImages(ad) : []), [ad]);

  const handleShare = async () => {
    const shareUrl = typeof window !== "undefined" ? window.location.href : "";
    try {
      if (navigator.share && ad) {
        await navigator.share({
          title: ad.title,
          text: `${ad.title} - ${formatDailyRate(ad.daily_rate)}`,
          url: shareUrl,
        });
      } else {
        await navigator.clipboard.writeText(shareUrl);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      }
    } catch {
      // User cancelled share dialog
    }
  };

  if (loading) {
    return (
      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 animate-pulse">
        <div className="h-4 w-32 bg-gray-200 rounded mb-6" />
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-7 space-y-4">
            <div className="h-80 sm:h-96 bg-gray-200 rounded-2xl" />
            <div className="h-24 bg-gray-200 rounded-xl" />
          </div>
          <div className="lg:col-span-5">
            <div className="h-72 bg-gray-200 rounded-2xl" />
          </div>
        </div>
      </main>
    );
  }

  if (errorMsg || !ad) {
    return (
      <main className="max-w-2xl mx-auto px-4 py-16 text-center">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">
          Ad Not Available
        </h1>
        <p className="text-sm text-gray-500 mb-6">
          {errorMsg || "The listing you are looking for does not exist."}
        </p>
        <Link
          href="/featured-ads"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-orange-500 hover:bg-orange-600 text-white text-sm font-semibold transition"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Featured Ads
        </Link>
      </main>
    );
  }

  const locationText = [ad.city, ad.district].filter(Boolean).join(", ");
  const addressText = (ad as Ad & { address?: string | null }).address;

  return (
    <main className="bg-gray-50/60 min-h-screen py-8 sm:py-10">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Top Breadcrumb Bar */}
        <div className="flex items-center justify-between gap-4 mb-6">
          <button
            type="button"
            onClick={() => router.back()}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-gray-600 hover:text-orange-600 transition cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back</span>
          </button>

          <button
            type="button"
            onClick={handleShare}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-gray-300 bg-white hover:bg-gray-50 text-xs font-semibold text-gray-700 transition cursor-pointer"
          >
            <Share2 className="w-3.5 h-3.5" />
            <span>{copied ? "Link Copied!" : "Share"}</span>
          </button>
        </div>

        {/* Main 2-Column Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: Image Gallery + Full Description */}
          <div className="lg:col-span-7 space-y-6">
            {/* Gallery Card */}
            <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-sm">
              <div className="relative bg-gray-100 h-72 sm:h-[420px]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={galleryImages[activeImageIndex] || FALLBACK_AD_IMAGE}
                  alt={ad.title}
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    e.currentTarget.src = FALLBACK_AD_IMAGE;
                  }}
                />

                <span className="absolute top-3 left-3 bg-orange-500 text-white text-xs font-bold uppercase tracking-wider px-2.5 py-1 rounded-md shadow-sm">
                  {ad.category}
                </span>

                {galleryImages.length > 1 && (
                  <>
                    <button
                      type="button"
                      aria-label="Previous image"
                      onClick={() =>
                        setActiveImageIndex((prev) =>
                          prev === 0 ? galleryImages.length - 1 : prev - 1
                        )
                      }
                      className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/90 hover:bg-white text-gray-800 shadow flex items-center justify-center cursor-pointer"
                    >
                      <ChevronLeft className="w-5 h-5" />
                    </button>
                    <button
                      type="button"
                      aria-label="Next image"
                      onClick={() =>
                        setActiveImageIndex((prev) =>
                          prev === galleryImages.length - 1 ? 0 : prev + 1
                        )
                      }
                      className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/90 hover:bg-white text-gray-800 shadow flex items-center justify-center cursor-pointer"
                    >
                      <ChevronRight className="w-5 h-5" />
                    </button>
                  </>
                )}
              </div>

              {/* Thumbnails */}
              {galleryImages.length > 1 && (
                <div className="flex items-center gap-2.5 p-3 bg-white border-t border-gray-100 overflow-x-auto">
                  {galleryImages.map((imgUrl, idx) => (
                    <button
                      key={`${imgUrl}-${idx}`}
                      type="button"
                      onClick={() => setActiveImageIndex(idx)}
                      className={`relative w-20 h-16 rounded-lg overflow-hidden border-2 shrink-0 transition cursor-pointer ${
                        idx === activeImageIndex
                          ? "border-orange-500"
                          : "border-transparent opacity-70 hover:opacity-100"
                      }`}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={imgUrl}
                        alt={`${ad.title} thumbnail ${idx + 1}`}
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          e.currentTarget.src = FALLBACK_AD_IMAGE;
                        }}
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Description & Service Details */}
            <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm space-y-5">
              <div>
                <h2 className="text-lg font-bold text-gray-900 mb-2">
                  About This Service
                </h2>
                <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-line">
                  {ad.description}
                </p>
              </div>

              <div className="border-t border-gray-100 pt-5 grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                <div className="flex items-start gap-3">
                  <Briefcase className="w-5 h-5 text-orange-500 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">
                      Trade / Specialty
                    </p>
                    <p className="text-gray-900 font-medium mt-0.5">
                      {ad.sub_category || ad.category}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Clock className="w-5 h-5 text-orange-500 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">
                      Experience
                    </p>
                    <p className="text-gray-900 font-medium mt-0.5">
                      {ad.experience_years
                        ? `${ad.experience_years} Years`
                        : "Not specified"}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3 sm:col-span-2">
                  <MapPin className="w-5 h-5 text-orange-500 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">
                      Location &amp; Service Area
                    </p>
                    <p className="text-gray-900 font-medium mt-0.5">
                      {locationText || "Sri Lanka"}
                      {addressText ? ` · ${addressText}` : ""}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Sticky Title, Rate & Direct Contact Card */}
          <aside className="lg:col-span-5 lg:sticky lg:top-20 space-y-5">
            <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm space-y-5">
              <div>
                <h1 className="text-2xl font-extrabold text-gray-900 leading-snug">
                  {ad.title}
                </h1>
                {locationText && (
                  <p className="flex items-center gap-1.5 text-sm text-gray-500 mt-2">
                    <MapPin className="w-4 h-4 text-orange-500 shrink-0" />
                    <span>{locationText}</span>
                  </p>
                )}
              </div>

              <div className="p-4 rounded-xl bg-orange-50 border border-orange-100">
                <p className="text-xs font-semibold uppercase tracking-wider text-orange-700">
                  Daily Rate / Starting Price
                </p>
                <p className="text-2xl font-extrabold text-gray-900 mt-1">
                  {formatDailyRate(ad.daily_rate)}
                </p>
              </div>

              <div className="space-y-3">
                <a
                  href={getWhatsAppLink(ad)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 bg-emerald-500 hover:bg-emerald-600 text-white font-semibold py-3 px-4 rounded-xl text-sm transition shadow-sm"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Message on WhatsApp</span>
                </a>

                <a
                  href={getCallLink(ad)}
                  className="w-full inline-flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-4 rounded-xl text-sm transition shadow-sm"
                >
                  <Phone className="w-4 h-4" />
                  <span>Call Now</span>
                </a>
              </div>

              <div className="border-t border-gray-100 pt-4 space-y-2 text-xs text-gray-600">
                <p className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                  <span>Direct contact with the worker — no middleman fees.</span>
                </p>
                <p className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-orange-500 shrink-0" />
                  <span>Agree on work scope, timeline, and price before starting.</span>
                </p>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}