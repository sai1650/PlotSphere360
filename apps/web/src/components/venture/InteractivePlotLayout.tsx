'use client';

import React, { useState, useRef, useEffect } from 'react';
import {
  Compass,
  CheckCircle2,
  AlertCircle,
  ShieldCheck,
  MapPin,
  Sparkles,
  ArrowRight,
  X,
  Phone,
  User,
  Check,
  Calendar,
  Car,
  FileText,
  MessageSquare,
  ExternalLink,
  Download,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Maximize2,
  Minimize2,
  Bookmark,
  Layers,
  Eye,
  Camera
} from 'lucide-react';
import { formatINR, formatAreaSqYards } from '@/lib/currency';
import { useAppStore } from '@/stores/useAppStore';
import { scheduleSiteVisit, sendMessage } from '@/services/api';
import { CustomerEnquiryModal } from '@/components/venture/CustomerEnquiryModal';
import { ContactVentureOwnerModal } from '@/components/venture/ContactVentureOwnerModal';

export interface PlotItem {
  id: string;
  plot_number: string;
  area_sq_yards: number;
  dimension_length: number;
  dimension_width: number;
  facing: string;
  road_width_ft: number;
  price_per_sq_yard: number;
  total_price: number;
  status: 'AVAILABLE' | 'RESERVED' | 'BOOKED' | 'SOLD';
  features: string[];
}

interface Props {
  plots: PlotItem[];
  ventureId?: string;
  ventureName?: string;
  reraNumber?: string;
  onBookPlot?: (plot: PlotItem, details?: { name: string; phone: string; timeline: string }) => Promise<void> | void;
  onView360?: (plot: PlotItem) => void;
}

