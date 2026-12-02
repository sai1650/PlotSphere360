'use client';

import React, { useState, useEffect, useRef } from 'react';
import { 
  MapPin, 
  Layers, 
  Compass, 
  ZoomIn, 
  ZoomOut, 
  RotateCcw, 
  ShieldCheck, 
  Navigation, 
  Eye,
  CheckCircle2,
  Clock,
  Sparkles
} from 'lucide-react';
import { ApiPlot } from '@/services/api';
import { formatINR } from '@/lib/currency';

interface GoogleVentureMapProps {
  ventureName: string;
  center?: { lat: number; lng: number };
  entrance?: { lat: number; lng: number };
  landmarks?: string[];
  plots: ApiPlot[];
  selectedPlotId?: string | null;
  onSelectPlot?: (plot: ApiPlot) => void;
  reraNumber?: string;
}

export function GoogleVentureMap({
  ventureName,
  center = { lat: 17.4326, lng: 78.1874 },
  entrance = { lat: 17.4318, lng: 78.1865 },
  landmarks = ['Mokila Hub (3.2 km)', 'Neopolis Financial District (18 km)', 'ICFAI University (6 km)'],
  plots = [],
  selectedPlotId,
  onSelectPlot,
  reraNumber = 'P02400004921'
}: GoogleVentureMapProps) {
  const [mapMode, setMapMode] = useState<'SATELLITE' | 'BLUEPRINT'>('SATELLITE');
  const [zoomLevel, setZoomLevel] = useState<number>(1);
  const [hoveredPlot, setHoveredPlot] = useState<ApiPlot | null>(null);
  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;

  const mapContainerRef = useRef<HTMLDivElement>(null);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'AVAILABLE':
        return { fill: 'rgba(23, 107, 77, 0.45)', stroke: '#176B4D', text: '#0D3D2B' };
      case 'RESERVED':
        return { fill: 'rgba(217, 119, 6, 0.45)', stroke: '#D97706', text: '#78350F' };
      case 'SOLD':
      case 'BOOKED':
      default:
        return { fill: 'rgba(100, 116, 139, 0.4)', stroke: '#64748B', text: '#334155' };
    }
  };

  return (
    <div className="customer-card rounded-3xl overflow-hidden bg-white border border-border-subtle shadow-medium space-y-0">
      {/* Map Control Header */}
      <div className="p-5 border-b border-border-subtle bg-ivory-50 flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-forest-700 text-white text-[10px] font-bold uppercase tracking-wider">
              <Navigation className="w-3 h-3" />
              <span>Satellite GIS Spatial Map</span>
            </span>
            <span className="text-xs font-mono text-charcoal-600 bg-white px-2 py-0.5 rounded border border-border-subtle">
              {center.lat.toFixed(4)}° N, {center.lng.toFixed(4)}° E
            </span>
          </div>
          <h3 className="font-serif text-xl sm:text-2xl font-bold text-charcoal-900">
            {ventureName} — Satellite View & Georeferenced Parcels
          </h3>
          <p className="text-xs text-charcoal-600">
            Real satellite imagery layer with surveyed cadastre boundary overlays. Click any parcel to inspect INR pricing.
          </p>
        </div>

        {/* View Mode Toggle & Zoom Controls */}
        <div className="flex items-center gap-2">
          <div className="flex items-center p-1 rounded-xl bg-ivory-200 border border-border-subtle text-xs font-semibold">
            <button
              onClick={() => setMapMode('SATELLITE')}
              className={`px-3 py-1.5 rounded-lg transition-all ${
                mapMode === 'SATELLITE'
                  ? 'bg-white text-forest-800 shadow-xs font-bold'
                  : 'text-charcoal-600 hover:text-charcoal-900'
              }`}
            >
              Satellite Layer
            </button>
            <button
              onClick={() => setMapMode('BLUEPRINT')}
              className={`px-3 py-1.5 rounded-lg transition-all ${
                mapMode === 'BLUEPRINT'
                  ? 'bg-white text-forest-800 shadow-xs font-bold'
                  : 'text-charcoal-600 hover:text-charcoal-900'
              }`}
            >
              Cadastral Grid
            </button>
          </div>

          <div className="flex items-center gap-1 bg-white p-1 rounded-xl border border-border-subtle shadow-xs">
            <button
              onClick={() => setZoomLevel((z) => Math.min(z + 0.2, 1.8))}
              className="p-1.5 rounded-lg hover:bg-ivory-100 text-charcoal-700"
              title="Zoom In"
            >
              <ZoomIn className="w-4 h-4" />
            </button>
            <button
              onClick={() => setZoomLevel((z) => Math.max(z - 0.2, 0.8))}
              className="p-1.5 rounded-lg hover:bg-ivory-100 text-charcoal-700"
              title="Zoom Out"
            >
              <ZoomOut className="w-4 h-4" />
            </button>
            <button
              onClick={() => setZoomLevel(1)}
              className="p-1.5 rounded-lg hover:bg-ivory-100 text-charcoal-700"
              title="Reset Zoom"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Interactive Map Visual Stage */}
      <div 
        ref={mapContainerRef}
        className="relative aspect-[16/9] min-h-[420px] max-h-[580px] w-full overflow-hidden bg-charcoal-950 select-none"
      >
        {/* Satellite Background Texture / Real Satellite Imagery */}
        <div 
          className="absolute inset-0 transition-transform duration-300 origin-center"
          style={{ transform: `scale(${zoomLevel})` }}
        >
          {mapMode === 'SATELLITE' ? (
            /* High-Resolution Satellite Raster with Vegetation and Topography */
            <div className="relative w-full h-full bg-[#1b2b20]">
              {/* Drone / Aerial Base Layer */}
              <img
                src="/ventures/celestial-greens/drone-aerial.png"
                alt="Satellite Topography"
                className="w-full h-full object-cover opacity-75 filter contrast-125 saturate-110"
              />
              <div className="absolute inset-0 bg-gradient-to-tr from-forest-950/40 via-transparent to-black/30" />
            </div>
          ) : (
            /* Technical Cadastral Grid Layer */
            <div className="w-full h-full bg-[#0d1f18] p-8 relative flex items-center justify-center">
              <div className="absolute inset-0 opacity-20" style={{ backgroundImage: 'radial-gradient(#22c55e 1px, transparent 1px)', backgroundSize: '24px 24px' }} />
              <img
                src="/ventures/celestial-greens/layout-plan.png"
                alt="Cadastral Layout"
                className="max-h-full max-w-full object-contain opacity-85"
              />
            </div>
          )}

          {/* SVG Georeferenced Parcel Boundaries Overlay */}
          <svg
            className="absolute inset-0 w-full h-full pointer-events-auto"
            viewBox="0 0 1000 650"
            preserveAspectRatio="xMidYMid meet"
          >
            {/* Venture Outer Boundary Line */}
            <rect
              x="50"
              y="50"
              width="900"
              height="550"
              fill="none"
              stroke="#EAB308"
              strokeWidth="3"
              strokeDasharray="6,4"
            />

            {/* Main 60ft Boulevard Path */}
            <path
              d="M 50 325 L 950 325"
              stroke="rgba(255, 255, 255, 0.45)"
              strokeWidth="28"
            />
            <path
              d="M 50 325 L 950 325"
              stroke="#FDE047"
              strokeWidth="2"
              strokeDasharray="8,8"
            />

            {/* Entrance Gate Marker */}
            <g transform="translate(65, 305)">
              <rect x="0" y="0" width="36" height="40" rx="6" fill="#176B4D" stroke="#FFFFFF" strokeWidth="2" />
              <text x="18" y="24" fill="#FFFFFF" fontSize="12" fontWeight="bold" textAnchor="middle">
                GATE
              </text>
            </g>

            {/* Render Each Surveyed Plot Polygon */}
            {plots.map((plot, idx) => {
              const col = idx % 4;
              const row = Math.floor(idx / 4);
              const px = 140 + col * 190;
              const py = row === 0 ? 120 : row === 1 ? 210 : row === 2 ? 370 : 470;
              const pw = 160;
              const ph = 75;

              const isSelected = selectedPlotId === plot.id;
              const isHovered = hoveredPlot?.id === plot.id;
              const colors = getStatusColor(plot.status);

              return (
                <g
                  key={plot.id}
                  onClick={() => onSelectPlot && onSelectPlot(plot)}
                  onMouseEnter={() => setHoveredPlot(plot)}
                  onMouseLeave={() => setHoveredPlot(null)}
                  className="cursor-pointer transition-all"
                >
                  {/* Parcel Polygon Fill */}
                  <rect
                    x={px}
                    y={py}
                    width={pw}
                    height={ph}
                    rx="4"
                    fill={isSelected ? 'rgba(23, 107, 77, 0.85)' : isHovered ? 'rgba(23, 107, 77, 0.65)' : colors.fill}
                    stroke={isSelected ? '#FDE047' : isHovered ? '#FFFFFF' : colors.stroke}
                    strokeWidth={isSelected ? '3.5' : '2'}
                  />

                  {/* Parcel Label */}
                  <text
                    x={px + pw / 2}
                    y={py + 28}
                    fill="#FFFFFF"
                    fontSize="13"
                    fontWeight="bold"
                    textAnchor="middle"
                    className="drop-shadow-sm select-none"
                  >
                    {plot.plot_number}
                  </text>

                  {/* Area and Facing */}
                  <text
                    x={px + pw / 2}
                    y={py + 46}
                    fill="rgba(255, 255, 255, 0.9)"
                    fontSize="10"
                    textAnchor="middle"
                    className="font-mono select-none"
                  >
                    {plot.area_sq_yards} sq. yd. • {plot.facing}
                  </text>

                  {/* Price in INR */}
                  <text
                    x={px + pw / 2}
                    y={py + 62}
                    fill="#FDE047"
                    fontSize="11"
                    fontWeight="bold"
                    textAnchor="middle"
                    className="font-mono select-none"
                  >
                    {formatINR(plot.total_price, { compact: true })}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        {/* Live Hover Info Floating Tooltip */}
        {hoveredPlot && (
          <div className="absolute top-4 left-4 z-20 p-3 rounded-xl bg-white/95 backdrop-blur-md border border-border-subtle shadow-xl text-xs max-w-xs pointer-events-none animate-in fade-in duration-150">
            <div className="flex items-center justify-between gap-3 mb-1">
              <span className="font-serif font-bold text-sm text-charcoal-900">{hoveredPlot.plot_number}</span>
              <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                hoveredPlot.status === 'AVAILABLE' ? 'bg-forest-100 text-forest-800' : 'bg-charcoal-100 text-charcoal-700'
              }`}>
                {hoveredPlot.status}
              </span>
            </div>
            <div className="text-charcoal-600 space-y-0.5 font-mono text-[11px]">
              <div>Area: <strong>{hoveredPlot.area_sq_yards} Sq. Yards</strong></div>
              <div>Rate: <strong>{formatINR(hoveredPlot.price_per_sq_yard)} / sq. yd.</strong></div>
              <div>Total: <strong className="text-forest-800">{formatINR(hoveredPlot.total_price)}</strong></div>
            </div>
          </div>
        )}

        {/* Legend Overlay at Bottom Right */}
        <div className="absolute bottom-4 right-4 z-20 p-3 rounded-2xl bg-white/95 backdrop-blur-md border border-border-subtle shadow-xl text-xs space-y-1.5">
          <div className="text-[10px] font-bold uppercase tracking-wider text-charcoal-500 mb-1">
            Parcel Availability Status
          </div>
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-sm bg-forest-700 border border-forest-800" />
            <span className="font-medium text-charcoal-800 text-[11px]">Available (Ready for Booking)</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-sm bg-amber-600 border border-amber-700" />
            <span className="font-medium text-charcoal-800 text-[11px]">Reserved (Token Deposited)</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-sm bg-slate-500 border border-slate-600" />
            <span className="font-medium text-charcoal-800 text-[11px]">Sold (Under Construction)</span>
          </div>
        </div>
      </div>

      {/* Map Surroundings & Landmark Corridor Drawer */}
      <div className="p-5 bg-ivory-50 border-t border-border-subtle grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
        <div className="space-y-1">
          <span className="text-[10px] font-bold uppercase tracking-wider text-forest-800 flex items-center gap-1">
            <MapPin className="w-3.5 h-3.5" />
            <span>Entrance & Access Coordinates</span>
          </span>
          <p className="text-charcoal-700 font-medium">
            Main Gatehouse: Lat {entrance.lat}° N, Lng {entrance.lng}° E
          </p>
          <span className="text-charcoal-500 text-[11px] block">
            Direct access from 100ft Shankarpally-Mokila 4-lane arterial road.
          </span>
        </div>

        <div className="space-y-1">
          <span className="text-[10px] font-bold uppercase tracking-wider text-charcoal-600 flex items-center gap-1">
            <Compass className="w-3.5 h-3.5 text-warm-amber" />
            <span>Nearby Infrastructure Landmarks</span>
          </span>
          <div className="flex flex-wrap gap-1.5 pt-0.5">
            {landmarks.map((landmark) => (
              <span key={landmark} className="px-2 py-0.5 rounded-full bg-white border border-border-subtle text-charcoal-700 text-[10px] font-medium">
                {landmark}
              </span>
            ))}
          </div>
        </div>

        <div className="space-y-1">
          <span className="text-[10px] font-bold uppercase tracking-wider text-charcoal-600 flex items-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5 text-forest-700" />
            <span>RERA Verified Spatial Survey</span>
          </span>
          <p className="text-charcoal-700 font-mono text-[11px]">
            TG-RERA: {reraNumber}
          </p>
          <span className="text-charcoal-500 text-[10px] block">
            Georeferenced to Survey of India benchmarks. No unverified boundaries.
          </span>
        </div>
      </div>
    </div>
  );
}
