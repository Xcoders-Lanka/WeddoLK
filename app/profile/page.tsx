"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabaseClient";
import {
  type Ad,
  TEMPLATE_ADS,
  formatDailyRate,
  getAdCoverImage,
  getCallLink,
  getWhatsAppLink,
  FALLBACK_AD_IMAGE,
} from "@/lib/ads";

interface UserProfile {
  firstName: string;
  fullName: string;
  location: string;
  email: string;
  avatarUrl: string;
}

const defaultAvatar =
  "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=300&h=300&fit=crop";

export default function UserProfilePage() {
  const router = useRouter();

  const [userId, setUserId] = useState<string | null>(null);
  const [user, setUser] = useState<UserProfile>({
    firstName: "",
    fullName: "",
    location: "",
    email: "",
    avatarUrl: defaultAvatar,
  });
  const [ads, setAds] = useState<Ad[]>([]);
  const [loading, setLoading] = useState(true);

  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState<UserProfile>(user);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const fetchCustomerProfile = async () => {
      setLoading(true);

      const {
        data: { user: authUser },
      } = await supabase.auth.getUser();

      if (!authUser) {
        router.push("/login");
        return;
      }

      setUserId(authUser.id);

      // Registration පිටුවෙන් save කරපු customer දත්ත fetch කිරීම
      const { data: profileData } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", authUser.id)
        .single();

      const fullName =
        profileData?.full_name ||
        [profileData?.first_name, profileData?.last_name]
          .filter(Boolean)
          .join(" ") ||
        authUser.user_metadata?.full_name ||
        [
          authUser.user_metadata?.first_name,
          authUser.user_metadata?.last_name,
        ]
          .filter(Boolean)
          .join(" ") ||
        "User";

      const location =
        profileData?.location ||
        [profileData?.city, profileData?.district]
          .filter(Boolean)
          .join(", ") ||
        "";

      const loadedUser: UserProfile = {
        firstName: fullName.split(" ")[0] || "User",
        fullName,
        location,
        email: profileData?.email || authUser.email || "",
        avatarUrl: profileData?.avatar_url || defaultAvatar,
      };

      setUser(loadedUser);
      setFormData(loadedUser);

      // Login වුණු customer ගේ Active Ads fetch කිරීම
      const { data: adsData } = await supabase
        .from("ads")
        .select("*")
        .eq("user_id", authUser.id)
        .order("created_at", { ascending: false });

      if (adsData) {
        setAds(adsData as Ad[]);
      }

      setLoading(false);
    };

    fetchCustomerProfile();
  }, [router]);

  const handleEditClick = () => {
    setFormData(user);
    setIsEditing(true);
  };

  const handleCancel = () => {
    setIsEditing(false);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userId) return;

    setSaving(true);

    const nameParts = formData.fullName.trim().split(" ");
    const firstWord = nameParts[0] || formData.firstName;
    const lastWords = nameParts.slice(1).join(" ");

    const { error } = await supabase
      .from("profiles")
      .update({
        first_name: firstWord,
        last_name: lastWords,
        location: formData.location,
        email: formData.email,
      })
      .eq("id", userId);

    if (error) {
      alert("Error updating profile: " + error.message);
    } else {
      setUser({ ...formData, firstName: firstWord });
      setIsEditing(false);
    }

    setSaving(false);
  };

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

  if (loading) {
    return (
      <main className="max-w-5xl mx-auto px-4 py-16 text-center text-gray-500">
        Loading profile...
      </main>
    );
  }

  // Show TEMPLATE_ADS when user has no active ads
  const displayAds = ads.length > 0 ? ads : TEMPLATE_ADS.slice(0, 4);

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
              disabled={saving}
              className="flex-1 bg-orange-500 hover:bg-orange-600 text-white text-sm font-medium py-2 rounded-lg transition cursor-pointer disabled:opacity-50"
            >
              {saving ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </form>
      ) : (
        /* --- VIEW MODE --- */
        <div className="flex flex-col items-center text-center mb-10">
          <img
            src={user.avatarUrl}
            alt={user.fullName}
            className="w-28 h-28 rounded-full object-cover border border-gray-300 mb-3"
          />
          <h2 className="text-lg font-bold text-black">{user.fullName}</h2>
          {user.location && (
            <p className="text-sm text-gray-600">{user.location}</p>
          )}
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
          {displayAds.map((ad) => (
            <div
              key={ad.id}
              className="bg-white rounded-xl p-3 shadow-sm flex items-center gap-4"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={getAdCoverImage(ad)}
                alt={ad.title}
                onError={(e) => {
                  e.currentTarget.src = FALLBACK_AD_IMAGE;
                }}
                className="w-24 h-24 rounded-lg object-cover shrink-0"
              />

              <div className="flex-1 min-w-0">
                <h4 className="font-bold text-gray-900 text-base truncate">
                  {ad.title}
                </h4>
                <p className="text-xs text-gray-500 truncate">
                  {[ad.city, ad.district].filter(Boolean).join(", ")}
                </p>
                <p className="text-sm font-semibold text-gray-800 mt-1 mb-3">
                  {formatDailyRate(ad.daily_rate)}
                </p>

                <div className="flex items-center gap-2">
                  <a
                    href={getCallLink(ad)}
                    className="flex-1 text-center bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium py-1.5 rounded-full transition"
                  >
                    Call Now
                  </a>
                  <a
                    href={getWhatsAppLink(ad)}
                    target="_blank"
                    rel="noopener noreferrer"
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