'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  Compass,
  Layers,
  HardHat,
  FileText,
  MessageSquare,
  Sparkles,
  Phone,
  Globe,
  SlidersHorizontal,
  ChevronDown,
  CheckCircle2,
  X,
  HelpCircle,
  ShieldCheck
} from 'lucide-react';
import { useAppStore, PERSONAS, UserRole } from '@/stores/useAppStore';
import { translations } from '@/lib/translations';
import { switchUserRole } from '@/services/api';

export function Navbar() {
  const {
    language,
    setLanguage,
    userMode,
    setUserMode,
    currentRole,
    currentPersona,
    setRole,
    activeNavTab,
    setActiveNavTab,
    quickNotification,
    setQuickNotification
  } = useAppStore();

  const [showRoleMenu, setShowRoleMenu] = useState(false);
  const [showHelpModal, setShowHelpModal] = useState(false);

  const t = translations[language];

  const customerNavItems = [
    { id: 'explore', label: t.findPlot, icon: Compass },
    { id: 'ai-studio', label: t.designHome, icon: Sparkles, badge: 'AI' },
    { id: '3d-walkthrough', label: t.view3D, icon: Layers },
    { id: 'quotations', label: t.buildingCost, icon: FileText },
    { id: 'construction', label: t.homeProgress, icon: HardHat },
    { id: 'messages', label: t.talkToBuilder, icon: MessageSquare },
  ];

  return (
    <>
      <header className="sticky top-0 z-40 w-full border-b border-border-subtle bg-white/95 backdrop-blur-md shadow-xs">
        {/* Friendly notification banner */}
        {quickNotification && (
          <div className="bg-forest-50 border-b border-forest-100 py-2 px-4 text-center text-xs text-forest-800 flex items-center justify-center gap-2 font-medium">
            <CheckCircle2 className="w-4 h-4 text-forest-700 shrink-0" />
            <span>{quickNotification}</span>
            <button
              onClick={() => setQuickNotification(null)}
              className="ml-3 text-forest-700 hover:text-forest-900 p-0.5 rounded cursor-pointer"
              title="Close"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between gap-4">
          {/* Logo & Brand */}
          <Link
            href="/"
            onClick={() => setActiveNavTab('explore')}
            className="flex items-center gap-3 group"
          >
            <div className="w-10 h-10 bg-forest-700 rounded-lg flex items-center justify-center text-white shadow-sm group-hover:bg-forest-800 transition-colors">
              <span className="font-serif font-bold text-lg">P</span>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-serif font-bold text-charcoal-900 text-lg sm:text-xl tracking-tight">
                  {t.brandName}
                </span>
                <span className="text-[10px] uppercase font-bold tracking-wider px-1.5 py-0.5 rounded bg-forest-100 text-forest-800">
                  Easy
                </span>
              </div>
              <span className="text-xs text-charcoal-600 font-sans block -mt-0.5">
                {t.brandTagline}
              </span>
            </div>
          </Link>

          {/* Customer Navigation Tabs */}
          <nav className="hidden lg:flex items-center gap-1.5">
            {customerNavItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeNavTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveNavTab(item.id)}
                  className={`px-3.5 py-2 rounded-lg text-xs font-semibold flex items-center gap-2 transition-all cursor-pointer ${
                    isActive
                      ? 'bg-forest-700 text-white shadow-sm'
                      : 'text-charcoal-700 hover:text-charcoal-900 hover:bg-ivory-100'
                  }`}
                >
                  <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-forest-700'}`} />
                  <span>{item.label}</span>
                  {item.badge && (
                    <span
                      className={`text-[9px] px-1.5 py-0.2 rounded font-bold uppercase ${
                        isActive
                          ? 'bg-forest-800 text-forest-100'
                          : 'bg-warm-goldLight text-warm-amber border border-warm-gold/30'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Right Controls: Language, Help, Mode Switcher */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Language Switcher */}
            <div className="flex items-center bg-ivory-100 p-0.5 rounded-lg border border-border-subtle">
              <button
                onClick={() => {
                  setLanguage('en');
                  setQuickNotification('Language changed to English');
                }}
                className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-all cursor-pointer ${
                  language === 'en'
                    ? 'bg-white text-forest-700 shadow-xs'
                    : 'text-charcoal-600 hover:text-charcoal-900'
                }`}
              >
                EN
              </button>
              <button
                onClick={() => {
                  setLanguage('te');
                  setQuickNotification('భాష తెలుగులోకి మార్చబడింది (Language changed to Telugu)');
                }}
                className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-all cursor-pointer ${
                  language === 'te'
                    ? 'bg-white text-forest-700 shadow-xs'
                    : 'text-charcoal-600 hover:text-charcoal-900'
                }`}
              >
                తెలుగు
              </button>
            </div>

            {/* Toll-Free Help Pill */}
            <button
              onClick={() => setShowHelpModal(true)}
              className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-forest-50 border border-forest-100 text-forest-800 hover:bg-forest-100 text-xs font-semibold transition-colors cursor-pointer"
            >
              <Phone className="w-3.5 h-3.5 text-forest-700" />
              <span>{t.phone}</span>
            </button>

            {/* Customer vs Pro Mode Switcher */}
            <button
              onClick={() => {
                const newMode = userMode === 'CUSTOMER' ? 'PRO' : 'CUSTOMER';
                setUserMode(newMode);
                if (newMode === 'PRO') {
                  setRole('BUILDER');
                  setQuickNotification('Switched to Builder & Developer Portal');
                } else {
                  setRole('CLIENT');
                  setQuickNotification('Switched to Customer-First Mode');
                }
              }}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all cursor-pointer ${
                userMode === 'PRO'
                  ? 'bg-charcoal-900 text-white border-charcoal-900'
                  : 'bg-white text-charcoal-700 border-border-subtle hover:border-forest-700'
              }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span className="hidden md:inline">
                {userMode === 'CUSTOMER' ? t.customerMode : t.proPortal}
              </span>
            </button>

            {/* Persona Switcher for Quick Simulation */}
            <div className="relative">
              <button
                onClick={() => setShowRoleMenu(!showRoleMenu)}
                className="flex items-center gap-2 p-1.5 sm:px-2.5 sm:py-1.5 rounded-lg border border-border-subtle bg-white hover:bg-ivory-100 transition-colors cursor-pointer"
                title="Switch User Role"
              >
                <div className="w-6 h-6 rounded-full overflow-hidden border border-border-medium shrink-0">
                  <img
                    src={currentPersona.avatar}
                    alt={currentPersona.name}
                    className="w-full h-full object-cover"
                  />
                </div>
                <span className="hidden xl:inline text-xs font-semibold text-charcoal-900 max-w-[90px] truncate">
                  {currentPersona.name.split(' ')[0]}
                </span>
                <ChevronDown className="w-3.5 h-3.5 text-charcoal-600" />
              </button>

              {/* Role Dropdown */}
              {showRoleMenu && (
                <div className="absolute right-0 mt-2 w-72 bg-white rounded-xl shadow-elevated border border-border-subtle p-2 z-50 animate-in fade-in slide-in-from-top-1">
                  <div className="px-3 py-2 border-b border-border-subtle mb-1">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-charcoal-600 block">
                      Switch Role View
                    </span>
                    <span className="text-xs text-charcoal-700">
                      View the platform as a customer, builder, or owner
                    </span>
                  </div>

                  <div className="space-y-1 max-h-72 overflow-y-auto">
                    {(Object.keys(PERSONAS) as UserRole[]).map((roleKey) => {
                      const p = PERSONAS[roleKey];
                      const isCurrent = currentRole === roleKey;
                      return (
                        <button
                          key={roleKey}
                          onClick={async () => {
                            setRole(roleKey);
                            if (roleKey === 'CLIENT') {
                              setUserMode('CUSTOMER');
                            } else {
                              setUserMode('PRO');
                            }
                            setShowRoleMenu(false);
                            try {
                              await switchUserRole(roleKey);
                              setQuickNotification(`Authenticated as ${p.name} (${p.title})`);
                            } catch {
                              setQuickNotification(`Viewing as ${p.name} (${p.title})`);
                            }
                          }}
                          className={`w-full text-left p-2 rounded-lg flex items-center gap-2.5 transition-colors cursor-pointer ${
                            isCurrent
                              ? 'bg-forest-50 border border-forest-100 text-forest-900 font-semibold'
                              : 'hover:bg-ivory-100 text-charcoal-800'
                          }`}
                        >
                          <div className="w-7 h-7 rounded-full overflow-hidden border border-border-medium shrink-0">
                            <img
                              src={p.avatar}
                              alt={p.name}
                              className="w-full h-full object-cover"
                            />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between">
                              <span className="text-xs truncate">{p.name}</span>
                              <span className="text-[9px] px-1 py-0.5 rounded bg-ivory-200 text-charcoal-700 font-mono">
                                {roleKey}
                              </span>
                            </div>
                            <span className="text-[10px] text-charcoal-600 truncate block">
                              {p.title}
                            </span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Mobile Horizontal Navigation Tabs */}
        <div className="lg:hidden flex items-center overflow-x-auto px-4 py-2 border-t border-border-subtle gap-2 bg-ivory-100 scrollbar-none">
          {customerNavItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeNavTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveNavTab(item.id)}
                className={`px-3 py-1.5 rounded-lg text-xs whitespace-nowrap flex items-center gap-1.5 cursor-pointer font-medium ${
                  isActive
                    ? 'bg-forest-700 text-white shadow-xs'
                    : 'bg-white text-charcoal-700 border border-border-subtle'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-white' : 'text-forest-700'}`} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </header>

      {/* Customer Assistance Dialog Modal */}
      {showHelpModal && (
        <div className="fixed inset-0 z-50 bg-charcoal-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-elevated border border-border-subtle animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between pb-3 border-b border-border-subtle mb-4">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-forest-50 text-forest-700 flex items-center justify-center">
                  <Phone className="w-4 h-4" />
                </div>
                <h3 className="font-serif text-lg font-bold text-charcoal-900">
                  {t.needHelp}
                </h3>
              </div>
              <button
                onClick={() => setShowHelpModal(false)}
                className="text-charcoal-400 hover:text-charcoal-700 p-1 rounded-md"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-sm text-charcoal-700 mb-5 leading-relaxed">
              Our customer care team is available 6 days a week to help you choose a plot, design your home, understand builder quotes, or inspect site progress.
            </p>

            <div className="space-y-3 mb-6">
              <div className="p-3.5 rounded-xl bg-forest-50 border border-forest-100 flex items-center justify-between">
                <div>
                  <span className="text-xs text-charcoal-600 block">Toll-Free Customer Line</span>
                  <span className="text-base font-bold text-forest-800">1800-PLOT-360</span>
                </div>
                <a
                  href="tel:18007568360"
                  className="px-3 py-1.5 bg-forest-700 hover:bg-forest-800 text-white rounded-lg text-xs font-semibold"
                >
                  Call Now
                </a>
              </div>

              <div className="p-3.5 rounded-xl bg-ivory-100 border border-border-subtle flex items-center justify-between">
                <div>
                  <span className="text-xs text-charcoal-600 block">WhatsApp Support (Telugu & English)</span>
                  <span className="text-sm font-semibold text-charcoal-900">+91 98765 43210</span>
                </div>
                <button
                  onClick={() => {
                    setShowHelpModal(false);
                    setActiveNavTab('messages');
                    setQuickNotification('Chat opened with our customer support team');
                  }}
                  className="px-3 py-1.5 bg-white border border-border-medium hover:border-forest-700 text-charcoal-800 rounded-lg text-xs font-semibold"
                >
                  Chat Here
                </button>
              </div>
            </div>

            <div className="text-center">
              <button
                onClick={() => setShowHelpModal(false)}
                className="w-full py-2.5 rounded-xl bg-forest-700 text-white font-medium text-xs hover:bg-forest-800 cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
