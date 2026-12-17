"use client";

import React, { Suspense, useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  MapPin,
  Briefcase,
  Search,
  X,
  SlidersHorizontal,
  RotateCcw,
} from "lucide-react";
import {
  type Ad,
  fetchPublicAds,
  formatDailyRate,
  getAdCoverImage,
  getCallLink,
  getWhatsAppLink,
  FALLBACK_AD_IMAGE,
  TEMPLATE_ADS,
} from "@/lib/ads";
import {
  type CategoryFilter,
  type ExperienceFilter,
  type SortOption,
  DEFAULT_AD_FILTERS,
  SERVICE_CATEGORY_OPTIONS,
  countActiveFilters,
  filterAndSortAds,
  getServiceCategoryLabel,
} from "@/lib/adFilters";

function FeaturedAdsContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const categorySlug = searchParams.get("category") || "all";

  const [ads, setAds] = useState<Ad[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");

  const [searchTerm, setSearchTerm] = useState(DEFAULT_AD_FILTERS.searchTerm);
  const [selectedCategory, setSelectedCategory] = useState<CategoryFilter>(
    DEFAULT_AD_FILTERS.category
  );
  const [selectedSubCategory, setSelectedSubCategory] = useState(
    DEFAULT_AD_FILTERS.subCategory
  );
  const [selectedDistrict, setSelectedDistrict] = useState(
    DEFAULT_AD_FILTERS.district
  );
  const [minRate, setMinRate] = useState(DEFAULT_AD_FILTERS.minRate);
  const [maxRate, setMaxRate] = useState(DEFAULT_AD_FILTERS.maxRate);
  const [minExperience, setMinExperience] = useState<ExperienceFilter>(
    DEFAULT_AD_FILTERS.minExperience
  );
  const [directContactOnly, setDirectContactOnly] = useState(
    DEFAULT_AD_FILTERS.directContactOnly
  );
  const [sortBy, setSortBy] = useState<SortOption>(DEFAULT_AD_FILTERS.sortBy);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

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

  const isUsingTemplateAds = !loading && !errorMsg && ads.length === 0;
  const displayAds = ads.length > 0 ? ads : TEMPLATE_ADS;

  const districts = useMemo(
    () =>
      Array.from(
        new Set(displayAds.map((ad) => ad.district).filter(Boolean))
      ).sort(),
    [displayAds]
  );

  const subCategories = useMemo(() => {
    const pool =
      selectedCategory === "All"
        ? displayAds
        : displayAds.filter((ad) => ad.category === selectedCategory);
    return Array.from(
      new Set(pool.map((ad) => ad.sub_category).filter(Boolean))
    ).sort();
  }, [displayAds, selectedCategory]);

  const filterState = useMemo(
    () => ({
      serviceSlug: categorySlug,
      searchTerm,
      category: selectedCategory,
      subCategory: selectedSubCategory,
      district: selectedDistrict,
      minRate,
      maxRate,
      minExperience,
      directContactOnly,
      sortBy,
    }),
    [
      categorySlug,
      searchTerm,
      selectedCategory,
      selectedSubCategory,
      selectedDistrict,
      minRate,
      maxRate,
      minExperience,
      directContactOnly,
      sortBy,
    ]
  );

  const activeFilterCount = useMemo(
    () => countActiveFilters(filterState),
    [filterState]
  );

  const filteredAds = useMemo(
    () => filterAndSortAds(displayAds, filterState),
    [displayAds, filterState]
  );

  const updateServiceSlug = (nextSlug: string) => {
    const targetUrl =
      nextSlug === "all"
        ? "/featured-ads"
        : `/featured-ads?category=${encodeURIComponent(nextSlug)}`;
    router.replace(targetUrl, { scroll: false });
  };

  const resetFilters = () => {
    setSearchTerm(DEFAULT_AD_FILTERS.searchTerm);
    setSelectedCategory(DEFAULT_AD_FILTERS.category);
    setSelectedSubCategory(DEFAULT_AD_FILTERS.subCategory);
    setSelectedDistrict(DEFAULT_AD_FILTERS.district);
    setMinRate(DEFAULT_AD_FILTERS.minRate);
    setMaxRate(DEFAULT_AD_FILTERS.maxRate);
    setMinExperience(DEFAULT_AD_FILTERS.minExperience);
    setDirectContactOnly(DEFAULT_AD_FILTERS.directContactOnly);
    setSortBy(DEFAULT_AD_FILTERS.sortBy);
    if (categorySlug !== "all") {
      router.replace("/featured-ads", { scroll: false });
    }
  };

  const handleCategoryChange = (nextCategory: CategoryFilter) => {
    setSelectedCategory(nextCategory);
    setSelectedSubCategory("All");
  };

  const selectedServiceLabel =
    categorySlug !== "all" ? getServiceCategoryLabel(categorySlug) : null;

  const filterSidebarContent = (
    <div className="space-y-6">
      {/* Service Category (from ServicesSection) */}
      <div>
        <h2 className="text-xs font-bold uppercase tracking-wider text-gray-500 mb-2.5">
          Service
        </h2>
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => updateServiceSlug("all")}
            className={`px-2.5 py-1.5 rounded-md text-xs font-semibold border transition cursor-pointer ${
              categorySlug === "all"
                ? "bg-orange-500 text-white border-orange-500"
                : "bg-white text-gray-700 border-gray-300 hover:border-orange-400"
            }`}
          >
            All Services
          </button>
          {SERVICE_CATEGORY_OPTIONS.map((opt) => {
            const active = categorySlug.toLowerCase() === opt.slug;
            return (
              <button
                key={opt.slug}
                type="button"
                onClick={() => updateServiceSlug(opt.slug)}
                className={`px-2.5 py-1.5 rounded-md text-xs font-semibold border transition cursor-pointer ${
                  active
                    ? "bg-orange-500 text-white border-orange-500"
                    : "bg-white text-gray-700 border-gray-300 hover:border-orange-400"
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Category */}
      <div className="border-t border-gray-100 pt-5">
        <h2 className="text-xs font-bold uppercase tracking-wider text-gray-500 mb-2.5">
          Listing Type
        </h2>
        <div className="flex flex-wrap gap-1.5">
          {(["All", "Labor", "Services"] as CategoryFilter[]).map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => handleCategoryChange(cat)}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold border transition cursor-pointer ${
                  active
                    ? "bg-orange-500 text-white border-orange-500"
                    : "bg-white text-gray-700 border-gray-300 hover:border-orange-400"
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </div>

      {/* Sub-Category / Trade */}
      {subCategories.length > 0 && (
        <div className="border-t border-gray-100 pt-5">
          <label
            htmlFor="sidebar-subcategory"
            className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-2"
          >
            Trade / Specialty
          </label>
          <select
            id="sidebar-subcategory"
            value={selectedSubCategory}
            onChange={(e) => setSelectedSubCategory(e.target.value)}
            className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-orange-500"
          >
            <option value="All">All Trades</option>
            {subCategories.map((sub) => (
              <option key={sub} value={sub}>
                {sub}
              </option>
            ))}
          </select>
        </div>
      )}

      {/* District */}
      <div className="border-t border-gray-100 pt-5">
        <label
          htmlFor="sidebar-district"
          className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-2"
        >
          District
        </label>
        <select
          id="sidebar-district"
          value={selectedDistrict}
          onChange={(e) => setSelectedDistrict(e.target.value)}
          className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-orange-500"
        >
          <option value="All">All Districts</option>
          {districts.map((d) => (
            <option key={d} value={d}>
              {d}
            </option>
          ))}
        </select>
      </div>

      {/* Daily Rate Range (LKR) */}
      <div className="border-t border-gray-100 pt-5">
        <h2 className="text-xs font-bold uppercase tracking-wider text-gray-500 mb-2">
          Daily Rate (LKR)
        </h2>
        <div className="grid grid-cols-2 gap-2">
          <input
            type="number"
            min={0}
            placeholder="Min"
            value={minRate}
            onChange={(e) => setMinRate(e.target.value)}
            className="w-full border border-gray-300 rounded-md px-2.5 py-1.5 text-sm text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-orange-500"
          />
          <input
            type="number"
            min={0}
            placeholder="Max"
            value={maxRate}
            onChange={(e) => setMaxRate(e.target.value)}
            className="w-full border border-gray-300 rounded-md px-2.5 py-1.5 text-sm text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-orange-500"
          />
        </div>
        <div className="flex flex-wrap gap-1.5 mt-2.5">
          <button
            type="button"
            onClick={() => {
              setMinRate("");
              setMaxRate("2500");
            }}
            className="text-[11px] px-2 py-1 rounded bg-gray-100 hover:bg-orange-50 hover:text-orange-600 text-gray-700 transition cursor-pointer"
          >
            LKR 2,500
          </button>
          <button
            type="button"
            onClick={() => {
              setMinRate("2500");
              setMaxRate("5000");
            }}
            className="text-[11px] px-2 py-1 rounded bg-gray-100 hover:bg-orange-50 hover:text-orange-600 text-gray-700 transition cursor-pointer"
          >
            2.5k – 5k
          </button>
          <button
            type="button"
            onClick={() => {
              setMinRate("5000");
              setMaxRate("");
            }}
            className="text-[11px] px-2 py-1 rounded bg-gray-100 hover:bg-orange-50 hover:text-orange-600 text-gray-700 transition cursor-pointer"
          >
            LKR 5,000+
          </button>
        </div>
      </div>

      {/* Experience */}
      <div className="border-t border-gray-100 pt-5">
        <h2 className="text-xs font-bold uppercase tracking-wider text-gray-500 mb-2">
          Experience
        </h2>
        <div className="space-y-1">
          {(
            [
              { value: "all", label: "Any Experience" },
              { value: "1+", label: "1+ Years" },
              { value: "3+", label: "3+ Years" },
              { value: "5+", label: "5+ Years" },
            ] as { value: ExperienceFilter; label: string }[]
          ).map((opt) => {
            const isSelected = minExperience === opt.value;
            return (
              <label
                key={opt.value}
                onClick={() => setMinExperience(opt.value)}
                className={`flex items-center gap-2.5 px-2 py-1.5 rounded-md text-xs cursor-pointer transition ${
                  isSelected
                    ? "bg-orange-50 text-orange-700 font-semibold"
                    : "text-gray-700 hover:bg-gray-50"
                }`}
              >
                <input
                  type="radio"
                  name="experience-filter"
                  value={opt.value}
                  checked={isSelected}
                  onChange={() => setMinExperience(opt.value)}
                  className="w-4 h-4 accent-orange-500 cursor-pointer shrink-0"
                />
                <span>{opt.label}</span>
              </label>
            );
          })}
        </div>
      </div>

      {/* Direct Contact Toggle */}
      <div className="border-t border-gray-100 pt-5">
        <label className="flex items-center gap-2 text-xs font-medium text-gray-700 cursor-pointer">
          <input
            type="checkbox"
            checked={directContactOnly}
            onChange={(e) => setDirectContactOnly(e.target.checked)}
            className="rounded border-gray-300 text-orange-500 focus:ring-orange-500"
          />
          <span>Direct phone / WhatsApp listed</span>
        </label>
      </div>

      {activeFilterCount > 0 && (
        <div className="border-t border-gray-100 pt-4">
          <button
            type="button"
            onClick={resetFilters}
            className="w-full flex items-center justify-center gap-1.5 py-2 px-3 rounded-md border border-gray-300 text-xs font-semibold text-gray-700 hover:bg-gray-50 transition cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset All ({activeFilterCount})</span>
          </button>
        </div>
      )}
    </div>
  );

  return (
    
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Top Header & Search + Sort Bar */}
      <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4 mb-6">
        <div>
          <Link
            href="/"
            className="text-xs font-medium text-orange-500 hover:underline"
          >
            ← Back to Home
          </Link>
          <h1 className="text-3xl font-bold text-gray-900 mt-1">
            {selectedServiceLabel
              ? `Featured Ads — ${selectedServiceLabel}`
              : "Featured Ads"}
          </h1>
          {!loading && !errorMsg && (
            <p className="text-xs text-gray-500 mt-1">
              Showing {filteredAds.length} of {displayAds.length} ads
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Mobile Filters Button */}
          <button
            type="button"
            onClick={() => setMobileFiltersOpen(true)}
            className="lg:hidden inline-flex items-center gap-1.5 border border-gray-300 rounded-md px-3 py-2 text-sm font-medium text-gray-800 bg-white hover:bg-gray-50 cursor-pointer"
          >
            <SlidersHorizontal className="w-4 h-4 text-orange-500" />
            <span>Filters</span>
            {activeFilterCount > 0 && (
              <span className="ml-0.5 px-1.5 py-0.5 text-[11px] font-bold rounded-full bg-orange-500 text-white">
                {activeFilterCount}
              </span>
            )}
          </button>

          {/* Search Input */}
          <div className="relative flex-1 sm:flex-initial min-w-[220px]">
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              placeholder="Search mason, plumber, city..."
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

          {/* Sort */}
          <select
            aria-label="Sort ads"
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

      {/* Active Filter Chips */}
      {activeFilterCount > 0 && (
        <div className="flex flex-wrap items-center gap-2 mb-6">
          {selectedServiceLabel && (
            <button
              type="button"
              onClick={() => updateServiceSlug("all")}
              className="inline-flex items-center gap-1 bg-orange-50 text-orange-700 border border-orange-200 px-2.5 py-1 rounded-full text-xs font-medium cursor-pointer"
            >
              <span>Service: {selectedServiceLabel}</span>
              <X className="w-3 h-3" />
            </button>
          )}
          {searchTerm.trim() !== "" && (
            <button
              type="button"
              onClick={() => setSearchTerm("")}
              className="inline-flex items-center gap-1 bg-orange-50 text-orange-700 border border-orange-200 px-2.5 py-1 rounded-full text-xs font-medium cursor-pointer"
            >
              <span>Search: &ldquo;{searchTerm.trim()}&rdquo;</span>
              <X className="w-3 h-3" />
            </button>
          )}
          {selectedCategory !== "All" && (
            <button
              type="button"
              onClick={() => handleCategoryChange("All")}
              className="inline-flex items-center gap-1 bg-orange-50 text-orange-700 border border-orange-200 px-2.5 py-1 rounded-full text-xs font-medium cursor-pointer"
            >
              <span>Type: {selectedCategory}</span>
              <X className="w-3 h-3" />
            </button>
          )}
          {selectedSubCategory !== "All" && (
            <button
              type="button"
              onClick={() => setSelectedSubCategory("All")}
              className="inline-flex items-center gap-1 bg-orange-50 text-orange-700 border border-orange-200 px-2.5 py-1 rounded-full text-xs font-medium cursor-pointer"
            >
              <span>Trade: {selectedSubCategory}</span>
              <X className="w-3 h-3" />
            </button>
          )}
          {selectedDistrict !== "All" && (
            <button
              type="button"
              onClick={() => setSelectedDistrict("All")}
              className="inline-flex items-center gap-1 bg-orange-50 text-orange-700 border border-orange-200 px-2.5 py-1 rounded-full text-xs font-medium cursor-pointer"
            >
              <span>District: {selectedDistrict}</span>
              <X className="w-3 h-3" />
            </button>
          )}
          {(minRate.trim() !== "" || maxRate.trim() !== "") && (
            <button
              type="button"
              onClick={() => {
                setMinRate("");
                setMaxRate("");
              }}
              className="inline-flex items-center gap-1 bg-orange-50 text-orange-700 border border-orange-200 px-2.5 py-1 rounded-full text-xs font-medium cursor-pointer"
            >
              <span>
                Rate: {minRate || "0"} – {maxRate || "Any"} LKR
              </span>
              <X className="w-3 h-3" />
            </button>
          )}
          {minExperience !== "all" && (
            <button
              type="button"
              onClick={() => setMinExperience("all")}
              className="inline-flex items-center gap-1 bg-orange-50 text-orange-700 border border-orange-200 px-2.5 py-1 rounded-full text-xs font-medium cursor-pointer"
            >
              <span>Exp: {minExperience} yrs</span>
              <X className="w-3 h-3" />
            </button>
          )}
          {directContactOnly && (
            <button
              type="button"
              onClick={() => setDirectContactOnly(false)}
              className="inline-flex items-center gap-1 bg-orange-50 text-orange-700 border border-orange-200 px-2.5 py-1 rounded-full text-xs font-medium cursor-pointer"
            >
              <span>Direct Contact</span>
              <X className="w-3 h-3" />
            </button>
          )}
          <button
            type="button"
            onClick={resetFilters}
            className="text-xs font-semibold text-gray-500 hover:text-gray-800 ml-1 underline cursor-pointer"
          >
            Clear all
          </button>
        </div>
      )}

      {isUsingTemplateAds && (
        <div className="mb-6 px-4 py-2.5 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-800">
          Showing sample template listings while live ads are being populated.
        </div>
      )}

      {/* Main Layout: Left Sidebar (Desktop) + Results Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <aside className="hidden lg:block lg:col-span-3 bg-white rounded-xl border border-gray-200 p-5 sticky top-20 shadow-sm">
          <div className="flex items-center justify-between pb-3 mb-4 border-b border-gray-100">
            <span className="text-sm font-bold text-gray-900 flex items-center gap-1.5">
              <SlidersHorizontal className="w-4 h-4 text-orange-500" />
              Filter Ads
            </span>
            {activeFilterCount > 0 && (
              <span className="text-[11px] font-semibold text-orange-600">
                {activeFilterCount} active
              </span>
            )}
          </div>
          {filterSidebarContent}
        </aside>

        <section className="lg:col-span-9">
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
              {Array.from({ length: 6 }).map((_, i) => (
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
          ) : filteredAds.length === 0 ? (
            <div className="text-center py-14 bg-white rounded-xl border border-gray-200 px-4">
              <p className="text-gray-600 font-medium mb-2">
                No featured ads match your current filters.
              </p>
              <p className="text-xs text-gray-400 mb-4">
                Try widening your LKR price range or clearing a district or
                service filter.
              </p>
              {activeFilterCount > 0 && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-orange-500 hover:underline cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset all filters</span>
                </button>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
              {filteredAds.map((ad) => (
                <div
                  key={ad.id}
                  className="bg-white rounded-xl shadow-md border border-gray-100 overflow-hidden flex flex-col hover:shadow-lg transition-shadow"
                >
                  <Link
                    href={`/ads/${ad.id}`}
                    className="group flex-1 flex flex-col"
                  >
                    <div className="relative overflow-hidden">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={getAdCoverImage(ad)}
                        alt={ad.title}
                        className="w-full h-48 object-cover group-hover:scale-[1.02] transition-transform duration-200"
                        onError={(e) => {
                          e.currentTarget.src = FALLBACK_AD_IMAGE;
                        }}
                      />
                      <span className="absolute top-2 left-2 bg-orange-500 text-white text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded">
                        {ad.category}
                      </span>
                    </div>

                    <div className="p-4 pb-0 flex-1 flex flex-col">
                      <h2 className="text-lg font-bold text-gray-900 group-hover:text-orange-600 transition-colors line-clamp-1">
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
                    </div>
                  </Link>

                  <div className="p-4 pt-0 grid grid-cols-2 gap-2.5">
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
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Mobile Filter Drawer */}
      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/40"
            onClick={() => setMobileFiltersOpen(false)}
          />
          <div className="relative ml-auto w-full max-w-xs bg-white h-full overflow-y-auto p-5 shadow-xl">
            <div className="flex items-center justify-between pb-3 mb-4 border-b border-gray-200">
              <span className="text-base font-bold text-gray-900">Filters</span>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                aria-label="Close filters"
                className="p-1 text-gray-500 hover:text-gray-800 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            {filterSidebarContent}
            <div className="mt-6 pt-4 border-t border-gray-200">
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                className="w-full py-2.5 rounded-md bg-orange-500 hover:bg-orange-600 text-white text-sm font-semibold transition cursor-pointer"
              >
                Show {filteredAds.length} Results
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}

export default function FeaturedAdsPage() {
  return (
    <Suspense
      fallback={
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 text-sm text-gray-500">
          Loading featured ads...
        </main>
      }
    >
      <FeaturedAdsContent />
    </Suspense>
  );
}
