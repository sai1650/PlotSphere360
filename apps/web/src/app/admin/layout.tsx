'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  ShieldAlert,
  Users,
  HardHat,
  Compass,
  FileCheck,
  FileSpreadsheet,
  Building,
  Eye,
  BarChart3,
  FileText,
  Settings,
  LogOut,
  ShieldCheck,
  CheckCircle2,
  Menu,
  X,
  Lock
} from 'lucide-react';
import { useAppStore, UserRole } from '@/stores/useAppStore';
import { getAuthToken, logoutUser, verifyAuthSession } from '@/services/api';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { authenticatedUser, setAuthenticatedUser, setRole, setQuickNotification } = useAppStore();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [authChecked, setAuthChecked] = useState(false);
  const [isAuthorized, setIsAuthorized] = useState(false);

  // Strict Admin Role & Authentication Guard
  useEffect(() => {
    let isMounted = true;

    async function checkAccess() {
      const token = getAuthToken();
      if (!token) {
        if (isMounted) router.replace('/login');
        return;
      }

      const { valid, user } = await verifyAuthSession();
      if (!isMounted) return;

      if (!valid || !user) {
        router.replace('/login');
        return;
      }

      const role = user.role.toUpperCase() as UserRole;
      setAuthenticatedUser({
        id: user.id,
        email: user.email,
        full_name: user.full_name,
        role,
      });
      setRole(role);

      if (role !== 'ADMIN' && role !== 'SUPER_ADMIN' && role !== 'OWNER') {
        setQuickNotification('Access Denied: Administrative credentials required.');
        if (role === 'CLIENT') {
          router.replace('/client/dashboard');
        } else if (role === 'BUILDER') {
          router.replace('/builder/dashboard');
        } else {
          router.replace('/login');
        }
        return;
      }

      setIsAuthorized(true);
      setAuthChecked(true);
    }

    checkAccess();

    return () => {
      isMounted = false;
    };
  }, [router, setAuthenticatedUser, setRole, setQuickNotification]);

  const navItems = [
    { href: '/admin/dashboard', label: 'Platform Overview', icon: BarChart3 },
    { href: '/admin/clients', label: 'Client Management', icon: Users },
    { href: '/admin/builders', label: 'Builder Management', icon: HardHat },
    { href: '/admin/assignments', label: 'Project Assignments', icon: FileCheck },
    { href: '/admin/ventures', label: 'Ventures & Plots', icon: Compass },
    { href: '/admin/communications', label: 'Communication Oversight', icon: Eye, badge: 'Audit' },
    { href: '/admin/construction', label: 'Construction Monitoring', icon: Building },
    { href: '/admin/analytics', label: 'Executive Analytics', icon: BarChart3 },
    { href: '/admin/audit-logs', label: 'System Audit Logs', icon: FileText },
    { href: '/admin/settings', label: 'Platform Settings', icon: Settings },
  ];

  const handleLogout = async () => {
    setAuthenticatedUser(null);
    await logoutUser();
    router.replace('/login');
  };

  if (!authChecked || !isAuthorized) {
    return (
      <div className="min-h-screen bg-ivory-50 flex items-center justify-center">
        <div className="text-center space-y-3">
          <div className="w-8 h-8 border-3 border-charcoal-900 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-xs font-semibold text-charcoal-600">Verifying administrator credentials...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-ivory-50 flex flex-col font-sans text-charcoal-900">
      {/* Top Admin Header */}
      <header className="sticky top-0 z-40 w-full border-b border-border-subtle bg-white shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between h-16">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="lg:hidden p-2 rounded-xl text-charcoal-700 hover:bg-ivory-100"
            >
              {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>

            <Link href="/admin/dashboard" className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-charcoal-900 text-white flex items-center justify-center shadow-soft">
                <Lock className="w-5 h-5 text-warm-gold" />
              </div>
              <div>
                <span className="font-serif font-bold text-lg text-charcoal-900 block leading-tight">
                  PlotSphere <span className="text-forest-700 font-sans text-xs font-bold uppercase tracking-wider">Admin</span>
                </span>
                <span className="text-[10px] text-charcoal-500 block leading-none">
                  Platform Oversight & Compliance Ledger
                </span>
              </div>
            </Link>
          </div>

          <div className="flex items-center gap-4">
            <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-forest-50 border border-forest-100 text-xs">
              <ShieldCheck className="w-4 h-4 text-forest-700" />
              <span className="text-forest-900 font-semibold">Audited Oversight Session</span>
            </div>

            <div className="flex items-center gap-2 text-right">
              <div className="w-8 h-8 rounded-full overflow-hidden border border-border-medium">
                <img
                  src="https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=200&h=200&q=80"
                  alt="K. Ramanathan"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="hidden sm:block text-left">
                <span className="text-xs font-bold text-charcoal-900 block leading-tight">
                  {authenticatedUser?.full_name || 'K. Ramanathan'}
                </span>
                <span className="text-[10px] text-charcoal-500 block leading-none">
                  Platform Administrator
                </span>
              </div>
            </div>

            <button
              onClick={handleLogout}
              data-testid="logout-btn"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold text-charcoal-700 hover:text-red-700 hover:bg-red-50 border border-border-subtle hover:border-red-200 transition-colors cursor-pointer"
              title="Sign Out"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </header>

      <div className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 flex gap-6">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:block w-64 shrink-0 space-y-1">
          <div className="customer-card p-3 rounded-2xl bg-white border border-border-subtle space-y-1">
            <span className="px-3 py-2 text-[10px] font-bold uppercase tracking-wider text-charcoal-400 block">
              Platform Administration
            </span>
            {navItems.map((item) => {
              const isActive = pathname === item.href;
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`w-full px-3 py-2.5 rounded-xl text-xs font-semibold flex items-center justify-between transition-colors ${
                    isActive
                      ? 'bg-charcoal-900 text-white shadow-soft font-bold'
                      : 'text-charcoal-700 hover:bg-ivory-100 hover:text-charcoal-900'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <Icon className={`w-4 h-4 ${isActive ? 'text-warm-gold' : 'text-forest-700'}`} />
                    <span>{item.label}</span>
                  </div>
                  {item.badge && (
                    <span className="px-1.5 py-0.5 rounded-md bg-forest-700 text-white text-[9px] font-bold">
                      {item.badge}
                    </span>
                  )}
                </Link>
              );
            })}
          </div>

          <div className="p-4 rounded-2xl bg-ivory-100 border border-border-subtle text-xs space-y-1 text-charcoal-600">
            <span className="font-bold text-charcoal-900 block">Audit Logging Active</span>
            <p className="text-[11px]">
              Every administrative inspection is recorded in immutable audit logs in compliance with platform privacy guidelines.
            </p>
          </div>
        </aside>

        {/* Mobile Sidebar */}
        {sidebarOpen && (
          <div className="fixed inset-0 z-50 bg-charcoal-900/40 backdrop-blur-xs flex lg:hidden">
            <div className="w-72 bg-white h-full p-4 space-y-2 shadow-elevated">
              <div className="flex items-center justify-between pb-3 border-b border-border-subtle">
                <span className="font-serif font-bold text-base text-charcoal-900">Admin Control</span>
                <button onClick={() => setSidebarOpen(false)} className="p-1 rounded-md text-charcoal-500">
                  <X className="w-5 h-5" />
                </button>
              </div>
              {navItems.map((item) => {
                const isActive = pathname === item.href;
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setSidebarOpen(false)}
                    className={`w-full px-3 py-2 rounded-xl text-xs font-semibold flex items-center gap-2.5 ${
                      isActive ? 'bg-charcoal-900 text-white' : 'text-charcoal-700 hover:bg-ivory-100'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </div>
          </div>
        )}

        {/* Admin Content Area */}
        <main className="flex-1 min-w-0">
          {children}
        </main>
      </div>
    </div>
  );
}
