'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  Bookmark,
  MapPin,
  Trash2,
  Calendar,
  Compass,
  ArrowRight,
  ShieldCheck,
  Building2
} from 'lucide-react';
import { formatINR } from '@/lib/currency';

interface SavedProperty {
  id: string;
  name: string;
  type: string;
  location: string;
  district: string;
  priceFormatted: string;
  area: string;
  rera: string;
  image: string;
  savedOn: string;
}

export default function SavedPropertiesPage() {
  const [savedItems, setSavedItems] = useState<SavedProperty[]>([
    {
      id: 'vnt_celestial_greens',
      name: 'Aura Celestial Greens',
      type: 'Surveyed Plotted Venture',
      location: 'Mokila - Shankarpally Highway, Hyderabad West',
      district: 'Rangareddy',
      priceFormatted: '₹45,000 / Sq. Yard',
      area: '200 to 500 Sq. Yards',
      rera: 'TG-RERA: P02400004921',
      image: '/ventures/celestial-greens/entrance.png',
      savedOn: 'Nov 19, 2026'
    },
    {
      id: 'vnt_monarch_reserve',
      name: 'The Monarch Reserve Estates',
      type: 'Waterfront Villa Enclave',
      location: 'Shamshabad Airport Corridor, Hyderabad South',
      district: 'Rangareddy',
      priceFormatted: '₹55,000 / Sq. Yard',
      area: '350 to 600 Sq. Yards',
      rera: 'TG-RERA: P02400005118',
      image: '/ventures/monarch-reserve/entrance.png',
      savedOn: 'Nov 20, 2026'
    },
    {
      id: 'vnt_khammam_palms',
      name: 'Khammam Royal Palm City',
      type: 'DTCP Plotted Venture',
      location: 'Wyra Road, Near Collectorate, Khammam',
      district: 'Khammam',
      priceFormatted: '₹14,500 / Sq. Yard',
      area: '167 to 300 Sq. Yards',
      rera: 'TG-RERA: P02700003419',
      image: '/ventures/khammam-royal-palms/layout-plan.png',
      savedOn: 'Nov 21, 2026'
    }
  ]);

  const handleRemove = (id: string) => {
    setSavedItems(prev => prev.filter(item => item.id !== id));
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-stone-200">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-900 border border-emerald-200 mb-2">
            <Bookmark className="w-3.5 h-3.5 text-emerald-700" />
            <span>Shortlisted Real Estate</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-serif font-bold text-stone-900">
            Saved Properties
          </h1>
          <p className="text-xs sm:text-sm text-stone-600 mt-1">
            Compare your shortlisted plots, ventures, and apartments across Telangana.
          </p>
        </div>

        <Link
          href="/client/properties"
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-800 hover:bg-emerald-900 text-white text-xs font-bold shadow-xs transition-colors self-start sm:self-auto"
        >
          <Compass className="w-4 h-4" />
          <span>Explore More Listings</span>
        </Link>
      </div>

      {savedItems.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {savedItems.map((item) => (
            <div
              key={item.id}
              className="bg-white rounded-2xl border border-stone-200 overflow-hidden shadow-xs hover:shadow-md transition-all flex flex-col justify-between"
            >
              <div>
                <div className="relative aspect-[16/10] bg-stone-100 overflow-hidden">
                  <img
                    src={item.image}
                    alt={item.name}
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = '/ventures/common/placeholder-representative.png';
                    }}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute top-2.5 left-2.5 bg-black/70 text-white text-[10px] font-semibold px-2 py-0.5 rounded">
                    {item.type}
                  </div>
                  <button
                    onClick={() => handleRemove(item.id)}
                    aria-label="Remove from saved"
                    className="absolute top-2.5 right-2.5 p-1.5 rounded-full bg-white/90 text-rose-600 hover:bg-white shadow-xs transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="p-4 space-y-2">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-emerald-800">
                    {item.district} District
                  </div>
                  <h3 className="font-bold text-stone-900 text-base">{item.name}</h3>
                  <div className="flex items-center gap-1 text-xs text-stone-500">
                    <MapPin className="w-3 h-3 text-stone-400 shrink-0" />
                    <span className="truncate">{item.location}</span>
                  </div>

                  <div className="pt-2 flex items-center justify-between text-xs border-t border-stone-100">
                    <div>
                      <span className="text-[10px] text-stone-500 block">Pricing</span>
                      <span className="font-bold text-emerald-800">{item.priceFormatted}</span>
                    </div>
                    <div className="text-right">
                      <span className="text-[10px] text-stone-500 block">Plot Dimensions</span>
                      <span className="font-semibold text-stone-700">{item.area}</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="p-4 pt-0 flex items-center gap-2">
                <Link
                  href={`/client/properties?district=${encodeURIComponent(item.district)}`}
                  className="flex-1 py-2 rounded-xl bg-stone-900 hover:bg-black text-white text-xs font-bold text-center transition-colors"
                >
                  View Details & Map
                </Link>
                <Link
                  href="/client/site-visits"
                  className="px-3 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 text-xs font-semibold flex items-center gap-1 transition-colors"
                  title="Schedule Site Visit"
                >
                  <Calendar className="w-3.5 h-3.5" />
                  <span>Visit</span>
                </Link>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="p-12 text-center bg-white rounded-3xl border border-stone-200 space-y-3">
          <Bookmark className="w-10 h-10 text-stone-300 mx-auto" />
          <h3 className="font-bold text-stone-900">No saved properties yet</h3>
          <p className="text-xs text-stone-500 max-w-sm mx-auto">
            Browse our verified plotted ventures across 33 Telangana districts and bookmark your favorites.
          </p>
          <Link
            href="/client/properties"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-800 text-white text-xs font-bold mt-2"
          >
            Browse Properties
          </Link>
        </div>
      )}
    </div>
  );
}
