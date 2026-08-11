// src/app/page.tsx
import HeroSection from '@/components/HeroSection';
import ServicesSection from '@/components/ServicesSection';
import FeaturedAdsSection from '@/components/FeaturedAdsSection';

export default function HomePage() {
  return (
    <main className="min-h-screen">
      {/* Hero Section */}
      <HeroSection />
      <ServicesSection />
      <FeaturedAdsSection />

      {/* Next sections will come here: Featured Ads & Services */}
    </main>
  );
}