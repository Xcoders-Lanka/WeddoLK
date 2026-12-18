'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { Plus, X } from 'lucide-react';
import { supabase } from '@/lib/supabaseClient';
import { useGlobalLoader } from '@/components/GlobalLoader';

const SRI_LANKA_DISTRICTS = [
  'Ampara', 'Anuradhapura', 'Badulla', 'Batticaloa', 'Colombo',
  'Galle', 'Gampaha', 'Hambantota', 'Jaffna', 'Kalutara',
  'Kandy', 'Kegalle', 'Kilinochchi', 'Kurunegala', 'Mannar',
  'Matale', 'Matara', 'Monaragala', 'Mullaitivu', 'Nuwara Eliya',
  'Polonnaruwa', 'Puttalam', 'Ratnapura', 'Trincomalee', 'Vavuniya',
];

const SUB_CATEGORIES = {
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

const AD_PRICE_LKR = 499.0;
const BOC_ACCOUNT = 'BOC 7656798776655556677';
const MAX_PHOTOS = 3;

interface PhotoItem {
  id: string;
  file: File;
  preview: string;
  originalSize: number;
}

async function compressImageForStorage(
  file: File,
  options: { maxWidth?: number; maxHeight?: number; quality?: number } = {}
): Promise<File> {
  if (!file.type.startsWith('image/')) {
    return file;
  }

  const { maxWidth = 1200, maxHeight = 1200, quality = 0.75 } = options;

  const bitmap = await createImageBitmap(file);
  try {
    let { width, height } = bitmap;
    if (width > maxWidth || height > maxHeight) {
      const ratio = Math.min(maxWidth / width, maxHeight / height);
      width = Math.round(width * ratio);
      height = Math.round(height * ratio);
    }

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;

    const ctx = canvas.getContext('2d');
    if (!ctx) return file;

    ctx.drawImage(bitmap, 0, 0, width, height);

    const toBlob = (q: number) =>
      new Promise<Blob | null>((resolve) =>
        canvas.toBlob(resolve, 'image/webp', q)
      );

    let blob = await toBlob(quality);
    const targetMaxBytes = 450 * 1024;
    if (blob && blob.size > targetMaxBytes) {
      const lighter = await toBlob(0.55);
      if (lighter && lighter.size < blob.size) {
        blob = lighter;
      }
    }

    if (!blob || blob.size >= file.size) {
      return file;
    }

    const baseName = file.name.replace(/\.[^/.]+$/, '');
    return new File([blob], `${baseName}.webp`, {
      type: 'image/webp',
      lastModified: Date.now(),
    });
  } finally {
    bitmap.close();
  }
}

function formatKB(bytes: number) {
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

export default function PostAdPage() {
  const router = useRouter();
  const { showLoader, hideLoader } = useGlobalLoader();

  const [userId, setUserId] = useState<string | null>(null);
  const [checkingAuth, setCheckingAuth] = useState(true);

  // Progressive step state (1 -> 2 -> 3 -> 4)
  const [currentStep, setCurrentStep] = useState<number>(1);
  const [maxUnlockedStep, setMaxUnlockedStep] = useState<number>(1);

  // Step 1: Category & Trade
  const [category, setCategory] = useState<'Labor' | 'Services'>('Labor');
  const [subCategory, setSubCategory] = useState<string>('');

  // Step 2: Ad Details & Photos
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [dailyRate, setDailyRate] = useState('');
  const [experienceYears, setExperienceYears] = useState('');
  const [district, setDistrict] = useState('');
  const [city, setCity] = useState('');
  const [photos, setPhotos] = useState<PhotoItem[]>([]);
  const photosRef = useRef<PhotoItem[]>([]);
  const [compressingMedia, setCompressingMedia] = useState(false);

  // Step 3: Contact Details
  const [address, setAddress] = useState('');
  const [phone, setPhone] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [sameAsPhone, setSameAsPhone] = useState(false);

  // Step 4: Payment Slip
  const [slipFile, setSlipFile] = useState<File | null>(null);
  const [slipOriginalSize, setSlipOriginalSize] = useState<number>(0);
  const [slipName, setSlipName] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  useEffect(() => {
    let isMounted = true;

    const checkAuth = async () => {
      try {
        const { data, error } = await supabase.auth.getUser();
        if (!isMounted) return;
        if (error || !data.user) {
          router.replace('/login?redirect=/post-ad');
          return;
        }
        setUserId(data.user.id);
        setCheckingAuth(false);
      } catch {
        if (isMounted) {
          router.replace('/login?redirect=/post-ad');
        }
      }
    };

    checkAuth();

    const { data: authListener } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!isMounted) return;
      if (!session?.user) {
        setUserId(null);
        router.replace('/login?redirect=/post-ad');
      } else {
        setUserId(session.user.id);
        setCheckingAuth(false);
      }
    });

    return () => {
      isMounted = false;
      authListener.subscription.unsubscribe();
    };
  }, [router]);

  useEffect(() => {
    photosRef.current = photos;
  }, [photos]);

  useEffect(() => {
    return () => {
      photosRef.current.forEach((p) => URL.revokeObjectURL(p.preview));
    };
  }, []);

  const sanitizePhone = (val: string) => val.replace(/[^0-9+]/g, '').slice(0, 12);

  const handleAddPhotos = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;

    const remainingSlots = MAX_PHOTOS - photos.length;
    if (remainingSlots <= 0) {
      setErrorMsg(`You can upload a maximum of ${MAX_PHOTOS} work photos.`);
      return;
    }

    const selectedFiles = Array.from(fileList).filter((file) =>
      file.type.startsWith('image/')
    );

    if (selectedFiles.length === 0) {
      setErrorMsg('Please select valid image files.');
      return;
    }

    if (selectedFiles.length > remainingSlots) {
      setErrorMsg(
        `Only ${remainingSlots} more photo${remainingSlots === 1 ? '' : 's'} can be added (max ${MAX_PHOTOS}).`
      );
    } else {
      setErrorMsg('');
    }

    setCompressingMedia(true);
    try {
      const sliced = selectedFiles.slice(0, remainingSlots);
      const compressedItems: PhotoItem[] = await Promise.all(
        sliced.map(async (file) => {
          const compressed = await compressImageForStorage(file);
          return {
            id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
            file: compressed,
            preview: URL.createObjectURL(compressed),
            originalSize: file.size,
          };
        })
      );

      setPhotos((prev) => [...prev, ...compressedItems]);
    } catch {
      setErrorMsg('Could not process one of the selected images.');
    } finally {
      setCompressingMedia(false);
    }
  };

  const handleReplacePhoto = async (id: string, file: File | null) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setErrorMsg('Please select a valid image file.');
      return;
    }
    setErrorMsg('');
    setCompressingMedia(true);

    try {
      const compressed = await compressImageForStorage(file);
      const nextPreview = URL.createObjectURL(compressed);

      setPhotos((prev) =>
        prev.map((item) => {
          if (item.id !== id) return item;
          URL.revokeObjectURL(item.preview);
          return {
            ...item,
            file: compressed,
            preview: nextPreview,
            originalSize: file.size,
          };
        })
      );
    } catch {
      setErrorMsg('Could not process the replacement image.');
    } finally {
      setCompressingMedia(false);
    }
  };

  const handleRemovePhoto = (id: string) => {
    setPhotos((prev) => {
      const target = prev.find((item) => item.id === id);
      if (target) {
        URL.revokeObjectURL(target.preview);
      }
      return prev.filter((item) => item.id !== id);
    });
  };

  const handleSlipSelect = async (file: File | null) => {
    if (!file) return;
    setErrorMsg('');
    setCompressingMedia(true);
    try {
      const processed = file.type.startsWith('image/')
        ? await compressImageForStorage(file, {
            maxWidth: 1400,
            maxHeight: 1400,
            quality: 0.78,
          })
        : file;
      setSlipFile(processed);
      setSlipOriginalSize(file.size);
      setSlipName(processed.name);
    } catch {
      setSlipFile(file);
      setSlipOriginalSize(file.size);
      setSlipName(file.name);
    } finally {
      setCompressingMedia(false);
    }
  };

  const handleNextStep = () => {
    setErrorMsg('');

    if (currentStep === 1) {
      if (!subCategory) {
        setErrorMsg('Please select a trade / service specialty before continuing.');
        return;
      }
      setCurrentStep(2);
      setMaxUnlockedStep((prev) => Math.max(prev, 2));
    } else if (currentStep === 2) {
      if (!title.trim() || !description.trim() || !district || !city.trim()) {
        setErrorMsg('Please fill in Title, Description, District, and City before continuing.');
        return;
      }
      setCurrentStep(3);
      setMaxUnlockedStep((prev) => Math.max(prev, 3));
    } else if (currentStep === 3) {
      const slPhoneRegex = /^(?:\+94|0)?7[0-9]{8}$/;
      if (!address.trim()) {
        setErrorMsg('Please enter your address or work area.');
        return;
      }
      if (!slPhoneRegex.test(phone) || !slPhoneRegex.test(whatsapp)) {
        setErrorMsg('Please enter valid Sri Lankan Phone and WhatsApp numbers (e.g., 071XXXXXXX).');
        return;
      }
      setCurrentStep(4);
      setMaxUnlockedStep((prev) => Math.max(prev, 4));
    }
  };

  const uploadFileToStorage = async (file: File, folder: string) => {
    const ext =
      file.name.split('.').pop() || (file.type.startsWith('image/') ? 'webp' : 'bin');
    const filePath = `${userId}/${folder}/${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;

    const { error: uploadError } = await supabase.storage
      .from('ad-media')
      .upload(filePath, file, {
        contentType: file.type || undefined,
        cacheControl: '3600',
        upsert: false,
      });

    if (uploadError) throw uploadError;

    const { data: publicUrlData } = supabase.storage
      .from('ad-media')
      .getPublicUrl(filePath);

    return publicUrlData.publicUrl;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (!userId) {
      setErrorMsg('Please login first before creating an ad.');
      return;
    }

    if (!slipFile) {
      setErrorMsg('Please upload your bank payment slip to submit the ad.');
      return;
    }

    setSubmitting(true);
    showLoader(
      'Publishing your Weddo.LK ad...',
      'Uploading photos, payment slip, and saving your listing.'
    );

    try {
      const uploadedImageUrls: string[] = [];
      for (const photo of photos) {
        const compressedPhoto = await compressImageForStorage(photo.file);
        const url = await uploadFileToStorage(compressedPhoto, 'ads');
        uploadedImageUrls.push(url);
      }

      const compressedSlip = slipFile.type.startsWith('image/')
        ? await compressImageForStorage(slipFile, {
            maxWidth: 1400,
            maxHeight: 1400,
            quality: 0.78,
          })
        : slipFile;
      const paymentSlipUrl = await uploadFileToStorage(compressedSlip, 'slips');

      const { error: insertError } = await supabase.from('ads').insert([
        {
          user_id: userId,
          category,
          sub_category: subCategory,
          title: title.trim(),
          description: description.trim(),
          daily_rate: dailyRate ? parseFloat(dailyRate) : null,
          experience_years: experienceYears ? parseInt(experienceYears, 10) : 0,
          district,
          city: city.trim(),
          address: address.trim(),
          phone,
          whatsapp,
          ad_price: AD_PRICE_LKR,
          image_urls: uploadedImageUrls,
          payment_slip_url: paymentSlipUrl,
          status: 'pending',
        },
      ]);

      if (insertError) throw insertError;

      setSuccessMsg('Ad submitted successfully! Pending admin payment slip verification.');
      setTimeout(() => {
        router.push('/');
        router.refresh();
      }, 1500);
    } catch (err: unknown) {
      const message =
        err instanceof Error
          ? err.message
          : typeof err === 'object' && err !== null && 'message' in err
          ? String((err as { message: unknown }).message)
          : 'Failed to create ad.';
      setErrorMsg(message);
    } finally {
      setSubmitting(false);
      hideLoader();
    }
  };

  if (checkingAuth || !userId) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white text-gray-600 text-sm">
        Checking authentication...
      </div>
    );
  }

  const steps = [
    { num: 1, label: 'Category' },
    { num: 2, label: 'Ad Details' },
    { num: 3, label: 'Contact' },
    { num: 4, label: 'Payment' },
  ];

  const totalPhotoSavings = photos.reduce(
    (acc, p) => acc + Math.max(0, p.originalSize - p.file.size),
    0
  );

  return (
    <div className="min-h-screen bg-white text-gray-900 py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-2xl mx-auto">
        {/* Page Header */}
        <div className="text-center mb-8">
          <h1 className="text-2xl font-extrabold tracking-tight text-gray-900">
            Post an Ad on Weddo.LK
          </h1>
          <p className="text-xs text-gray-500 mt-1">
            Complete each step below to publish your service listing
          </p>
        </div>

        {/* Step Progress Indicator */}
        <div className="grid grid-cols-4 gap-2 mb-8">
          {steps.map((s) => {
            const isUnlocked = s.num <= maxUnlockedStep;
            const isActive = s.num === currentStep;
            return (
              <button
                key={s.num}
                type="button"
                disabled={!isUnlocked}
                onClick={() => {
                  setErrorMsg('');
                  setCurrentStep(s.num);
                }}
                className={`p-3 rounded-xl border text-left transition ${
                  isActive
                    ? 'border-orange-500 bg-orange-50 shadow-sm'
                    : isUnlocked
                    ? 'border-gray-200 bg-white hover:border-orange-300'
                    : 'border-gray-100 bg-gray-50 opacity-50 cursor-not-allowed'
                }`}
              >
                <div className="text-[10px] font-bold uppercase tracking-wider text-orange-600">
                  Step {s.num}
                </div>
                <div className="text-xs font-bold text-gray-900 truncate">{s.label}</div>
              </button>
            );
          })}
        </div>

        {/* Alerts */}
        {errorMsg && (
          <div className="mb-5 p-3.5 rounded-lg bg-red-50 border border-red-200 text-red-600 text-xs font-medium">
            {errorMsg}
          </div>
        )}

        {successMsg && (
          <div className="mb-5 p-3.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-medium">
            {successMsg}
          </div>
        )}

        {/* Form Card */}
        <form
          onSubmit={handleSubmit}
          className="bg-white p-6 sm:p-8 rounded-xl border border-gray-200 shadow-sm space-y-6"
        >
          {/* STEP 1: Select Category & Sub-Category */}
          {currentStep === 1 && (
            <div className="space-y-5">
              <div>
                <h2 className="text-lg font-bold text-gray-900">Step 1: Select Category</h2>
                <p className="text-xs text-gray-500">
                  Choose whether you offer individual skilled labor or a company/team service.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                {(['Labor', 'Services'] as const).map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => {
                      setCategory(cat);
                      setSubCategory('');
                    }}
                    className={`py-4 px-4 rounded-xl border text-sm font-bold transition ${
                      category === cat
                        ? 'bg-orange-500 text-white border-orange-500 shadow-sm'
                        : 'bg-white text-gray-700 border-gray-300 hover:border-orange-400'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-gray-700 mb-1.5">
                  Specialty / Trade *
                </label>
                <select
                  value={subCategory}
                  onChange={(e) => setSubCategory(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-gray-300 bg-white focus:outline-none focus:border-orange-500"
                >
                  <option value="">-- Select {category} Specialty --</option>
                  {SUB_CATEGORIES[category].map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </div>

              <div className="pt-2 flex justify-end">
                <button
                  type="button"
                  onClick={handleNextStep}
                  className="bg-orange-500 hover:bg-orange-600 text-white font-semibold px-6 py-2.5 rounded-lg text-sm transition shadow-sm"
                >
                  Next: Ad Details &rarr;
                </button>
              </div>
            </div>
          )}

          {/* STEP 2: Ad Details & Photos */}
          {currentStep === 2 && (
            <div className="space-y-4">
              <div>
                <h2 className="text-lg font-bold text-gray-900">Step 2: Ad Details</h2>
                <p className="text-xs text-gray-500">
                  Provide clear details about your work, rates, location, and sample photos.
                </p>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-gray-700 mb-1">
                  Ad Title *
                </label>
                <input
                  type="text"
                  placeholder="e.g., Experienced Mason & Tiling Specialist in Colombo"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-gray-300 focus:outline-none focus:border-orange-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-gray-700 mb-1">
                  Description *
                </label>
                <textarea
                  rows={4}
                  placeholder="Describe your experience, tools/equipment, and types of projects you undertake..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-gray-300 focus:outline-none focus:border-orange-500"
                />
              </div>

              {/* Extra Useful Fields: Daily Rate & Experience */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-gray-700 mb-1">
                    Daily Rate / Starting Price (LKR)
                  </label>
                  <input
                    type="number"
                    min="0"
                    placeholder="e.g., 4500"
                    value={dailyRate}
                    onChange={(e) => setDailyRate(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-gray-300 focus:outline-none focus:border-orange-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-gray-700 mb-1">
                    Experience (Years)
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="60"
                    placeholder="e.g., 5"
                    value={experienceYears}
                    onChange={(e) => setExperienceYears(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-gray-300 focus:outline-none focus:border-orange-500"
                  />
                </div>
              </div>

              {/* Location: District & City */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-gray-700 mb-1">
                    District *
                  </label>
                  <select
                    value={district}
                    onChange={(e) => setDistrict(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-gray-300 bg-white focus:outline-none focus:border-orange-500"
                  >
                    <option value="">Select District</option>
                    {SRI_LANKA_DISTRICTS.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-gray-700 mb-1">
                    City / Town *
                  </label>
                  <input
                    type="text"
                    placeholder="e.g., Maharagama"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-gray-300 focus:outline-none focus:border-orange-500"
                  />
                </div>
              </div>

              {/* Upload Photos - Max 3 (Auto-compressed) */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="block text-xs font-semibold uppercase tracking-wider text-gray-700">
                    Upload Work Photos (Max {MAX_PHOTOS} · Auto-Compressed)
                  </label>
                  <span className="text-xs text-gray-500">
                    {compressingMedia
                      ? 'Compressing...'
                      : `${photos.length}/${MAX_PHOTOS} added`}
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-3">
                  {photos.map((photo, idx) => (
                    <div
                      key={photo.id}
                      className="relative h-28 rounded-lg border border-gray-200 overflow-hidden bg-gray-50 group"
                    >
                      <label
                        className="relative block w-full h-full cursor-pointer"
                        title="Click to replace photo"
                      >
                        <Image
                          src={photo.preview}
                          alt={`Work photo ${idx + 1}`}
                          fill
                          unoptimized
                          className="object-cover"
                        />
                        <span className="absolute inset-x-0 bottom-0 bg-black/60 text-white text-[10px] font-medium text-center py-0.5">
                          {formatKB(photo.file.size)}
                        </span>
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => {
                            const file = e.target.files?.[0] || null;
                            handleReplacePhoto(photo.id, file);
                            e.target.value = '';
                          }}
                        />
                      </label>
                      <button
                        type="button"
                        onClick={() => handleRemovePhoto(photo.id)}
                        aria-label={`Remove photo ${idx + 1}`}
                        title="Remove photo"
                        className="absolute top-1.5 right-1.5 z-10 w-6 h-6 rounded-full bg-black/70 hover:bg-red-600 text-white flex items-center justify-center shadow transition"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}

                  {photos.length < MAX_PHOTOS && (
                    <label className="h-28 rounded-lg border-2 border-dashed border-gray-300 hover:border-orange-400 flex flex-col items-center justify-center cursor-pointer text-xs text-gray-500 bg-gray-50 hover:bg-orange-50/40 transition">
                      <Plus className="w-5 h-5 text-orange-500 mb-1" />
                      <span className="font-medium text-gray-700">Add Photo</span>
                      <span className="text-[10px] text-gray-400 mt-0.5">
                        Up to {MAX_PHOTOS - photos.length} left
                      </span>
                      <input
                        type="file"
                        accept="image/*"
                        multiple
                        className="hidden"
                        onChange={(e) => {
                          handleAddPhotos(e.target.files);
                          e.target.value = '';
                        }}
                      />
                    </label>
                  )}
                </div>
                {totalPhotoSavings > 0 && (
                  <p className="text-[11px] text-emerald-700 mt-1.5">
                    Saved ~{formatKB(totalPhotoSavings)} in storage via auto-compression.
                  </p>
                )}
              </div>

              <div className="pt-3 flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setCurrentStep(1)}
                  className="px-4 py-2.5 rounded-lg border border-gray-300 text-xs font-semibold text-gray-700 hover:bg-gray-50"
                >
                  &larr; Back
                </button>
                <button
                  type="button"
                  disabled={compressingMedia}
                  onClick={handleNextStep}
                  className="bg-orange-500 hover:bg-orange-600 disabled:opacity-60 text-white font-semibold px-6 py-2.5 rounded-lg text-sm transition shadow-sm"
                >
                  Next: Contact Details &rarr;
                </button>
              </div>
            </div>
          )}

          {/* STEP 3: Contact Details */}
          {currentStep === 3 && (
            <div className="space-y-4">
              <div>
                <h2 className="text-lg font-bold text-gray-900">Step 3: Contact Details</h2>
                <p className="text-xs text-gray-500">
                  Clients will use these details to call or message you on WhatsApp directly.
                </p>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-gray-700 mb-1">
                  Address / Service Coverage Area *
                </label>
                <input
                  type="text"
                  placeholder="e.g., No. 45, High Level Road, Nugegoda"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-gray-300 focus:outline-none focus:border-orange-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-gray-700 mb-1">
                  Phone Number *
                </label>
                <input
                  type="tel"
                  placeholder="071XXXXXXX"
                  maxLength={12}
                  value={phone}
                  onChange={(e) => {
                    const cleaned = sanitizePhone(e.target.value);
                    setPhone(cleaned);
                    if (sameAsPhone) setWhatsapp(cleaned);
                  }}
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-gray-300 focus:outline-none focus:border-orange-500"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-xs font-semibold uppercase tracking-wider text-gray-700">
                    WhatsApp Number *
                  </label>
                  <label className="flex items-center gap-1.5 text-xs text-gray-600 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={sameAsPhone}
                      onChange={(e) => {
                        setSameAsPhone(e.target.checked);
                        if (e.target.checked) setWhatsapp(phone);
                      }}
                      className="rounded border-gray-300 text-orange-500 focus:ring-orange-500"
                    />
                    <span>Same as Phone</span>
                  </label>
                </div>
                <input
                  type="tel"
                  placeholder="07XXXXXXXX"
                  maxLength={12}
                  value={whatsapp}
                  disabled={sameAsPhone}
                  onChange={(e) => setWhatsapp(sanitizePhone(e.target.value))}
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-gray-300 disabled:bg-gray-50 focus:outline-none focus:border-orange-500"
                />
              </div>

              <div className="pt-3 flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setCurrentStep(2)}
                  className="px-4 py-2.5 rounded-lg border border-gray-300 text-xs font-semibold text-gray-700 hover:bg-gray-50"
                >
                  &larr; Back
                </button>
                <button
                  type="button"
                  onClick={handleNextStep}
                  className="bg-orange-500 hover:bg-orange-600 text-white font-semibold px-6 py-2.5 rounded-lg text-sm transition shadow-sm"
                >
                  Next: Payment & Submit &rarr;
                </button>
              </div>
            </div>
          )}

          {/* STEP 4: Payment & Submission */}
          {currentStep === 4 && (
            <div className="space-y-5">
              <div>
                <h2 className="text-lg font-bold text-gray-900">Step 4: Payment Verification</h2>
                <p className="text-xs text-gray-500">
                  Deposit the listing fee to the bank account below and upload your receipt/slip.
                </p>
              </div>

              <div className="p-4 rounded-xl bg-gray-50 border border-gray-200 space-y-3 text-sm">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1">
                  <span className="text-xs font-semibold uppercase text-gray-500">Account Number</span>
                  <span className="font-bold text-gray-900">{BOC_ACCOUNT}</span>
                </div>
                <div className="border-t border-gray-200 pt-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1">
                  <span className="text-xs font-semibold uppercase text-gray-500">Ad Price</span>
                  <span className="font-extrabold text-orange-600">Rs {AD_PRICE_LKR.toFixed(2)}</span>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-gray-700 mb-1.5">
                  Upload Payment Slip (Image compressed, or PDF) *
                </label>
                <div className="flex items-center gap-2">
                  <label className="flex-1 min-w-0 px-4 py-3.5 rounded-lg border-2 border-dashed border-gray-300 hover:border-orange-400 bg-gray-50 flex items-center justify-between cursor-pointer text-sm transition">
                    <span className="truncate text-gray-700 font-medium">
                      {slipName || 'Click to select payment slip...'}
                    </span>
                    <span className="text-xs font-bold text-orange-600 ml-3 shrink-0">
                      {slipFile ? 'Change' : 'Browse'}
                    </span>
                    <input
                      type="file"
                      accept="image/*,application/pdf"
                      className="hidden"
                      onChange={(e) => {
                        const f = e.target.files?.[0] || null;
                        handleSlipSelect(f);
                        e.target.value = '';
                      }}
                    />
                  </label>
                  {slipFile && (
                    <button
                      type="button"
                      onClick={() => {
                        setSlipFile(null);
                        setSlipOriginalSize(0);
                        setSlipName('');
                      }}
                      aria-label="Remove payment slip"
                      title="Remove payment slip"
                      className="p-3.5 rounded-lg border border-gray-300 text-gray-600 hover:text-red-600 hover:border-red-300 hover:bg-red-50 transition"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>
                {slipFile && slipOriginalSize > slipFile.size && (
                  <p className="text-[11px] text-emerald-700 mt-1">
                    Compressed slip: {formatKB(slipOriginalSize)} &rarr; {formatKB(slipFile.size)}
                  </p>
                )}
              </div>

              <div className="pt-3 flex items-center justify-between gap-4">
                <button
                  type="button"
                  onClick={() => setCurrentStep(3)}
                  className="px-4 py-3 rounded-lg border border-gray-300 text-xs font-semibold text-gray-700 hover:bg-gray-50"
                >
                  &larr; Back
                </button>
                <button
                  type="submit"
                  disabled={submitting || compressingMedia}
                  className="flex-1 bg-orange-500 hover:bg-orange-600 disabled:opacity-60 text-white font-semibold py-3 rounded-lg text-sm transition shadow-sm"
                >
                  {submitting ? 'Submitting Ad...' : 'Create an Ad'}
                </button>
              </div>
            </div>
          )}
        </form>
      </div>
    </div>
  );
}