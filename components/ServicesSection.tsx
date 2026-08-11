// src/components/ServicesSection.tsx
'use client';

import Link from 'next/link';
import { 
  Wrench, 
  Paintbrush, 
  Zap, 
  Hammer, 
  
} from 'lucide-react';

// Define the service categories list
const categories = [
  {
    id: 'mason',
    title: 'Masonry Work',
    description: 'Skilled masons for house building, tiling, concrete, and brickwork.',
    icon: Hammer,
    bgColor: 'bg-orange-50 text-orange-600 border-orange-200',
  },
  {
    id: 'painters',
    title: 'Painters',
    description: 'Professional interior and exterior house painting services.',
    icon: Paintbrush,
    bgColor: 'bg-blue-50 text-blue-600 border-blue-200',
  },
  {
    id: 'electrician',
    title: 'Electricians',
    description: 'Certified electricians for wiring, repairs, and installations.',
    icon: Zap,
    bgColor: 'bg-yellow-50 text-yellow-600 border-yellow-200',
  },
  {
    id: 'carpentry',
    title: 'Carpentry',
    description: 'Expert carpenters for furniture, doors, roofing, and woodcraft.',
    icon: Wrench,
    bgColor: 'bg-emerald-50 text-emerald-600 border-emerald-200',
  },
  {
    id: 'plumbing',
    title: 'Plumbing',
    description: 'Professional plumbing services for residential and commercial properties.',
    icon: Hammer,
    bgColor: 'bg-pink-50 text-pink-600 border-pink-200',
  },
  {
    id: 'other-services',
    title: 'Other Services',
    description: 'A variety of other services to meet your needs.',
    icon: Wrench, 
    bgColor: 'bg-purple-50 text-purple-600 border-purple-200',
  },
];

export default function ServicesSection() {
  return (
    <section id="services" className="py-16 bg-white border-b border-gray-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="text-center mb-12">
          <h2 className="text-3xl font-extrabold text-gray-900 tracking-tight">
            Browse Workers by Category
          </h2>
          <p className="mt-2 text-base text-gray-500">
            Select a service category to find trusted professionals in Sri Lanka
          </p>
        </div>

        {/* Categories Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {categories.map((cat) => {
            const IconComponent = cat.icon;
            return (
              <Link
                key={cat.id}
                href={`/?category=${cat.id}`}
                className="group p-6 bg-white rounded-xl border border-gray-200 hover:border-orange-500 hover:shadow-xl transition-all duration-300 flex flex-col items-center text-center"
              >
                {/* Category Icon */}
                <div className={`p-4 rounded-full border mb-4 ${cat.bgColor} group-hover:scale-110 transition-transform duration-300`}>
                  <IconComponent className="w-8 h-8" />
                </div>

                {/* Category Title */}
                <h3 className="text-xl font-bold text-gray-900 group-hover:text-orange-600 transition-colors">
                  {cat.title}
                </h3>

                {/* Category Description */}
                <p className="mt-2 text-sm text-gray-500 leading-relaxed">
                  {cat.description}
                </p>
              </Link>
            );
          })}
        </div>

      </div>
    </section>
  );
}