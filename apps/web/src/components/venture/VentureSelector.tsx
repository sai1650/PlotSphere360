'use client';

import React, { useEffect, useState } from 'react';
import { MapPin, ShieldCheck, Check, Sparkles } from 'lucide-react';
import { useAppStore } from '@/stores/useAppStore';
import { translations } from '@/lib/translations';
import { getVentures, ApiVenture } from '@/services/api';

export function VentureSelector() {
  const { selectedVentureId, setSelectedVentureId, setQuickNotification, language } = useAppStore();
  const t = translations[language];

  const defaultVentures = [
    {
      id: 'vnt_celestial_greens',
      name: 'Aura Celestial Greens',
      descriptor: 'Premium 45.5-Acre Gated Community in Mokila',
      city: 'Hyderabad West, Telangana',
      total_area: '45.5 Acres',
      total_parcels: 24,
      available_parcels: 14,
      zoning: '100% TG-RERA Approved (P02400004921)',
      infrastructure: 'Underground Power & Fiber, 60ft Tree-Lined Boulevards',
      image: '/ventures/celestial-greens/entrance.png',
      description: 'Exclusive 45.5-acre HMDA & RERA approved master-planned residential sanctuary in Mokila, featuring 60-foot tree-lined boulevards, underground cabling, and solar microgrid.'
    },
    {
      id: 'vnt_monarch_reserve',
      name: 'The Monarch Reserve Estates',
      descriptor: 'Scenic Waterfront Villa Enclave',
      city: 'Hyderabad South, Telangana',
      total_area: '88.0 Acres',
      total_parcels: 18,
      available_parcels: 9,
      zoning: '100% TG-RERA Approved (P02400005118)',
      infrastructure: 'Lakeside Boardwalks, 24/7 Security RFID Gate',
      image: '/ventures/monarch-reserve/entrance.png',
      description: 'Ultra-luxury gated lakeside villa plots with direct lakefront frontage, 24/7 security gatehouse, and immediate access to Shamshabad Airport corridor.'
    }
  ];

  const [ventures, setVentures] = useState(defaultVentures);

  useEffect(() => {
    getVentures()
      .then((apiData) => {
        if (apiData && apiData.length > 0) {
          const merged = apiData.map((v, i) => ({
            id: v.id,
            name: v.name,
            descriptor: v.description || defaultVentures[i % defaultVentures.length].descriptor,
            city: `${v.city}, ${v.state}`,
            total_area: `${v.total_area_acres} Acres`,
            total_parcels: v.total_plots || 24,
            available_parcels: v.available_plots || 14,
            zoning: '100% Residential Clear Title (RERA)',
            infrastructure: 'Underground Utilities & 60ft Road',
            image: v.master_layout_url || defaultVentures[i % defaultVentures.length].image,
            description: v.description || defaultVentures[i % defaultVentures.length].description,
          }));
          setVentures(merged);
        }
      })
      .catch((err) => {
        console.warn('Using default venture portfolio:', err.message);
      });
  }, []);

  return (
    <div className="mb-10">
      <div className="flex flex-wrap items-baseline justify-between gap-4 mb-5 pb-3 border-b border-border-subtle">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-forest-700 block mb-1">
            Verified Residential Communities
          </span>
          <h3 className="font-serif text-2xl font-bold text-charcoal-900">
            Choose Your Preferred Community
          </h3>
        </div>
        <div className="flex items-center gap-2 text-xs font-medium text-charcoal-600">
          <ShieldCheck className="w-4 h-4 text-forest-700" />
          <span>All ventures carry 100% legal RERA approvals</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {ventures.map((v) => {
          const isSelected = selectedVentureId === v.id;
          return (
            <div
              key={v.id}
              onClick={() => {
                setSelectedVentureId(v.id);
                setQuickNotification(`Active community selected: ${v.name}`);
              }}
              className={`customer-card rounded-2xl overflow-hidden transition-all cursor-pointer bg-white ${
                isSelected
                  ? 'border-2 border-forest-700 shadow-medium'
                  : 'hover:border-forest-600'
              }`}
            >
              {/* High-Resolution Landscape Image */}
              <div className="relative aspect-[16/9] overflow-hidden bg-ivory-200">
                <img
                  src={v.image}
                  alt={v.name}
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = '/ventures/common/placeholder-representative.png';
                  }}
                  className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-charcoal-900/80 via-transparent to-transparent" />

                <div className="absolute top-3 left-3 bg-white/95 backdrop-blur-xs text-xs font-semibold px-3 py-1 rounded-full text-charcoal-800 shadow-xs flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-forest-700" />
                  <span className="font-bold">Verified Venture</span>
                </div>

                {isSelected && (
                  <div className="absolute top-3 right-3 bg-forest-700 text-white text-xs font-bold px-3 py-1 rounded-full flex items-center gap-1 shadow-sm">
                    <Check className="w-3.5 h-3.5 stroke-[3]" />
                    <span>Selected Community</span>
                  </div>
                )}

                <div className="absolute bottom-3 left-4 right-4 text-white">
                  <h4 className="font-serif text-xl font-bold drop-shadow-sm">
                    {v.name}
                  </h4>
                  <span className="text-xs text-ivory-100 font-sans block opacity-90">
                    {v.descriptor}
                  </span>
                </div>
              </div>

              {/* Venture Details */}
              <div className="p-5">
                <p className="text-xs text-charcoal-600 leading-relaxed mb-4">
                  {v.description}
                </p>

                <div className="grid grid-cols-3 gap-2 py-3 border-y border-border-subtle text-center text-xs mb-4">
                  <div>
                    <span className="text-charcoal-500 block text-[11px]">Total Land</span>
                    <span className="font-bold text-charcoal-900">{v.total_area}</span>
                  </div>
                  <div>
                    <span className="text-charcoal-500 block text-[11px]">Available Plots</span>
                    <span className="font-bold text-forest-700">{v.available_parcels} plots</span>
                  </div>
                  <div>
                    <span className="text-charcoal-500 block text-[11px]">Road Width</span>
                    <span className="font-bold text-charcoal-900">40 - 60 Feet</span>
                  </div>
                </div>

                <div className="flex items-center justify-between text-xs font-medium text-forest-700">
                  <span>{v.infrastructure}</span>
                  <span className="font-semibold text-charcoal-900">
                    {isSelected ? '✓ Viewing plots below' : 'Click to view plots →'}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
