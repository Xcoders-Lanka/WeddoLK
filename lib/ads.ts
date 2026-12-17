// Shared types & helpers for ads created on the /post-ad page.
import { supabase } from '@/lib/supabaseClient';

export type AdCategory = 'Labor' | 'Services';

// Mirrors the columns inserted by app/post-ad/page.tsx
export interface Ad {
  id: string;
  user_id: string;
  category: AdCategory;
  sub_category: string;
  title: string;
  description: string;
  daily_rate: number | null;
  experience_years: number | null;
  district: string;
  city: string;
  address: string;
  phone: string;
  whatsapp: string;
  image_urls: string[] | null;
  status: string;
  created_at: string;
}

// Single source of truth for trades/specialties.
// Used by the post-ad form (saved to ads.sub_category) AND the featured-ads filter,
// so the filter values always match what is stored in the database.
export const SUB_CATEGORIES: Record<AdCategory, string[]> = {
  Labor: [
    'Masonry (බාස් / පෙදරේරු)',
    'Plumbing (ජලනල කාර්මික)',
    'Electrical (විදුලි කාර්මික)',
    'Carpentry (වඩු කාර්මික)',
    'Painting & Finishing (පින්තාරු)',
    'Tile & Flooring',
    'Welding & Steel Work',
    'General Helper / Laborer',
  ],
  Services: [
    'House Construction & Contracting',
    'Architectural & Building Plans',
    'Roofing & Ceiling Solutions',
    'CCTV & Security Systems',
    'Solar Panel Installation',
    'Landscaping & Gardening',
    'Heavy Machinery / Equipment Rental',
    'Web & Graphic Design',
  ],
};

// Ads are inserted as 'pending' and become public once an admin
// verifies the payment slip and sets status = 'active'.
export const PUBLIC_AD_STATUSES = ['active'];

// Public columns only (never expose payment_slip_url to visitors).
const PUBLIC_AD_COLUMNS =
  'id, user_id, category, sub_category, title, description, daily_rate, experience_years, district, city, address, phone, whatsapp, image_urls, status, created_at';

export const FALLBACK_AD_IMAGE =
  'https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&q=80&w=600';

export async function fetchPublicAds(limit?: number): Promise<Ad[]> {
  let query = supabase
    .from('ads')
    .select(PUBLIC_AD_COLUMNS)
    .in('status', PUBLIC_AD_STATUSES)
    .order('created_at', { ascending: false });

  if (limit) query = query.limit(limit);

  const { data, error } = await query;
  if (error) throw error;
  return (data ?? []) as Ad[];
}

export function getAdCoverImage(ad: Pick<Ad, 'image_urls'>): string {
  return ad.image_urls?.[0] || FALLBACK_AD_IMAGE;
}

export function formatDailyRate(rate: number | null): string {
  if (rate === null || rate === undefined) return 'Price on request';
  return `Rs. ${Number(rate).toLocaleString('en-LK', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })} / Day`;
}

// Converts Sri Lankan numbers (071XXXXXXX, +9471XXXXXXX, 71XXXXXXX) to 9471XXXXXXX
export function toInternationalLK(phone: string): string {
  const digits = (phone || '').replace(/\D/g, '');
  if (digits.startsWith('94')) return digits;
  if (digits.startsWith('0')) return `94${digits.slice(1)}`;
  return `94${digits}`;
}

export function getWhatsAppLink(ad: Pick<Ad, 'whatsapp' | 'phone' | 'title'>): string {
  const number = toInternationalLK(ad.whatsapp || ad.phone);
  const text = encodeURIComponent(
    `Hi, I am contacting you regarding your "${ad.title}" ad on Weddo.LK`
  );
  return `https://wa.me/${number}?text=${text}`;
}

export function getCallLink(ad: Pick<Ad, 'phone'>): string {
  return `tel:+${toInternationalLK(ad.phone)}`;
}

export const TEMPLATE_ADS = [
  {
    id: "template-1",
    title: "Experienced Mason",
    category: "Labor" as AdCategory,
    sub_category: "Masonry (බාස් / පෙදරේරු)",
    experience_years: 8,
    daily_rate: 3000,
    city: "Badulla",
    district: "Badulla",
    description:
      "Skilled in brickwork, plastering, tiling, and residential house construction.",
    phone: "+94771234567",
    whatsapp: "+94771234567",
    image_url:
      "https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=600&h=400&fit=crop",
    image_urls: [
      "https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=600&h=400&fit=crop",
    ],
  },
  {
    id: "template-2",
    title: "Certified Electrician",
    category: "Labor" as AdCategory,
    sub_category: "Electrical (විදුලි කාර්මික)",
    experience_years: 6,
    daily_rate: 3500,
    city: "Nugegoda",
    district: "Colombo",
    description:
      "House wiring, distribution board setup, fault finding, and solar inverter wiring.",
    phone: "+94771234567",
    whatsapp: "+94771234567",
    image_url:
      "https://images.unsplash.com/photo-1621905251189-08b45d6a269e?w=600&h=400&fit=crop",
    image_urls: [
      "https://images.unsplash.com/photo-1621905251189-08b45d6a269e?w=600&h=400&fit=crop",
    ],
  },
  {
    id: "template-3",
    title: "Plumbing & Pipe Fitting",
    category: "Labor" as AdCategory,
    sub_category: "Plumbing (ජලනල කාර්මික)",
    experience_years: 5,
    daily_rate: 2800,
    city: "Peradeniya",
    district: "Kandy",
    description:
      "Bathroom fittings, water tank installation, drainage, and leak repairs.",
    phone: "+94771234567",
    whatsapp: "+94771234567",
    image_url:
      "https://images.unsplash.com/photo-1581578731548-c6464f3c3086?w=600&h=400&fit=crop",
    image_urls: [
      "https://images.unsplash.com/photo-1581578731548-c6464f3c3086?w=600&h=400&fit=crop",
    ],
  },
  {
    id: "template-4",
    title: "Roofing & Wood Carpenter",
    category: "Labor" as AdCategory,
    sub_category: "Carpentry (වඩු කාර්මික)",
    experience_years: 10,
    daily_rate: 3200,
    city: "Karapitiya",
    district: "Galle",
    description:
      "Roof timber framing, door/window frames, ceiling work, and custom woodwork.",
    phone: "+94771234567",
    whatsapp: "+94771234567",
    image_url:
      "https://images.unsplash.com/photo-1503387762-592deb58ef4e?w=600&h=400&fit=crop",
    image_urls: [
      "https://images.unsplash.com/photo-1503387762-592deb58ef4e?w=600&h=400&fit=crop",
    ],
  },
] as unknown as Ad[];