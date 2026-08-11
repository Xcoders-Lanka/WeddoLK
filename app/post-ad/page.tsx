// src/app/post-ad/page.tsx
'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabaseClient';
import { useRouter } from 'next/navigation';

export default function PostAdPage() {
  const router = useRouter();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [dailyRate, setDailyRate] = useState('');
  const [district, setDistrict] = useState('');
  const [whatsappNumber, setWhatsappNumber] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [user, setUser] = useState<any>(null);

  // Verify authentication state when component mounts
  useEffect(() => {
    const checkUser = async () => {
      const { data } = await supabase.auth.getUser();
      if (!data.user) {
        router.push('/login'); // Redirect to login if user is unauthenticated
      } else {
        setUser(data.user);
      }
    };
    checkUser();
  }, [router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setLoading(true);

    // Insert new ad entry linked to authenticated user ID
    const { error } = await supabase.from('ads').insert([
      {
        user_id: user.id,
        title,
        description,
        daily_rate: parseFloat(dailyRate),
        district,
        whatsapp_number: whatsappNumber,
        image_url: imageUrl || 'https://via.placeholder.com/300x200?text=Weddo.LK+Service',
        status: 'active',
      },
    ]);

    setLoading(false);

    if (error) {
      alert('Error creating ad: ' + error.message);
    } else {
      alert('Ad posted successfully!');
      router.push('/');
    }
  };

  return (
    <div className="max-w-xl mx-auto my-12 p-6 bg-white rounded-lg shadow-md border">
      <h2 className="text-2xl font-bold mb-6 text-gray-800">Post a New Service Ad</h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700">Service Title</label>
          <input
            type="text"
            required
            placeholder="e.g. Skilled Mason for House Construction"
            className="w-full mt-1 p-2 border rounded-md"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">Daily Rate (LKR)</label>
          <input
            type="number"
            required
            placeholder="e.g. 3500"
            className="w-full mt-1 p-2 border rounded-md"
            value={dailyRate}
            onChange={(e) => setDailyRate(e.target.value)}
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">District / Location</label>
          <input
            type="text"
            required
            placeholder="e.g. Colombo / Gampaha"
            className="w-full mt-1 p-2 border rounded-md"
            value={district}
            onChange={(e) => setDistrict(e.target.value)}
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">WhatsApp Contact Number</label>
          <input
            type="text"
            required
            placeholder="e.g. 94771234567"
            className="w-full mt-1 p-2 border rounded-md"
            value={whatsappNumber}
            onChange={(e) => setWhatsappNumber(e.target.value)}
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">Image URL (Work Portfolio Photo)</label>
          <input
            type="url"
            placeholder="https://example.com/photo.jpg"
            className="w-full mt-1 p-2 border rounded-md"
            value={imageUrl}
            onChange={(e) => setImageUrl(e.target.value)}
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">Service Description</label>
          <textarea
            rows={4}
            required
            placeholder="Describe your skill and work experience..."
            className="w-full mt-1 p-2 border rounded-md"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="w-full py-2 bg-orange-500 text-white font-semibold rounded-md hover:bg-orange-600 transition"
        >
          {loading ? 'Publishing Ad...' : 'Publish Service Ad'}
        </button>
      </form>
    </div>
  );
}