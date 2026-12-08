'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { supabase } from '@/lib/supabaseClient';

export default function RegisterPage() {
  const [accountType, setAccountType] = useState<'individual' | 'company'>('individual');
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    businessName: '',
    businessRegNo: '',
    district: '',
    city: '',
    password: '',
    confirmPassword: '',
  });
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const router = useRouter();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.password !== formData.confirmPassword) {
      setErrorMsg('Passwords do not match!');
      return;
    }

    setLoading(true);
    setErrorMsg('');

    const trimmedEmail = formData.email.trim();
    const fullName = `${formData.firstName.trim()} ${formData.lastName.trim()}`.trim();

    const { data: authData, error: authError } = await supabase.auth.signUp({
  email: trimmedEmail,
  password: formData.password,
  options: {
    data: {
      full_name: fullName,
      account_type: accountType,
      phone_number: formData.phone.trim(),
      city: formData.city.trim() || null,
      district: formData.district.trim() || null,
      business_name: accountType === 'company' ? formData.businessName.trim() : null,
      business_reg_no: accountType === 'company' ? formData.businessRegNo.trim() : null,
    },
  },
});

if (authError) {
  setErrorMsg(authError.message);
  setLoading(false);
  return;
}

// Only upsert from client if an active session was immediately created (Confirm Email OFF)
if (authData.user && authData.session) {
  const { error: profileError } = await supabase.from('profiles').upsert({
    id: authData.user.id,
    email: trimmedEmail,
    full_name: fullName,
    account_type: accountType,
    phone_number: formData.phone.trim(),
    city: formData.city.trim() || null,
    district: formData.district.trim() || null,
    business_name: accountType === 'company' ? formData.businessName.trim() : null,
    business_reg_no: accountType === 'company' ? formData.businessRegNo.trim() : null,
  });

  if (profileError) {
    setErrorMsg(profileError.message);
    setLoading(false);
    return;
  }
}

    router.push('/');
    router.refresh();
  };

  return (
    <div className="min-h-screen bg-white flex flex-col items-center justify-center py-12 px-4 sm:px-6 lg:px-8 text-gray-900">
      <div className="max-w-lg w-full space-y-6 bg-white p-8 rounded-xl border border-gray-100 shadow-sm">
        {/* Header */}
        <div className="text-center">
          <div className="flex justify-center mb-3">
            <Image
              src="/logo.png"
              alt="Weddo.LK Logo"
              width={50}
              height={50}
              className="rounded-lg object-contain"
            />
          </div>
          <h2 className="text-2xl font-extrabold tracking-tight text-gray-900">
            Create account
          </h2>
          <p className="mt-1 text-xs text-gray-500">Weddo.lk</p>
        </div>

        {errorMsg && (
          <div className="bg-red-50 text-red-600 p-3 rounded-lg text-xs font-medium text-center">
            {errorMsg}
          </div>
        )}

        {/* Register Form */}
        <form className="space-y-4" onSubmit={handleRegister}>
          {/* Account Type Toggle Switch */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-gray-700 mb-2">
              Account Type
            </label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setAccountType('individual')}
                className={`py-2.5 rounded-lg text-sm font-bold border transition ${
                  accountType === 'individual'
                    ? 'bg-orange-400 text-black border-orange-500 shadow-sm'
                    : 'bg-white text-gray-700 border-gray-300'
                }`}
              >
                Individual
              </button>
              <button
                type="button"
                onClick={() => setAccountType('company')}
                className={`py-2.5 rounded-lg text-sm font-bold border transition ${
                  accountType === 'company'
                    ? 'bg-orange-400 text-black border-orange-500 shadow-sm'
                    : 'bg-white text-gray-700 border-gray-300'
                }`}
              >
                Company
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-gray-700 mb-1">
                First Name *
              </label>
              <input
                type="text"
                name="firstName"
                required
                value={formData.firstName}
                onChange={handleChange}
                className="w-full px-3 py-2 text-sm rounded-lg border border-gray-300 focus:outline-none focus:border-orange-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-gray-700 mb-1">
                Last Name
              </label>
              <input
                type="text"
                name="lastName"
                value={formData.lastName}
                onChange={handleChange}
                className="w-full px-3 py-2 text-sm rounded-lg border border-gray-300 focus:outline-none focus:border-orange-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-gray-700 mb-1">
              Email Address *
            </label>
            <input
              type="email"
              name="email"
              required
              value={formData.email}
              onChange={handleChange}
              className="w-full px-3 py-2 text-sm rounded-lg border border-gray-300 focus:outline-none focus:border-orange-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-gray-700 mb-1">
              Phone Number *
            </label>
            <input
              type="tel"
              name="phone"
              required
              placeholder="0712345678"
              pattern="^(?:\+94|0)?7[0-9]{8}$"
              maxLength={12}
              title="Please enter a valid Sri Lankan mobile number (e.g., 0712345678)"
              onChange={(e) => {
                const value = e.target.value.replace(/[^0-9+]/g, '');
                setFormData({ ...formData, phone: value });
              }}
              value={formData.phone}
              className="w-full px-3 py-2 text-sm rounded-lg border border-gray-300 focus:outline-none focus:border-orange-500"
            />
            <span className="text-[10px] text-gray-400 mt-0.5 block">
              Format: 07XXXXXXXX (10 digits)
            </span>
          </div>

          {/* Conditional Fields for Company */}
          {accountType === 'company' && (
            <>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-gray-700 mb-1">
                  Business Name *
                </label>
                <input
                  type="text"
                  name="businessName"
                  required
                  value={formData.businessName}
                  onChange={handleChange}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-gray-300 focus:outline-none focus:border-orange-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-gray-700 mb-1">
                  Business Registration Number *
                </label>
                <input
                  type="text"
                  name="businessRegNo"
                  required
                  value={formData.businessRegNo}
                  onChange={handleChange}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-gray-300 focus:outline-none focus:border-orange-500"
                />
              </div>
            </>
          )}

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-gray-700 mb-1">
                City
              </label>
              <input
                type="text"
                name="city"
                placeholder="e.g. Colombo"
                value={formData.city}
                onChange={handleChange}
                className="w-full px-3 py-2 text-sm rounded-lg border border-gray-300 focus:outline-none focus:border-orange-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-gray-700 mb-1">
                District
              </label>
              <input
                type="text"
                name="district"
                placeholder="e.g. Gampaha"
                value={formData.district}
                onChange={handleChange}
                className="w-full px-3 py-2 text-sm rounded-lg border border-gray-300 focus:outline-none focus:border-orange-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-gray-700 mb-1">
              Password *
            </label>
            <input
              type="password"
              name="password"
              required
              value={formData.password}
              onChange={handleChange}
              className="w-full px-3 py-2 text-sm rounded-lg border border-gray-300 focus:outline-none focus:border-orange-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-gray-700 mb-1">
              Confirm Password *
            </label>
            <input
              type="password"
              name="confirmPassword"
              required
              value={formData.confirmPassword}
              onChange={handleChange}
              className="w-full px-3 py-2 text-sm rounded-lg border border-gray-300 focus:outline-none focus:border-orange-500"
            />
          </div>

          <div className="flex items-center gap-2 text-xs text-gray-600">
            <input
              type="checkbox"
              required
              className="rounded border-gray-300 text-orange-600 focus:ring-orange-500"
            />
            <span>
              I agree to the{' '}
              <Link href="/terms" className="underline font-medium">
                Terms of Service
              </Link>{' '}
              and{' '}
              <Link href="/privacy" className="underline font-medium">
                Privacy policy
              </Link>
            </span>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-orange-500 hover:bg-orange-600 text-white font-semibold py-3 rounded-lg text-sm transition duration-200 shadow-sm"
          >
            {loading ? 'Creating Account...' : 'Create Account'}
          </button>
        </form>

        <div className="text-center text-xs text-gray-500 pt-2">
          Already have an account?{' '}
          <Link
            href="/login"
            className="font-bold text-gray-900 hover:underline"
          >
            Login here
          </Link>
        </div>
      </div>
    </div>
  );
}