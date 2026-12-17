"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { MapPin, Briefcase, Search, X } from "lucide-react";
import {
  type Ad,
  type AdCategory,
  fetchPublicAds,
  formatDailyRate,
  getAdCoverImage,
  getCallLink,
  getWhatsAppLink,
  FALLBACK_AD_IMAGE,
  TEMPLATE_ADS,
  SUB_CATEGORIES,
} from "@/lib/ads";

type CategoryFilter = "All" | AdCategory;
type SortOption = "newest" | "price-low" | "price-high";



export default function FeaturedAdsPage() {
  const [ads, setAds] = useState<Ad[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");

  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] =
    useState<CategoryFilter>("All");
  const [selectedSubCategory, setSelectedSubCategory] = useState("All");
  const [selectedDistrict, setSelectedDistrict] = useState("All");
  const [sortBy, setSortBy] = useState<SortOption>("newest");

  useEffect(() => {
    let isMounted = true;

    const loadAds = async () => {
      try {
        const data = await fetchPublicAds();
        if (isMounted) setAds(data);
      } catch (err: unknown) {
        if (!isMounted) return;
        const message =
          typeof err === "object" && err !== null && "message" in err
            ? String((err as { message: unknown }).message)
            : "Failed to load ads.";
        setErrorMsg(message);
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    loadAds();

    return () => {
      isMounted = false;
    };
  }, []);

  

  // Only show districts that actually have ads

const displayAds = ads.length > 0 ? ads : TEMPLATE_ADS;

  const districts = useMemo(
    () =>
      Array.from(
        new Set(displayAds.map((ad) => ad.district).filter(Boolean))
      ).sort(),
    [displayAds]
  );

  const hasActiveFilters =
    searchTerm.trim() !== "" ||
    selectedCategory !== "All" ||
    selectedSubCategory !== "All" ||
    selectedDistrict !== "All";

  const resetFilters = () => {
    setSearchTerm("");
    setSelectedCategory("All");
    setSelectedSubCategory("All");
    setSelectedDistrict("All");
    setSortBy("newest");
  };

  const filteredAds = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();

    const filtered = displayAds.filter((ad) => {
      const matchesCategory =
        selectedCategory === "All" || ad.category === selectedCategory;
      const matchesSubCategory =
        selectedSubCategory === "All" ||
        ad.sub_category === selectedSubCategory;
      const matchesDistrict =
        selectedDistrict === "All" || ad.district === selectedDistrict;
      const matchesSearch =
        !term ||
        [ad.title, ad.description, ad.sub_category, ad.city, ad.district]
          .filter(Boolean)
          .some((field) => field.toLowerCase().includes(term));

      return matchesCategory && matchesSubCategory && matchesDistrict && matchesSearch;
    });

    if (sortBy === "price-low") {
      return [...filtered].sort(
        (a, b) => (Number(a.daily_rate) || 0) - (Number(b.daily_rate) || 0)
      );
    }

    if (sortBy === "price-high") {
      return [...filtered].sort(
        (a, b) => (Number(b.daily_rate) || 0) - (Number(a.daily_rate) || 0)
      );
    }

    return filtered;
  }, [displayAds, searchTerm, selectedCategory, selectedSubCategory, selectedDistrict, sortBy]);

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Header Row */}
      <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4 mb-8">
        <div>
          <Link
            href="/"
            className="text-xs font-medium text-orange-500 hover:underline"
          >
            ← Back to Home
          </Link>
          <h1 className="text-3xl font-bold text-gray-900 mt-1">
            Featured Ads
          </h1>
          {!loading && !errorMsg && (
            <p className="text-xs text-gray-500 mt-1">
              Showing {filteredAds.length} of {displayAds.length} ads
            </p>
          )}
        </div>

        {/* Search, Filters & Sort */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative flex-1 sm:flex-initial min-w-[210px]">
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              placeholder="Search ads..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full border border-gray-300 rounded-md pl-9 pr-8 py-2 text-sm text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-orange-500"
            />
            {searchTerm && (
              <button
                type="button"
                onClick={() => setSearchTerm("")}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <select
            value={selectedCategory}
            onChange={(e) => {
              setSelectedCategory(e.target.value as CategoryFilter);
              // Sub-category lists differ per category, so reset it
              setSelectedSubCategory("All");
            }}
            className="border border-gray-300 rounded-md px-3 py-2 text-sm text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-orange-500"
          >
            <option value="All">All Categories</option>
            <option value="Labor">Labor</option>
            <option value="Services">Services</option>
          </select>

          {selectedCategory !== "All" && (
            <select
              value={selectedSubCategory}
              onChange={(e) => setSelectedSubCategory(e.target.value)}
              className="border border-gray-300 rounded-md px-3 py-2 text-sm text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-orange-500 max-w-full"
            >
              <option value="All">All {selectedCategory} Sub-Categories</option>
              {SUB_CATEGORIES[selectedCategory].map((sub) => (
                <option key={sub} value={sub}>
                  {sub}
                </option>
              ))}
            </select>
          )}


          <select
            value={selectedDistrict}
            onChange={(e) => setSelectedDistrict(e.target.value)}
            className="border border-gray-300 rounded-md px-3 py-2 text-sm text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-orange-500"
          >
            <option value="All">All Districts</option>
            {districts.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortOption)}
            className="border border-gray-300 rounded-md px-3 py-2 text-sm text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-orange-500"
          >
            <option value="newest">Newest First</option>
            <option value="price-low">Price: Low to High</option>
            <option value="price-high">Price: High to Low</option>
          </select>
        </div>
      </div>

      {/* Content */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {Array.from({ length: 8 }).map((_, i) => (
            <div
              key={i}
              className="bg-white rounded-xl border border-gray-100 shadow-md overflow-hidden animate-pulse"
            >
              <div className="w-full h-48 bg-gray-200" />
              <div className="p-4 space-y-2">
                <div className="h-4 bg-gray-200 rounded w-3/4" />
                <div className="h-3 bg-gray-200 rounded w-1/2" />
                <div className="h-3 bg-gray-200 rounded w-full" />
                <div className="h-8 bg-gray-200 rounded w-full mt-4" />
              </div>
            </div>
          ))}
        </div>
      ) : errorMsg ? (
        <div className="p-4 rounded-lg bg-red-50 border border-red-200 text-red-600 text-sm">
          {errorMsg}
        </div>
      )  : filteredAds.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-gray-500 mb-3">
            No featured ads match your current filters.
          </p>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="text-sm font-semibold text-orange-500 hover:underline cursor-pointer"
            >
              Reset all filters
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {filteredAds.map((ad) => (
            <div
              key={ad.id}
              className="bg-white rounded-xl shadow-md border border-gray-100 overflow-hidden flex flex-col hover:shadow-lg transition-shadow"
            >
              {/* Top Image */}
              <div className="relative">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={getAdCoverImage(ad)}
                  alt={ad.title}
                  className="w-full h-48 object-cover"
                  onError={(e) => {
                    e.currentTarget.src = FALLBACK_AD_IMAGE;
                  }}
                />
                <span className="absolute top-2 left-2 bg-orange-500 text-white text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded">
                  {ad.category}
                </span>
              </div>

              {/* Card Body */}
              <div className="p-4 flex-1 flex flex-col">
                <h2 className="text-lg font-bold text-gray-900 line-clamp-1">
                  {ad.title}
                </h2>
                <p className="text-sm font-semibold text-gray-700 mt-0.5">
                  {formatDailyRate(ad.daily_rate)}
                </p>

                {ad.sub_category && (
                  <p className="flex items-center gap-1 text-[11px] text-gray-600 mt-2">
                    <Briefcase className="w-3 h-3 text-orange-500 shrink-0" />
                    <span className="truncate">
                      {ad.sub_category}
                      {ad.experience_years
                        ? ` · ${ad.experience_years} yrs exp`
                        : ""}
                    </span>
                  </p>
                )}

                <p className="flex items-center gap-1 text-[11px] text-gray-600 mt-1">
                  <MapPin className="w-3 h-3 text-orange-500 shrink-0" />
                  <span className="truncate">
                    {[ad.city, ad.district].filter(Boolean).join(", ")}
                  </span>
                </p>

                <p className="text-xs text-gray-500 mt-2 mb-4 line-clamp-2 flex-1">
                  {ad.description}
                </p>

                {/* Action Buttons */}
                <div className="grid grid-cols-2 gap-2.5">
                  <a
                    href={getWhatsAppLink(ad)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-center bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-semibold py-2 rounded-md transition"
                  >
                    Whatsapp
                  </a>
                  <a
                    href={getCallLink(ad)}
                    className="text-center bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold py-2 rounded-md transition"
                  >
                    Call Now
                  </a>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </main>
  );
}