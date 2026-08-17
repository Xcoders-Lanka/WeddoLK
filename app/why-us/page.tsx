// src/app/why-us/page.tsx
'use client';

import { ShieldCheck, Clock, Users, Award, Headphones, CheckCircle2 } from 'lucide-react';

export default function WhyUsPage() {
  const features = [
    {
      icon: ShieldCheck,
      title: '100% Trusted Professionals',
      description: 'Every worker and service provider on Weddo.LK goes through background verification and manual approval to ensure safety and reliability.',
    },
    {
      icon: Clock,
      title: 'Fast & Easy Hiring',
      description: 'Find masons, electricians, painters, and carpenters instantly. Contact them directly via WhatsApp or Phone call with zero middlemen.',
    },
    {
      icon: Users,
      title: 'Island-Wide Network',
      description: 'Connect with skilled workers and local service businesses across all districts in Sri Lanka, right from your location.',
    },
    {
      icon: Award,
      title: 'Verified Pricing & Daily Rates',
      description: 'Transparent daily rates and clear service descriptions help you plan your construction or home project budget accurately.',
    },
    {
      icon: Headphones,
      title: 'Dedicated Support',
      description: 'Our community support team is always ready to assist both clients and service providers with any inquiries or issues.',
    },
    {
      icon: CheckCircle2,
      title: 'Verified Ad Approvals',
      description: 'All posted service advertisements are reviewed and approved by administrators to maintain high platform quality and prevent spam.',
    },
  ];

  return (
    <div className="min-h-screen bg-white py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        
        {/* Page Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h1 className="text-3xl sm:text-4xl font-extrabold text-gray-900 tracking-tight">
            Why Choose <span className="text-orange-500">Weddo.LK</span>?
          </h1>
          <p className="mt-4 text-base sm:text-lg text-gray-600 leading-relaxed">
            Sri Lanka&apos;s most trusted construction and skilled worker marketplace. We bridge the gap between clients looking for expert craftsmanship and reliable professionals.
          </p>
        </div>

        {/* Features Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-16">
          {features.map((item, index) => {
            const IconComponent = item.icon;
            return (
              <div
                key={index}
                className="bg-gray-50 border border-gray-100 p-8 rounded-xl shadow-sm hover:shadow-md hover:border-orange-200 transition duration-300 flex flex-col items-start"
              >
                <div className="p-3 bg-orange-100 text-orange-600 rounded-lg mb-4">
                  <IconComponent className="w-7 h-7" />
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">
                  {item.title}
                </h3>
                <p className="text-sm text-gray-600 leading-relaxed">
                  {item.description}
                </p>
              </div>
            );
          })}
        </div>

        {/* Call to Action Banner */}
        <div className="bg-gray-900 text-white rounded-2xl p-8 sm:p-12 text-center relative overflow-hidden shadow-xl">
          <div className="relative z-10 max-w-2xl mx-auto">
            <h2 className="text-2xl sm:text-3xl font-extrabold mb-4">
              Ready to grow your business or find trusted workers?
            </h2>
            <p className="text-gray-300 text-sm sm:text-base mb-8">
              Join thousands of satisfied clients and professionals across Sri Lanka today.
            </p>
            <div className="flex flex-col sm:flex-row justify-center gap-4">
              <a
                href="/post-ad"
                className="bg-orange-500 hover:bg-orange-600 text-white font-semibold px-8 py-3 rounded-md transition shadow"
              >
                Post Your Ad Now
              </a>
              <a
                href="../page.tsx"
                className="bg-transparent hover:bg-white/10 text-white border border-white/30 font-semibold px-8 py-3 rounded-md transition"
              >
                Browse Services
              </a>
            </div>
          </div>
        </div>
        

      </div>
      {/* Xcoders Information Card Section (Added without changing existing footer layout UI elements) */}
        <div className="mt-10 p-6 bg-gray-50 border border-gray-200 rounded-xl shadow-sm">
          <div className="max-w-3xl mx-auto text-center space-y-2">
            <h4 className="text-base font-bold text-gray-900">
              About Xcoders
            </h4>
            <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">
              Xcoders is a software and technology solutions entity specializing in scalable digital platforms, web systems, and custom applications. We focus on building secure, user-friendly architectures that drive real-world impact.
            </p>
            <p className="text-xs font-semibold text-orange-600 pt-1">
              Creators and maintainers of digital infrastructure and technology platforms.
            </p>
          </div>
        </div>
      
      
    </div>
  );
}