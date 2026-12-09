"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabaseClient";

interface Ad {
  id: string;
  title: string;
  location: string;
  price: string;
  imageUrl: string;
  phone: string;
}

interface UserProfile {
  firstName: string;
  fullName: string;
  location: string;
  email: string;
  avatarUrl: string;
}

const initialUser: UserProfile = {
  firstName: "Hasitha",
  fullName: "Hasitha Udesh",
  location: "Badulla, Sri Lanka",
  email: "ratemaster@gmail.com",
  avatarUrl:
    "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=300&h=300&fit=crop",
};

const sampleAds: Ad[] = [
  {
    id: "1",
    title: "Masons",
    location: "Badulla, Uva province",
    price: "Rs 3000.00 Day",
    imageUrl:
      "https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=300&h=300&fit=crop",
    phone: "+94771234567",
  },
  {
    id: "2",
    title: "Masons",
    location: "Badulla, Uva province",
    price: "Rs 3000.00 Day",
    imageUrl:
      "https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=300&h=300&fit=crop",
    phone: "+94771234567",
  },
];

export default function UserProfilePage() {
  // 1. Use state to manage user profile data and edit mode
  const [user, setUser] = useState<UserProfile>(initialUser);
  const [isEditing, setIsEditing] = useState(false);
  const router = useRouter();

  // store form data separately to avoid mutating the original user state while editing
  const [formData, setFormData] = useState<UserProfile>(initialUser);

  const handleEditClick = () => {
    setFormData(user); // load current user data into formData when entering edit mode
    setIsEditing(true);
  };

  const handleCancel = () => {
    setIsEditing(false); // leave edit mode without saving changes
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault(); //Prevent refresh the Page 
    
    const firstWord = formData.fullName.trim().split(" ")[0] || formData.firstName;
    setUser({ ...formData, firstName: firstWord });
    setIsEditing(false);
  };

  // Profile photo - preview 
  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const previewUrl = URL.createObjectURL(file);
      setFormData({ ...formData, avatarUrl: previewUrl });
    }
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  };

  return (
    <main className="max-w-5xl mx-auto px-4 py-8">
      {/* Welcome Greeting */}
      <h1 className="text-xl font-semibold text-gray-900 mb-6">
        Welcome {user.firstName}
      </h1>

      {/* Profile Header Section */}
      {isEditing ? (
        /* --- EDIT MODE --- */
        <form
          onSubmit={handleSave}
          className="max-w-md mx-auto bg-white border border-gray-300 rounded-2xl p-6 mb-10 shadow-sm"
        >
          <h2 className="text-lg font-bold text-gray-900 text-center mb-4">
            Edit Profile
          </h2>

          {/* Avatar Upload & Preview */}
          <div className="flex flex-col items-center mb-4">
            <img
              src={formData.avatarUrl}
              alt="Preview"
              className="w-24 h-24 rounded-full object-cover border border-gray-300 mb-2"
            />
            <label className="text-xs font-medium text-orange-600 hover:underline cursor-pointer">
              Change Photo
              <input
                type="file"
                accept="image/*"
                onChange={handleImageChange}
                className="hidden"
              />
            </label>
          </div>

          <div className="space-y-3">
            <div>
              <label className="block text-xs font-medium text-black mb-1">
                Full Name
              </label>
              <input
                type="text"
                value={formData.fullName}
                onChange={(e) =>
                  setFormData({ ...formData, fullName: e.target.value })
                }
                required
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-black mb-1">
                Location
              </label>
              <input
                type="text"
                value={formData.location}
                onChange={(e) =>
                  setFormData({ ...formData, location: e.target.value })
                }
                required
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-black mb-1">
                Email
              </label>
              <input
                type="email"
                value={formData.email}
                onChange={(e) =>
                  setFormData({ ...formData, email: e.target.value })
                }
                required
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          <div className="flex gap-3 mt-6">
            <button
              type="button"
              onClick={handleCancel}
              className="flex-1 border border-gray-300 text-gray-700 text-sm font-medium py-2 rounded-lg hover:bg-gray-50 transition cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 bg-orange-500 hover:bg-orange-600 text-white text-sm font-medium py-2 rounded-lg transition cursor-pointer"
            >
              Save Changes
            </button>
          </div>
        </form>
      ) : (
        /* --- VIEW MODE: Normal Profile  --- */
        <div className="flex flex-col items-center text-center mb-10">
          <img
            src={user.avatarUrl}
            alt={user.fullName}
            className="w-28 h-28 rounded-full object-cover border border-gray-300 mb-3"
          />
          <h2 className="text-lg font-bold text-black">{user.fullName}</h2>
          <p className="text-sm text-gray-600">{user.location}</p>
          <p className="text-sm text-gray-600 mb-4">{user.email}</p>

          <div className="flex items-center gap-3">
            <button
              onClick={handleEditClick}
              className="border border-orange-500 text-orange-500 hover:bg-orange-50 text-sm font-medium px-6 py-2 rounded-lg transition cursor-pointer"
            >
              Edit Profile
            </button>
            <button
              onClick={handleSignOut}
              className="bg-orange-500 hover:bg-orange-600 text-white text-sm font-medium px-8 py-2 rounded-lg transition cursor-pointer"
            >
              Sign Out
            </button>
          </div>
        </div>
      )}

      {/* Active Ads Section */}
      <section className="bg-gray-200/80 rounded-2xl p-6">
        <h3 className="text-lg font-bold text-gray-900 mb-4">Active Ads</h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {sampleAds.map((ad) => (
            <div
              key={ad.id}
              className="bg-white rounded-xl p-3 shadow-sm flex items-center gap-4"
            >
              <img
                src={ad.imageUrl}
                alt={ad.title}
                className="w-24 h-24 rounded-lg object-cover shrink-0"
              />

              <div className="flex-1 min-w-0">
                <h4 className="font-bold text-gray-900 text-base">
                  {ad.title}
                </h4>
                <p className="text-xs text-gray-500">{ad.location}</p>
                <p className="text-sm font-semibold text-gray-800 mt-1 mb-3">
                  {ad.price}
                </p>

                <div className="flex items-center gap-2">
                  <a
                    href={`tel:${ad.phone}`}
                    className="flex-1 text-center bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium py-1.5 rounded-full transition"
                  >
                    Call Now
                  </a>
                  <a
                    href={`https://wa.me/${ad.phone.replace("+", "")}`}
                    target="_blank"
                    rel="noreferrer"
                    className="flex-1 text-center bg-green-500 hover:bg-green-600 text-white text-xs font-medium py-1.5 rounded-full transition"
                  >
                    WhatsApp
                  </a>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}