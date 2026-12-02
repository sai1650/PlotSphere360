'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Search,
  MapPin,
  ShieldCheck,
  Compass,
  FileSpreadsheet,
  HardHat,
  ArrowRight,
  Car,
  CheckCircle2,
  Sparkles,
  Camera,
  Layers,
  Eye,
  IndianRupee,
  Building,
  Check,
  ChevronRight,
  TrendingUp,
  Award
} from 'lucide-react';
import { useAppStore } from '@/stores/useAppStore';

const ALL_33_DISTRICTS: string[] = [
  'All Districts',
  'Adilabad',
  'Bhadradri Kothagudem',
  'Hanumakonda',
  'Hyderabad',
  'Jagtial',
  'Jangaon',
  'Jayashankar Bhupalpally',
  'Jogulamba Gadwal',
  'Kamareddy',
  'Karimnagar',
  'Khammam',
  'Kumuram Bheem Asifabad',
  'Mahabubabad',
  'Mahabubnagar',
  'Mancherial',
  'Medak',
  'Medchal-Malkajgiri',
  'Mulugu',
  'Nagarkurnool',
  'Nalgonda',
  'Narayanpet',
  'Nirmal',
  'Nizamabad',
  'Peddapalli',
  'Rajanna Sircilla',
  'Rangareddy',
  'Sangareddy',
  'Siddipet',
  'Suryapet',
  'Vikarabad',
  'Wanaparthy',
  'Warangal',
  'Yadadri Bhuvanagiri'
];

const PROPERTY_CATEGORIES = [
  { label: 'All Property Types', value: 'ALL' },
  { label: 'Residential Plots', value: 'RESIDENTIAL_PLOT' },
  { label: 'Plotted Ventures', value: 'PLOTTED_VENTURE' },
  { label: 'Flats', value: 'FLAT' },
  { label: 'Apartments', value: 'APARTMENT_FLAT' },
  { label: 'Villas', value: 'VILLA_COMMUNITY' },
  { label: 'Independent Houses', value: 'INDEPENDENT_HOUSE' }
];

const BUDGET_RANGES = [
  { label: 'Any Budget', value: 'ALL' },
  { label: 'Under ₹25 Lakhs', value: 'UNDER_25L' },
  { label: '₹25 Lakhs – ₹50 Lakhs', value: '25L_TO_50L' },
  { label: '₹50 Lakhs – ₹1 Crore', value: '50L_TO_1CR' },
  { label: '₹1 Crore – ₹2.5 Crore', value: '1CR_TO_2_5CR' },
  { label: '₹2.5 Crore – ₹5 Crore', value: '2_5CR_TO_5CR' },
  { label: 'Above ₹5 Crore', value: 'ABOVE_5CR' }
];

interface FeaturedVenture {
  id: string;
  name: string;
  locality: string;
  district: string;
  pricePerSqYd: string;
  startingPrice: string;
  heroImage: string;
  tags: string[];
  reraId: string;
  isPanoAvailable: boolean;
}

const FEATURED_VENTURES: FeaturedVenture[] = [
  {
    id: 'vnt_celestial_greens',
    name: 'Aura Celestial Greens',
    locality: 'Gachibowli Extension (ORR)',
    district: 'Rangareddy',
    pricePerSqYd: '₹46,500 / sq. yd.',
    startingPrice: '₹93 Lakhs',
    heroImage: '/ventures/celestial-greens/venture-grand-entrance-arch.jpg',
    tags: ['TG-RERA Approved', '60ft BT Boulevard', '100% Vastu'],
    reraId: 'P02400007891',
    isPanoAvailable: true
  },
  {
    id: 'vnt_miyapur_metro',
    name: 'Metro Green Acres',
    locality: 'Miyapur Metro Growth Corridor',
    district: 'Medchal-Malkajgiri',
    pricePerSqYd: '₹38,000 / sq. yd.',
    startingPrice: '₹76 Lakhs',
    heroImage: '/ventures/celestial-greens/central-avenue-boulevard.jpg',
    tags: ['HMDA Layout', 'Overhead Reservoir', 'Underground Power'],
    reraId: 'P02200006542',
    isPanoAvailable: true
  },
  {
    id: 'vnt_khammam_palms',
    name: 'Royal Palms Plotted Township',
    locality: 'Wyra Road Expansion Corridor',
    district: 'Khammam',
    pricePerSqYd: '₹18,500 / sq. yd.',
    startingPrice: '₹37 Lakhs',
    heroImage: '/ventures/celestial-greens/drone-aerial-layout.jpg',
    tags: ['DTCP Approved', 'Clear Title Deed', 'Central Park'],
    reraId: 'P02000005118',
    isPanoAvailable: true
  },
  {
    id: 'vnt_bhadradri_meadows',
    name: 'Monarch Colonnade Reserve',
    locality: 'Palwancha Green Meadows',
    district: 'Bhadradri Kothagudem',
    pricePerSqYd: '₹14,000 / sq. yd.',
    startingPrice: '₹28 Lakhs',
    heroImage: '/ventures/celestial-greens/monumental-colonnade-panorama.jpg',
    tags: ['Bank Loan Available', 'Spot Registration', 'Gated Venture'],
    reraId: 'P01900004390',
    isPanoAvailable: true
  }
];

