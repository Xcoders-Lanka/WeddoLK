// src/app/login/page.tsx
'use client';

import { Suspense, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { CheckCircle2, MailCheck } from 'lucide-react';
import { supabase } from '@/lib/supabaseClient';
import { useGlobalLoader } from '@/components/GlobalLoader';

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { showLoader, hideLoader } = useGlobalLoader();

  const verifyEmail = searchParams.get('verifyEmail') === '1';
  const confirmed = searchParams.get('confirmed') === 'true';
  const registered = searchParams.get('registered') === '1';
  const emailParam = searchParams.get('email') || '';

  const [email, setEmail] = useState(emailParam);
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [needsConfirmationHint, setNeedsConfirmationHint] = useState(false);
  const [resending, setResending] = useState(false);
  const [resendMsg, setResendMsg] = useState('');

  const rawRedirect = searchParams.get('redirect');
  const redirectTo =
    rawRedirect && rawRedirect.startsWith('/') && !rawRedirect.startsWith('//')
      ? rawRedirect
      : '/';

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg('');
    setNeedsConfirmationHint(false);
    setResendMsg('');
    showLoader('Signing you in...', 'Verifying your Weddo.LK account credentials.');

    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (error) {
        const lowerMsg = error.message.toLowerCase();
        if (lowerMsg.includes('email not confirmed')) {
          setNeedsConfirmationHint(true);
          setErrorMsg(
            'Your email is not confirmed yet. Please click the confirmation link sent to your inbox before logging in.'
          );
        } else {
          setErrorMsg(error.message);
        }
      } else {
        router.push(redirectTo);
        router.refresh();
      }
    } catch {
      setErrorMsg('Unable to sign in right now. Please try again.');
    } finally {
      setLoading(false);
      hideLoader();
    }
  };

  const handleResendConfirmation = async () => {
    const targetEmail = email.trim();
    if (!targetEmail) {
      setErrorMsg('Please enter your email address first.');
      return;
    }

    setResending(true);
    setResendMsg('');
    setErrorMsg('');
    showLoader('Sending confirmation email...', `Resending verification link to ${targetEmail}.`);

    try {
      const { error } = await supabase.auth.resend({
        type: 'signup',
        email: targetEmail,
        options: {
          emailRedirectTo: `${window.location.origin}/login?confirmed=true`,
        },
      });

      if (error) {
        setErrorMsg(error.message);
      } else {
        setResendMsg(`Confirmation email resent to ${targetEmail}. Please check your inbox.`);
      }
    } catch {
      setErrorMsg('Failed to resend confirmation email. Please try again.');
    } finally {
      setResending(false);
      hideLoader();
    }
  };

  return (
    <div className="min-h-screen bg-white flex flex-col items-center justify-center py-12 px-4 sm:px-6 lg:px-8 text-gray-900">
      <div className="max-w-md w-full space-y-8 bg-white p-8 rounded-xl border border-gray-100 shadow-sm">
        
        {/* Logo and Header */}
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
            Welcome Back
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            Login to your account
          </p>
        </div>

        {verifyEmail && (
          <div className="bg-amber-50 border border-amber-200 text-amber-900 p-4 rounded-xl text-xs space-y-2">
            <div className="flex items-start gap-2.5">
              <MailCheck className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <p className="font-bold text-sm text-gray-900">
                  Confirm your email address
                </p>
                <p className="text-gray-700 leading-relaxed">
                  We sent a verification link to{' '}
                  <span className="font-semibold text-gray-900">
                    {emailParam || 'your email'}
                  </span>
                  . Please check your inbox (and spam folder) and confirm your email
                  before logging in.
                </p>
              </div>
            </div>
            <div className="pl-7">
              <button
                type="button"
                onClick={handleResendConfirmation}
                disabled={resending}
                className="text-orange-600 hover:underline font-semibold cursor-pointer disabled:opacity-60"
              >
                {resending ? 'Resending...' : "Didn't receive the email? Resend link"}
              </button>
            </div>
          </div>
        )}

        {(confirmed || registered) && (
          <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 p-3.5 rounded-xl text-xs font-medium flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>
              {confirmed
                ? 'Your email has been confirmed! You can now log in.'
                : 'Account created successfully! Please log in below.'}
            </span>
          </div>
        )}

        {resendMsg && (
          <div className="bg-emerald-50 border border-emerald-200 text-emerald-700 p-3 rounded-lg text-xs font-medium text-center">
            {resendMsg}
          </div>
        )}

        {errorMsg && (
          <div className="bg-red-50 text-red-600 p-3 rounded-lg text-xs font-medium text-center space-y-2">
            <p>{errorMsg}</p>
            {needsConfirmationHint && (
              <button
                type="button"
                onClick={handleResendConfirmation}
                disabled={resending}
                className="text-orange-600 hover:underline font-semibold cursor-pointer disabled:opacity-60"
              >
                {resending ? 'Resending...' : 'Resend confirmation email'}
              </button>
            )}
          </div>
        )}

        {/* Login Form */}
        <form className="mt-8 space-y-5" onSubmit={handleLogin}>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-gray-700 mb-1">
              Email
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

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-gray-700 mb-1">
              Password
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              className="w-full px-4 py-2.5 text-sm rounded-lg border border-gray-300 focus:outline-none focus:border-orange-500"
            />
          </div>

          <div className="flex items-center justify-between text-xs">
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" className="rounded border-gray-300 text-orange-600 focus:ring-orange-500" />
              <span className="text-gray-600">Remember Me</span>
            </label>
            <Link href="/forgot-password" className="text-orange-600 hover:underline font-medium">
              Forgot Password?
            </Link>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-orange-500 hover:bg-orange-600 text-white font-semibold py-3 rounded-lg text-sm transition duration-200 shadow-sm"
          >
            {loading ? 'Logging in...' : 'Login'}
          </button>
        </form>

        {/* Footer Link */}
        <div className="text-center text-xs text-gray-500 pt-2">
          Don&apos;t have an account?{' '}
          <Link href="/register" className="font-bold text-gray-900 hover:underline">
            Sign up
          </Link>
        </div>

      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-white flex items-center justify-center text-gray-600 text-sm">
          Loading...
        </div>
      }
    >
      <LoginForm />
    </Suspense>
  );
}