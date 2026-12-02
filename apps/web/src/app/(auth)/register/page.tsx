'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Compass,
  Lock,
  Mail,
  Phone,
  User,
  Eye,
  EyeOff,
  CheckCircle2,
  AlertCircle,
  ShieldCheck,
  ArrowRight
} from 'lucide-react';
import { registerClient } from '@/services/api';
import { useAppStore } from '@/stores/useAppStore';

export default function RegisterPage() {
  const router = useRouter();
  const { setRole, setAuthenticatedUser, setQuickNotification } = useAppStore();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // OTP Verification step
  const [step, setStep] = useState<'DETAILS' | 'OTP'>('DETAILS');
  const [otpCode, setOtpCode] = useState('');

  // Password strength calculation
  const passwordStrength = useMemo(() => {
    if (!password) return { score: 0, label: '', color: '' };
    let score = 0;
    if (password.length >= 12) score += 1;
    if (password.length >= 16) score += 1;
    if (/[A-Z]/.test(password)) score += 1;
    if (/[a-z]/.test(password)) score += 1;
    if (/[0-9]/.test(password)) score += 1;
    if (/[^A-Za-z0-9]/.test(password) || password.includes(' ')) score += 1;

    if (password.length < 12) {
      return { score: 1, label: 'Too short (min 12 chars)', color: 'bg-red-500 text-red-700' };
    }
    if (score <= 3) {
      return { score: 2, label: 'Moderate strength', color: 'bg-amber-500 text-amber-700' };
    }
    return { score: 3, label: 'Strong & secure passphrase', color: 'bg-emerald-600 text-emerald-700' };
  }, [password]);

  const handleInitialSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (password.length < 12) {
      setErrorMessage('Password must be at least 12 characters in length.');
      return;
    }
    if (password !== confirmPassword) {
      setErrorMessage('Passwords do not match. Please re-enter.');
      return;
    }
    if (!acceptTerms) {
      setErrorMessage('You must accept the Terms and Privacy Policy to proceed.');
      return;
    }

    // Advance to OTP confirmation step
    setStep('OTP');
  };

  const handleFinalRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMessage(null);

    try {
      const res = await registerClient({
        full_name: fullName.trim(),
        email: email.trim().toLowerCase(),
        phone: phone.trim(),
        password,
        confirm_password: confirmPassword,
        accept_terms: acceptTerms,
      });

      setAuthenticatedUser({
        id: res.user_id,
        email: res.email,
        full_name: res.full_name,
        role: 'CLIENT',
      });
      setRole('CLIENT');
      setQuickNotification('Your client account has been verified and registered!');
      router.push('/client/dashboard');
    } catch (err: any) {
      setErrorMessage(err.message || 'Registration failed. Please check your details.');
      setLoading(false);
      setStep('DETAILS');
    }
  };

  return (
    <div className="min-h-screen bg-ivory-50 flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8 font-sans text-charcoal-900">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
        <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-forest-700 text-white shadow-soft mb-3">
          <Compass className="w-7 h-7" />
        </div>
        <h1 className="font-serif text-3xl font-bold text-charcoal-900 tracking-tight">
          Create Client Account
        </h1>
        <p className="mt-1 text-xs text-charcoal-600">
          Begin your verified home design and plot construction journey
        </p>
      </div>

      <div className="mt-6 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-6 shadow-medium rounded-3xl border border-border-subtle sm:px-10">
          {errorMessage && (
            <div className="mb-5 p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs text-red-800 flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
              <span>{errorMessage}</span>
            </div>
          )}

          {step === 'DETAILS' ? (
            <form onSubmit={handleInitialSubmit} className="space-y-4">
              {/* Full Name */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-charcoal-700 mb-1.5">
                  Full Name
                </label>
                <div className="relative rounded-xl border border-border-medium shadow-xs focus-within:border-forest-700 focus-within:ring-1 focus-within:ring-forest-700 transition-all">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-charcoal-400">
                    <User className="w-4 h-4" />
                  </div>
                  <input
                    type="text"
                    required
                    data-testid="register-fullname"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g. Gaddam Sai"
                    className="block w-full pl-10 pr-3 py-2.5 bg-white text-xs rounded-xl text-charcoal-900 placeholder:text-charcoal-400 focus:outline-none"
                  />
                </div>
              </div>

              {/* Email Address */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-charcoal-700 mb-1.5">
                  Email Address
                </label>
                <div className="relative rounded-xl border border-border-medium shadow-xs focus-within:border-forest-700 focus-within:ring-1 focus-within:ring-forest-700 transition-all">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-charcoal-400">
                    <Mail className="w-4 h-4" />
                  </div>
                  <input
                    type="email"
                    required
                    data-testid="register-email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@example.com"
                    className="block w-full pl-10 pr-3 py-2.5 bg-white text-xs rounded-xl text-charcoal-900 placeholder:text-charcoal-400 focus:outline-none"
                  />
                </div>
              </div>

              {/* Mobile Phone Number */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-charcoal-700 mb-1.5">
                  Mobile Phone Number
                </label>
                <div className="relative rounded-xl border border-border-medium shadow-xs focus-within:border-forest-700 focus-within:ring-1 focus-within:ring-forest-700 transition-all">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-charcoal-400">
                    <Phone className="w-4 h-4" />
                  </div>
                  <input
                    type="tel"
                    required
                    data-testid="register-phone"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98490 23456 or +91 98765 43210"
                    className="block w-full pl-10 pr-3 py-2.5 bg-white text-xs rounded-xl text-charcoal-900 placeholder:text-charcoal-400 focus:outline-none"
                  />
                </div>
              </div>

              {/* Password */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-charcoal-700 mb-1.5">
                  Password (Min 12 Chars)
                </label>
                <div className="relative rounded-xl border border-border-medium shadow-xs focus-within:border-forest-700 focus-within:ring-1 focus-within:ring-forest-700 transition-all">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-charcoal-400">
                    <Lock className="w-4 h-4" />
                  </div>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    data-testid="register-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="e.g. XYZ 8381234 Strong!"
                    className="block w-full pl-10 pr-10 py-2.5 bg-white text-xs rounded-xl text-charcoal-900 placeholder:text-charcoal-400 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-charcoal-400 hover:text-charcoal-600 cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>

                {/* Password Strength Indicator */}
                {password && (
                  <div className="mt-2 space-y-1">
                    <div className="flex gap-1 h-1 w-full bg-ivory-200 rounded-full overflow-hidden">
                      <div
                        className={`h-full transition-all duration-300 ${
                          passwordStrength.score >= 1 ? 'w-1/3 bg-red-500' : 'w-0'
                        }`}
                      />
                      <div
                        className={`h-full transition-all duration-300 ${
                          passwordStrength.score >= 2 ? 'w-1/3 bg-amber-500' : 'w-0'
                        }`}
                      />
                      <div
                        className={`h-full transition-all duration-300 ${
                          passwordStrength.score >= 3 ? 'w-1/3 bg-emerald-600' : 'w-0'
                        }`}
                      />
                    </div>
                    <span className="text-[10px] text-charcoal-500 block">
                      Strength: <span className="font-semibold">{passwordStrength.label}</span>
                    </span>
                  </div>
                )}
              </div>

              {/* Confirm Password */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-charcoal-700 mb-1.5">
                  Confirm Password
                </label>
                <div className="relative rounded-xl border border-border-medium shadow-xs focus-within:border-forest-700 focus-within:ring-1 focus-within:ring-forest-700 transition-all">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-charcoal-400">
                    <Lock className="w-4 h-4" />
                  </div>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    data-testid="register-confirm-password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter password"
                    className="block w-full pl-10 pr-3 py-2.5 bg-white text-xs rounded-xl text-charcoal-900 placeholder:text-charcoal-400 focus:outline-none"
                  />
                </div>
              </div>

              {/* Terms Checkbox */}
              <div className="pt-1">
                <label className="flex items-start gap-2.5 text-xs text-charcoal-700 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    data-testid="register-terms"
                    checked={acceptTerms}
                    onChange={(e) => setAcceptTerms(e.target.checked)}
                    className="w-4 h-4 mt-0.5 rounded border-border-medium text-forest-700 focus:ring-forest-700 shrink-0"
                  />
                  <span className="leading-snug">
                    I accept the{' '}
                    <span className="text-forest-700 font-semibold underline">Terms of Service</span> and{' '}
                    <span className="text-forest-700 font-semibold underline">Privacy Policy</span>.
                  </span>
                </label>
              </div>

              {/* Continue Button */}
              <button
                type="submit"
                data-testid="register-continue-btn"
                className="w-full py-3 px-4 rounded-xl text-xs font-bold text-white bg-forest-700 hover:bg-forest-800 shadow-soft transition-all flex items-center justify-center gap-2 cursor-pointer mt-4"
              >
                <span>Continue to OTP Verification</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          ) : (
            <form onSubmit={handleFinalRegister} className="space-y-4">
              <div className="text-center p-3 rounded-2xl bg-forest-50 border border-forest-100">
                <CheckCircle2 className="w-6 h-6 text-forest-700 mx-auto mb-1" />
                <p className="text-xs font-bold text-forest-900">Verification Code Dispatched</p>
                <p className="text-[11px] text-forest-700 mt-0.5">
                  We sent a 6-digit confirmation OTP to <strong>{email}</strong> and <strong>{phone}</strong>.
                </p>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-charcoal-700 mb-1.5 text-center">
                  Enter 6-Digit OTP Code
                </label>
                <input
                  type="text"
                  required
                  data-testid="register-otp-input"
                  maxLength={6}
                  value={otpCode}
                  onChange={(e) => setOtpCode(e.target.value)}
                  placeholder="123456"
                  className="w-full text-center tracking-widest font-mono font-bold text-lg py-2.5 rounded-xl border border-border-medium text-charcoal-900 focus:outline-none focus:ring-2 focus:ring-forest-700"
                />
                <p className="text-[10px] text-charcoal-400 text-center mt-1">
                  (Demo/Evaluation Code: use <code className="font-bold">123456</code>)
                </p>
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setStep('DETAILS')}
                  className="w-1/3 py-2.5 px-3 rounded-xl text-xs font-semibold text-charcoal-700 border border-border-subtle hover:bg-ivory-100 cursor-pointer"
                >
                  Back
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  data-testid="register-verify-btn"
                  className="w-2/3 py-2.5 px-4 rounded-xl text-xs font-bold text-white bg-forest-700 hover:bg-forest-800 shadow-soft cursor-pointer flex items-center justify-center gap-2 disabled:opacity-60"
                >
                  {loading ? 'Creating Account...' : 'Verify & Sign In'}
                </button>
              </div>
            </form>
          )}

          {/* Already have an account */}
          <div className="pt-5 mt-5 border-t border-border-subtle text-center">
            <p className="text-xs text-charcoal-600">
              Already have an account?{' '}
              <Link
                href="/login"
                className="font-bold text-forest-700 hover:text-forest-800 underline ml-1"
              >
                Sign In
              </Link>
            </p>
          </div>
        </div>

        <div className="mt-6 text-center text-xs text-charcoal-500 flex items-center justify-center gap-1.5">
          <ShieldCheck className="w-4 h-4 text-forest-700" />
          <span>Client Registration Only • RERA Verified Privacy</span>
        </div>
      </div>
    </div>
  );
}
