'use client';

import React from 'react';
import {
  Compass,
  Sparkles,
  ArrowRight,
  FileText,
  HardHat,
  CheckCircle2,
  PhoneCall,
  Home,
  ShieldCheck,
  ChevronRight
} from 'lucide-react';
import { useAppStore } from '@/stores/useAppStore';
import { translations } from '@/lib/translations';

export function HeroBanner() {
  const {
    language,
    setActiveNavTab,
    setQuickNotification,
    activeJourneyStep,
    setActiveJourneyStep
  } = useAppStore();

  const t = translations[language];

  const actionCards = [
    {
      id: 'explore',
      step: 1,
      title: t.card1Title,
      desc: t.card1Desc,
      icon: Compass,
      tag: 'Step 1',
      actionText: 'Browse Plots',
      color: 'forest',
    },
    {
      id: 'ai-studio',
      step: 2,
      title: t.card2Title,
      desc: t.card2Desc,
      icon: Sparkles,
      tag: 'Step 2 & 3',
      actionText: 'Start Design',
      color: 'gold',
    },
    {
      id: 'quotations',
      step: 5,
      title: t.card3Title,
      desc: t.card3Desc,
      icon: FileText,
      tag: 'Step 5',
      actionText: 'View Quotes',
      color: 'emerald',
    },
    {
      id: 'construction',
      step: 6,
      title: t.card4Title,
      desc: t.card4Desc,
      icon: HardHat,
      tag: 'Step 6',
      actionText: 'Track Progress',
      color: 'blue',
    },
  ];

  const stepsList = [
    { num: 1, title: t.step1, tab: 'explore' },
    { num: 2, title: t.step2, tab: 'ai-studio' },
    { num: 3, title: t.step3, tab: 'ai-studio' },
    { num: 4, title: t.step4, tab: '3d-walkthrough' },
    { num: 5, title: t.step5, tab: 'quotations' },
    { num: 6, title: t.step6, tab: 'construction' },
    { num: 7, title: t.step7, tab: 'construction' },
  ];

  return (
    <div className="space-y-8 mb-10">
      {/* Warm Hero Welcome Card */}
      <div className="customer-card rounded-2xl overflow-hidden bg-white">
        <div className="grid grid-cols-1 lg:grid-cols-12">
          {/* Left Welcome Copy */}
          <div className="lg:col-span-7 p-6 sm:p-10 lg:p-12 flex flex-col justify-between">
            <div>
              {/* Badge */}
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-forest-50 text-forest-800 border border-forest-100 text-xs font-semibold mb-5">
                <ShieldCheck className="w-3.5 h-3.5 text-forest-700" />
                <span>{t.heroTag}</span>
              </div>

              {/* Main Headline */}
              <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold text-charcoal-900 leading-[1.15] mb-4">
                {t.heroTitle}
              </h1>

              {/* Friendly Subtitle */}
              <p className="text-sm sm:text-base text-charcoal-700 leading-relaxed mb-6 max-w-xl">
                {t.heroSubtitle}
              </p>
            </div>

            {/* Quick Action CTA Buttons */}
            <div>
              <div className="flex flex-wrap items-center gap-3 sm:gap-4 mb-6">
                <button
                  onClick={() => {
                    setActiveNavTab('explore');
                    setActiveJourneyStep(1);
                    setQuickNotification('Showing available residential plots for your family home.');
                  }}
                  className="px-6 py-3 rounded-xl bg-forest-700 hover:bg-forest-800 text-white font-semibold text-sm transition-all flex items-center gap-2 shadow-soft hover:shadow-medium cursor-pointer"
                >
                  <Home className="w-4 h-4" />
                  <span>{t.heroFindPlotBtn}</span>
                  <ArrowRight className="w-4 h-4 ml-1" />
                </button>

                <button
                  onClick={() => {
                    setActiveNavTab('ai-studio');
                    setActiveJourneyStep(2);
                    setQuickNotification('AI Home Design Studio ready — describe your dream layout.');
                  }}
                  className="px-5 py-3 rounded-xl bg-ivory-100 hover:bg-ivory-200 border border-border-subtle text-charcoal-800 font-semibold text-sm transition-colors flex items-center gap-2 cursor-pointer"
                >
                  <Sparkles className="w-4 h-4 text-warm-gold" />
                  <span>{t.heroStartBtn}</span>
                </button>
              </div>

              {/* Trust badges */}
              <div className="pt-4 border-t border-border-subtle flex flex-wrap items-center gap-4 text-xs text-charcoal-600">
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-forest-700" />
                  <span>100% Clear Title Plots</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-forest-700" />
                  <span>Zero Hidden Costs</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-forest-700" />
                  <span>Verified Master Builders</span>
                </div>
              </div>
            </div>
          </div>

          {/* Right Hero Visual */}
          <div className="lg:col-span-5 relative min-h-[280px] sm:min-h-[340px] lg:min-h-full bg-ivory-100 overflow-hidden">
            <img
              src="https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80"
              alt="Beautiful Family Home"
              className="w-full h-full object-cover object-center"
            />
            {/* Friendly overlay card */}
            <div className="absolute bottom-4 left-4 right-4 bg-white/95 backdrop-blur-md p-4 rounded-xl border border-border-subtle shadow-soft">
              <div className="flex items-center justify-between mb-1">
                <span className="font-serif font-bold text-charcoal-900 text-sm">
                  The Orchid Family Villa
                </span>
                <span className="text-[11px] font-semibold bg-forest-50 text-forest-800 px-2 py-0.5 rounded">
                  Plot #01 Available
                </span>
              </div>
              <p className="text-xs text-charcoal-600">
                325 Sq. Yards • North Facing • 4 Bed Duplex • Custom Build Ready
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* 4 Prominent Customer Action Cards */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-serif text-xl sm:text-2xl font-bold text-charcoal-900">
            What would you like to do today?
          </h2>
          <span className="text-xs text-charcoal-600 font-medium hidden sm:inline">
            Click any card to begin
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {actionCards.map((card) => {
            const Icon = card.icon;
            return (
              <button
                key={card.id}
                onClick={() => {
                  setActiveNavTab(card.id);
                  setActiveJourneyStep(card.step);
                  setQuickNotification(`Opened: ${card.title}`);
                }}
                className="customer-card rounded-xl p-5 text-left flex flex-col justify-between group cursor-pointer transition-all hover:-translate-y-1 hover:border-forest-700 bg-white"
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <div className="w-10 h-10 rounded-xl bg-forest-50 text-forest-700 flex items-center justify-center group-hover:bg-forest-700 group-hover:text-white transition-colors">
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className="text-[10px] font-bold tracking-wider uppercase px-2 py-0.5 rounded-full bg-ivory-200 text-charcoal-700">
                      {card.tag}
                    </span>
                  </div>

                  <h3 className="font-serif text-lg font-bold text-charcoal-900 group-hover:text-forest-700 transition-colors mb-2">
                    {card.title}
                  </h3>
                  <p className="text-xs text-charcoal-600 leading-relaxed mb-4">
                    {card.desc}
                  </p>
                </div>

                <div className="flex items-center gap-1 text-xs font-semibold text-forest-700 group-hover:text-forest-800 pt-3 border-t border-border-subtle">
                  <span>{card.actionText}</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* 7-Step Guided Journey Bar */}
      <div className="customer-card rounded-xl p-4 sm:p-5 bg-ivory-100/70 border border-border-subtle">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-forest-700 animate-pulse"></span>
            <span className="text-xs font-bold uppercase tracking-wider text-charcoal-800">
              {t.stepTitle}
            </span>
          </div>
          <span className="text-xs text-charcoal-600 font-medium">
            Step {activeJourneyStep} of 7 Active
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2">
          {stepsList.map((st) => {
            const isCurrent = activeJourneyStep === st.num;
            const isPast = activeJourneyStep > st.num;
            return (
              <button
                key={st.num}
                onClick={() => {
                  setActiveJourneyStep(st.num);
                  setActiveNavTab(st.tab);
                  setQuickNotification(`Navigated to: ${st.title}`);
                }}
                className={`p-2.5 rounded-lg text-left transition-all cursor-pointer border text-xs ${
                  isCurrent
                    ? 'bg-forest-700 text-white border-forest-700 shadow-xs'
                    : isPast
                    ? 'bg-forest-50 text-forest-900 border-forest-100 font-medium'
                    : 'bg-white text-charcoal-700 border-border-subtle hover:border-forest-700'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className={`text-[10px] font-bold ${isCurrent ? 'text-forest-100' : 'text-charcoal-500'}`}>
                    0{st.num}
                  </span>
                  {isPast && <CheckCircle2 className="w-3 h-3 text-forest-700" />}
                </div>
                <div className="font-semibold truncate">
                  {st.title.replace(/^\d+\.\s*/, '')}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
