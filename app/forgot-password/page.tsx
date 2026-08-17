// src/app/forgot-password/page.tsx
'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { supabase } from '@/lib/supabaseClient';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [loading, setLoading] = useState(false);

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg('');
    setMessage('');

    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/update-password`,
    });

    if (error) {
      setErrorMsg(error.message);
    } else {
      setMessage('Password reset link sent to your email address!');
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-white flex flex-col items-center justify-center py-12 px-4 sm:px-6 lg:px-8 text-gray-900">
      <div className="max-w-md w-full space-y-6 bg-white p-8 rounded-xl border border-gray-100 shadow-sm text-center">
        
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
          Forgot Password
        </h2>
        <p className="text-xs text-gray-500">
          Enter your email to receive a reset code.
        </p>

        {errorMsg && (
          <div className="bg-red-50 text-red-600 p-3 rounded-lg text-xs font-medium">
            {errorMsg}
          </div>
        )}

        {message && (
          <div className="bg-emerald-50 text-emerald-600 p-3 rounded-lg text-xs font-medium">
            {message}
          </div>
        )}

        <form className="mt-6 space-y-4 text-left" onSubmit={handleReset}>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-gray-700 mb-1">
              Email Address
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="youremail@gmail.com"
              className="w-full px-4 py-2.5 text-sm rounded-lg border border-gray-300 focus:outline-none focus:border-orange-500"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-orange-500 hover:bg-orange-600 text-white font-semibold py-3 rounded-lg text-sm transition duration-200 shadow-sm"
          >
            {loading ? 'Sending...' : 'Send Reset Code'}
          </button>
        </form>

        <div className="text-xs text-gray-500 pt-2">
          Remember your password?{' '}
          <Link href="/login" className="font-bold text-gray-900 hover:underline">
            Back to login
          </Link>
        </div>

      </div>
    </div>
  );
}