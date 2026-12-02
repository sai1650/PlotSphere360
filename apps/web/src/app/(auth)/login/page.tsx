'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Compass,
  Lock,
  Mail,
  Phone,
  Eye,
  EyeOff,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  KeyRound,
  Sparkles
} from 'lucide-react';
import { loginUser, forgotPassword, resetPassword, getAuthToken, verifyAuthSession } from '@/services/api';
import { useAppStore, UserRole } from '@/stores/useAppStore';

export default function LoginPage() {
  const router = useRouter();
  const { setRole, setAuthenticatedUser, setQuickNotification } = useAppStore();

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [mfaCode, setMfaCode] = useState('');
  const [requiresMfa, setRequiresMfa] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // If already authenticated with a valid session, redirect to role dashboard
  React.useEffect(() => {
    let isMounted = true;
    async function checkExistingAuth() {
      const token = getAuthToken();
      if (!token) return;
      const { valid, user } = await verifyAuthSession();
      if (isMounted && valid && user) {
        const role = user.role.toUpperCase() as UserRole;
        setAuthenticatedUser({ ...user, role });
        setRole(role);
        if (role === 'CLIENT') router.replace('/client/dashboard');
        else if (role === 'BUILDER') router.replace('/builder/dashboard');
        else router.replace('/admin/dashboard');
      }
    }
    checkExistingAuth();
    return () => { isMounted = false; };
  }, [router, setAuthenticatedUser, setRole]);

  // Forgot password modal state
  const [showForgotModal, setShowForgotModal] = useState(false);
  const [forgotIdentifier, setForgotIdentifier] = useState('');
  const [forgotStep, setForgotStep] = useState<'REQUEST' | 'RESET'>('REQUEST');
  const [resetOtp, setResetOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [forgotSuccess, setForgotSuccess] = useState<string | null>(null);
  const [forgotError, setForgotError] = useState<string | null>(null);
  const [forgotLoading, setForgotLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!identifier.trim() || !password) {
      setErrorMessage('Please enter your email or phone number and password.');
      return;
    }

    setLoading(true);
    setErrorMessage(null);

    try {
      const res = await loginUser(
        identifier.trim(),
        password,
        rememberMe,
        requiresMfa ? mfaCode.trim() : undefined
      );

      // Check if MFA is required
      if (res.requires_mfa) {
        setRequiresMfa(true);
        setLoading(false);
        setErrorMessage(null);
        return;
      }

      // Successful login
      const role = res.role.toUpperCase() as UserRole;
      setAuthenticatedUser({
        id: res.user_id,
        email: res.email,
        full_name: res.full_name,
        role,
      });
      setRole(role);
      setQuickNotification(`Welcome back, ${res.full_name}!`);

      // Strictly isolate destination dashboard by authenticated role
      if (role === 'CLIENT') {
        router.push('/client/dashboard');
      } else if (role === 'BUILDER') {
        router.push('/builder/dashboard');
      } else if (role === 'ADMIN' || role === 'SUPER_ADMIN' || role === 'OWNER') {
        router.push('/admin/dashboard');
      } else {
        router.push('/client/dashboard');
      }
    } catch (err: any) {
      setErrorMessage(err.message || 'Invalid email/phone or password.');
      setLoading(false);
    }
  };

  const handleSendForgotOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!forgotIdentifier.trim()) {
      setForgotError('Please enter your email or phone number.');
      return;
    }
    setForgotLoading(true);
    setForgotError(null);
    try {
      const res = await forgotPassword(forgotIdentifier.trim());
      setForgotSuccess(res.message);
      if (res.demo_hint) {
        setForgotSuccess(`${res.message} (${res.demo_hint})`);
      }
      setForgotStep('RESET');
    } catch (err: any) {
      setForgotError(err.message || 'Could not process password reset request.');
    } finally {
      setForgotLoading(false);
    }
  };

  const handleCompleteReset = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      setForgotError('New passwords do not match.');
      return;
    }
    if (newPassword.length < 12) {
      setForgotError('New password must be at least 12 characters.');
      return;
    }
    setForgotLoading(true);
    setForgotError(null);
    try {
      const res = await resetPassword(forgotIdentifier.trim(), resetOtp.trim(), newPassword, confirmPassword);
      setForgotSuccess(res.message);
      setTimeout(() => {
        setShowForgotModal(false);
        setForgotStep('REQUEST');
        setForgotSuccess(null);
        setPassword(newPassword);
        setIdentifier(forgotIdentifier);
      }, 1500);
    } catch (err: any) {
      setForgotError(err.message || 'Invalid recovery code.');
    } finally {
      setForgotLoading(false);
    }
  };

  const fillQuickCredentials = (role: 'CLIENT' | 'BUILDER' | 'ADMIN') => {
    if (role === 'CLIENT') {
      setIdentifier('client@plotsphere.com');
      setPassword('PlotSphere#2026Client!');
      setRequiresMfa(false);
      setMfaCode('');
    } else if (role === 'BUILDER') {
      setIdentifier('builder@plotsphere.com');
      setPassword('PlotSphere#2026Builder!');
      setRequiresMfa(false);
      setMfaCode('');
    } else {
      setIdentifier('admin@plotsphere.com');
      setPassword('PlotSphere#2026Admin!');
      setRequiresMfa(true);
      setMfaCode('123456');
    }
    setErrorMessage(null);
  };

  return (
    <div className="min-h-screen bg-ivory-50 flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8 font-sans text-charcoal-900">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
        {/* Brand Logo */}
        <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-forest-700 text-white shadow-soft mb-3">
          <Compass className="w-7 h-7" />
        </div>
        <h1 className="font-serif text-3xl font-bold text-charcoal-900 tracking-tight">
          PlotSphere AI 360
        </h1>
        <p className="mt-1 text-xs text-charcoal-600">
          Sign in to access your verified architectural portal
        </p>
      </div>

      <div className="mt-6 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-6 shadow-medium rounded-3xl border border-border-subtle sm:px-10">
          {errorMessage && (
            <div data-testid="error-message" className="mb-5 p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs text-red-800 flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
              <span>{errorMessage}</span>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            {/* Email or Phone */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-charcoal-700 mb-1.5">
                Email Address or Mobile Phone
              </label>
              <div className="relative rounded-xl border border-border-medium shadow-xs focus-within:border-forest-700 focus-within:ring-1 focus-within:ring-forest-700 transition-all">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-charcoal-400">
                  <Mail className="w-4 h-4" />
                </div>
                <input
                  type="text"
                  required
                  data-testid="identifier-input"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="client@plotsphere.com or +91 98490 23456"
                  className="block w-full pl-10 pr-3 py-2.5 bg-white text-xs rounded-xl text-charcoal-900 placeholder:text-charcoal-400 focus:outline-none"
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-bold uppercase tracking-wider text-charcoal-700">
                  Password
                </label>
                <button
                  type="button"
                  onClick={() => {
                    setForgotIdentifier(identifier);
                    setShowForgotModal(true);
                  }}
                  className="text-xs text-forest-700 hover:text-forest-800 font-semibold cursor-pointer"
                >
                  Forgot password?
                </button>
              </div>
              <div className="relative rounded-xl border border-border-medium shadow-xs focus-within:border-forest-700 focus-within:ring-1 focus-within:ring-forest-700 transition-all">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-charcoal-400">
                  <Lock className="w-4 h-4" />
                </div>
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  data-testid="password-input"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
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
            </div>

            {/* Two-Factor Authentication Prompt (for Admin) */}
            {requiresMfa && (
              <div className="p-3.5 rounded-2xl bg-forest-50 border border-forest-200 space-y-2 animate-in fade-in duration-200">
                <div className="flex items-center gap-2 text-xs font-bold text-forest-900">
                  <KeyRound className="w-4 h-4 text-forest-700" />
                  <span>Two-Factor Authentication Code Required</span>
                </div>
                <p className="text-[11px] text-forest-800">
                  Enter the 6-digit verification code from your authenticator app (Demo: use <code className="bg-white px-1.5 py-0.5 rounded font-mono font-bold">123456</code>).
                </p>
                <input
                  type="text"
                  maxLength={6}
                  data-testid="mfa-input"
                  value={mfaCode}
                  onChange={(e) => setMfaCode(e.target.value)}
                  placeholder="123456"
                  className="w-full text-center tracking-widest font-mono text-base py-2 rounded-xl border border-forest-300 bg-white font-bold text-charcoal-900 focus:outline-none focus:ring-2 focus:ring-forest-700"
                />
              </div>
            )}

            {/* Remember Me */}
            <div className="flex items-center justify-between pt-1">
              <label className="flex items-center gap-2 text-xs text-charcoal-700 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="w-4 h-4 rounded border-border-medium text-forest-700 focus:ring-forest-700"
                />
                <span>Remember me on this device (30 days)</span>
              </label>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              data-testid="submit-btn"
              className="w-full py-3 px-4 rounded-xl text-xs font-bold text-white bg-forest-700 hover:bg-forest-800 shadow-soft transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
            >
              {loading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>Authenticating...</span>
                </>
              ) : (
                <>
                  <span>Sign In</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          {/* Client Registration Link */}
          <div className="pt-5 mt-5 border-t border-border-subtle text-center">
            <p className="text-xs text-charcoal-600">
              Don't have an account yet?{' '}
              <Link
                href="/register"
                data-testid="register-link"
                className="font-bold text-forest-700 hover:text-forest-800 underline ml-1"
              >
                Create Account (Clients Only)
              </Link>
            </p>
          </div>

          {/* Quick Demo Credentials Helper (Autofills credentials into form) */}
          <div className="mt-6 pt-4 border-t border-border-subtle">
            <span className="text-[10px] font-bold uppercase tracking-wider text-charcoal-400 block text-center mb-2">
              Evaluation Credentials Autofill:
            </span>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                data-testid="client-demo-btn"
                onClick={() => fillQuickCredentials('CLIENT')}
                className="py-1.5 px-2 rounded-lg bg-ivory-100 hover:bg-forest-50 hover:text-forest-800 text-[11px] font-semibold text-charcoal-700 border border-border-subtle transition-colors cursor-pointer text-center"
              >
                Client Demo
              </button>
              <button
                type="button"
                data-testid="builder-demo-btn"
                onClick={() => fillQuickCredentials('BUILDER')}
                className="py-1.5 px-2 rounded-lg bg-ivory-100 hover:bg-amber-50 hover:text-amber-800 text-[11px] font-semibold text-charcoal-700 border border-border-subtle transition-colors cursor-pointer text-center"
              >
                Builder Demo
              </button>
              <button
                type="button"
                data-testid="admin-demo-btn"
                onClick={() => fillQuickCredentials('ADMIN')}
                className="py-1.5 px-2 rounded-lg bg-ivory-100 hover:bg-slate-100 hover:text-slate-800 text-[11px] font-semibold text-charcoal-700 border border-border-subtle transition-colors cursor-pointer text-center"
              >
                Admin Demo
              </button>
            </div>
          </div>
        </div>

        {/* Security Assurance Badge */}
        <div className="mt-6 text-center text-xs text-charcoal-500 flex items-center justify-center gap-1.5">
          <ShieldCheck className="w-4 h-4 text-forest-700" />
          <span>Argon2id Encrypted • Role-Isolated Architecture</span>
        </div>
      </div>

      {/* Forgot Password Modal */}
      {showForgotModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-charcoal-900/40 backdrop-blur-xs p-4">
          <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl border border-border-subtle space-y-4 animate-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-3 border-b border-border-subtle">
              <h3 className="font-serif text-lg font-bold text-charcoal-900">
                {forgotStep === 'REQUEST' ? 'Reset Your Password' : 'Enter Verification Code'}
              </h3>
              <button
                onClick={() => setShowForgotModal(false)}
                className="text-charcoal-400 hover:text-charcoal-700 cursor-pointer font-bold"
              >
                ✕
              </button>
            </div>

            {forgotError && (
              <div className="p-3 rounded-xl bg-red-50 text-red-800 text-xs border border-red-200">
                {forgotError}
              </div>
            )}
            {forgotSuccess && (
              <div className="p-3 rounded-xl bg-green-50 text-green-800 text-xs border border-green-200">
                {forgotSuccess}
              </div>
            )}

            {forgotStep === 'REQUEST' ? (
              <form onSubmit={handleSendForgotOtp} className="space-y-4">
                <p className="text-xs text-charcoal-600 leading-relaxed">
                  Enter your registered email address or mobile phone number. We will dispatch a 6-digit recovery code.
                </p>
                <div>
                  <label className="block text-xs font-bold text-charcoal-700 mb-1">
                    Email or Phone
                  </label>
                  <input
                    type="text"
                    required
                    value={forgotIdentifier}
                    onChange={(e) => setForgotIdentifier(e.target.value)}
                    placeholder="client@plotsphere.com or +91 98490 23456"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-border-medium text-xs text-charcoal-900 focus:outline-none focus:border-forest-700"
                  />
                </div>
                <div className="flex items-center justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowForgotModal(false)}
                    className="px-4 py-2 rounded-xl text-xs font-semibold text-charcoal-600 hover:bg-ivory-100 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={forgotLoading}
                    className="px-5 py-2 rounded-xl text-xs font-bold text-white bg-forest-700 hover:bg-forest-800 cursor-pointer"
                  >
                    {forgotLoading ? 'Sending...' : 'Send Recovery Code'}
                  </button>
                </div>
              </form>
            ) : (
              <form onSubmit={handleCompleteReset} className="space-y-3">
                <div>
                  <label className="block text-xs font-bold text-charcoal-700 mb-1">
                    6-Digit Verification Code
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={6}
                    value={resetOtp}
                    onChange={(e) => setResetOtp(e.target.value)}
                    placeholder="492815"
                    className="w-full text-center tracking-widest font-mono font-bold text-base py-2 rounded-xl border border-border-medium text-charcoal-900"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-charcoal-700 mb-1">
                    New Password (Min 12 Characters)
                  </label>
                  <input
                    type="password"
                    required
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="e.g. XYZ 8381234 Strong!"
                    className="w-full px-3.5 py-2 rounded-xl border border-border-medium text-xs text-charcoal-900"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-charcoal-700 mb-1">
                    Confirm New Password
                  </label>
                  <input
                    type="password"
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter password"
                    className="w-full px-3.5 py-2 rounded-xl border border-border-medium text-xs text-charcoal-900"
                  />
                </div>
                <div className="flex items-center justify-end gap-2 pt-2">
                  <button
                    type="submit"
                    disabled={forgotLoading}
                    className="w-full py-2.5 rounded-xl text-xs font-bold text-white bg-forest-700 hover:bg-forest-800 cursor-pointer"
                  >
                    {forgotLoading ? 'Updating Password...' : 'Save New Password & Sign In'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
