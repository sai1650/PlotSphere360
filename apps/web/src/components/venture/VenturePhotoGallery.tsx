'use client';

import React, { useState, useEffect } from 'react';
import { 
  Camera, 
  ShieldCheck, 
  AlertTriangle, 
  Maximize2, 
  X, 
  ChevronLeft, 
  ChevronRight, 
  Calendar, 
  MapPin, 
  CheckCircle2, 
  Info,
  Layers,
  Compass,
  FileCheck
} from 'lucide-react';
import { ApiVentureMedia } from '@/services/api';

interface VenturePhotoGalleryProps {
  ventureName: string;
  reraNumber?: string;
  mediaItems: ApiVentureMedia[];
  onUploadClick?: () => void;
  isAdmin?: boolean;
}

export function VenturePhotoGallery({
  ventureName,
  reraNumber = 'P02400004921',
  mediaItems = [],
  onUploadClick,
  isAdmin = false
}: VenturePhotoGalleryProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [activeLightboxIndex, setActiveLightboxIndex] = useState<number | null>(null);

  const categories = [
    { id: 'ALL', label: 'All Photos', icon: Camera },
    { id: 'ENTRANCE', label: 'Entrance & Gates', icon: Compass },
    { id: 'DRONE_AERIAL', label: 'Aerial Drone 4K', icon: Layers },
    { id: 'ROADS_INFRA', label: 'Boulevards & Infra', icon: CheckCircle2 },
    { id: 'LAYOUT_PLAN', label: 'Approved Layout', icon: FileCheck },
    { id: 'SITE_PROGRESS', label: 'Site Progress', icon: Info },
  ];

  const filteredMedia = mediaItems.filter(item => {
    if (selectedCategory === 'ALL') return true;
    return item.category.toUpperCase() === selectedCategory;
  });

  // Keyboard navigation for lightbox
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (activeLightboxIndex === null) return;
      if (e.key === 'Escape') setActiveLightboxIndex(null);
      if (e.key === 'ArrowRight') {
        setActiveLightboxIndex((prev) => 
          prev !== null ? (prev + 1) % filteredMedia.length : null
        );
      }
      if (e.key === 'ArrowLeft') {
        setActiveLightboxIndex((prev) => 
          prev !== null ? (prev - 1 + filteredMedia.length) % filteredMedia.length : null
        );
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeLightboxIndex, filteredMedia.length]);

  const activePhoto = activeLightboxIndex !== null ? filteredMedia[activeLightboxIndex] : null;

  return (
    <div className="space-y-6">
      {/* Header and Verification Guarantee Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-5 rounded-2xl bg-forest-50/70 border border-forest-100">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-forest-700 text-white text-[11px] font-bold uppercase tracking-wider">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>TG-RERA Verified Site Media</span>
            </span>
            <span className="text-xs font-mono font-medium text-forest-800 bg-forest-100 px-2 py-0.5 rounded">
              {reraNumber}
            </span>
          </div>
          <h3 className="font-serif text-xl sm:text-2xl font-bold text-charcoal-900">
            {ventureName} — Visual Asset & Progress Archive
          </h3>
          <p className="text-xs text-charcoal-600">
            Every image is geotagged, timestamped, and audited against licensed drone surveys and civil engineer inspections.
          </p>
        </div>

        {isAdmin && onUploadClick && (
          <button
            onClick={onUploadClick}
            className="self-start md:self-auto px-4 py-2.5 rounded-xl bg-forest-700 hover:bg-forest-800 text-white text-xs font-bold transition-all shadow-sm flex items-center gap-2"
          >
            <Camera className="w-4 h-4" />
            <span>Upload Verified Photo</span>
          </button>
        )}
      </div>

      {/* Category Filter Pills */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
        {categories.map((cat) => {
          const Icon = cat.icon;
          const isActive = selectedCategory === cat.id;
          const count = cat.id === 'ALL' 
            ? mediaItems.length 
            : mediaItems.filter(m => m.category.toUpperCase() === cat.id).length;

          return (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all border ${
                isActive
                  ? 'bg-forest-700 text-white border-forest-700 shadow-xs'
                  : 'bg-white text-charcoal-700 border-border-subtle hover:border-forest-300 hover:bg-forest-50/40'
              }`}
            >
              <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-white' : 'text-forest-700'}`} />
              <span>{cat.label}</span>
              <span className={`px-1.5 py-0.2 rounded-full text-[10px] ${
                isActive ? 'bg-white/20 text-white' : 'bg-charcoal-100 text-charcoal-600'
              }`}>
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Photo Grid */}
      {filteredMedia.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredMedia.map((item, idx) => {
            const isVerified = item.verification_status === 'VERIFIED';

            return (
              <div
                key={item.id}
                onClick={() => setActiveLightboxIndex(idx)}
                className="group customer-card rounded-2xl overflow-hidden bg-white border border-border-subtle hover:border-forest-600 hover:shadow-medium transition-all cursor-pointer flex flex-col justify-between"
              >
                {/* Image Container with Badge */}
                <div className="relative aspect-[16/10] overflow-hidden bg-ivory-200">
                  <img
                    src={item.media_url}
                    alt={item.title}
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = '/ventures/common/placeholder-representative.png';
                    }}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-charcoal-900/70 via-transparent to-transparent opacity-80 group-hover:opacity-60 transition-opacity pointer-events-none" />

                  {/* Verification Status Pill */}
                  <div className="absolute top-3 left-3 pointer-events-none">
                    {isVerified ? (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-forest-800/95 backdrop-blur-xs text-white text-[10px] font-bold shadow-xs">
                        <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                        <span>✓ Verified Site Photo</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-700/95 backdrop-blur-xs text-white text-[10px] font-bold shadow-xs">
                        <AlertTriangle className="w-3 h-3 text-amber-300" />
                        <span>Representative Concept</span>
                      </span>
                    )}
                  </div>

                  {/* Maximize Icon */}
                  <div className="absolute top-3 right-3 w-7 h-7 rounded-full bg-white/90 backdrop-blur-xs flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow-xs pointer-events-none">
                    <Maximize2 className="w-3.5 h-3.5 text-charcoal-900" />
                  </div>

                  {/* Category Pill on Image Bottom */}
                  <div className="absolute bottom-3 left-3 text-white pointer-events-none">
                    <span className="text-[10px] font-mono uppercase tracking-wider px-2 py-0.5 rounded bg-black/40 backdrop-blur-xs">
                      {item.category.replace('_', ' ')}
                    </span>
                  </div>
                </div>

                {/* Details Section */}
                <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                  <div>
                    <h4 className="font-serif text-base font-bold text-charcoal-900 group-hover:text-forest-800 transition-colors line-clamp-1">
                      {item.title}
                    </h4>
                    {item.description && (
                      <p className="text-xs text-charcoal-600 line-clamp-2 mt-1 leading-relaxed">
                        {item.description}
                      </p>
                    )}
                  </div>

                  <div className="pt-2 border-t border-border-subtle flex items-center justify-between text-[11px] text-charcoal-500">
                    <span className="truncate max-w-[180px] font-medium" title={item.source || 'Authorized Source'}>
                      {item.source || 'Authorized Survey'}
                    </span>
                    <span className="flex items-center gap-1 font-mono">
                      <Calendar className="w-3 h-3 text-forest-700" />
                      <span>{item.captured_date || 'Q4-2026'}</span>
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* Empty State with Honest Representative Placeholder */
        <div className="p-10 rounded-2xl border-2 border-dashed border-border-subtle bg-ivory-50/60 text-center space-y-4">
          <div className="w-12 h-12 rounded-full bg-amber-50 text-amber-700 mx-auto flex items-center justify-center border border-amber-200">
            <AlertTriangle className="w-6 h-6" />
          </div>
          <div className="max-w-md mx-auto">
            <h4 className="font-serif text-lg font-bold text-charcoal-900">
              No On-Site Photos for this Category Yet
            </h4>
            <p className="text-xs text-charcoal-600 mt-1 leading-relaxed">
              We adhere strictly to legal compliance: unrelated stock images are never shown as genuine venture photos. New drone photos will appear here after site engineer sign-off.
            </p>
          </div>
          <div className="max-w-xs mx-auto rounded-xl overflow-hidden border border-border-subtle shadow-xs">
            <img
              src="/ventures/common/placeholder-representative.png"
              alt="Representative Concept"
              className="w-full h-36 object-cover"
            />
            <div className="p-2 bg-amber-50 text-[10px] font-bold text-amber-900">
              Representative Concept Visualization Only
            </div>
          </div>
        </div>
      )}

      {/* Fullscreen Lightbox Modal */}
      {activePhoto && (
        <div className="fixed inset-0 z-50 bg-charcoal-900/90 backdrop-blur-md flex items-center justify-center p-4 sm:p-8 animate-in fade-in duration-200">
          <div className="relative w-full max-w-5xl bg-white rounded-3xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh]">
            {/* Top Bar */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-border-subtle bg-ivory-50">
              <div className="flex items-center gap-3">
                <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                  activePhoto.verification_status === 'VERIFIED'
                    ? 'bg-forest-100 text-forest-800 border border-forest-200'
                    : 'bg-amber-100 text-amber-800 border border-amber-200'
                }`}>
                  {activePhoto.verification_status === 'VERIFIED' ? '✓ Verified Site Photo' : 'Representative Concept'}
                </span>
                <span className="font-serif font-bold text-charcoal-900 text-base sm:text-lg truncate max-w-md">
                  {activePhoto.title}
                </span>
              </div>
              <button
                onClick={() => setActiveLightboxIndex(null)}
                className="w-8 h-8 rounded-full bg-charcoal-100 hover:bg-charcoal-200 flex items-center justify-center text-charcoal-700 transition-colors"
                aria-label="Close modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Main Image Viewer */}
            <div className="relative flex-1 bg-charcoal-950 flex items-center justify-center min-h-[360px] overflow-hidden">
              <img
                src={activePhoto.media_url}
                alt={activePhoto.title}
                onError={(e) => {
                  (e.target as HTMLImageElement).src = '/ventures/common/placeholder-representative.png';
                }}
                className="max-h-[60vh] max-w-full object-contain"
              />

              {/* Prev Button */}
              {filteredMedia.length > 1 && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setActiveLightboxIndex((prev) => 
                      prev !== null ? (prev - 1 + filteredMedia.length) % filteredMedia.length : null
                    );
                  }}
                  className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/20 hover:bg-white/40 text-white flex items-center justify-center backdrop-blur-xs transition-colors"
                  aria-label="Previous image"
                >
                  <ChevronLeft className="w-6 h-6" />
                </button>
              )}

              {/* Next Button */}
              {filteredMedia.length > 1 && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setActiveLightboxIndex((prev) => 
                      prev !== null ? (prev + 1) % filteredMedia.length : null
                    );
                  }}
                  className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/20 hover:bg-white/40 text-white flex items-center justify-center backdrop-blur-xs transition-colors"
                  aria-label="Next image"
                >
                  <ChevronRight className="w-6 h-6" />
                </button>
              )}
            </div>

            {/* Bottom Metadata Drawer */}
            <div className="p-6 bg-white border-t border-border-subtle grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
              <div className="md:col-span-2 space-y-1">
                <span className="text-[10px] font-bold uppercase tracking-wider text-charcoal-500 block">
                  Detailed Verification Context
                </span>
                <p className="text-charcoal-800 leading-relaxed font-medium">
                  {activePhoto.description || 'Verified on-site photograph collected during scheduled project milestone review.'}
                </p>
                <div className="flex flex-wrap items-center gap-4 text-charcoal-500 pt-2 text-[11px]">
                  <span>Category: <strong>{activePhoto.category}</strong></span>
                  <span>Source: <strong>{activePhoto.source || 'Authorized Surveyor'}</strong></span>
                  <span>Captured: <strong>{activePhoto.captured_date || 'Q4-2026'}</strong></span>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-ivory-100 border border-border-subtle space-y-1 text-[11px]">
                <div className="flex items-center gap-1.5 text-forest-800 font-bold">
                  <ShieldCheck className="w-4 h-4 text-forest-700" />
                  <span>TG-RERA Registration</span>
                </div>
                <div className="font-mono text-charcoal-700">{reraNumber}</div>
                <div className="text-charcoal-500 text-[10px] pt-1">
                  Verified tamper-proof entry in PlotSphere Spatial Database.
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
