'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  Search,
  Bookmark,
  Sparkles,
  Hammer,
  HardHat,
  CalendarCheck,
  MessageSquare,
  Settings,
  LogOut,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
  X
} from 'lucide-react';
import { useAppStore } from '@/stores/useAppStore';

export interface ClientSidebarProps {
  isCollapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  onLogout: () => void;
}

export function ClientSidebar({
  isCollapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
  onLogout
}: ClientSidebarProps) {
  const pathname = usePathname();
  const { authenticatedUser } = useAppStore();

  const menuItems = [
    {
      href: '/client/dashboard',
      label: 'Dashboard',
      icon: LayoutDashboard,
      description: 'Overview & Search'
    },
    {
      href: '/client/properties',
      label: 'Find Properties',
      icon: Search,
      description: '33 Districts & Maps'
    },
    {
      href: '/client/saved',
      label: 'Saved Properties',
      icon: Bookmark,
      description: 'Shortlisted Parcels'
    },
    {
      href: '/client/ai-design',
      label: 'Design My Home',
      icon: Sparkles,
      badge: 'AI',
      description: 'Duplex & 3D Plans'
    },
    {
      href: '/client/quotations',
      label: 'Build My Home',
      icon: Hammer,
      description: 'Civil Cost Breakdown'
    },
    {
      href: '/client/progress',
      label: 'Track My Home',
      icon: HardHat,
      description: 'Site Verification Logs'
    },
    {
      href: '/client/site-visits',
      label: 'Site Visits',
      icon: CalendarCheck,
      description: 'Schedule On-Site Tour'
    },
    {
      href: '/client/messages',
      label: 'Messages',
      icon: MessageSquare,
      description: 'Chat with Builder'
    },
    {
      href: '/client/settings',
      label: 'Settings',
      icon: Settings,
      description: 'Account & Preferences'
    }
  ];

  const sidebarContent = (
    <div className="flex flex-col h-full bg-white border-r border-stone-200 select-none">
      {/* Brand & Collapse Header */}
      <div className="h-16 px-4 flex items-center justify-between border-b border-stone-100">
        {!isCollapsed && (
          <Link
            href="/client/dashboard"
            onClick={onCloseMobile}
            className="flex items-center gap-2.5 overflow-hidden transition-all"
          >
            <div className="w-9 h-9 rounded-xl bg-emerald-800 text-white flex items-center justify-center font-bold shadow-xs shrink-0">
              <span className="text-base font-serif">P</span>
            </div>
            <div className="leading-tight">
              <div className="font-serif font-bold text-base text-stone-900 tracking-tight whitespace-nowrap">
                PlotSphere <span className="text-emerald-700 font-sans text-xs">AI 360</span>
              </div>
              <div className="text-[10px] text-stone-500 font-medium whitespace-nowrap">
                Client Portal
              </div>
            </div>
          </Link>
        )}

        {isCollapsed && (
          <Link
            href="/client/dashboard"
            className="mx-auto w-9 h-9 rounded-xl bg-emerald-800 text-white flex items-center justify-center font-bold shadow-xs"
            title="PlotSphere AI 360"
          >
            <span className="text-base font-serif">P</span>
          </Link>
        )}

        {/* Desktop Collapse Button */}
        <button
          onClick={onToggleCollapse}
          data-testid="sidebar-toggle-btn"
          aria-label={isCollapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
          className="hidden md:flex p-1.5 rounded-lg text-stone-500 hover:text-stone-800 hover:bg-stone-100 transition-colors"
          title={isCollapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
        >
          {isCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
        </button>

        {/* Mobile Close Button */}
        <button
          onClick={onCloseMobile}
          aria-label="Close Mobile Sidebar"
          className="md:hidden p-1.5 rounded-lg text-stone-500 hover:text-stone-800 hover:bg-stone-100 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Navigation Menu */}
      <div className="flex-1 overflow-y-auto py-3 px-3 space-y-1">
        {menuItems.map((item) => {
          const isActive = pathname === item.href;
          const Icon = item.icon;
          const navTestId = `nav-${item.href.replace('/client/', '')}`;

          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onCloseMobile}
              data-testid={navTestId}
              title={isCollapsed ? item.label : undefined}
              className={`group flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                isActive
                  ? 'bg-emerald-800 text-white shadow-xs'
                  : 'text-stone-700 hover:text-emerald-900 hover:bg-emerald-50/70'
              } ${isCollapsed ? 'justify-center px-2' : ''}`}
            >
              <Icon
                className={`w-4 h-4 shrink-0 transition-colors ${
                  isActive ? 'text-white' : 'text-stone-500 group-hover:text-emerald-700'
                }`}
              />
              {!isCollapsed && (
                <div className="flex-1 flex items-center justify-between overflow-hidden">
                  <span className="truncate">{item.label}</span>
                  {item.badge && (
                    <span
                      className={`text-[9px] font-bold px-1.5 py-0.5 rounded-full uppercase tracking-wider ${
                        isActive ? 'bg-white/20 text-white' : 'bg-amber-100 text-amber-900'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </div>
              )}
            </Link>
          );
        })}
      </div>

      {/* Verified Seal & Support Note (Expanded only) */}
      {!isCollapsed && (
        <div className="px-4 py-3 mx-3 mb-2 rounded-xl bg-emerald-50/80 border border-emerald-100 text-[11px] text-emerald-950">
          <div className="flex items-center gap-1.5 font-bold mb-0.5">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
            <span>TG-RERA Verified</span>
          </div>
          <p className="text-[10px] text-emerald-800 leading-tight">
            Certified residential title guarantee across 33 Telangana districts.
          </p>
        </div>
      )}

      {/* User Info & Logout Footer */}
      <div className="p-3 border-t border-stone-100 bg-stone-50/60">
        {!isCollapsed ? (
          <div className="space-y-2">
            <div className="flex items-center gap-2.5 px-2">
              <div className="w-8 h-8 rounded-full bg-emerald-700 text-white flex items-center justify-center font-bold text-xs shrink-0 shadow-xs">
                {(authenticatedUser?.full_name || 'K. Vikram Reddy').charAt(0).toUpperCase()}
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-xs font-bold text-stone-900 truncate">
                  {authenticatedUser?.full_name || 'K. Vikram Reddy'}
                </div>
                <div className="text-[10px] text-stone-500 truncate">
                  {authenticatedUser?.email || 'client@plotsphere.com'}
                </div>
              </div>
            </div>

            <button
              onClick={onLogout}
              data-testid="sidebar-logout-btn"
              className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-rose-700 hover:text-rose-800 hover:bg-rose-50 border border-rose-100 transition-colors cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span data-testid="logout-btn">Logout</span>
            </button>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-2">
            <div
              className="w-8 h-8 rounded-full bg-emerald-700 text-white flex items-center justify-center font-bold text-xs shadow-xs"
              title={authenticatedUser?.full_name || 'K. Vikram Reddy'}
            >
              {(authenticatedUser?.full_name || 'K. Vikram Reddy').charAt(0).toUpperCase()}
            </div>
            <button
              onClick={onLogout}
              data-testid="sidebar-logout-btn"
              className="p-2 rounded-xl text-stone-500 hover:text-rose-700 hover:bg-rose-50 transition-colors"
              title="Logout"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Persistent Sidebar */}
      <aside
        className={`hidden md:block fixed top-0 left-0 bottom-0 z-30 transition-all duration-300 ${
          isCollapsed ? 'w-20' : 'w-64'
        }`}
      >
        {sidebarContent}
      </aside>

      {/* Mobile Backdrop & Drawer */}
      {mobileOpen && (
        <div className="md:hidden fixed inset-0 z-50 flex">
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-stone-900/50 backdrop-blur-xs transition-opacity"
            onClick={onCloseMobile}
          />

          {/* Drawer Content */}
          <div className="relative w-72 max-w-[85vw] h-full shadow-2xl z-10 animate-in slide-in-from-left duration-200">
            {sidebarContent}
          </div>
        </div>
      )}
    </>
  );
}
