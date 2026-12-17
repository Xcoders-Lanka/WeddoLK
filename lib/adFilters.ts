import type { Ad, AdCategory } from "@/lib/ads";

export type CategoryFilter = "All" | AdCategory;
export type SortOption = "newest" | "price-low" | "price-high";
export type ExperienceFilter = "all" | "1+" | "3+" | "5+";

export interface ServiceSlugRule {
  slug: string;
  label: string;
  keywords: string[];
  adCategory?: AdCategory;
}

export const SERVICE_CATEGORY_OPTIONS: ServiceSlugRule[] = [
  {
    slug: "mason",
    label: "Masonry Work",
    keywords: ["mason", "masonry", "brick", "tile", "tiling", "concrete"],
  },
  {
    slug: "painters",
    label: "Painters",
    keywords: ["paint", "painter", "painting"],
  },
  {
    slug: "electrician",
    label: "Electricians",
    keywords: ["electric", "electrician", "electrical", "wiring"],
  },
  {
    slug: "carpentry",
    label: "Carpentry",
    keywords: ["carpenter", "carpentry", "wood", "furniture", "roofing"],
  },
  {
    slug: "plumbing",
    label: "Plumbing",
    keywords: ["plumb", "plumber", "plumbing", "pipe"],
  },
  {
    slug: "other-services",
    label: "Other Services",
    keywords: [],
    adCategory: "Services",
  },
];

const SERVICE_SLUG_MAP = Object.fromEntries(
  SERVICE_CATEGORY_OPTIONS.map((opt) => [opt.slug, opt])
);

const PRIMARY_TRADE_KEYWORDS = SERVICE_CATEGORY_OPTIONS.filter(
  (opt) => opt.slug !== "other-services"
).flatMap((opt) => opt.keywords);

export function getServiceCategoryLabel(rawSlug: string): string {
  const slug = rawSlug.trim().toLowerCase();
  if (!slug || slug === "all") return "All Services";
  if (slug === "labor") return "Labor";
  if (slug === "services") return "Services";
  return SERVICE_SLUG_MAP[slug]?.label || rawSlug;
}

export function matchesCategoryQuery(ad: Ad, rawSlug: string): boolean {
  const slug = rawSlug.trim().toLowerCase();
  if (!slug || slug === "all") return true;

  if (slug === "labor") return ad.category?.toLowerCase() === "labor";
  if (slug === "services") return ad.category?.toLowerCase() === "services";

  const rule = SERVICE_SLUG_MAP[slug];
  const haystack = [ad.sub_category, ad.title, ad.description]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();

  if (!rule) {
    return `${ad.category ?? ""} ${haystack}`.toLowerCase().includes(slug);
  }

  if (slug === "other-services") {
    if (ad.category === "Services") return true;
    return !PRIMARY_TRADE_KEYWORDS.some((kw) => haystack.includes(kw));
  }

  return rule.keywords.some((kw) => haystack.includes(kw));
}

export interface AdFilterState {
  serviceSlug: string;
  searchTerm: string;
  category: CategoryFilter;
  subCategory: string;
  district: string;
  minRate: string;
  maxRate: string;
  minExperience: ExperienceFilter;
  directContactOnly: boolean;
  sortBy: SortOption;
}

export const DEFAULT_AD_FILTERS: AdFilterState = {
  serviceSlug: "all",
  searchTerm: "",
  category: "All",
  subCategory: "All",
  district: "All",
  minRate: "",
  maxRate: "",
  minExperience: "all",
  directContactOnly: false,
  sortBy: "newest",
};

export function filterAndSortAds(ads: Ad[], filters: AdFilterState): Ad[] {
  const term = filters.searchTerm.trim().toLowerCase();
  const parsedMin = filters.minRate.trim() !== "" ? Number(filters.minRate) : null;
  const parsedMax = filters.maxRate.trim() !== "" ? Number(filters.maxRate) : null;
  const expThreshold =
    filters.minExperience === "1+"
      ? 1
      : filters.minExperience === "3+"
      ? 3
      : filters.minExperience === "5+"
      ? 5
      : 0;

  const filtered = ads.filter((ad) => {
    const rate = Number(ad.daily_rate) || 0;
    const exp = Number(ad.experience_years) || 0;
    const contactRecord = ad as Ad & {
      whatsapp_number?: string | null;
      phone_number?: string | null;
    };
    const hasDirectContact = Boolean(
      ad.whatsapp ||
        ad.phone ||
        contactRecord.whatsapp_number ||
        contactRecord.phone_number
    );

    const matchesServiceSlug = matchesCategoryQuery(ad, filters.serviceSlug);
    const matchesCategory =
      filters.category === "All" || ad.category === filters.category;
    const matchesSubCategory =
      filters.subCategory === "All" || ad.sub_category === filters.subCategory;
    const matchesDistrict =
      filters.district === "All" || ad.district === filters.district;
    const matchesMinRate =
      parsedMin === null || Number.isNaN(parsedMin) || rate >= parsedMin;
    const matchesMaxRate =
      parsedMax === null || Number.isNaN(parsedMax) || rate <= parsedMax;
    const matchesExp = expThreshold === 0 || exp >= expThreshold;
    const matchesContact = !filters.directContactOnly || hasDirectContact;
    const matchesSearch =
      !term ||
      [ad.title, ad.description, ad.sub_category, ad.city, ad.district]
        .filter(Boolean)
        .some((field) => field.toLowerCase().includes(term));

    return (
      matchesServiceSlug &&
      matchesCategory &&
      matchesSubCategory &&
      matchesDistrict &&
      matchesMinRate &&
      matchesMaxRate &&
      matchesExp &&
      matchesContact &&
      matchesSearch
    );
  });

  if (filters.sortBy === "price-low") {
    return [...filtered].sort(
      (a, b) => (Number(a.daily_rate) || 0) - (Number(b.daily_rate) || 0)
    );
  }

  if (filters.sortBy === "price-high") {
    return [...filtered].sort(
      (a, b) => (Number(b.daily_rate) || 0) - (Number(a.daily_rate) || 0)
    );
  }

  return filtered;
}

export function countActiveFilters(filters: AdFilterState): number {
  let count = 0;
  if (filters.serviceSlug && filters.serviceSlug !== "all") count += 1;
  if (filters.searchTerm.trim() !== "") count += 1;
  if (filters.category !== "All") count += 1;
  if (filters.subCategory !== "All") count += 1;
  if (filters.district !== "All") count += 1;
  if (filters.minRate.trim() !== "" || filters.maxRate.trim() !== "") count += 1;
  if (filters.minExperience !== "all") count += 1;
  if (filters.directContactOnly) count += 1;
  return count;
}