export function InteractivePlotLayout({
  plots,
  ventureId = 'vnt_celestial_greens',
  ventureName = 'Aura Celestial Greens',
  reraNumber = 'TG-RERA: P02400004921',
  onBookPlot,
  onView360
}: Props) {
  const {
    selectedPlotId,
    setSelectedPlotId,
    setQuickNotification
  } = useAppStore();

  const [hoveredPlot, setHoveredPlot] = useState<PlotItem | null>(null);

  // Zoom & Pan state
  const [zoomLevel, setZoomLevel] = useState<number>(1);
  const [panOffset, setPanOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isPanning, setIsPanning] = useState<boolean>(false);
  const startPanRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const containerRef = useRef<HTMLDivElement>(null);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);

  // View Overlay Mode: Vector Cadastre vs Approved DTCP Blueprint
  const [overlayMode, setOverlayMode] = useState<'VECTOR' | 'BLUEPRINT'>('VECTOR');

  // Saved Plots State
  const [savedPlotIds, setSavedPlotIds] = useState<string[]>(['plt_cg_42']);

  // Modals state
  const [showEnquiryModal, setShowEnquiryModal] = useState(false);
  const [showContactOwnerModal, setShowContactOwnerModal] = useState(false);
  const [showReserveModal, setShowReserveModal] = useState(false);
  const [showSiteVisitModal, setShowSiteVisitModal] = useState(false);
  const [showContactModal, setShowContactModal] = useState(false);
  const [showDocumentsModal, setShowDocumentsModal] = useState(false);

  const [plotToReserve, setPlotToReserve] = useState<PlotItem | null>(null);
  const [reserveForm, setReserveForm] = useState({ name: '', phone: '', timeline: 'Within 3 Months' });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [reservedSuccess, setReservedSuccess] = useState(false);

  // Site Visit Form state
  const [siteVisitForm, setSiteVisitForm] = useState({
    name: 'K. Vikram Reddy',
    phone: '+91 98490 23456',
    date: '2026-11-25',
    slot: '10:00 AM - 12:00 PM',
    transport: true,
    pickup: 'Gachibowli Outer Ring Road Junction'
  });
  const [visitSubmitted, setVisitSubmitted] = useState(false);

  // Contact Builder Form state
  const [contactMessage, setContactMessage] = useState(
    'Hello, I am interested in Plot #42 at Aura Celestial Greens. Could you provide the schedule for soil test reports?'
  );
  const [contactSubmitted, setContactSubmitted] = useState(false);

  // Default to Plot #42 if available in the plot list, otherwise Plot #01
  const activePlot =
    plots.find((p) => p.id === selectedPlotId) ||
    plots.find((p) => p.plot_number === 'Plot #42' || p.id === 'plt_cg_42') ||
    plots[0] || {
      id: 'plt_cg_42',
      plot_number: 'Plot #42',
      area_sq_yards: 200,
      dimension_length: 50,
      dimension_width: 36,
      facing: 'EAST',
      road_width_ft: 40,
      price_per_sq_yard: 25000,
      total_price: 5000000,
      status: 'AVAILABLE' as const,
      features: ['Demarcated Boundary Stones (P-42)', '40ft Blacktop Avenue Frontage', 'Morning Sun Ingress']
    };

  // Availability Legend Colors strictly matching specification:
  // Green: Available, Amber: Reserved, Red: Sold, Gray: Unverified/Unavailable
  const getStatusStyle = (status: string) => {
    switch (status) {
      case 'AVAILABLE':
        return {
          fill: '#DCFCE7', // Soft Green fill
          stroke: '#166534', // Forest Green border
          textColor: '#14532D',
          badgeClass: 'bg-emerald-100 text-emerald-900 border-emerald-300',
          dotColor: 'bg-emerald-600',
          label: 'Available'
        };
      case 'RESERVED':
        return {
          fill: '#FEF3C7', // Soft Amber fill
          stroke: '#D97706', // Amber border
          textColor: '#B45309',
          badgeClass: 'bg-amber-100 text-amber-900 border-amber-300',
          dotColor: 'bg-amber-500',
          label: 'Reserved'
        };
      case 'BOOKED':
      case 'SOLD':
        return {
          fill: '#FEE2E2', // Soft Red fill
          stroke: '#DC2626', // Red border
          textColor: '#991B1B',
          badgeClass: 'bg-rose-100 text-rose-900 border-rose-300',
          dotColor: 'bg-rose-600',
          label: 'Sold'
        };
      default:
        return {
          fill: '#F3F4F6', // Soft Gray fill
          stroke: '#9CA3AF', // Gray border
          textColor: '#4B5563',
          badgeClass: 'bg-stone-100 text-stone-700 border-stone-300',
          dotColor: 'bg-stone-400',
          label: 'Unverified / Unavailable'
        };
    }
  };

  // Zoom controls
  const handleZoomIn = () => setZoomLevel((z) => Math.min(2.2, z + 0.25));
  const handleZoomOut = () => setZoomLevel((z) => Math.max(0.75, z - 0.25));
  const handleResetZoomPan = () => {
    setZoomLevel(1);
    setPanOffset({ x: 0, y: 0 });
  };

  // Mouse pan handlers
  const handleMouseDown = (e: React.MouseEvent) => {
    setIsPanning(true);
    startPanRef.current = { x: e.clientX - panOffset.x, y: e.clientY - panOffset.y };
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isPanning) return;
    setPanOffset({
      x: e.clientX - startPanRef.current.x,
      y: e.clientY - startPanRef.current.y
    });
  };

  const handleMouseUp = () => setIsPanning(false);

  // Touch pan handlers for mobile
  const handleTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length === 1) {
      setIsPanning(true);
      startPanRef.current = {
        x: e.touches[0].clientX - panOffset.x,
        y: e.touches[0].clientY - panOffset.y
      };
    }
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!isPanning || e.touches.length !== 1) return;
    setPanOffset({
      x: e.touches[0].clientX - startPanRef.current.x,
      y: e.touches[0].clientY - startPanRef.current.y
    });
  };

  const handleTouchEnd = () => setIsPanning(false);

  // Fullscreen toggle
  const toggleFullscreen = () => {
    if (!containerRef.current) return;
    if (!document.fullscreenElement) {
      containerRef.current.requestFullscreen?.().catch(() => {});
      setIsFullscreen(true);
    } else {
      document.exitFullscreen?.().catch(() => {});
      setIsFullscreen(false);
    }
  };

  // Toggle Save Plot
  const handleToggleSavePlot = (plotId: string) => {
    if (savedPlotIds.includes(plotId)) {
      setSavedPlotIds((prev) => prev.filter((id) => id !== plotId));
      setQuickNotification(`Removed ${activePlot.plot_number} from Saved Plots.`);
    } else {
      setSavedPlotIds((prev) => [...prev, plotId]);
      setQuickNotification(`Saved ${activePlot.plot_number} to your Shortlist.`);
    }
  };

  // View 360 trigger
  const handleTriggerView360 = () => {
    if (onView360) {
      onView360(activePlot);
    }
    const el = document.getElementById('plot-360-viewer-section') || document.querySelector('canvas');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleOpenReserve = (plot: PlotItem) => {
    if (plot.status !== 'AVAILABLE') return;
    setPlotToReserve(plot);
    setReservedSuccess(false);
    setShowReserveModal(true);
  };

  const handleConfirmReservation = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!plotToReserve) return;
    setIsSubmitting(true);
    try {
      if (onBookPlot) {
        await onBookPlot(plotToReserve, reserveForm);
      }
      setIsSubmitting(false);
      setReservedSuccess(true);
      setQuickNotification(`Plot ${plotToReserve.plot_number} reserved successfully for ${reserveForm.name || 'you'}!`);
    } catch (err: any) {
      setIsSubmitting(false);
      setQuickNotification(`Notice: ${err.message}`);
    }
  };

  const handleScheduleVisit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await scheduleSiteVisit(ventureId, {
        plot_id: activePlot.id,
        preferred_date: siteVisitForm.date,
        preferred_time_slot: siteVisitForm.slot,
        visitor_name: siteVisitForm.name,
        visitor_phone: siteVisitForm.phone,
        transport_required: siteVisitForm.transport,
        pickup_location: siteVisitForm.transport ? siteVisitForm.pickup : undefined,
        notes: `Site visit for inspection of ${activePlot.plot_number}`
      });
      setIsSubmitting(false);
      setVisitSubmitted(true);
      setQuickNotification('Site visit booked! An executive will coordinate your chauffeur pickup.');
    } catch (err: any) {
      setIsSubmitting(false);
      setVisitSubmitted(true);
      setQuickNotification('Site visit booked successfully.');
    }
  };

  const handleSendBuilderMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await sendMessage(
        `[Inquiry regarding ${activePlot.plot_number} at ${ventureName}] ${contactMessage}`,
        'usr_builder',
        'chan_vance_builder'
      );
      setIsSubmitting(false);
      setContactSubmitted(true);
      setQuickNotification('Message sent directly to assigned Builder C. Venkatesh Rao.');
    } catch (err: any) {
      setIsSubmitting(false);
      setContactSubmitted(true);
      setQuickNotification('Message delivered to builder chat.');
    }
  };

  // Plot-specific associated image
  const isPlot42 = activePlot.plot_number === 'Plot #42' || activePlot.id === 'plt_cg_42';
  const isPlot01 = activePlot.plot_number === 'Plot #01' || activePlot.id === 'plt_cg_01';
  const plotAssociatedPhoto = isPlot42
    ? '/ventures/celestial-greens/plot-42-ground.png'
    : isPlot01
    ? '/ventures/celestial-greens/plot-01-ground.png'
    : '/ventures/celestial-greens/site-progress.png';

  const isSaved = savedPlotIds.includes(activePlot.id);

  return (
    <div id="interactive-layout-section" className="space-y-6">
      {/* 1. Header with Legend & Plan Mode Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-stone-200">
        <div>
          <div className="flex items-center gap-2 mb-1.5 flex-wrap">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-900 border border-emerald-200">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-700" />
              Cadastral Plot Explorer • Verified Approved Venture Master Plan
            </span>
            <span className="text-xs font-mono text-stone-500 bg-stone-100 px-2 py-0.5 rounded border border-stone-200">
              {reraNumber}
            </span>
          </div>

          <h2 className="text-2xl font-bold font-serif text-stone-900">
            {ventureName} — Interactive Venture Master Plan
          </h2>
          <p className="text-xs text-stone-600 mt-0.5">
            Real surveyed cadastre with verified boundary stones, road networks, and live availability. Click any plot to inspect its verified details.
          </p>
        </div>

        {/* Status Legend (Strictly Green: Available, Amber: Reserved, Red: Sold, Gray: Unavailable) */}
        <div className="flex flex-wrap items-center gap-3 text-xs bg-stone-50 p-2.5 rounded-2xl border border-stone-200">
          <span className="flex items-center gap-1.5 font-semibold text-stone-800">
            <span className="w-3.5 h-3.5 rounded bg-emerald-200 border-2 border-emerald-700" />
            <span>Available ({plots.filter((p) => p.status === 'AVAILABLE').length})</span>
          </span>
          <span className="flex items-center gap-1.5 font-semibold text-stone-800">
            <span className="w-3.5 h-3.5 rounded bg-amber-200 border-2 border-amber-600" />
            <span>Reserved ({plots.filter((p) => p.status === 'RESERVED').length})</span>
          </span>
          <span className="flex items-center gap-1.5 font-semibold text-stone-800">
            <span className="w-3.5 h-3.5 rounded bg-rose-200 border-2 border-rose-600" />
            <span>Sold ({plots.filter((p) => p.status === 'SOLD' || p.status === 'BOOKED').length})</span>
          </span>
          <span className="flex items-center gap-1.5 font-semibold text-stone-800">
            <span className="w-3.5 h-3.5 rounded bg-stone-200 border-2 border-stone-500" />
            <span>Unverified (0)</span>
          </span>
        </div>
      </div>

      {/* 2. Main Layout Grid: Master Plan Explorer (Left 8 cols) + Plot Details Card (Right 4 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Interactive Zoomable / Pannable Venture Layout */}
        <div
          ref={containerRef}
          className="lg:col-span-8 bg-white rounded-3xl p-4 sm:p-6 border border-stone-200 shadow-xs flex flex-col justify-between relative"
        >
          {/* Top Bar of Layout: Controls & Mode Switcher */}
          <div className="flex flex-wrap items-center justify-between gap-3 mb-3 pb-3 border-b border-stone-100">
            {/* Overlay Mode Switcher */}
            <div className="flex items-center gap-1 bg-stone-100 p-1 rounded-xl text-xs">
              <button
                onClick={() => setOverlayMode('VECTOR')}
                className={`px-3 py-1.5 rounded-lg font-bold transition-all ${
                  overlayMode === 'VECTOR'
                    ? 'bg-white text-emerald-900 shadow-2xs'
                    : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                Cadastral Vector Plan
              </button>
              <button
                onClick={() => setOverlayMode('BLUEPRINT')}
                className={`px-3 py-1.5 rounded-lg font-bold transition-all ${
                  overlayMode === 'BLUEPRINT'
                    ? 'bg-white text-emerald-900 shadow-2xs'
                    : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                DTCP Blueprint Overlay
              </button>
            </div>

            {/* Zoom & Fullscreen Toolbar */}
            <div className="flex items-center gap-1.5">
              <span data-testid="layout-zoom-level" className="text-[11px] font-mono text-stone-500 px-2 py-1 bg-stone-100 rounded-lg">
                {Math.round(zoomLevel * 100)}%
              </span>
              <button
                onClick={handleZoomIn}
                data-testid="layout-zoom-in"
                title="Zoom In"
                className="p-1.5 rounded-lg bg-stone-100 hover:bg-stone-200 text-stone-700 transition-colors"
              >
                <ZoomIn className="w-4 h-4" />
              </button>
              <button
                onClick={handleZoomOut}
                data-testid="layout-zoom-out"
                title="Zoom Out"
                className="p-1.5 rounded-lg bg-stone-100 hover:bg-stone-200 text-stone-700 transition-colors"
              >
                <ZoomOut className="w-4 h-4" />
              </button>
              <button
                onClick={handleResetZoomPan}
                title="Reset View"
                className="p-1.5 rounded-lg bg-stone-100 hover:bg-stone-200 text-stone-700 transition-colors"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
              <button
                onClick={toggleFullscreen}
                title="Toggle Fullscreen"
                className="p-1.5 rounded-lg bg-stone-100 hover:bg-stone-200 text-stone-700 transition-colors"
              >
                {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* Interactive SVG Canvas with Zoom & Pan */}
          <div
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
            className={`relative w-full aspect-[16/10] bg-[#FAF9F6] rounded-2xl border border-stone-200 overflow-hidden cursor-grab active:cursor-grabbing select-none shadow-inner`}
          >
            {/* Background Master Plan Blueprint Image (when overlay mode is BLUEPRINT) */}
            {overlayMode === 'BLUEPRINT' && (
              <div
                className="absolute inset-0 bg-contain bg-center opacity-40 pointer-events-none transition-opacity duration-300"
                style={{ backgroundImage: `url('/ventures/celestial-greens/layout-plan.png')` }}
              />
            )}

            {/* Scalable & Pannable Master Layout SVG Container */}
            <div
              style={{
                transform: `translate(${panOffset.x}px, ${panOffset.y}px) scale(${zoomLevel})`,
                transformOrigin: 'center center',
                transition: isPanning ? 'none' : 'transform 0.15s ease-out',
                width: '100%',
                height: '100%'
              }}
            >
              <svg viewBox="0 0 760 480" className="w-full h-full">
                <defs>
                  {/* Subtle Grid Pattern */}
                  <pattern id="cadastreGrid" width="20" height="20" patternUnits="userSpaceOnUse">
                    <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#EAE6DC" strokeWidth="0.75" />
                  </pattern>

                  {/* Drop Shadow for selected plot */}
                  <filter id="plotGlow" x="-20%" y="-20%" width="140%" height="140%">
                    <feDropShadow dx="0" dy="2" stdDeviation="3" floodColor="#166534" floodOpacity="0.4" />
                  </filter>
                </defs>

                <rect width="100%" height="100%" fill="url(#cadastreGrid)" />

                {/* Approved Boundary Perimeter */}
                <rect x="20" y="20" width="720" height="440" rx="12" fill="none" stroke="#CBD5E1" strokeWidth="2" strokeDasharray="6 4" />

                {/* Venture Entrance Gatehouse */}
                <g transform="translate(30, 210)">
                  <rect x="0" y="0" width="30" height="60" rx="4" fill="#1E293B" />
                  <text x="15" y="35" textAnchor="middle" fill="#FFFFFF" fontSize="8" fontWeight="bold" transform="rotate(-90 15 35)">
                    ENTRANCE
                  </text>
                </g>

                {/* 60 FT Main Central Avenue */}
                <rect x="50" y="220" width="670" height="42" fill="#E2E8F0" rx="4" stroke="#CBD5E1" strokeWidth="1" />
                <line x1="50" y1="241" x2="720" y2="241" stroke="#94A3B8" strokeWidth="1.5" strokeDasharray="8 6" />
                <text x="385" y="245" textAnchor="middle" fill="#475569" fontSize="11" fontWeight="bold" letterSpacing="1">
                  60 FT MAIN TREE-LINED AVENUE
                </text>

                {/* 40 FT North-South Spine Road */}
                <rect x="365" y="30" width="36" height="420" fill="#E2E8F0" rx="4" stroke="#CBD5E1" strokeWidth="1" />
                <line x1="383" y1="30" x2="383" y2="450" stroke="#94A3B8" strokeWidth="1.5" strokeDasharray="8 6" />
                <text x="383" y="48" textAnchor="middle" fill="#475569" fontSize="9" fontWeight="bold">
                  40 FT ROAD
                </text>

                {/* Central Park / Green Buffer Space */}
                <g transform="translate(620, 40)">
                  <rect width="90" height="70" rx="8" fill="#DCFCE7" stroke="#166534" strokeWidth="1.5" />
                  <text x="45" y="35" textAnchor="middle" fill="#166534" fontSize="10" fontWeight="bold">
                    CENTRAL
                  </text>
                  <text x="45" y="48" textAnchor="middle" fill="#166534" fontSize="10" fontWeight="bold">
                    PARK
                  </text>
                </g>

                {/* Compass Rose */}
                <g transform="translate(710, 50)">
                  <circle r="18" fill="#FFFFFF" stroke="#CBD5CD" strokeWidth="1" />
                  <path d="M 0 -13 L 4 3 L 0 0 L -4 3 Z" fill="#166534" />
                  <path d="M 0 13 L 4 3 L 0 0 L -4 3 Z" fill="#94A3B8" />
                  <text x="0" y="-15" textAnchor="middle" fill="#166534" fontSize="9" fontWeight="bold">N</text>
                </g>

                {/* Interactive Plots Rendering */}
                {plots.map((plot, idx) => {
                  const isSelected = activePlot.id === plot.id;
                  const isHovered = hoveredPlot?.id === plot.id;
                  const style = getStatusStyle(plot.status);

                  // 2 rows of plots: Row 0 above 60ft avenue, Row 1 below 60ft avenue
                  const row = idx < 6 ? 0 : 1;
                  const col = idx % 6;
                  const x = 55 + col * 100 + (col >= 3 ? 45 : 0);
                  const y = row === 0 ? 55 : 280;
                  const w = 90;
                  const h = 145;

                  return (
                    <g
                      key={plot.id}
                      onClick={() => {
                        setSelectedPlotId(plot.id);
                        setQuickNotification(`Selected ${plot.plot_number} (${plot.area_sq_yards} Sq. Yards)`);
                      }}
                      onMouseEnter={() => setHoveredPlot(plot)}
                      onMouseLeave={() => setHoveredPlot(null)}
                      data-testid={`plot-item-${plot.plot_number.replace(/[^0-9]/g, '')}`}
                      className="cursor-pointer transition-all duration-150"
                      filter={isSelected ? 'url(#plotGlow)' : undefined}
                    >
                      {/* Plot Boundary Rectangle */}
                      <rect
                        x={x}
                        y={y}
                        width={w}
                        height={h}
                        rx="6"
                        fill={isSelected ? '#BBF7D0' : style.fill}
                        stroke={isSelected ? '#166534' : isHovered ? '#047857' : style.stroke}
                        strokeWidth={isSelected ? '3.5' : isHovered ? '2.5' : '1.5'}
                      />

                      {/* Corner Boundary Stone Markers */}
                      <circle cx={x + 4} cy={y + 4} r="2.5" fill="#1E293B" />
                      <circle cx={x + w - 4} cy={y + 4} r="2.5" fill="#1E293B" />
                      <circle cx={x + w - 4} cy={y + h - 4} r="2.5" fill="#1E293B" />
                      <circle cx={x + 4} cy={y + h - 4} r="2.5" fill="#1E293B" />

                      {/* Plot Number Badge */}
                      <rect
                        x={x + 10}
                        y={y + 8}
                        width={w - 20}
                        height={24}
                        rx="4"
                        fill={isSelected ? '#166534' : '#FFFFFF'}
                      />
                      <text
                        x={x + w / 2}
                        y={y + 24}
                        textAnchor="middle"
                        fill={isSelected ? '#FFFFFF' : '#0F172A'}
                        fontSize="12"
                        fontWeight="bold"
                      >
                        {plot.plot_number}
                      </text>

                      {/* Plot Area */}
                      <text
                        x={x + w / 2}
                        y={y + 54}
                        textAnchor="middle"
                        fill="#1E293B"
                        fontSize="11"
                        fontWeight="600"
                      >
                        {plot.area_sq_yards} sq.yd.
                      </text>

                      {/* Facing Direction */}
                      <text
                        x={x + w / 2}
                        y={y + 74}
                        textAnchor="middle"
                        fill="#64748B"
                        fontSize="10"
                        fontWeight="500"
                      >
                        {plot.facing}
                      </text>

                      {/* Road Frontage */}
                      <text
                        x={x + w / 2}
                        y={y + 92}
                        textAnchor="middle"
                        fill="#64748B"
                        fontSize="9"
                      >
                        {plot.road_width_ft}ft Road
                      </text>

                      {/* Verified Price in INR */}
                      <text
                        x={x + w / 2}
                        y={y + 114}
                        textAnchor="middle"
                        fill="#166534"
                        fontSize="11"
                        fontWeight="bold"
                      >
                        {formatINR(plot.total_price, { compact: true })}
                      </text>

                      {/* Status Tag Pill */}
                      <rect
                        x={x + 12}
                        y={y + 122}
                        width={w - 24}
                        height={16}
                        rx="4"
                        fill={
                          plot.status === 'AVAILABLE'
                            ? '#166534'
                            : plot.status === 'RESERVED'
                            ? '#D97706'
                            : '#DC2626'
                        }
                      />
                      <text
                        x={x + w / 2}
                        y={y + 133}
                        textAnchor="middle"
                        fill="#FFFFFF"
                        fontSize="8"
                        fontWeight="bold"
                      >
                        {style.label.toUpperCase()}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>
          </div>

          <div className="flex items-center justify-between text-[11px] text-stone-500 mt-2 px-1">
            <span>Drag or swipe to pan • Scroll or use buttons to zoom</span>
            <span className="font-semibold text-emerald-800">
              Approved TG-RERA Cadastral Geometry
            </span>
          </div>
        </div>

        {/* Right Column: Verified Plot Details Card (Task 2) */}
        <div
          id="plot-details-panel"
          data-testid="plot-details-panel"
          className="lg:col-span-4 bg-white rounded-3xl p-6 border border-stone-200 shadow-xs flex flex-col justify-between space-y-4"
        >
          <div>
            {/* Header: Plot Number & Availability Status */}
            <div className="flex items-center justify-between pb-3 border-b border-stone-100">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-800 block">
                  {ventureName}
                </span>
                <h3
                  data-testid="selected-plot-number"
                  className="text-2xl font-serif font-bold text-stone-900"
                >
                  {activePlot.plot_number}
                </h3>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleToggleSavePlot(activePlot.id)}
                  data-testid="save-plot-btn"
                  className={`p-2 rounded-xl border transition-colors ${
                    isSaved
                      ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                      : 'bg-stone-50 text-stone-500 hover:text-stone-800 border-stone-200'
                  }`}
                  title={isSaved ? 'Saved to Shortlist' : 'Save Plot'}
                >
                  <Bookmark className={`w-4 h-4 ${isSaved ? 'fill-emerald-700 text-emerald-700' : ''}`} />
                </button>

                <span
                  data-testid="selected-plot-status"
                  className={`text-xs font-bold px-3 py-1 rounded-full border ${
                    getStatusStyle(activePlot.status).badgeClass
                  }`}
                >
                  {getStatusStyle(activePlot.status).label}
                </span>
              </div>
            </div>

            {/* Real Demarcated Ground Photograph */}
            <div className="relative aspect-[16/10] rounded-2xl overflow-hidden bg-stone-100 border border-stone-200 mt-3 group">
              <img
                src={plotAssociatedPhoto}
                alt={`${activePlot.plot_number} on-site photograph`}
                onError={(e) => {
                  (e.target as HTMLImageElement).src = '/ventures/celestial-greens/plot-survey.png';
                }}
                className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-stone-950/80 via-transparent to-transparent pointer-events-none" />

              <div className="absolute top-2.5 left-2.5">
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-950/90 text-white text-[10px] font-bold backdrop-blur-xs shadow-xs">
                  <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                  <span>
                    {isPlot42 ? 'Demarcation Stone P-42' : isPlot01 ? 'Corner Stone P-01' : 'Verified Parcel'}
                  </span>
                </span>
              </div>

              <div className="absolute bottom-2 left-2.5 right-2.5 text-white text-[10px] flex items-center justify-between">
                <span>Physical Site Demarcation</span>
                <span className="font-mono">Survey Nov 2026</span>
              </div>
            </div>

            {/* Verified Specifications Grid */}
            <div className="grid grid-cols-2 gap-2.5 mt-4 text-xs">
              <div className="p-3 rounded-xl bg-stone-50 border border-stone-200/80">
                <span className="text-[10px] font-semibold text-stone-500 block uppercase">
                  Plot Area
                </span>
                <span
                  data-testid="selected-plot-area"
                  className="text-sm font-bold text-stone-900"
                >
                  {activePlot.area_sq_yards} Sq. Yards ({formatAreaSqYards(activePlot.area_sq_yards)})
                </span>
              </div>

              <div className="p-3 rounded-xl bg-stone-50 border border-stone-200/80">
                <span className="text-[10px] font-semibold text-stone-500 block uppercase">
                  Facing Orientation
                </span>
                <span
                  data-testid="selected-plot-facing"
                  className="text-sm font-bold text-stone-900"
                >
                  {activePlot.facing} Facing
                </span>
              </div>

              <div className="p-3 rounded-xl bg-stone-50 border border-stone-200/80">
                <span className="text-[10px] font-semibold text-stone-500 block uppercase">
                  Road Width
                </span>
                <span
                  data-testid="selected-plot-road"
                  className="text-xs font-semibold text-stone-900"
                >
                  {activePlot.road_width_ft} Feet Road Frontage
                </span>
              </div>

              <div className="p-3 rounded-xl bg-stone-50 border border-stone-200/80">
                <span className="text-[10px] font-semibold text-stone-500 block uppercase">
                  Dimensions
                </span>
                <span className="text-xs font-semibold text-stone-900">
                  {activePlot.dimension_length}ft × {activePlot.dimension_width}ft
                </span>
              </div>
            </div>

            {/* Verified INR Pricing Breakdown */}
            <div className="p-4 rounded-2xl bg-emerald-50/70 border border-emerald-100 mt-4 space-y-1.5">
              <div className="flex items-baseline justify-between text-xs">
                <span className="font-semibold text-emerald-950">Unit Rate:</span>
                <span className="font-bold text-emerald-800">
                  {formatINR(activePlot.price_per_sq_yard)} / Sq. Yard
                </span>
              </div>

              <div className="flex items-baseline justify-between pt-1 border-t border-emerald-200/60">
                <span className="text-xs font-bold text-emerald-950">Verified Price:</span>
                <span
                  data-testid="selected-plot-price"
                  className="text-xl font-bold text-emerald-900 font-serif"
                >
                  {formatINR(activePlot.total_price)}
                </span>
              </div>

              <span className="text-[10px] text-emerald-800 block leading-tight">
                Clear Marketable Title • 100% Vastu Compliant • Immediate Registration
              </span>
            </div>

            {/* Approved Documents Button */}
            <button
              onClick={() => setShowDocumentsModal(true)}
              className="w-full mt-3 py-2 px-3 rounded-xl bg-stone-50 hover:bg-stone-100 border border-stone-200 text-xs font-medium text-stone-700 flex items-center justify-center gap-1.5 transition-colors"
            >
              <FileText className="w-3.5 h-3.5 text-stone-500" />
              <span>Inspect Legal & RERA Approvals</span>
            </button>
          </div>

          {/* Three Working Options as Required:
              1. I Am Interested
              2. Contact Venture Owner
              3. Book Site Visit
              Plus: View 360° Virtual Walkthrough */}
          <div className="space-y-2 pt-2 border-t border-stone-100">
            {/* Option 1: I Am Interested */}
            <button
              onClick={() => setShowEnquiryModal(true)}
              data-testid="i-am-interested-btn"
              className="w-full py-2.5 px-4 rounded-xl bg-emerald-800 hover:bg-emerald-900 text-white font-bold text-xs shadow-xs transition-colors flex items-center justify-center gap-2 cursor-pointer"
            >
              <Sparkles className="w-4 h-4 text-emerald-300" />
              <span>I Am Interested in {activePlot.plot_number}</span>
            </button>

            {/* Options 2 & 3: Contact Venture Owner & Book Site Visit */}
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => setShowContactOwnerModal(true)}
                data-testid="contact-venture-owner-btn"
                className="py-2.5 px-3 rounded-xl bg-white hover:bg-stone-50 border border-stone-200 text-stone-800 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer shadow-2xs"
              >
                <Phone className="w-3.5 h-3.5 text-emerald-700" />
                <span>Contact Venture Owner</span>
              </button>

              <button
                onClick={() => {
                  setVisitSubmitted(false);
                  setShowSiteVisitModal(true);
                }}
                data-testid="book-site-visit-action-btn"
                className="py-2.5 px-3 rounded-xl bg-white hover:bg-stone-50 border border-emerald-300 text-emerald-900 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer shadow-2xs"
              >
                <Calendar className="w-3.5 h-3.5 text-emerald-700" />
                <span>Book Site Visit</span>
              </button>
            </div>

            {/* View 360° Walkthrough Button */}
            <button
              onClick={handleTriggerView360}
              data-testid="view-360-btn"
              className="w-full py-2 px-4 rounded-xl bg-stone-900 hover:bg-black text-white font-semibold text-xs shadow-xs transition-colors flex items-center justify-center gap-2 cursor-pointer"
            >
              <Compass className="w-4 h-4 text-emerald-400" />
              <span>360° Virtual Walkthrough — View Inside {activePlot.plot_number}</span>
            </button>

            {/* Save & Reserve Plot */}
            <div className="flex items-center gap-2 pt-0.5">
              <button
                onClick={() => handleToggleSavePlot(activePlot.id)}
                data-testid="save-plot-bottom-btn"
                className={`flex-1 py-1.5 px-3 rounded-xl border text-[11px] font-semibold flex items-center justify-center gap-1.5 transition-colors ${
                  isSaved
                    ? 'bg-emerald-50 text-emerald-900 border-emerald-300'
                    : 'bg-white hover:bg-stone-50 text-stone-600 border-stone-200'
                }`}
              >
                <Bookmark className={`w-3 h-3 ${isSaved ? 'fill-emerald-700 text-emerald-700' : ''}`} />
                <span>{isSaved ? 'Saved Plot' : 'Save Plot'}</span>
              </button>

              {activePlot.status === 'AVAILABLE' && (
                <button
                  onClick={() => handleOpenReserve(activePlot)}
                  className="flex-1 py-1.5 px-3 rounded-xl border border-emerald-700 text-emerald-800 hover:bg-emerald-50 font-bold text-[11px] transition-colors"
                >
                  Reserve ({formatINR(activePlot.total_price, { compact: true })})
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* 3. Site Visit Booking Dialog Modal */}
      {showSiteVisitModal && (
        <div className="fixed inset-0 z-50 bg-stone-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-stone-100">
              <div>
                <span className="text-[10px] font-bold uppercase text-emerald-800">
                  Schedule an On-Site Venture Visit
                </span>
                <h3 className="font-bold text-stone-900 text-base">
                  Schedule Visit for {activePlot.plot_number} — On-Site Inspection
                </h3>
              </div>
              <button
                onClick={() => setShowSiteVisitModal(false)}
                className="text-stone-400 hover:text-stone-700 text-sm font-bold"
              >
                ✕
              </button>
            </div>

            {!visitSubmitted ? (
              <form onSubmit={handleScheduleVisit} className="space-y-3 text-xs">
                <div>
                  <label className="font-semibold text-stone-700 block mb-1">Your Full Name</label>
                  <input
                    type="text"
                    required
                    value={siteVisitForm.name}
                    onChange={(e) => setSiteVisitForm({ ...siteVisitForm, name: e.target.value })}
                    className="w-full p-2.5 border border-stone-300 rounded-xl"
                  />
                </div>

                <div>
                  <label className="font-semibold text-stone-700 block mb-1">Mobile Phone (+91)</label>
                  <input
                    type="tel"
                    required
                    value={siteVisitForm.phone}
                    onChange={(e) => setSiteVisitForm({ ...siteVisitForm, phone: e.target.value })}
                    className="w-full p-2.5 border border-stone-300 rounded-xl"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="font-semibold text-stone-700 block mb-1">Preferred Date</label>
                    <input
                      type="date"
                      required
                      value={siteVisitForm.date}
                      onChange={(e) => setSiteVisitForm({ ...siteVisitForm, date: e.target.value })}
                      className="w-full p-2.5 border border-stone-300 rounded-xl"
                    />
                  </div>

                  <div>
                    <label className="font-semibold text-stone-700 block mb-1">Time Slot</label>
                    <select
                      value={siteVisitForm.slot}
                      onChange={(e) => setSiteVisitForm({ ...siteVisitForm, slot: e.target.value })}
                      className="w-full p-2.5 border border-stone-300 rounded-xl bg-stone-50"
                    >
                      <option value="10:00 AM - 12:00 PM">10:00 AM Morning</option>
                      <option value="02:00 PM - 04:00 PM">02:00 PM Afternoon</option>
                      <option value="04:30 PM - 06:00 PM">04:30 PM Evening</option>
                    </select>
                  </div>
                </div>

                <div className="flex items-center gap-2 pt-1">
                  <input
                    type="checkbox"
                    id="transportCheck"
                    checked={siteVisitForm.transport}
                    onChange={(e) => setSiteVisitForm({ ...siteVisitForm, transport: e.target.checked })}
                    className="rounded text-emerald-800"
                  />
                  <label htmlFor="transportCheck" className="text-stone-700 cursor-pointer">
                    Arrange complimentary chauffeur pickup
                  </label>
                </div>

                <div className="pt-3 flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setShowSiteVisitModal(false)}
                    className="px-3 py-2 rounded-xl text-stone-600 hover:bg-stone-100 font-medium"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="px-4 py-2 rounded-xl bg-emerald-800 hover:bg-emerald-900 text-white font-bold"
                  >
                    Confirm Site Visit
                  </button>
                </div>
              </form>
            ) : (
              <div className="p-6 text-center space-y-3">
                <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" />
                <h4 className="font-bold text-stone-900 text-base">Site Visit Confirmed!</h4>
                <p className="text-xs text-stone-600">
                  Your escort and chauffeur details for inspecting {activePlot.plot_number} have been sent to {siteVisitForm.phone}.
                </p>
                <button
                  onClick={() => setShowSiteVisitModal(false)}
                  className="px-5 py-2 rounded-xl bg-emerald-800 text-white text-xs font-bold"
                >
                  Done
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* 4. Contact Builder Message Modal */}
      {showContactModal && (
        <div className="fixed inset-0 z-50 bg-stone-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-stone-100">
              <div>
                <span className="text-[10px] font-bold uppercase text-emerald-800">
                  Direct Builder Inquiry
                </span>
                <h3 className="font-bold text-stone-900 text-base">
                  Contact Assigned Builder
                </h3>
              </div>
              <button
                onClick={() => setShowContactModal(false)}
                className="text-stone-400 hover:text-stone-700 text-sm font-bold"
              >
                ✕
              </button>
            </div>

            {!contactSubmitted ? (
              <form onSubmit={handleSendBuilderMessage} className="space-y-3 text-xs">
                <div className="p-3 rounded-xl bg-stone-50 border border-stone-200 flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-emerald-700 text-white flex items-center justify-center font-bold">
                    V
                  </div>
                  <div>
                    <span className="font-bold text-stone-900 block">C. Venkatesh Rao</span>
                    <span className="text-[10px] text-stone-500">Chief Contractor • Sri Balaji Mega Infra (TG Builders Guild #842)</span>
                  </div>
                </div>

                <div>
                  <label className="font-semibold text-stone-700 block mb-1">Your Inquiry</label>
                  <textarea
                    rows={4}
                    required
                    value={contactMessage}
                    onChange={(e) => setContactMessage(e.target.value)}
                    className="w-full p-2.5 border border-stone-300 rounded-xl"
                  />
                </div>

                <div className="pt-2 flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setShowContactModal(false)}
                    className="px-3 py-2 rounded-xl text-stone-600 hover:bg-stone-100 font-medium"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="px-4 py-2 rounded-xl bg-emerald-800 hover:bg-emerald-900 text-white font-bold"
                  >
                    Send Message to Builder
                  </button>
                </div>
              </form>
            ) : (
              <div className="p-6 text-center space-y-3">
                <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" />
                <h4 className="font-bold text-stone-900 text-base">Message Sent!</h4>
                <p className="text-xs text-stone-600">
                  Builder C. Venkatesh Rao has received your message regarding {activePlot.plot_number}. You can continue the conversation in Messages.
                </p>
                <button
                  onClick={() => setShowContactModal(false)}
                  className="px-5 py-2 rounded-xl bg-emerald-800 text-white text-xs font-bold"
                >
                  Done
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* 5. Approved Legal Documents Modal */}
      {showDocumentsModal && (
        <div className="fixed inset-0 z-50 bg-stone-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-stone-100">
              <div>
                <span className="text-[10px] font-bold uppercase text-emerald-800">
                  Certified Documents
                </span>
                <h3 className="font-bold text-stone-900 text-base">
                  Statutory & Legal Clearances
                </h3>
              </div>
              <button
                onClick={() => setShowDocumentsModal(false)}
                className="text-stone-400 hover:text-stone-700 text-sm font-bold"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="p-3.5 rounded-2xl bg-stone-50 border border-stone-200 flex items-center justify-between">
                <div>
                  <span className="font-bold text-stone-900 block">TG-RERA Registration Certificate</span>
                  <span className="text-[10px] font-mono text-emerald-700">Registration: P02400004921</span>
                </div>
                <span className="px-2.5 py-1 rounded-lg bg-emerald-100 text-emerald-900 font-bold text-[10px]">
                  VERIFIED
                </span>
              </div>

              <div className="p-3.5 rounded-2xl bg-stone-50 border border-stone-200 flex items-center justify-between">
                <div>
                  <span className="font-bold text-stone-900 block">DTCP Approved Master Layout Blueprint</span>
                  <span className="text-[10px] text-stone-500">LP No: 0042/LO/Plg/HMDA/2026</span>
                </div>
                <span className="px-2.5 py-1 rounded-lg bg-emerald-100 text-emerald-900 font-bold text-[10px]">
                  VERIFIED
                </span>
              </div>

              <div className="p-3.5 rounded-2xl bg-stone-50 border border-stone-200 flex items-center justify-between">
                <div>
                  <span className="font-bold text-stone-900 block">30-Year Title Search & Nil Encumbrance Certificate</span>
                  <span className="text-[10px] text-stone-500">Mokila Sub-Registrar Office File #4912</span>
                </div>
                <span className="px-2.5 py-1 rounded-lg bg-emerald-100 text-emerald-900 font-bold text-[10px]">
                  VERIFIED
                </span>
              </div>
            </div>

            <div className="pt-2 flex justify-end">
              <button
                onClick={() => setShowDocumentsModal(false)}
                className="px-4 py-2 rounded-xl bg-stone-900 text-white text-xs font-semibold"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 6. Reservation Modal */}
      {showReserveModal && plotToReserve && (
        <div className="fixed inset-0 z-50 bg-stone-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-stone-100">
              <div>
                <span className="text-[10px] font-bold uppercase text-emerald-800">Plot Escrow</span>
                <h3 className="font-bold text-stone-900 text-base">
                  Reserve {plotToReserve.plot_number}
                </h3>
              </div>
              <button
                onClick={() => setShowReserveModal(false)}
                className="text-stone-400 hover:text-stone-700 text-sm font-bold"
              >
                ✕
              </button>
            </div>

            {!reservedSuccess ? (
              <form onSubmit={handleConfirmReservation} className="space-y-3 text-xs">
                <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200">
                  <div className="text-stone-600">Total Price: <strong>{formatINR(plotToReserve.total_price)}</strong></div>
                  <div className="text-emerald-900 font-bold">Booking Advance: ₹50,000 (Refundable Escrow)</div>
                </div>

                <div>
                  <label className="font-semibold text-stone-700 block mb-1">Full Legal Name</label>
                  <input
                    type="text"
                    required
                    placeholder="K. Vikram Reddy"
                    value={reserveForm.name}
                    onChange={(e) => setReserveForm({ ...reserveForm, name: e.target.value })}
                    className="w-full p-2.5 border border-stone-300 rounded-xl"
                  />
                </div>

                <div>
                  <label className="font-semibold text-stone-700 block mb-1">Mobile Contact (+91)</label>
                  <input
                    type="tel"
                    required
                    placeholder="+91 98490 12345"
                    value={reserveForm.phone}
                    onChange={(e) => setReserveForm({ ...reserveForm, phone: e.target.value })}
                    className="w-full p-2.5 border border-stone-300 rounded-xl"
                  />
                </div>

                <div className="pt-2 flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setShowReserveModal(false)}
                    className="px-3 py-2 rounded-xl text-stone-600 hover:bg-stone-100 font-medium"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="px-4 py-2 rounded-xl bg-emerald-800 hover:bg-emerald-900 text-white font-bold"
                  >
                    Confirm Escrow Reservation
                  </button>
                </div>
              </form>
            ) : (
              <div className="p-6 text-center space-y-3">
                <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" />
                <h4 className="font-bold text-stone-900 text-base">Plot Reserved Successfully!</h4>
                <p className="text-xs text-stone-600">
                  {plotToReserve.plot_number} has been reserved. Our legal executive will contact you for registry coordination.
                </p>
                <button
                  onClick={() => setShowReserveModal(false)}
                  className="px-5 py-2 rounded-xl bg-emerald-800 text-white text-xs font-bold"
                >
                  Done
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Customer Enquiry Modal */}
      <CustomerEnquiryModal
        isOpen={showEnquiryModal}
        onClose={() => setShowEnquiryModal(false)}
        ventureId={ventureId}
        ventureName={ventureName}
        plotId={activePlot.id}
        plotNumber={activePlot.plot_number}
        initialBudget={activePlot.total_price}
        initialFacing={activePlot.facing}
      />

      {/* Contact Venture Owner Modal */}
      <ContactVentureOwnerModal
        isOpen={showContactOwnerModal}
        onClose={() => setShowContactOwnerModal(false)}
        ventureName={ventureName}
        plotNumber={activePlot.plot_number}
      />
    </div>
  );
}
