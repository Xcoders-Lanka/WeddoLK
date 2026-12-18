"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Pencil,
  Trash2,
  ExternalLink,
  Plus,
  AlertTriangle,
  X,
  CheckCircle2,
  Clock,
  XCircle,
} from "lucide-react";
import { supabase } from "@/lib/supabaseClient";
import {
  type Ad,
  formatDailyRate,
  getAdCoverImage,
  FALLBACK_AD_IMAGE,
} from "@/lib/ads";

interface UserProfile {
  firstName: string;
  fullName: string;
  location: string;
  email: string;
  avatarUrl: string;
}

type AdStatusTab = "all" | "active" | "pending" | "rejected";

const defaultAvatar =
  "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=300&h=300&fit=crop";

function StatusBadge({ status }: { status?: string }) {
  const normalized = (status || "pending").toLowerCase();
  if (normalized === "active") {
    return (
      <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
        <CheckCircle2 className="w-3 h-3" />
        Active
      </span>
    );
  }
  if (normalized === "rejected") {
    return (
      <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full bg-red-50 text-red-700 border border-red-200">
        <XCircle className="w-3 h-3" />
        Rejected
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200">
      <Clock className="w-3 h-3" />
      Pending Review
    </span>
  );
}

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
  const [statusTab, setStatusTab] = useState<AdStatusTab>("all");
  const [toast, setToast] = useState<{ type: "ok" | "err"; text: string } | null>(
    null
  );

  // Profile Edit State
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [formData, setFormData] = useState<UserProfile>(user);
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [savingProfile, setSavingProfile] = useState(false);

  // Ad Edit Modal State
  const [editingAd, setEditingAd] = useState<Ad | null>(null);
  const [adForm, setAdForm] = useState({
    title: "",
    description: "",
    daily_rate: "",
    experience_years: "",
    city: "",
    district: "",
  });
  const [savingAd, setSavingAd] = useState(false);

  // Strict Delete Confirmation Modal State
  const [adToDelete, setAdToDelete] = useState<Ad | null>(null);
  const [deleteConfirmInput, setDeleteConfirmInput] = useState("");
  const [deletingAd, setDeletingAd] = useState(false);

  const showToast = (type: "ok" | "err", text: string) => {
    setToast({ type, text });
    setTimeout(() => setToast(null), 3500);
  };

  useEffect(() => {
    let isMounted = true;

    const fetchCustomerProfile = async () => {
      setLoading(true);

      const {
        data: { user: authUser },
      } = await supabase.auth.getUser();

      if (!isMounted) return;
      if (!authUser) {
        router.push("/login");
        return;
      }

      setUserId(authUser.id);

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

      if (!isMounted) return;
      setUser(loadedUser);
      setFormData(loadedUser);

      const { data: adsData, error: adsError } = await supabase
        .from("ads")
        .select("*")
        .eq("user_id", authUser.id)
        .order("created_at", { ascending: false });

      if (!isMounted) return;
      if (adsError) {
        showToast("err", `Could not load your ads: ${adsError.message}`);
      } else if (adsData) {
        setAds(adsData as Ad[]);
      }

      setLoading(false);
    };

    fetchCustomerProfile();
    return () => {
      isMounted = false;
    };
  }, [router]);

  const counts = useMemo(() => {
    const active = ads.filter((a) => a.status === "active").length;
    const pending = ads.filter((a) => (a.status || "pending") === "pending").length;
    const rejected = ads.filter((a) => a.status === "rejected").length;
    return { all: ads.length, active, pending, rejected };
  }, [ads]);

  const visibleAds = useMemo(() => {
    if (statusTab === "all") return ads;
    if (statusTab === "pending") {
      return ads.filter((a) => (a.status || "pending") === "pending");
    }
    return ads.filter((a) => a.status === statusTab);
  }, [ads, statusTab]);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setAvatarFile(file);
    setFormData((prev) => ({ ...prev, avatarUrl: URL.createObjectURL(file) }));
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userId) return;

    setSavingProfile(true);
    try {
      let nextAvatarUrl = formData.avatarUrl;

      if (avatarFile) {
        const ext = avatarFile.name.split(".").pop() || "jpg";
        const path = `${userId}/avatars/${Date.now()}.${ext}`;
        const { error: upErr } = await supabase.storage
          .from("ad-media")
          .upload(path, avatarFile, { upsert: true });

        if (!upErr) {
          const { data: pub } = supabase.storage
            .from("ad-media")
            .getPublicUrl(path);
          nextAvatarUrl = pub.publicUrl;
        }
      }

      const nameParts = formData.fullName.trim().split(/\s+/);
      const firstWord = nameParts[0] || formData.firstName;
      const lastWords = nameParts.slice(1).join(" ");

      const { error } = await supabase
        .from("profiles")
        .update({
          first_name: firstWord,
          last_name: lastWords,
          full_name: formData.fullName.trim(),
          location: formData.location.trim(),
          email: formData.email.trim(),
          avatar_url: nextAvatarUrl,
        })
        .eq("id", userId);

      if (error) throw error;

      const updated: UserProfile = {
        ...formData,
        firstName: firstWord,
        avatarUrl: nextAvatarUrl,
      };
      setUser(updated);
      setFormData(updated);
      setAvatarFile(null);
      setIsEditingProfile(false);
      showToast("ok", "Profile updated successfully.");
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : "Failed to update profile.";
      showToast("err", msg);
    } finally {
      setSavingProfile(false);
    }
  };

  const openEditAdModal = (ad: Ad) => {
    setEditingAd(ad);
    setAdForm({
      title: ad.title || "",
      description: ad.description || "",
      daily_rate: ad.daily_rate != null ? String(ad.daily_rate) : "",
      experience_years:
        ad.experience_years != null ? String(ad.experience_years) : "",
      city: ad.city || "",
      district: ad.district || "",
    });
  };

  const handleSaveAdEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingAd || !userId) return;

    setSavingAd(true);
    try {
      const payload = {
        title: adForm.title.trim(),
        description: adForm.description.trim(),
        daily_rate: adForm.daily_rate ? Number(adForm.daily_rate) : null,
        experience_years: adForm.experience_years
          ? Number(adForm.experience_years)
          : 0,
        city: adForm.city.trim(),
        district: adForm.district.trim(),
      };

      const { error } = await supabase
        .from("ads")
        .update(payload)
        .eq("id", editingAd.id)
        .eq("user_id", userId);

      if (error) throw error;

      setAds((prev) =>
        prev.map((item) =>
          item.id === editingAd.id ? ({ ...item, ...payload } as Ad) : item
        )
      );
      setEditingAd(null);
      showToast("ok", "Ad details updated.");
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Could not update ad.";
      showToast("err", msg);
    } finally {
      setSavingAd(false);
    }
  };

  const openDeleteModal = (ad: Ad) => {
    setAdToDelete(ad);
    setDeleteConfirmInput("");
  };

  const isDeleteConfirmed =
    adToDelete !== null &&
    deleteConfirmInput.trim().toUpperCase() === "DELETE";

  const handleConfirmDeleteAd = async () => {
    if (!adToDelete || !userId || !isDeleteConfirmed) return;

    setDeletingAd(true);
    try {
      const { error } = await supabase
        .from("ads")
        .delete()
        .eq("id", adToDelete.id)
        .eq("user_id", userId);

      if (error) throw error;

      setAds((prev) => prev.filter((item) => item.id !== adToDelete.id));
      setAdToDelete(null);
      setDeleteConfirmInput("");
      showToast("ok", "Ad permanently deleted.");
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Could not delete ad.";
      showToast("err", msg);
    } finally {
      setDeletingAd(false);
    }
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  };

  if (loading) {
    return (
      <main className="max-w-6xl mx-auto px-4 py-16 text-center text-gray-500">
        Loading profile...
      </main>
    );
  }

  return (
    <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {toast && (
        <div
          className={`fixed bottom-5 right-5 z-50 px-4 py-3 rounded-xl shadow-lg text-sm font-medium border ${
            toast.type === "ok"
              ? "bg-emerald-50 text-emerald-800 border-emerald-200"
              : "bg-red-50 text-red-700 border-red-200"
          }`}
        >
          {toast.text}
        </div>
      )}

      {/* Profile Header Card */}
      {isEditingProfile ? (
        <form
          onSubmit={handleSaveProfile}
          className="max-w-md mx-auto bg-white border border-gray-200 rounded-2xl p-6 shadow-sm"
        >
          <h2 className="text-lg font-bold text-gray-900 text-center mb-4">
            Edit Profile
          </h2>

          <div className="flex flex-col items-center mb-4">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={formData.avatarUrl}
              alt="Preview"
              className="w-24 h-24 rounded-full object-cover border border-gray-300 mb-2"
            />
            <label className="text-xs font-semibold text-orange-600 hover:underline cursor-pointer">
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
              <label className="block text-xs font-medium text-gray-700 mb-1">
                Full Name
              </label>
              <input
                type="text"
                value={formData.fullName}
                onChange={(e) =>
                  setFormData({ ...formData, fullName: e.target.value })
                }
                required
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-orange-500"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">
                Location
              </label>
              <input
                type="text"
                value={formData.location}
                onChange={(e) =>
                  setFormData({ ...formData, location: e.target.value })
                }
                required
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-orange-500"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">
                Email
              </label>
              <input
                type="email"
                value={formData.email}
                onChange={(e) =>
                  setFormData({ ...formData, email: e.target.value })
                }
                required
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-orange-500"
              />
            </div>
          </div>

          <div className="flex gap-3 mt-6">
            <button
              type="button"
              onClick={() => {
                setAvatarFile(null);
                setFormData(user);
                setIsEditingProfile(false);
              }}
              className="flex-1 border border-gray-300 text-gray-700 text-sm font-medium py-2 rounded-lg hover:bg-gray-50 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={savingProfile}
              className="flex-1 bg-orange-500 hover:bg-orange-600 text-white text-sm font-semibold py-2 rounded-lg cursor-pointer disabled:opacity-50"
            >
              {savingProfile ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </form>
      ) : (
        <section className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div className="flex flex-col sm:flex-row items-center text-center sm:text-left gap-4">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={user.avatarUrl}
              alt={user.fullName}
              className="w-24 h-24 rounded-full object-cover border-2 border-orange-500/30 shrink-0"
            />
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-orange-600">
                Welcome back, {user.firstName}
              </p>
              <h1 className="text-2xl font-bold text-gray-900">
                {user.fullName}
              </h1>
              {user.location && (
                <p className="text-sm text-gray-600">{user.location}</p>
              )}
              <p className="text-sm text-gray-500">{user.email}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center md:justify-end gap-2.5">
            <Link
              href="/post-ad"
              className="inline-flex items-center gap-1.5 bg-orange-500 hover:bg-orange-600 text-white text-sm font-semibold px-4 py-2 rounded-lg transition"
            >
              <Plus className="w-4 h-4" />
              Post New Ad
            </Link>
            <button
              type="button"
              onClick={() => {
                setFormData(user);
                setIsEditingProfile(true);
              }}
              className="border border-gray-300 text-gray-800 hover:bg-gray-50 text-sm font-medium px-4 py-2 rounded-lg transition cursor-pointer"
            >
              Edit Profile
            </button>
            <button
              type="button"
              onClick={handleSignOut}
              className="border border-red-200 text-red-600 hover:bg-red-50 text-sm font-medium px-4 py-2 rounded-lg transition cursor-pointer"
            >
              Sign Out
            </button>
          </div>
        </section>
      )}

      {/* My Ads Section (Active + Pending + Rejected) */}
      <section className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
          <div>
            <h2 className="text-lg font-bold text-gray-900">My Listings</h2>
            <p className="text-xs text-gray-500">
              Manage active ads, track pending payment slip approvals, and edit
              or remove listings.
            </p>
          </div>

          {/* Filter Tabs */}
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                { key: "all", label: `All (${counts.all})` },
                { key: "active", label: `Active (${counts.active})` },
                { key: "pending", label: `Pending (${counts.pending})` },
                { key: "rejected", label: `Rejected (${counts.rejected})` },
              ] as { key: AdStatusTab; label: string }[]
            ).map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => setStatusTab(tab.key)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition cursor-pointer ${
                  statusTab === tab.key
                    ? "bg-orange-500 text-white border-orange-500"
                    : "bg-gray-50 text-gray-700 border-gray-200 hover:border-orange-300"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {visibleAds.length === 0 ? (
          <div className="text-center py-12 border border-dashed border-gray-300 rounded-xl bg-gray-50/60">
            <p className="text-sm font-medium text-gray-700 mb-1">
              No {statusTab === "all" ? "" : statusTab} ads in your account yet.
            </p>
            <p className="text-xs text-gray-500 mb-4">
              Post a new listing to reach clients across Sri Lanka.
            </p>
            <Link
              href="/post-ad"
              className="inline-flex items-center gap-1.5 bg-orange-500 hover:bg-orange-600 text-white text-xs font-semibold px-4 py-2 rounded-lg"
            >
              <Plus className="w-4 h-4" />
              Create Your First Ad
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {visibleAds.map((ad) => (
              <div
                key={ad.id}
                className="bg-gray-50/70 border border-gray-200 rounded-xl p-3.5 flex gap-4"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={getAdCoverImage(ad)}
                  alt={ad.title}
                  onError={(e) => {
                    e.currentTarget.src = FALLBACK_AD_IMAGE;
                  }}
                  className="w-24 h-24 rounded-lg object-cover shrink-0 bg-white"
                />

                <div className="flex-1 min-w-0 flex flex-col justify-between">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-bold text-gray-900 text-sm truncate">
                        {ad.title}
                      </h3>
                      <StatusBadge status={ad.status} />
                    </div>
                    <p className="text-xs text-gray-500 truncate mt-0.5">
                      {[ad.city, ad.district].filter(Boolean).join(", ")}
                    </p>
                    <p className="text-sm font-semibold text-gray-800 mt-1">
                      {formatDailyRate(ad.daily_rate)}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 mt-3">
                    <Link
                      href={`/ads/${ad.id}`}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-white border border-gray-300 text-gray-700 hover:bg-gray-100 text-xs font-medium"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      View
                    </Link>

                    <button
                      type="button"
                      onClick={() => openEditAdModal(ad)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-blue-50 border border-blue-200 text-blue-700 hover:bg-blue-100 text-xs font-medium cursor-pointer"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                      Edit
                    </button>

                    <button
                      type="button"
                      onClick={() => openDeleteModal(ad)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-red-50 border border-red-200 text-red-700 hover:bg-red-100 text-xs font-medium cursor-pointer ml-auto"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Edit Ad Modal */}
      {editingAd && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveAdEdit}
            className="bg-white rounded-2xl border border-gray-200 max-w-lg w-full p-6 shadow-xl space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-gray-900">Edit Listing</h3>
              <button
                type="button"
                onClick={() => setEditingAd(null)}
                className="text-gray-400 hover:text-gray-700 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">
                Title
              </label>
              <input
                type="text"
                required
                value={adForm.title}
                onChange={(e) =>
                  setAdForm({ ...adForm, title: e.target.value })
                }
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm text-gray-900"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">
                  Daily Rate (LKR)
                </label>
                <input
                  type="number"
                  min={0}
                  value={adForm.daily_rate}
                  onChange={(e) =>
                    setAdForm({ ...adForm, daily_rate: e.target.value })
                  }
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm text-gray-900"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">
                  Experience (Years)
                </label>
                <input
                  type="number"
                  min={0}
                  max={60}
                  value={adForm.experience_years}
                  onChange={(e) =>
                    setAdForm({ ...adForm, experience_years: e.target.value })
                  }
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm text-gray-900"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">
                  District
                </label>
                <input
                  type="text"
                  required
                  value={adForm.district}
                  onChange={(e) =>
                    setAdForm({ ...adForm, district: e.target.value })
                  }
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm text-gray-900"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">
                  City
                </label>
                <input
                  type="text"
                  value={adForm.city}
                  onChange={(e) =>
                    setAdForm({ ...adForm, city: e.target.value })
                  }
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm text-gray-900"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">
                Description
              </label>
              <textarea
                rows={4}
                required
                value={adForm.description}
                onChange={(e) =>
                  setAdForm({ ...adForm, description: e.target.value })
                }
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm text-gray-900"
              />
            </div>

            <div className="flex justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setEditingAd(null)}
                className="px-4 py-2 rounded-lg border border-gray-300 text-sm font-medium text-gray-700 hover:bg-gray-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={savingAd}
                className="px-5 py-2 rounded-lg bg-orange-500 hover:bg-orange-600 text-white text-sm font-semibold cursor-pointer disabled:opacity-50"
              >
                {savingAd ? "Saving..." : "Save Changes"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Strict Delete Confirmation Modal */}
      {adToDelete && (
        <div className="fixed inset-0 z-50 bg-black/55 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-red-200 max-w-md w-full p-6 shadow-xl space-y-4">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-full bg-red-100 text-red-600 flex items-center justify-center shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-gray-900">
                  Delete This Ad?
                </h3>
                <p className="text-xs text-gray-600 mt-1">
                  This permanently removes{" "}
                  <span className="font-semibold text-gray-900">
                    &ldquo;{adToDelete.title}&rdquo;
                  </span>{" "}
                  from Weddo.LK. This action cannot be undone.
                </p>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                Type <span className="font-mono text-red-600">DELETE</span> to
                confirm
              </label>
              <input
                type="text"
                value={deleteConfirmInput}
                onChange={(e) => setDeleteConfirmInput(e.target.value)}
                placeholder="DELETE"
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-red-500"
              />
            </div>

            <div className="flex justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => {
                  setAdToDelete(null);
                  setDeleteConfirmInput("");
                }}
                className="px-4 py-2 rounded-lg border border-gray-300 text-sm font-medium text-gray-700 hover:bg-gray-50 cursor-pointer"
              >
                Keep Ad
              </button>
              <button
                type="button"
                disabled={!isDeleteConfirmed || deletingAd}
                onClick={handleConfirmDeleteAd}
                className="px-4 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white text-sm font-semibold cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
              >
                {deletingAd ? "Deleting..." : "Permanently Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}