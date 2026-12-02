'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  HardHat,
  Inbox,
  Briefcase,
  FileSpreadsheet,
  CheckSquare,
  UploadCloud,
  MessageSquare,
  FileBarChart2,
  LogOut,
  ShieldCheck,
  Building2,
  Menu,
  X,
  UserCheck
} from 'lucide-react';
import { useAppStore, UserRole } from '@/stores/useAppStore';
import { getAuthToken, logoutUser, verifyAuthSession } from '@/services/api';

export default function BuilderLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { authenticatedUser, setAuthenticatedUser, setRole, setQuickNotification } = useAppStore();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [authChecked, setAuthChecked] = useState(false);
  const [isAuthorized, setIsAuthorized] = useState(false);

  // Strict Builder Role & Authentication Guard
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

      if (role !== 'BUILDER') {
        setQuickNotification('Access Forbidden: Contractor dashboard is restricted to assigned builders.');
        if (role === 'CLIENT') {
          router.replace('/client/dashboard');
        } else if (role === 'ADMIN' || role === 'SUPER_ADMIN' || role === 'OWNER') {
          router.replace('/admin/dashboard');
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
    { href: '/builder/dashboard', label: 'Dashboard Overview', icon: Briefcase },
    { href: '/builder/requests', label: 'Received Client Requests', icon: Inbox, badge: 'New' },
    { href: '/builder/projects', label: 'Assigned Projects', icon: Building2 },
    { href: '/builder/quotations', label: 'Prepare Quotations', icon: FileSpreadsheet },
    { href: '/builder/tasks', label: 'Construction Tasks', icon: CheckSquare },
    { href: '/builder/site-updates', label: 'Upload Site Updates', icon: UploadCloud },
    { href: '/builder/messages', label: 'Client Messages', icon: MessageSquare },
    { href: '/builder/reports', label: 'Project Reports', icon: FileBarChart2 },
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
          <div className="w-8 h-8 border-3 border-amber-600 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-xs font-semibold text-charcoal-600">Verifying contractor access...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-ivory-50 flex flex-col font-sans text-charcoal-900">
      {/* Top Header */}
      <header className="sticky top-0 z-40 w-full border-b border-border-subtle bg-white shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between h-16">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="lg:hidden p-2 rounded-xl text-charcoal-700 hover:bg-ivory-100"
            >
              {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>

            <Link href="/builder/dashboard" className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-warm-amber text-white flex items-center justify-center shadow-soft">
                <HardHat className="w-5 h-5" />
              </div>
              <div>
                <span className="font-serif font-bold text-lg text-charcoal-900 block leading-tight">
                  PlotSphere <span className="text-warm-amber font-sans text-xs">Contractor</span>
                </span>
                <span className="text-[10px] text-charcoal-500 block leading-none">
                  Sri Balaji Mega Infra Portal
                </span>
              </div>
            </Link>
          </div>

          <div className="flex items-center gap-4">
            <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-forest-50 border border-forest-100 text-xs">
              <UserCheck className="w-4 h-4 text-forest-700" />
              <span className="text-forest-900 font-semibold">Lic #TG-GC-9941 • Verified & Bonded</span>
            </div>

            <div className="flex items-center gap-2 text-right">
              <div className="w-8 h-8 rounded-full overflow-hidden border border-border-medium">
                <img
                  src="https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&h=200&q=80"
                  alt="C. Venkatesh Rao"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="hidden sm:block text-left">
                <span className="text-xs font-bold text-charcoal-900 block leading-tight">
                  {authenticatedUser?.full_name || 'C. Venkatesh Rao'}
                </span>
                <span className="text-[10px] text-charcoal-500 block leading-none">
                  General Contractor (Sri Balaji Mega Infra)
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
              Contractor Operations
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
                      ? 'bg-forest-700 text-white shadow-soft font-bold'
                      : 'text-charcoal-700 hover:bg-ivory-100 hover:text-charcoal-900'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-warm-amber'}`} />
                    <span>{item.label}</span>
                  </div>
                  {item.badge && (
                    <span className="px-1.5 py-0.5 rounded-md bg-warm-amber text-white text-[9px] font-bold">
                      {item.badge}
                    </span>
                  )}
                </Link>
              );
            })}
          </div>

          {/* Quick Support Badge */}
          <div className="p-4 rounded-2xl bg-forest-50 border border-forest-100 text-xs space-y-1 text-forest-900">
            <span className="font-bold block">Developer Liaison Desk</span>
            <p className="text-[11px] text-charcoal-600">
              For plot survey questions or GHMC/HMDA plan approvals, contact platform architect Ananya Sharma, IIA.
            </p>
          </div>
        </aside>

        {/* Mobile Flyout Sidebar */}
        {sidebarOpen && (
          <div className="fixed inset-0 z-50 bg-charcoal-900/40 backdrop-blur-xs flex lg:hidden">
            <div className="w-72 bg-white h-full p-4 space-y-2 shadow-elevated">
              <div className="flex items-center justify-between pb-3 border-b border-border-subtle">
                <span className="font-serif font-bold text-base text-charcoal-900">Builder Navigation</span>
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
                      isActive ? 'bg-forest-700 text-white' : 'text-charcoal-700 hover:bg-ivory-100'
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

        {/* Builder Main Content View */}
        <main className="flex-1 min-w-0">
          {children}
        </main>
      </div>
    </div>
  );
}
