'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  Menu,
  ShieldCheck,
  CheckCircle2,
  Phone,
  Search,
  Bell,
  PanelLeftClose,
  PanelLeftOpen
} from 'lucide-react';
import { useAppStore, UserRole } from '@/stores/useAppStore';
import { getAuthToken, logoutUser, verifyAuthSession } from '@/services/api';
import { ClientSidebar } from '@/components/layout/ClientSidebar';
import { FloatingAIAssistant } from '@/components/ai-studio/FloatingAIAssistant';

export default function ClientLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { authenticatedUser, setAuthenticatedUser, setRole, quickNotification, setQuickNotification } = useAppStore();

  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [authChecked, setAuthChecked] = useState(false);
  const [isAuthorized, setIsAuthorized] = useState(false);

  // Strict Client Role & Authentication Guard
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

      if (role !== 'CLIENT') {
        setQuickNotification('Access Restricted: Client Portal is reserved for client accounts.');
        if (role === 'BUILDER') {
          router.replace('/builder/dashboard');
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

  const handleLogout = async () => {
    setAuthenticatedUser(null);
    await logoutUser();
    router.replace('/login');
  };

  if (!authChecked || !isAuthorized) {
    return (
      <div className="min-h-screen bg-[#F8FAF8] flex items-center justify-center">
        <div className="text-center space-y-3">
          <div className="w-8 h-8 border-3 border-emerald-800 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-xs font-semibold text-stone-600">Verifying customer credentials...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8FAF8] text-[#172B24] font-sans antialiased flex flex-col">
      {/* Collapsible Left Sidebar (Desktop persistent, Mobile drawer) */}
      <ClientSidebar
        isCollapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed(!sidebarCollapsed)}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        onLogout={handleLogout}
      />

      {/* Main Content Wrapper with Dynamic Left Padding */}
      <div
        className={`flex-1 flex flex-col transition-all duration-300 ${
          sidebarCollapsed ? 'md:pl-20' : 'md:pl-64'
        }`}
      >
        {/* Top Header Bar */}
        <header className="sticky top-0 z-20 h-16 bg-white/95 backdrop-blur-md border-b border-stone-200/80 px-4 sm:px-6 flex items-center justify-between shadow-xs">
          {/* Left: Mobile hamburger & Desktop toggle button */}
          <div className="flex items-center gap-3">
            {/* Mobile Hamburger */}
            <button
              onClick={() => setMobileMenuOpen(true)}
              data-testid="mobile-sidebar-toggle"
              aria-label="Open Navigation Menu"
              className="md:hidden p-2 rounded-xl text-stone-700 hover:bg-stone-100 transition-colors"
            >
              <Menu className="w-5 h-5" />
            </button>

            {/* Desktop Hamburger Toggle */}
            <button
              onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
              data-testid="desktop-sidebar-toggle"
              aria-label={sidebarCollapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
              className="hidden md:flex items-center gap-1.5 p-2 rounded-xl text-stone-600 hover:text-stone-900 hover:bg-stone-100 transition-colors"
              title={sidebarCollapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
            >
              {sidebarCollapsed ? (
                <PanelLeftOpen className="w-5 h-5" />
              ) : (
                <PanelLeftClose className="w-5 h-5" />
              )}
            </button>

            {/* Mobile Brand Name */}
            <div className="md:hidden flex items-center gap-2">
              <span className="font-serif font-bold text-base text-stone-900">
                PlotSphere <span className="text-emerald-700 font-sans text-xs">AI 360</span>
              </span>
            </div>

            {/* Breadcrumb / Location Badge */}
            <div className="hidden sm:flex items-center gap-2 text-xs text-stone-500">
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-100 font-semibold text-[11px]">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-700" />
                PlotSphere Customer • Telangana Verified Portal
              </span>
            </div>
          </div>

          {/* Right: Quick Search shortcut & Profile */}
          <div className="flex items-center gap-3">
            <Link
              href="/client/properties"
              className="hidden lg:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-stone-100 hover:bg-stone-200/80 text-stone-600 text-xs font-medium transition-colors"
            >
              <Search className="w-3.5 h-3.5 text-stone-500" />
              <span>Search 33 Districts...</span>
            </Link>

            {/* User Chip */}
            <div className="flex items-center gap-2.5 pl-2 border-l border-stone-200">
              <div className="w-8 h-8 rounded-full bg-emerald-800 text-white flex items-center justify-center font-bold text-xs shadow-xs">
                {(authenticatedUser?.full_name || 'V').charAt(0).toUpperCase()}
              </div>
              <div className="hidden sm:block text-left">
                <div className="text-xs font-bold text-stone-900 leading-tight">
                  {authenticatedUser?.full_name || 'K. Vikram Reddy'}
                </div>
                <div className="text-[10px] text-emerald-700 font-medium leading-none">
                  Client • Verified
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* Global Notification Banner if active */}
        {quickNotification && (
          <div className="bg-emerald-50 border-b border-emerald-100 py-1.5 px-4 text-center text-xs text-emerald-900 flex items-center justify-center gap-2 font-medium">
            <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
            <span>{quickNotification}</span>
          </div>
        )}

        {/* Main Page Content */}
        <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          {children}
        </main>

        {/* Minimal Footer */}
        <footer className="border-t border-stone-200 bg-white py-4 px-4 sm:px-6 text-xs text-stone-500">
          <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0" />
              <span>PlotSphere AI 360 • TG-RERA Certified Real Property Discovery</span>
            </div>
            <div className="flex items-center gap-3 text-[11px]">
              <span className="text-emerald-800 font-semibold flex items-center gap-1">
                <Phone className="w-3 h-3" />
                Customer Support: 1800-PLOT-360
              </span>
            </div>
          </div>
        </footer>
      </div>

      {/* Floating AI Assistant Widget */}
      <FloatingAIAssistant />
    </div>
  );
}
