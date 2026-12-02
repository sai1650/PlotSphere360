'use client';

import React, { useEffect, useState, useCallback } from 'react';
import {
  Compass,
  ShieldCheck,
  MapPin,
  Building,
  ArrowRight,
  Plus,
  Layers,
  Camera,
  Edit,
  Eye,
  RefreshCw,
  Search,
  CheckCircle2,
  AlertTriangle,
  Phone,
  Mail,
  X
} from 'lucide-react';
import {
  getAdminVentures,
  getAdminVenturesStats,
  updateAdminVenture,
  ApiVenture,
  ApiAdminVentureStats
} from '@/services/api';
import { formatINR } from '@/lib/currency';
import { VentureOnboardingModal } from '@/components/admin/VentureOnboardingModal';
import { PlotInventoryManager } from '@/components/admin/PlotInventoryManager';
import { VentureMediaManager } from '@/components/admin/VentureMediaManager';

export default function AdminVenturesPage() {
  const [ventures, setVentures] = useState<ApiVenture[]>([]);
  const [stats, setStats] = useState<ApiAdminVentureStats | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedDistrict, setSelectedDistrict] = useState<string>('ALL');

  // Modals State
  const [showOnboardingModal, setShowOnboardingModal] = useState<boolean>(false);
  const [ventureToEdit, setVentureToEdit] = useState<ApiVenture | null>(null);

  const [selectedVentureForInventory, setSelectedVentureForInventory] = useState<ApiVenture | null>(null);
  const [selectedVentureForMedia, setSelectedVentureForMedia] = useState<ApiVenture | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [venturesData, statsData] = await Promise.all([
        getAdminVentures().catch(() => []),
        getAdminVenturesStats().catch(() => null)
      ]);
      setVentures(venturesData || []);
      setStats(statsData);
    } catch (err: any) {
      console.warn('Failed loading admin ventures:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Status toggle handler
  const handleToggleStatus = async (v: ApiVenture) => {
    const nextStatus = v.status === 'ACTIVE' ? 'DRAFT' : 'ACTIVE';
    try {
      await updateAdminVenture(v.id, { status: nextStatus });
      await loadData();
    } catch (err: any) {
      alert(`Status update note: ${err.message}`);
    }
  };

  // Filtered Ventures
  const filteredVentures = ventures.filter((v) => {
    const matchesSearch =
      v.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      v.location.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (v.rera_number && v.rera_number.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesDistrict =
      selectedDistrict === 'ALL' ||
      (v.district && v.district.toLowerCase() === selectedDistrict.toLowerCase());

    return matchesSearch && matchesDistrict;
  });

  const availableDistricts = Array.from(
    new Set(ventures.map((v) => v.district).filter(Boolean))
  ) as string[];

  return (
    <div className="space-y-8 animate-in fade-in duration-200">
      {/* 1. Header with Title & Primary Register Button */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-stone-200">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-900 border border-emerald-200 mb-2">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-700" />
            <span>Telangana Venture Operations</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold font-serif text-stone-900">
            Venture Onboarding & Plot Inventory Control
          </h1>
          <p className="text-xs sm:text-sm text-stone-600 mt-1 max-w-3xl">
            Register authorized real estate ventures, verify statutory DTCP / RERA documentation, curate parcel
            inventory, and synchronize real-time availability with the client discovery explorer.
          </p>
        </div>

        <button
          onClick={() => {
            setVentureToEdit(null);
            setShowOnboardingModal(true);
          }}
          className="flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-emerald-800 hover:bg-emerald-900 text-white text-xs font-bold transition-all shadow-md hover:shadow-lg cursor-pointer self-start sm:self-auto shrink-0"
        >
          <Plus className="w-4 h-4 text-emerald-300" />
          <span>Register Real Venture</span>
        </button>
      </div>

      {/* 2. Database-Driven Statistics Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3.5">
        <div className="p-4 rounded-2xl bg-white border border-stone-200 shadow-2xs">
          <span className="block text-[11px] font-bold uppercase tracking-wider text-stone-500 mb-1">
            Total Ventures
          </span>
          <strong className="text-2xl font-serif font-bold text-stone-900">
            {stats ? stats.total_ventures : ventures.length}
          </strong>
          <span className="block text-[10px] text-stone-400 mt-1">Verified partner sites</span>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-stone-200 shadow-2xs">
          <span className="block text-[11px] font-bold uppercase tracking-wider text-stone-500 mb-1">
            Total Plots
          </span>
          <strong className="text-2xl font-serif font-bold text-stone-900">
            {stats ? stats.total_plots : 0}
          </strong>
          <span className="block text-[10px] text-stone-400 mt-1">Surveyed parcels</span>
        </div>

        <div className="p-4 rounded-2xl bg-emerald-50/70 border border-emerald-200/80 shadow-2xs">
          <span className="block text-[11px] font-bold uppercase tracking-wider text-emerald-700 mb-1">
            Available Plots
          </span>
          <strong className="text-2xl font-serif font-bold text-emerald-800">
            {stats ? stats.available_plots : 0}
          </strong>
          <span className="block text-[10px] text-emerald-600 mt-1">Ready for client booking</span>
        </div>

        <div className="p-4 rounded-2xl bg-amber-50/70 border border-amber-200/80 shadow-2xs">
          <span className="block text-[11px] font-bold uppercase tracking-wider text-amber-700 mb-1">
            Reserved Plots
          </span>
          <strong className="text-2xl font-serif font-bold text-amber-800">
            {stats ? stats.reserved_plots : 0}
          </strong>
          <span className="block text-[10px] text-amber-600 mt-1">Token deposit held</span>
        </div>

        <div className="p-4 rounded-2xl bg-red-50/70 border border-red-200/80 shadow-2xs col-span-2 sm:col-span-1">
          <span className="block text-[11px] font-bold uppercase tracking-wider text-red-700 mb-1">
            Sold Plots
          </span>
          <strong className="text-2xl font-serif font-bold text-red-800">
            {stats ? stats.sold_plots : 0}
          </strong>
          <span className="block text-[10px] text-red-600 mt-1">Registered & Deeds handed</span>
        </div>
      </div>

      {/* 3. Search & Filter Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 p-3 bg-stone-50 border border-stone-200 rounded-2xl">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 absolute left-3 top-3 text-stone-400" />
          <input
            type="text"
            placeholder="Search by venture name, locality, RERA..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 rounded-xl border border-stone-300 text-xs focus:ring-2 focus:ring-emerald-700 focus:outline-hidden bg-white"
          />
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          <span className="text-xs font-bold text-stone-600">District:</span>
          <select
            value={selectedDistrict}
            onChange={(e) => setSelectedDistrict(e.target.value)}
            className="px-3 py-1.5 rounded-xl border border-stone-300 text-xs font-bold bg-white text-stone-800 focus:ring-2 focus:ring-emerald-700 focus:outline-hidden"
          >
            <option value="ALL">All Districts ({ventures.length})</option>
            {availableDistricts.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>

          <button
            onClick={() => loadData()}
            className="p-2 rounded-xl text-stone-600 hover:bg-stone-200 transition-colors"
            title="Refresh database records"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* 4. Ventures Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {filteredVentures.map((v) => (
          <div
            key={v.id}
            className="customer-card rounded-3xl overflow-hidden bg-white border border-stone-200 shadow-soft flex flex-col justify-between hover:border-emerald-700/50 transition-all"
          >
            <div>
              {/* Media Thumbnail & Badges */}
              <div className="aspect-[16/9] bg-stone-100 overflow-hidden relative">
                <img
                  src={v.master_layout_url || '/ventures/common/master_layout_reference.jpg'}
                  alt={v.name}
                  className="w-full h-full object-cover"
                />
                <div className="absolute top-3 left-3 flex items-center gap-2">
                  <span
                    className={`text-[10px] font-bold px-2.5 py-1 rounded-lg backdrop-blur-xs text-white uppercase tracking-wider ${
                      v.status === 'ACTIVE'
                        ? 'bg-emerald-800/90'
                        : v.status === 'VERIFIED'
                        ? 'bg-blue-800/90'
                        : 'bg-stone-700/90'
                    }`}
                  >
                    {v.status || 'ACTIVE'}
                  </span>
                  {v.rera_number && (
                    <span className="text-[10px] font-bold px-2 py-1 rounded-lg bg-stone-900/80 text-amber-300 backdrop-blur-xs flex items-center gap-1">
                      <ShieldCheck className="w-3 h-3" />
                      <span>{v.rera_number}</span>
                    </span>
                  )}
                </div>

                <div className="absolute top-3 right-3">
                  <span className="text-[10px] font-bold px-2.5 py-1 rounded-lg bg-stone-900/80 text-stone-200 backdrop-blur-xs">
                    {v.property_type?.replace(/_/g, ' ') || 'PLOTTED VENTURE'}
                  </span>
                </div>
              </div>

              {/* Venture Details */}
              <div className="p-6 space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 text-xs text-stone-500">
                    <MapPin className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                    <span>
                      {v.location}, {v.district || v.city}
                    </span>
                  </div>
                  {v.price_per_unit && (
                    <span className="text-xs font-bold text-emerald-900 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-100">
                      {formatINR(v.price_per_unit)} / sq. yd.
                    </span>
                  )}
                </div>

                <h3 className="text-xl font-serif font-bold text-stone-900 block leading-tight">
                  {v.name}
                </h3>

                {v.developer_name && (
                  <div className="text-xs text-stone-600 flex items-center gap-2">
                    <Building className="w-3.5 h-3.5 text-stone-400" />
                    <span className="font-semibold text-stone-800">{v.developer_name}</span>
                    {v.developer_phone && (
                      <span className="text-stone-400">({v.developer_phone})</span>
                    )}
                  </div>
                )}

                <p className="text-xs text-stone-600 leading-relaxed line-clamp-2">
                  {v.description ||
                    'Exclusive master-planned residential community with underground utilities and 40ft blacktop avenues.'}
                </p>

                {/* Plot Inventory Counter */}
                <div className="grid grid-cols-4 gap-2 pt-2 text-xs">
                  <div className="p-2.5 rounded-xl bg-stone-50 border border-stone-200 text-center">
                    <span className="text-stone-400 block text-[10px] uppercase font-bold">Acreage</span>
                    <strong className="text-stone-900">{v.total_area_acres || 20} Ac.</strong>
                  </div>
                  <div className="p-2.5 rounded-xl bg-stone-50 border border-stone-200 text-center">
                    <span className="text-stone-400 block text-[10px] uppercase font-bold">Total</span>
                    <strong className="text-stone-900">{v.total_plots || 0} Plots</strong>
                  </div>
                  <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-100 text-center text-emerald-900">
                    <span className="block text-[10px] uppercase font-bold text-emerald-700">Available</span>
                    <strong className="text-emerald-800">{v.available_plots || 0} Plots</strong>
                  </div>
                  <div className="p-2.5 rounded-xl bg-amber-50 border border-amber-100 text-center text-amber-900">
                    <span className="block text-[10px] uppercase font-bold text-amber-700">Sold/Res.</span>
                    <strong className="text-amber-800">
                      {Math.max((v.total_plots || 0) - (v.available_plots || 0), 0)} Plots
                    </strong>
                  </div>
                </div>
              </div>
            </div>

            {/* Action Bar */}
            <div className="p-4 bg-stone-50 border-t border-stone-200 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => {
                    setVentureToEdit(v);
                    setShowOnboardingModal(true);
                  }}
                  className="px-3 py-1.5 rounded-xl bg-white border border-stone-300 text-stone-700 hover:bg-stone-100 text-xs font-bold transition-colors cursor-pointer shadow-2xs flex items-center gap-1.5"
                >
                  <Edit className="w-3.5 h-3.5" />
                  <span>Edit</span>
                </button>

                <button
                  onClick={() => setSelectedVentureForMedia(v)}
                  className="px-3 py-1.5 rounded-xl bg-white border border-stone-300 text-stone-700 hover:bg-stone-100 text-xs font-bold transition-colors cursor-pointer shadow-2xs flex items-center gap-1.5"
                >
                  <Camera className="w-3.5 h-3.5 text-forest-700" />
                  <span>Photos & 360°</span>
                </button>

                <button
                  onClick={() => handleToggleStatus(v)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                    v.status === 'ACTIVE'
                      ? 'bg-amber-100 text-amber-800 hover:bg-amber-200'
                      : 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200'
                  }`}
                  title="Toggle active status in client discovery"
                >
                  {v.status === 'ACTIVE' ? 'Set Draft' : 'Publish'}
                </button>
              </div>

              {/* Primary Action Button */}
              <button
                onClick={() => setSelectedVentureForInventory(v)}
                className="px-4 py-2 rounded-xl bg-emerald-800 hover:bg-emerald-900 text-white text-xs font-bold transition-all shadow-xs flex items-center gap-1.5 cursor-pointer"
              >
                <Layers className="w-4 h-4 text-emerald-300" />
                <span>Manage Plots & Inventory</span>
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* MODAL 1: ONBOARDING / EDIT VENTURE MODAL */}
      <VentureOnboardingModal
        isOpen={showOnboardingModal}
        onClose={() => {
          setShowOnboardingModal(false);
          setVentureToEdit(null);
        }}
        onSuccess={() => loadData()}
        ventureToEdit={ventureToEdit}
      />

      {/* MODAL 2: PLOT INVENTORY MANAGER (WITH CSV IMPORT & INTERACTIVE LAYOUT) */}
      {selectedVentureForInventory && (
        <PlotInventoryManager
          isOpen={!!selectedVentureForInventory}
          onClose={() => setSelectedVentureForInventory(null)}
          venture={selectedVentureForInventory}
          onVentureUpdated={() => loadData()}
        />
      )}

      {/* MODAL 3: VENTURE MEDIA & 360 PANORAMA MANAGER */}
      {selectedVentureForMedia && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-3xl w-full max-w-4xl max-h-[90vh] overflow-y-auto shadow-2xl border border-stone-200 p-6 relative">
            <VentureMediaManager
              ventureId={selectedVentureForMedia.id}
              onClose={() => setSelectedVentureForMedia(null)}
            />
          </div>
        </div>
      )}
    </div>
  );
}
