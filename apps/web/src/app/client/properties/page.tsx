'use client';

import React, { useState, useEffect, useCallback, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import {
  List,
  Map as MapIcon,
  ShieldCheck,
  Building2,
  Compass,
  ArrowRight,
  MapPin,
  Eye,
  CheckCircle2,
  CalendarCheck,
  ChevronDown,
  Sparkles,
  Phone
} from 'lucide-react';
import { TelanganaPropertyDiscovery } from '@/components/venture/TelanganaPropertyDiscovery';
import { VenturePhotoGallery } from '@/components/venture/VenturePhotoGallery';
import { Plot360Viewer } from '@/components/venture/Plot360Viewer';
import { GoogleVentureMap } from '@/components/venture/GoogleVentureMap';
import { InteractivePlotLayout, PlotItem } from '@/components/venture/InteractivePlotLayout';
import { CustomerEnquiryModal } from '@/components/venture/CustomerEnquiryModal';
import { ContactVentureOwnerModal } from '@/components/venture/ContactVentureOwnerModal';
import {
  getPlots,
  bookPlot,
  getVentureMedia,
  getVentures,
  ApiVentureMedia,
  ApiPlot,
  ApiVenture
} from '@/services/api';
import { useAppStore } from '@/stores/useAppStore';
import { formatINR } from '@/lib/currency';

function PropertiesContent() {
  const searchParams = useSearchParams();
  const { selectedVentureId, setSelectedVentureId, setSelectedPlotId, selectedPlotId } = useAppStore();

  const queryDistrict = searchParams.get('district') || undefined;
  const queryLocality = searchParams.get('locality') || undefined;
  const queryType = searchParams.get('property_type') || undefined;
  const querySearch = searchParams.get('search') || undefined;
  const queryTab = searchParams.get('tab');

  const [viewMode, setViewMode] = useState<'LIST' | 'MAP'>('LIST');
  const [spatialTab, setSpatialTab] = useState<'TAB_A' | 'TAB_B'>(queryTab === '360' ? 'TAB_B' : 'TAB_A');
  const [allVentures, setAllVentures] = useState<ApiVenture[]>([]);
  const [selectedProperty, setSelectedProperty] = useState<ApiVenture | null>(null);
  const [mediaItems, setMediaItems] = useState<ApiVentureMedia[]>([]);
  const [plots, setPlots] = useState<ApiPlot[]>([]);
  const [isLoadingMedia, setIsLoadingMedia] = useState<boolean>(false);

  // Load all ventures on mount
  useEffect(() => {
    async function fetchAll() {
      try {
        const data = await getVentures();
        setAllVentures(data || []);
        if (data && data.length > 0) {
          // If selectedVentureId is set in store, use it; else use first
          const target = data.find(v => v.id === selectedVentureId) || data[0];
          setSelectedProperty(target);
        }
      } catch (err) {
        console.warn('Failed loading ventures:', err);
      }
    }
    fetchAll();
  }, [selectedVentureId]);

  // Load media and plots when selected property changes
  const loadPropertyDetails = useCallback(async (propertyId: string) => {
    setIsLoadingMedia(true);
    try {
      const [mediaData, plotData] = await Promise.all([
        getVentureMedia(propertyId).catch(() => []),
        getPlots(propertyId).catch(() => [])
      ]);
      setMediaItems(mediaData || []);
      setPlots(plotData || []);
    } catch (err) {
      console.warn('Error loading property details:', err);
    } finally {
      setIsLoadingMedia(false);
    }
  }, []);

  useEffect(() => {
    if (selectedProperty?.id) {
      loadPropertyDetails(selectedProperty.id);
    }
  }, [selectedProperty?.id, loadPropertyDetails]);

  const handleSelectProperty = (prop: ApiVenture) => {
    setSelectedProperty(prop);
    setSelectedVentureId(prop.id);
    // Smooth scroll down to details
    const el = document.getElementById('property-detail-section');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleBookPlot = async (plotToBook: PlotItem, bookingDetails?: { name: string; phone: string; timeline: string }) => {
    await bookPlot(plotToBook.id, {
      booking_amount: 50000,
      total_agreed_price: plotToBook.total_price,
      notes: `Reserved by ${bookingDetails?.name || 'Customer'} (${bookingDetails?.phone || 'No phone'}). Construction timeline: ${bookingDetails?.timeline || 'Immediate'}.`,
    });
    if (selectedProperty?.id) {
      loadPropertyDetails(selectedProperty.id);
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-200">
      {/* 1. Header with View Toggle (List vs Map) */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-stone-200">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-900 border border-emerald-200 mb-2">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-700" />
            <span>Telangana Real Property Discovery</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold font-serif text-stone-900">
            Find Properties in Telangana
          </h1>
          <p className="text-xs sm:text-sm text-stone-600 mt-1">
            Genuine surveyed residential plots, gated enclaves, and apartment towers across all 33 districts.
          </p>
        </div>

        {/* View Mode Switcher (List vs Map) */}
        <div className="flex items-center bg-stone-100 p-1 rounded-2xl border border-stone-200 self-start sm:self-auto shadow-2xs">
          <button
            onClick={() => setViewMode('LIST')}
            data-testid="view-toggle-list"
            className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              viewMode === 'LIST'
                ? 'bg-emerald-800 text-white shadow-xs'
                : 'text-stone-600 hover:text-stone-900 hover:bg-stone-200/60'
            }`}
          >
            <List className="w-4 h-4" />
            <span>List View</span>
          </button>

          <button
            onClick={() => setViewMode('MAP')}
            data-testid="view-toggle-map"
            className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              viewMode === 'MAP'
                ? 'bg-emerald-800 text-white shadow-xs'
                : 'text-stone-600 hover:text-stone-900 hover:bg-stone-200/60'
            }`}
          >
            <MapIcon className="w-4 h-4" />
            <span>Satellite Map View</span>
          </button>
        </div>
      </div>

      {/* 2. View Mode Display */}
      {viewMode === 'LIST' ? (
        <section className="space-y-8">
          {/* Real Property Explorer Component */}
          <TelanganaPropertyDiscovery
            onSelectProperty={handleSelectProperty}
            selectedPropertyId={selectedProperty?.id}
            initialDistrict={queryDistrict}
            initialLocality={queryLocality}
            initialType={queryType}
            initialSearch={querySearch}
            onBookSiteVisit={(ventureId) => {
              const el = document.getElementById('property-detail-section');
              if (el) el.scrollIntoView({ behavior: 'smooth' });
            }}
          />

          {/* Selected Property Deep-Dive Section */}
          {selectedProperty && (
            <div id="property-detail-section" className="pt-6 space-y-10 border-t border-stone-200">
              <div className="bg-emerald-900 text-white rounded-3xl p-6 sm:p-8 space-y-3 shadow-md">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <span className="px-3 py-1 rounded-full bg-white/10 text-emerald-200 text-xs font-semibold border border-white/15">
                    {selectedProperty.property_type === 'APARTMENT_FLAT' ? 'Apartment Tower' : 'Surveyed Plotted Venture'}
                  </span>
                  <span className="font-mono text-xs bg-black/40 px-3 py-1 rounded border border-white/10">
                    {selectedProperty.rera_number || 'TG-RERA Verified'}
                  </span>
                </div>
                <h2 className="text-2xl sm:text-3xl font-serif font-bold text-white">
                  {selectedProperty.name}
                </h2>
                <p className="text-xs sm:text-sm text-emerald-100 max-w-2xl">
                  {selectedProperty.location}, {selectedProperty.city || 'Hyderabad'}, Telangana. Total Area: {selectedProperty.total_area_acres} Acres • {selectedProperty.available_plots} units available.
                </p>
              </div>

              {/* Real Media Photo Gallery */}
              <VenturePhotoGallery
                ventureName={selectedProperty.name}
                reraNumber={selectedProperty.rera_number || 'TG-RERA: P02400004921'}
                mediaItems={mediaItems}
              />

              {/* Spatial Exploration: TAB A (Satellite Map & Cadastral Boundaries) vs TAB B (360° Site View) */}
              <div id="spatial-exploration-section" className="space-y-6">
                {/* 2-Tab Spatial Explorer Navigation */}
                <div className="flex items-center justify-between border-b border-stone-200 pb-3 flex-wrap gap-3">
                  <div className="flex items-center gap-1.5 p-1 bg-stone-100 rounded-2xl border border-stone-200">
                    <button
                      onClick={() => setSpatialTab('TAB_A')}
                      data-testid="tab-satellite-map"
                      className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
                        spatialTab === 'TAB_A'
                          ? 'bg-emerald-800 text-white shadow-xs'
                          : 'text-stone-600 hover:text-stone-900'
                      }`}
                    >
                      <MapIcon className="w-4 h-4" />
                      <span>TAB A: Satellite Map & Approved Cadastre</span>
                    </button>

                    <button
                      onClick={() => setSpatialTab('TAB_B')}
                      data-testid="tab-360-view"
                      className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
                        spatialTab === 'TAB_B'
                          ? 'bg-emerald-800 text-white shadow-xs'
                          : 'text-stone-600 hover:text-stone-900'
                      }`}
                    >
                      <Compass className="w-4 h-4" />
                      <span>TAB B: 360° Site View & Google Street View</span>
                    </button>
                  </div>

                  <span className="text-xs text-stone-500 font-mono">
                    {spatialTab === 'TAB_A' ? 'Georeferenced Cadastral Layer' : 'Equirectangular Spherical Projection'}
                  </span>
                </div>

                {spatialTab === 'TAB_B' ? (
                  /* TAB B: 360° Site View & Google Street View */
                  <div id="plot-360-viewer-section">
                    <Plot360Viewer
                      ventureName={selectedProperty.name}
                      reraNumber={selectedProperty.rera_number || 'TG-RERA: P02400004921'}
                      selectedPlotId={selectedPlotId}
                      plots={plots}
                      onSelectPlot={(p) => setSelectedPlotId(p.id)}
                      onBackToDetails={() => setSpatialTab('TAB_A')}
                      onBookPlot={(p) => {
                        const plotToBook: PlotItem = {
                          id: p.id,
                          plot_number: p.plot_number,
                          area_sq_yards: p.area_sq_yards,
                          dimension_length: p.dimension_length,
                          dimension_width: p.dimension_width,
                          facing: p.facing,
                          road_width_ft: p.road_width_ft,
                          price_per_sq_yard: p.price_per_sq_yard,
                          total_price: p.total_price,
                          status: p.status,
                          features: p.features || []
                        };
                        handleBookPlot(plotToBook);
                      }}
                    />
                  </div>
                ) : (
                  /* TAB A: Satellite Map & Verified Plot Layout */
                  <div className="space-y-8">
                    {/* Google Satellite Map & Cadastral Boundaries */}
                    <GoogleVentureMap
                      ventureName={selectedProperty.name}
                      center={{
                        lat: selectedProperty.latitude || 17.4326,
                        lng: selectedProperty.longitude || 78.1874
                      }}
                      entrance={{
                        lat: selectedProperty.entrance_latitude || 17.4318,
                        lng: selectedProperty.entrance_longitude || 78.1865
                      }}
                      landmarks={selectedProperty.landmarks || [
                        'Outer Ring Road Exit (4.5 km)',
                        'Financial District (16 km)',
                        'Rajiv Gandhi International Airport (28 km)'
                      ]}
                      plots={plots}
                      selectedPlotId={selectedPlotId}
                      onSelectPlot={(p) => setSelectedPlotId(p.id)}
                      reraNumber={selectedProperty.rera_number || 'TG-RERA: P02400004921'}
                    />

                    {/* Interactive Cadastral Layout */}
                    <InteractivePlotLayout
                      plots={plots.map(p => ({
                        id: p.id,
                        plot_number: p.plot_number,
                        area_sq_yards: p.area_sq_yards,
                        dimension_length: p.dimension_length,
                        dimension_width: p.dimension_width,
                        facing: p.facing,
                        road_width_ft: p.road_width_ft,
                        price_per_sq_yard: p.price_per_sq_yard,
                        total_price: p.total_price,
                        status: p.status,
                        features: p.features || ['Clear Title', '60ft Avenue Access']
                      }))}
                      ventureId={selectedProperty.id}
                      ventureName={selectedProperty.name}
                      reraNumber={selectedProperty.rera_number || 'TG-RERA: P02400004921'}
                      onBookPlot={handleBookPlot}
                      onView360={(plot) => {
                        setSelectedPlotId(plot.id);
                        setSpatialTab('TAB_B');
                        const el = document.getElementById('spatial-exploration-section');
                        if (el) el.scrollIntoView({ behavior: 'smooth' });
                      }}
                    />
                  </div>
                )}
              </div>
            </div>
          )}
        </section>
      ) : (
        /* Satellite Map View Mode across Telangana */
        <section className="space-y-6">
          <div className="bg-white rounded-3xl border border-stone-200 p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold text-stone-900">
                  Telangana State Geographic Spatial Overview
                </h3>
                <p className="text-xs text-stone-600">
                  Explore surveyed ventures mapped with satellite GIS coordinates across Hyderabad, Rangareddy, Medchal, Khammam & Bhadradri.
                </p>
              </div>
              <span className="text-xs font-semibold px-3 py-1 rounded-full bg-emerald-100 text-emerald-900 border border-emerald-200">
                {allVentures.length} Geocoded Properties
              </span>
            </div>

            {/* Satellite Map with Active Property Coordinates */}
            <GoogleVentureMap
              ventureName={selectedProperty?.name || 'Telangana Properties Spatial Grid'}
              center={{
                lat: selectedProperty?.latitude || 17.4326,
                lng: selectedProperty?.longitude || 78.1874
              }}
              entrance={{
                lat: selectedProperty?.entrance_latitude || 17.4318,
                lng: selectedProperty?.entrance_longitude || 78.1865
              }}
              landmarks={[
                'Hyderabad Outer Ring Road (ORR)',
                'Gachibowli Financial District',
                'Khammam Bypass Highway',
                'Kothagudem Mining Hub'
              ]}
              plots={plots}
              selectedPlotId={selectedPlotId}
              onSelectPlot={(p) => setSelectedPlotId(p.id)}
              reraNumber={selectedProperty?.rera_number || 'TG-RERA Verified'}
            />

            {/* Quick Property Selector Cards below Map */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-2">
              {allVentures.map((v) => {
                const isSelected = selectedProperty?.id === v.id;
                return (
                  <button
                    key={v.id}
                    onClick={() => {
                      setSelectedProperty(v);
                      setSelectedVentureId(v.id);
                    }}
                    className={`p-3.5 rounded-2xl border text-left transition-all ${
                      isSelected
                        ? 'border-emerald-700 bg-emerald-50/80 ring-2 ring-emerald-700/20'
                        : 'border-stone-200 bg-stone-50 hover:bg-white hover:border-emerald-400'
                    }`}
                  >
                    <div className="flex items-center justify-between text-[10px] font-bold text-stone-500 mb-1">
                      <span>{v.district || 'Hyderabad'}</span>
                      <span className="text-emerald-700">{v.property_type === 'APARTMENT_FLAT' ? 'Flat' : 'Plot'}</span>
                    </div>
                    <div className="text-xs font-bold text-stone-900 truncate">{v.name}</div>
                    <div className="text-[11px] text-stone-600 truncate mt-0.5">{v.location}</div>
                  </button>
                );
              })}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}

export default function ClientPropertiesPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-[50vh] flex items-center justify-center">
          <div className="w-8 h-8 border-3 border-emerald-800 border-t-transparent rounded-full animate-spin" />
        </div>
      }
    >
      <PropertiesContent />
    </Suspense>
  );
}