export default function ClientDashboardPage() {
  const router = useRouter();
  const { authenticatedUser } = useAppStore();

  const [selectedDistrict, setSelectedDistrict] = useState<string>('All Districts');
  const [locality, setLocality] = useState<string>('');
  const [propertyType, setPropertyType] = useState<string>('ALL');
  const [budget, setBudget] = useState<string>('ALL');
  const [activeTab, setActiveTab] = useState<'VENTURES' | 'PLOTS' | 'VILLAS' | 'FLATS'>('VENTURES');

  const handleSearch = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const params = new URLSearchParams();
    if (selectedDistrict && selectedDistrict !== 'All Districts') {
      params.set('district', selectedDistrict);
    }
    if (locality.trim()) {
      params.set('locality', locality.trim());
    }
    if (propertyType && propertyType !== 'ALL') {
      params.set('property_type', propertyType);
    }
    if (budget && budget !== 'ALL') {
      params.set('budget', budget);
    }
    router.push(`/client/properties?${params.toString()}`);
  };

  const handleQuickPilot = (dist: string, loc: string) => {
    const params = new URLSearchParams();
    if (dist && dist !== 'All Districts') params.set('district', dist);
    if (loc) params.set('locality', loc);
    router.push(`/client/properties?${params.toString()}`);
  };

  const handleTabClick = (tab: 'VENTURES' | 'PLOTS' | 'VILLAS' | 'FLATS', catVal: string) => {
    setActiveTab(tab);
    setPropertyType(catVal);
  };

  return (
    <div className="max-w-7xl mx-auto space-y-16 animate-in fade-in duration-300 py-3 sm:py-6">
      {/* 1. Ultra-Luxury Hero Section */}
      <section className="relative overflow-hidden rounded-[2rem] bg-stone-950 text-white min-h-[580px] flex flex-col justify-end p-6 sm:p-12 lg:p-16 shadow-2xl border border-stone-800">
        {/* Cinematic Architectural Background */}
        <div
          className="absolute inset-0 bg-cover bg-center transition-transform duration-1000 ease-out hover:scale-105"
          style={{ backgroundImage: `url('/images/hero-architecture.png')` }}
          role="img"
          aria-label="Contemporary Indian luxury residential architecture"
        />

        {/* Sophisticated Dark Gradient Vignette for Readability */}
        <div className="absolute inset-0 bg-gradient-to-t from-stone-950 via-stone-950/70 to-stone-900/35 pointer-events-none" />
        <div className="absolute inset-0 bg-gradient-to-r from-stone-950/85 via-stone-900/50 to-transparent pointer-events-none" />

        {/* Top Badges */}
        <div className="absolute top-6 left-6 right-6 z-10 flex items-center justify-between">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-950/80 backdrop-blur-md text-emerald-300 border border-emerald-500/30 text-xs font-semibold shadow-xs">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span>Find your perfect property across Telangana</span>
          </div>

          <div className="hidden sm:flex items-center gap-2 text-xs text-stone-200 bg-stone-950/70 backdrop-blur-md px-4 py-1.5 rounded-full border border-white/15 font-medium shadow-sm">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span>TG-RERA Verified Platform</span>
          </div>
        </div>

        {/* Hero Copy */}
        <div className="relative z-10 max-w-4xl space-y-4 pt-16">
          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-serif font-bold tracking-tight text-white leading-[1.15] drop-shadow-md">
            Find Your Perfect Place to Call Home
          </h1>
          <p className="text-sm sm:text-base text-stone-200/95 max-w-2xl font-light leading-relaxed">
            Discover verified plotted ventures, residential land parcels, and luxury independent homes across all 33 districts of Telangana.
          </p>

          {/* Elevated Luxury Search Bar */}
          <div className="mt-8 bg-white/95 backdrop-blur-xl text-stone-900 rounded-2xl p-4 sm:p-6 shadow-2xl border border-white/80 space-y-4">
            {/* Quick Type Selection Pills */}
            <div className="flex flex-wrap items-center gap-2 pb-3 border-b border-stone-200/80">
              <span className="text-[11px] font-bold text-stone-500 uppercase tracking-wider mr-2 hidden sm:inline">
                Looking For:
              </span>
              <button
                type="button"
                onClick={() => handleTabClick('VENTURES', 'PLOTTED_VENTURE')}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  activeTab === 'VENTURES'
                    ? 'bg-emerald-800 text-white shadow-xs'
                    : 'bg-stone-100 text-stone-700 hover:bg-stone-200/80'
                }`}
              >
                🏡 Plotted Ventures
              </button>
              <button
                type="button"
                onClick={() => handleTabClick('PLOTS', 'RESIDENTIAL_PLOT')}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  activeTab === 'PLOTS'
                    ? 'bg-emerald-800 text-white shadow-xs'
                    : 'bg-stone-100 text-stone-700 hover:bg-stone-200/80'
                }`}
              >
                📐 Residential Plots
              </button>
              <button
                type="button"
                onClick={() => handleTabClick('VILLAS', 'VILLA_COMMUNITY')}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  activeTab === 'VILLAS'
                    ? 'bg-emerald-800 text-white shadow-xs'
                    : 'bg-stone-100 text-stone-700 hover:bg-stone-200/80'
                }`}
              >
                🏰 Luxury Villas
              </button>
              <button
                type="button"
                onClick={() => handleTabClick('FLATS', 'APARTMENT_FLAT')}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  activeTab === 'FLATS'
                    ? 'bg-emerald-800 text-white shadow-xs'
                    : 'bg-stone-100 text-stone-700 hover:bg-stone-200/80'
                }`}
              >
                🏢 Modern Flats
              </button>
            </div>

            {/* 4 Search Inputs Grid */}
            <form onSubmit={handleSearch} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
                {/* Field 1: District */}
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-stone-700 uppercase tracking-wider flex items-center gap-1">
                    <span>District</span>
                  </label>
                  <select
                    value={selectedDistrict}
                    onChange={(e) => setSelectedDistrict(e.target.value)}
                    data-testid="hero-district-select"
                    className="w-full bg-stone-50 hover:bg-stone-100/90 border border-stone-300 rounded-xl px-3.5 py-2.5 text-xs font-semibold text-stone-900 focus:outline-none focus:ring-2 focus:ring-emerald-700 cursor-pointer shadow-xs transition-colors"
                  >
                    {ALL_33_DISTRICTS.map((dist) => (
                      <option key={dist} value={dist}>
                        {dist}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Field 2: Locality */}
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-stone-700 uppercase tracking-wider flex items-center gap-1">
                    <span>Area / Locality</span>
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      value={locality}
                      onChange={(e) => setLocality(e.target.value)}
                      data-testid="hero-locality-input"
                      placeholder="Gachibowli, Miyapur, Kondapur..."
                      className="w-full bg-stone-50 border border-stone-300 rounded-xl px-3.5 py-2.5 pl-8 text-xs font-medium text-stone-900 focus:outline-none focus:ring-2 focus:ring-emerald-700 placeholder:text-stone-400 shadow-xs"
                    />
                    <MapPin className="w-3.5 h-3.5 text-stone-400 absolute left-2.5 top-3.5 pointer-events-none" />
                  </div>
                </div>

                {/* Field 3: Property Type */}
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-stone-700 uppercase tracking-wider flex items-center gap-1">
                    <span>Property Type</span>
                  </label>
                  <select
                    value={propertyType}
                    onChange={(e) => setPropertyType(e.target.value)}
                    data-testid="hero-type-select"
                    className="w-full bg-stone-50 hover:bg-stone-100/90 border border-stone-300 rounded-xl px-3.5 py-2.5 text-xs font-semibold text-stone-900 focus:outline-none focus:ring-2 focus:ring-emerald-700 cursor-pointer shadow-xs transition-colors"
                  >
                    {PROPERTY_CATEGORIES.map((cat) => (
                      <option key={cat.value} value={cat.value}>
                        {cat.label}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Field 4: Budget in INR */}
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-stone-700 uppercase tracking-wider flex items-center gap-1">
                    <span>Budget (INR ₹)</span>
                  </label>
                  <select
                    value={budget}
                    onChange={(e) => setBudget(e.target.value)}
                    data-testid="hero-budget-select"
                    className="w-full bg-stone-50 hover:bg-stone-100/90 border border-stone-300 rounded-xl px-3.5 py-2.5 text-xs font-semibold text-stone-900 focus:outline-none focus:ring-2 focus:ring-emerald-700 cursor-pointer shadow-xs transition-colors"
                  >
                    {BUDGET_RANGES.map((b) => (
                      <option key={b.value} value={b.value}>
                        {b.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Bottom Actions Row */}
              <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-3 border-t border-stone-100">
                <div className="flex flex-wrap items-center gap-1.5 w-full sm:w-auto">
                  <span className="text-[11px] font-bold text-stone-500 uppercase tracking-wider mr-1">
                    Popular:
                  </span>
                  {[
                    { label: 'Gachibowli', dist: 'Rangareddy', loc: 'Gachibowli' },
                    { label: 'Miyapur', dist: 'Medchal-Malkajgiri', loc: 'Miyapur' },
                    { label: 'Kondapur', dist: 'Rangareddy', loc: 'Kondapur' },
                    { label: 'Khammam', dist: 'Khammam', loc: 'Wyra Road' },
                    { label: 'Bhadradri', dist: 'Bhadradri Kothagudem', loc: 'Palwancha' },
                    { label: 'Warangal', dist: 'Warangal', loc: 'Kazipet' },
                    { label: 'Karimnagar', dist: 'Karimnagar', loc: 'Collectorate Road' }
                  ].map((pilot) => (
                    <button
                      key={pilot.label}
                      type="button"
                      onClick={() => handleQuickPilot(pilot.dist, pilot.loc)}
                      className="px-2.5 py-1 rounded-lg text-[11px] font-medium bg-stone-100 hover:bg-emerald-100 text-stone-700 hover:text-emerald-900 transition-colors cursor-pointer"
                    >
                      {pilot.label}
                    </button>
                  ))}
                </div>

                <button
                  type="submit"
                  data-testid="hero-search-btn"
                  className="w-full sm:w-auto px-8 py-3 rounded-xl bg-emerald-800 hover:bg-emerald-900 text-white font-bold text-xs shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer hover:shadow-lg hover:-translate-y-0.5 active:translate-y-0"
                >
                  <Search className="w-4 h-4" />
                  <span>Search Properties</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      </section>

      {/* 2. Spotlight: Featured Telangana Plotted Ventures (Real Photographs) */}
      <section className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-800 bg-emerald-50 border border-emerald-200/80 px-3 py-1 rounded-full mb-2">
              <Camera className="w-3.5 h-3.5 text-emerald-700" />
              <span>Real Verified Photography</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-serif font-bold text-stone-900">
              Featured Telangana Plotted Ventures
            </h2>
            <p className="text-stone-600 text-xs sm:text-sm mt-1">
              Explore approved residential layouts with verified 4K drone surveys, blacktop roads & 360° views.
            </p>
          </div>

          <Link
            href="/client/properties"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-800 hover:text-emerald-950 hover:underline group"
          >
            <span>View All 33 Districts</span>
            <ChevronRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {FEATURED_VENTURES.map((v) => (
            <div
              key={v.id}
              className="group rounded-2xl bg-white border border-stone-200 overflow-hidden shadow-xs hover:shadow-xl hover:border-emerald-600/50 transition-all duration-300 flex flex-col justify-between"
            >
              <div>
                {/* Photo Header */}
                <div className="relative h-48 w-full overflow-hidden bg-stone-100">
                  <img
                    src={v.heroImage}
                    alt={v.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-stone-950/80 via-transparent to-transparent pointer-events-none" />

                  {/* 360 Badge */}
                  {v.isPanoAvailable && (
                    <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-emerald-900/90 text-emerald-200 border border-emerald-400/40 text-[10px] font-bold flex items-center gap-1 shadow-sm backdrop-blur-xs">
                      <Sparkles className="w-3 h-3 text-emerald-300" />
                      <span>360° Live Tour</span>
                    </span>
                  )}

                  {/* Price Tag Overlay */}
                  <div className="absolute bottom-3 left-3 right-3 flex items-baseline justify-between text-white">
                    <div>
                      <span className="text-[10px] text-stone-300 block uppercase tracking-wider font-semibold">
                        Rate
                      </span>
                      <strong className="text-sm font-bold">{v.pricePerSqYd}</strong>
                    </div>
                    <span className="text-xs bg-emerald-700/80 backdrop-blur-xs px-2.5 py-0.5 rounded-full font-semibold">
                      From {v.startingPrice}
                    </span>
                  </div>
                </div>

                {/* Details Body */}
                <div className="p-4 space-y-3">
                  <div>
                    <h3 className="font-serif font-bold text-base text-stone-900 group-hover:text-emerald-800 transition-colors">
                      {v.name}
                    </h3>
                    <p className="text-xs text-stone-500 flex items-center gap-1 mt-0.5">
                      <MapPin className="w-3.5 h-3.5 text-stone-400 shrink-0" />
                      <span className="truncate">{v.locality}</span>
                    </p>
                  </div>

                  {/* RERA and Highlights */}
                  <div className="flex flex-wrap items-center gap-1.5 pt-1">
                    {v.tags.map((tag) => (
                      <span
                        key={tag}
                        className="text-[10px] font-semibold px-2 py-0.5 rounded-md bg-stone-100 text-stone-700 border border-stone-200"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Footer CTA */}
              <div className="p-4 pt-0">
                <Link
                  href={`/client/properties/${v.id}`}
                  className="w-full py-2.5 rounded-xl bg-stone-100 hover:bg-emerald-800 hover:text-white text-stone-800 font-bold text-xs transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-xs group-hover:bg-emerald-800 group-hover:text-white"
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>View Details & 360°</span>
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 3. True 360° Experience Interactive Feature Banner */}
      <section className="relative overflow-hidden rounded-3xl bg-emerald-950 text-white p-8 sm:p-12 border border-emerald-800 shadow-2xl">
        <div className="relative z-10 max-w-2xl space-y-4">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-900/90 border border-emerald-500/40 text-emerald-300 text-xs font-bold">
            <Sparkles className="w-3.5 h-3.5 text-emerald-300" />
            <span>Interactive 360° Site Experience</span>
          </div>

          <h2 className="text-2xl sm:text-4xl font-serif font-bold tracking-tight text-white leading-tight">
            Stand Inside Your Plot Before You Buy
          </h2>

          <p className="text-xs sm:text-sm text-stone-300 font-light leading-relaxed">
            No more relying on flat drawings or cartoon 3D mockups. Experience high-resolution panoramic site captures: rotate 360°, inspect the internal 60ft blacktop roads, boundary stones, overhead reservoir, and real neighborhood vegetation.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 text-xs">
            <div className="flex items-center gap-2 text-stone-200">
              <Check className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>Full 360° Horizontal Pan</span>
            </div>
            <div className="flex items-center gap-2 text-stone-200">
              <Check className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>Google Maps Satellite</span>
            </div>
            <div className="flex items-center gap-2 text-stone-200">
              <Check className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>Plot-by-Plot Selection</span>
            </div>
          </div>

          <div className="pt-4">
            <Link
              href="/client/properties/vnt_celestial_greens"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-white hover:bg-stone-100 text-emerald-950 font-bold text-xs shadow-lg transition-all hover:shadow-xl hover:-translate-y-0.5"
            >
              <span>Explore Plot #42 in 360°</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>

        {/* Decorative Watermark/Graphic */}
        <div className="absolute -bottom-12 -right-12 w-96 h-96 rounded-full bg-emerald-800/20 blur-3xl pointer-events-none" />
      </section>

      {/* 4. The 4-Step Homeowner Journey ("How PlotSphere Works") */}
      <section className="space-y-6">
        <div className="text-center sm:text-left">
          <span className="text-xs font-bold uppercase tracking-wider text-emerald-800 bg-emerald-50 border border-emerald-100 px-3 py-1 rounded-full">
            The Complete Experience
          </span>
          <h2 className="text-2xl sm:text-3xl font-serif font-bold text-stone-900 mt-2">
            Your Home Journey in 4 Simple Steps
          </h2>
          <p className="text-stone-600 text-xs sm:text-sm max-w-2xl mt-1">
            We connect the entire journey: from finding verified land to designing with AI and transparent milestone construction.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {/* Step 1 */}
          <Link
            href="/client/properties"
            className="group p-6 rounded-2xl bg-white border border-stone-200 hover:border-emerald-700/60 shadow-xs hover:shadow-lg transition-all hover:-translate-y-1 flex flex-col justify-between"
          >
            <div className="space-y-3">
              <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-800 border border-emerald-200/80 flex items-center justify-center font-bold text-lg group-hover:bg-emerald-800 group-hover:text-white transition-colors">
                1
              </div>
              <h3 className="font-serif font-bold text-base text-stone-900 group-hover:text-emerald-800 transition-colors">
                Find Properties
              </h3>
              <p className="text-xs text-stone-600 leading-relaxed">
                Explore government-approved plotted ventures & lands with Google Maps satellite imagery and verified 360° drone tours.
              </p>
            </div>
            <div className="pt-4 flex items-center gap-1.5 text-xs font-bold text-emerald-800 group-hover:translate-x-1 transition-transform">
              <span>Find Properties</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </div>
          </Link>

          {/* Step 2 */}
          <Link
            href="/client/ai-design"
            className="group p-6 rounded-2xl bg-white border border-stone-200 hover:border-emerald-700/60 shadow-xs hover:shadow-lg transition-all hover:-translate-y-1 flex flex-col justify-between"
          >
            <div className="space-y-3">
              <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-800 border border-emerald-200/80 flex items-center justify-center font-bold text-lg group-hover:bg-emerald-800 group-hover:text-white transition-colors">
                2
              </div>
              <h3 className="font-serif font-bold text-base text-stone-900 group-hover:text-emerald-800 transition-colors">
                Design My Home
              </h3>
              <p className="text-xs text-stone-600 leading-relaxed">
                Specify plot size, bedrooms, budget, and Vastu rules. Our AI design studio generates contemporary Indian architectural elevations.
              </p>
            </div>
            <div className="pt-4 flex items-center gap-1.5 text-xs font-bold text-emerald-800 group-hover:translate-x-1 transition-transform">
              <span>Design My Home</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </div>
          </Link>

          {/* Step 3 */}
          <Link
            href="/client/quotations"
            className="group p-6 rounded-2xl bg-white border border-stone-200 hover:border-emerald-700/60 shadow-xs hover:shadow-lg transition-all hover:-translate-y-1 flex flex-col justify-between"
          >
            <div className="space-y-3">
              <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-800 border border-emerald-200/80 flex items-center justify-center font-bold text-lg group-hover:bg-emerald-800 group-hover:text-white transition-colors">
                3
              </div>
              <h3 className="font-serif font-bold text-base text-stone-900 group-hover:text-emerald-800 transition-colors">
                Build My Home
              </h3>
              <p className="text-xs text-stone-600 leading-relaxed">
                Receive transparent CSI MasterFormat cost quotations in Indian Rupees (₹) directly from verified licensed contractors.
              </p>
            </div>
            <div className="pt-4 flex items-center gap-1.5 text-xs font-bold text-emerald-800 group-hover:translate-x-1 transition-transform">
              <span>Build My Home</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </div>
          </Link>

          {/* Step 4 */}
          <Link
            href="/client/construction"
            className="group p-6 rounded-2xl bg-white border border-stone-200 hover:border-emerald-700/60 shadow-xs hover:shadow-lg transition-all hover:-translate-y-1 flex flex-col justify-between"
          >
            <div className="space-y-3">
              <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-800 border border-emerald-200/80 flex items-center justify-center font-bold text-lg group-hover:bg-emerald-800 group-hover:text-white transition-colors">
                4
              </div>
              <h3 className="font-serif font-bold text-base text-stone-900 group-hover:text-emerald-800 transition-colors">
                Track My Home
              </h3>
              <p className="text-xs text-stone-600 leading-relaxed">
                Follow weekly on-site photo updates, concrete curing tests, and design-vs-reality verification audits by certified engineers.
              </p>
            </div>
            <div className="pt-4 flex items-center gap-1.5 text-xs font-bold text-emerald-800 group-hover:translate-x-1 transition-transform">
              <span>Track My Home</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </div>
          </Link>
        </div>
      </section>

      {/* 5. Three Trust Pillars */}
      <section className="p-8 sm:p-10 rounded-3xl bg-stone-900 text-white border border-stone-800 shadow-xl space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-white/10">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-400 block mb-1">
              Guaranteed Buyer Protection
            </span>
            <h3 className="font-serif text-xl sm:text-2xl font-bold">
              Why Telangana Home Buyers Trust PlotSphere
            </h3>
          </div>
          <span className="px-3 py-1 rounded-full bg-emerald-950 text-emerald-300 border border-emerald-500/30 text-xs font-semibold flex items-center gap-1.5 self-start sm:self-auto">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
            100% Genuine Listings
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-5 rounded-2xl bg-white/5 border border-white/10 space-y-2.5">
            <div className="w-9 h-9 rounded-xl bg-emerald-800/80 text-emerald-200 flex items-center justify-center font-bold">
              <ShieldCheck className="w-5 h-5 text-emerald-400" />
            </div>
            <h4 className="font-bold text-sm text-white">Government Approved Layouts</h4>
            <p className="text-xs text-stone-300 font-light leading-relaxed">
              Every plotted venture is verified with official TG-RERA and HMDA/DTCP registration numbers and clean legal title deeds.
            </p>
          </div>

          <div className="p-5 rounded-2xl bg-white/5 border border-white/10 space-y-2.5">
            <div className="w-9 h-9 rounded-xl bg-emerald-800/80 text-emerald-200 flex items-center justify-center font-bold">
              <Camera className="w-5 h-5 text-emerald-400" />
            </div>
            <h4 className="font-bold text-sm text-white">100% Real Site Photographs</h4>
            <p className="text-xs text-stone-300 font-light leading-relaxed">
              No artificial 3D cartoons or fake stock images. All venture media shows authentic soil, internal blacktop roads, and surrounding landmarks.
            </p>
          </div>

          <div className="p-5 rounded-2xl bg-white/5 border border-white/10 space-y-2.5">
            <div className="w-9 h-9 rounded-xl bg-emerald-800/80 text-emerald-200 flex items-center justify-center font-bold">
              <FileSpreadsheet className="w-5 h-5 text-emerald-400" />
            </div>
            <h4 className="font-bold text-sm text-white">Milestone-Protected Escrow</h4>
            <p className="text-xs text-stone-300 font-light leading-relaxed">
              Pay in transparent Indian Rupees (₹) only after you personally review and approve on-site construction photos for each stage.
            </p>
          </div>
        </div>
      </section>

      {/* 6. Complimentary Chauffeured Site Visit Concierge */}
      <section className="p-6 sm:p-8 rounded-3xl bg-ivory-100 border border-border-subtle flex flex-col sm:flex-row items-center justify-between gap-6 shadow-xs">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-800 border border-emerald-200/80 flex items-center justify-center shrink-0">
            <Car className="w-6 h-6 text-emerald-800" />
          </div>
          <div>
            <h4 className="font-serif font-bold text-lg text-stone-900">
              Want to inspect the venture in person?
            </h4>
            <p className="text-xs text-stone-600 mt-0.5">
              Schedule a complimentary chauffeured site visit with pickup & drop from Gachibowli, Miyapur, or Hitec City junctions.
            </p>
          </div>
        </div>

        <Link
          href="/client/site-visits"
          className="w-full sm:w-auto px-6 py-3 rounded-xl bg-emerald-800 hover:bg-emerald-900 text-white font-bold text-xs shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer hover:shadow-lg shrink-0"
        >
          <span>Schedule Free Site Visit</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </section>
    </div>
  );
}
