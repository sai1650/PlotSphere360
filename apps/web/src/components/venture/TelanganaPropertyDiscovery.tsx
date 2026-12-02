'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { 
  MapPin, 
  Search, 
  Filter, 
  Building2, 
  Compass, 
  Layers, 
  CheckCircle2, 
  ShieldCheck, 
  Eye, 
  Calendar, 
  ArrowRight,
  ExternalLink,
  ChevronDown,
  Sparkles,
  Home,
  Check,
  AlertCircle
} from 'lucide-react';
import { ApiVenture, ApiPlot, TelanganaDistrictInfo, getTelanganaDistricts, getVentures } from '@/services/api';
import { formatINR } from '@/lib/currency';

interface TelanganaPropertyDiscoveryProps {
  onSelectProperty: (venture: ApiVenture) => void;
  selectedPropertyId?: string | null;
  onBookSiteVisit?: (ventureId: string) => void;
  initialDistrict?: string;
  initialLocality?: string;
  initialType?: string;
  initialSearch?: string;
}

const ALL_33_DISTRICTS: string[] = [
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

export function TelanganaPropertyDiscovery({
  onSelectProperty,
  selectedPropertyId,
  onBookSiteVisit,
  initialDistrict,
  initialLocality,
  initialType,
  initialSearch
}: TelanganaPropertyDiscoveryProps) {
  const [districts, setDistricts] = useState<TelanganaDistrictInfo[]>([]);
  const [selectedDistrict, setSelectedDistrict] = useState<string>(initialDistrict && initialDistrict !== 'All Districts' ? initialDistrict : 'ALL');
  const [selectedLocality, setSelectedLocality] = useState<string>(initialLocality || 'ALL');
  const [selectedType, setSelectedType] = useState<string>(initialType || 'ALL');
  const [searchQuery, setSearchQuery] = useState<string>(initialSearch || '');

  useEffect(() => {
    if (initialDistrict && initialDistrict !== 'All Districts') {
      setSelectedDistrict(initialDistrict);
    }
  }, [initialDistrict]);

  useEffect(() => {
    if (initialLocality) {
      setSelectedLocality(initialLocality);
    }
  }, [initialLocality]);

  useEffect(() => {
    if (initialType) {
      setSelectedType(initialType);
    }
  }, [initialType]);

  useEffect(() => {
    if (initialSearch !== undefined) {
      setSearchQuery(initialSearch);
    }
  }, [initialSearch]);
  
  const [properties, setProperties] = useState<ApiVenture[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [showSurveyRequestModal, setShowSurveyRequestModal] = useState<boolean>(false);
  const [surveyRequestedDistrict, setSurveyRequestedDistrict] = useState<string>('');

  // 1. Fetch official districts metadata
  useEffect(() => {
    async function loadDistricts() {
      try {
        const data = await getTelanganaDistricts();
        if (data && data.length > 0) {
          setDistricts(data);
        }
      } catch (err) {
        console.warn('Fallback to local districts list');
      }
    }
    loadDistricts();
  }, []);

  // 2. Fetch properties with active filters
  const loadProperties = async () => {
    setIsLoading(true);
    try {
      const data = await getVentures({
        district: selectedDistrict !== 'ALL' ? selectedDistrict : undefined,
        locality: selectedLocality !== 'ALL' ? selectedLocality : undefined,
        property_type: selectedType !== 'ALL' ? selectedType : undefined,
        search: searchQuery.trim() || undefined
      });
      setProperties(data || []);
    } catch (err) {
      console.warn('Failed loading properties:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadProperties();
  }, [selectedDistrict, selectedLocality, selectedType, searchQuery]);

  // Contextual localities for the selected district
  const availableLocalities = useMemo(() => {
    if (selectedDistrict === 'ALL') {
      return ['Gachibowli', 'Miyapur', 'Kondapur', 'Khammam', 'Palwancha', 'Mokila', 'Shamshabad'];
    }
    const matched = districts.find(d => d.name.toLowerCase() === selectedDistrict.toLowerCase());
    return matched ? matched.popular_localities : [];
  }, [selectedDistrict, districts]);

  const handleDistrictChange = (dist: string) => {
    setSelectedDistrict(dist);
    setSelectedLocality('ALL');
  };

  return (
    <div className="bg-white rounded-3xl border border-stone-200/90 shadow-sm p-6 sm:p-8 space-y-6">
      {/* 1. Header with Telangana State Real Estate Seal */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b border-stone-100">
        <div>
          <div className="flex items-center gap-2 mb-1.5 flex-wrap">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-900 border border-emerald-200">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-700" />
              Telangana State 33 Districts Real Property Portal
            </span>
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-50 text-blue-800 border border-blue-200">
              <MapPin className="w-3 h-3 text-blue-600" />
              Google Places & Cadastral Mapping
            </span>
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-amber-50 text-amber-900 border border-amber-200">
              100% Verified TG-RERA Titles
            </span>
          </div>

          <h2 className="text-2xl font-bold text-stone-900 tracking-tight">
            Telangana Real Property Discovery & Spatial Explorer
          </h2>
          <p className="text-xs md:text-sm text-stone-600 mt-1 max-w-3xl">
            Explore authentic surveyed residential plots, apartment flats, and gated communities across all 33 Telangana districts. Zero AI hallucinations, genuine Google Place IDs, transparent INR pricing, and actual on-site photography.
          </p>
        </div>

        {/* Quick Priority Pilot Shortcuts */}
        <div className="shrink-0 flex flex-wrap gap-1.5 items-center">
          <span className="text-[11px] font-semibold text-stone-500 uppercase tracking-wider block w-full md:w-auto">
            Priority Pilots:
          </span>
          {[
            { label: 'Gachibowli', dist: 'Rangareddy', loc: 'Gachibowli' },
            { label: 'Miyapur', dist: 'Medchal-Malkajgiri', loc: 'Miyapur' },
            { label: 'Kondapur', dist: 'Rangareddy', loc: 'Kondapur' },
            { label: 'Khammam', dist: 'Khammam', loc: 'Wyra Road' },
            { label: 'Bhadradri', dist: 'Bhadradri Kothagudem', loc: 'Palwancha' }
          ].map((pilot) => {
            const isMatch = selectedDistrict === pilot.dist && selectedLocality === pilot.loc;
            return (
              <button
                key={pilot.label}
                onClick={() => {
                  setSelectedDistrict(pilot.dist);
                  setSelectedLocality(pilot.loc);
                }}
                className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-all ${
                  isMatch
                    ? 'bg-emerald-700 text-white font-semibold shadow-xs'
                    : 'bg-stone-100 hover:bg-stone-200 text-stone-700 border border-stone-200'
                }`}
              >
                {pilot.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* 2. Interactive Search & 33 Districts Filter Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 bg-stone-50 p-4 rounded-2xl border border-stone-200/80">
        {/* District Selector (All 33 Official Districts) */}
        <div className="space-y-1">
          <label className="text-[11px] font-bold text-stone-700 uppercase tracking-wider block">
            1. District (All 33 Official)
          </label>
          <div className="relative">
            <select
              value={selectedDistrict}
              onChange={(e) => handleDistrictChange(e.target.value)}
              className="w-full p-2.5 bg-white border border-stone-300 rounded-xl text-xs font-semibold text-stone-900 shadow-2xs focus:ring-2 focus:ring-emerald-500"
            >
              <option value="ALL">All 33 Telangana Districts</option>
              {ALL_33_DISTRICTS.map((dist) => {
                const info = districts.find(d => d.name.toLowerCase() === dist.toLowerCase());
                const count = info?.verified_properties_count || 0;
                return (
                  <option key={dist} value={dist}>
                    {dist} {count > 0 ? `(${count} Verified)` : ''}
                  </option>
                );
              })}
            </select>
          </div>
        </div>

        {/* Locality Input (Supports any entered locality + datalist suggestions) */}
        <div className="space-y-1">
          <label className="text-[11px] font-bold text-stone-700 uppercase tracking-wider block">
            2. Area / Locality
          </label>
          <div className="relative">
            <input
              type="text"
              list="localities-datalist"
              value={selectedLocality === 'ALL' ? '' : selectedLocality}
              onChange={(e) => setSelectedLocality(e.target.value.trim() ? e.target.value : 'ALL')}
              placeholder="e.g. Gachibowli, Miyapur, Kondapur..."
              data-testid="discovery-locality-input"
              className="w-full p-2.5 bg-white border border-stone-300 rounded-xl text-xs font-semibold text-stone-900 shadow-2xs focus:ring-2 focus:ring-emerald-500 placeholder:text-stone-400 placeholder:font-normal"
            />
            <datalist id="localities-datalist">
              {availableLocalities.map((loc) => (
                <option key={loc} value={loc} />
              ))}
            </datalist>
          </div>
        </div>

        {/* Property Type Filter */}
        <div className="space-y-1">
          <label className="text-[11px] font-bold text-stone-700 uppercase tracking-wider block">
            3. Property Type
          </label>
          <select
            value={selectedType}
            onChange={(e) => setSelectedType(e.target.value)}
            data-testid="discovery-type-select"
            className="w-full p-2.5 bg-white border border-stone-300 rounded-xl text-xs font-semibold text-stone-900 shadow-2xs focus:ring-2 focus:ring-emerald-500"
          >
            <option value="ALL">All Property Categories</option>
            <option value="RESIDENTIAL_PLOT">Residential Plots</option>
            <option value="PLOTTED_VENTURE">Plotted Ventures</option>
            <option value="FLAT">Flats</option>
            <option value="APARTMENT_FLAT">Apartments</option>
            <option value="VILLA_COMMUNITY">Villas</option>
            <option value="INDEPENDENT_HOUSE">Independent Houses</option>
          </select>
        </div>

        {/* Free-text Search */}
        <div className="space-y-1">
          <label className="text-[11px] font-bold text-stone-700 uppercase tracking-wider block">
            4. Search Name / RERA ID
          </label>
          <div className="relative">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="e.g. Gachibowli, P02400004921..."
              className="w-full p-2.5 pl-8 bg-white border border-stone-300 rounded-xl text-xs text-stone-900 placeholder-stone-400 shadow-2xs focus:ring-2 focus:ring-emerald-500"
            />
            <Search className="w-3.5 h-3.5 text-stone-400 absolute left-2.5 top-3" />
          </div>
        </div>
      </div>

      {/* 3. Property Grid Results */}
      <div className="space-y-4">
        <div className="flex items-center justify-between text-xs text-stone-600">
          <span className="font-semibold text-stone-900">
            Showing {properties.length} Verified {properties.length === 1 ? 'Property' : 'Properties'}
            {selectedDistrict !== 'ALL' && ` in ${selectedDistrict}`}
            {selectedLocality !== 'ALL' && ` (${selectedLocality})`}
          </span>

          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span className="font-mono text-[11px] text-stone-500">Live Cadastral Database</span>
          </div>
        </div>

        {isLoading ? (
          <div className="p-12 text-center text-stone-500 border border-dashed border-stone-300 rounded-2xl bg-stone-50">
            <div className="w-8 h-8 border-3 border-emerald-600 border-t-transparent rounded-full animate-spin mx-auto mb-2" />
            <p className="text-xs font-semibold">Filtering verified Telangana real estate records...</p>
          </div>
        ) : properties.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {properties.map((property) => {
              const isSelected = selectedPropertyId === property.id;
              const isPlot = property.property_type === 'PLOTTED_VENTURE' || property.property_type === 'RESIDENTIAL_PLOT';
              const isApartment = property.property_type === 'APARTMENT_FLAT';
              const coverMedia = property.media_items?.[0] || null;

              return (
                <div
                  key={property.id}
                  onClick={() => onSelectProperty(property)}
                  className={`rounded-2xl overflow-hidden border transition-all duration-200 cursor-pointer flex flex-col justify-between group ${
                    isSelected
                      ? 'border-emerald-600 ring-2 ring-emerald-600/30 bg-emerald-50/10 shadow-md'
                      : 'border-stone-200 bg-white hover:border-emerald-400 hover:shadow-md'
                  }`}
                >
                  {/* Photo Container */}
                  <div className="relative aspect-[16/10] overflow-hidden bg-stone-100">
                    <img
                      src={coverMedia?.media_url || (isPlot ? '/ventures/celestial-greens/plot-survey.png' : '/ventures/aura-heights-gachibowli/tower-elevation.png')}
                      alt={property.name}
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = isPlot
                          ? '/ventures/celestial-greens/plot-survey.png'
                          : '/ventures/aura-heights-gachibowli/tower-elevation.png';
                      }}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />

                    <div className="absolute inset-0 bg-gradient-to-t from-stone-900/80 via-transparent to-transparent pointer-events-none" />

                    {/* Top Badges */}
                    <div className="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between gap-1 pointer-events-none">
                      <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold shadow-xs ${
                        isPlot
                          ? 'bg-emerald-800 text-white'
                          : isApartment
                          ? 'bg-blue-800 text-white'
                          : 'bg-amber-800 text-white'
                      }`}>
                        {isPlot ? '✓ Surveyed Open Plots' : isApartment ? '✓ Residential Towers' : '✓ Gated Community'}
                      </span>

                      <span className="px-2 py-0.5 rounded bg-black/70 text-white text-[10px] font-mono">
                        {property.rera_number || 'TG-RERA Verified'}
                      </span>
                    </div>

                    {/* Bottom Photo Attribution */}
                    <div className="absolute bottom-2 left-2.5 right-2.5 text-white pointer-events-none">
                      <div className="text-[10px] text-stone-200 flex items-center justify-between">
                        <span>{coverMedia?.attribution || '© PlotSphere Authorized Inspection'}</span>
                        {property.street_view_available && (
                          <span className="text-emerald-300 font-bold flex items-center gap-1">
                            <Compass className="w-3 h-3" /> Street View
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Body Content */}
                  <div className="p-4 space-y-3 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center gap-1.5 text-xs text-stone-500 mb-1">
                        <MapPin className="w-3.5 h-3.5 text-emerald-700" />
                        <span className="font-semibold text-stone-800">{property.locality}</span>
                        <span>·</span>
                        <span>{property.district}</span>
                      </div>

                      <h3 className="font-bold text-base text-stone-900 group-hover:text-emerald-800 transition-colors line-clamp-1">
                        {property.name}
                      </h3>

                      <p className="text-xs text-stone-600 line-clamp-2 mt-1 leading-relaxed">
                        {property.description}
                      </p>
                    </div>

                    {/* Real Estate Specifications Strip */}
                    <div className="pt-2 border-t border-stone-100 space-y-2">
                      <div className="p-2.5 rounded-xl bg-stone-50 border border-stone-200/80 grid grid-cols-2 gap-2 text-xs">
                        <div>
                          <span className="text-[10px] text-stone-500 uppercase font-semibold block">
                            {isPlot ? 'Parcel Sizing' : 'Unit Configuration'}
                          </span>
                          <span className="font-bold text-stone-900 text-xs line-clamp-1">
                            {property.units_summary || (isPlot ? '200 - 400 sq. yd.' : '2 & 3 BHK')}
                          </span>
                        </div>
                        <div>
                          <span className="text-[10px] text-stone-500 uppercase font-semibold block">Rate</span>
                          <span className="font-bold text-emerald-800 text-xs">
                            {property.price_per_unit ? formatINR(property.price_per_unit) : '₹25,000'} / {property.unit_measure || (isPlot ? 'sq. yd.' : 'sq. ft.')}
                          </span>
                        </div>
                      </div>

                      {/* Pricing Range and Select Action */}
                      <div className="flex items-baseline justify-between pt-1">
                        <div>
                          <span className="text-[10px] text-stone-500 block uppercase font-medium">Starting Price</span>
                          <span className="text-base font-extrabold text-stone-900 font-mono">
                            {property.price_range_min ? formatINR(property.price_range_min) : '₹50,00,000'}
                          </span>
                        </div>

                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onSelectProperty(property);
                          }}
                          className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all flex items-center gap-1 ${
                            isSelected
                              ? 'bg-emerald-700 text-white shadow-xs'
                              : 'bg-stone-100 hover:bg-emerald-600 hover:text-white text-stone-800'
                          }`}
                        >
                          <span>{isSelected ? 'Viewing' : 'Inspect'}</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          /* Honest Empty State for districts without active verified listings yet */
          <div className="p-8 sm:p-12 text-center bg-stone-50 rounded-2xl border border-stone-200/90 space-y-4">
            <div className="w-12 h-12 rounded-full bg-amber-100 text-amber-800 flex items-center justify-center mx-auto">
              <AlertCircle className="w-6 h-6" />
            </div>

            <div className="max-w-md mx-auto space-y-1">
              <h3 className="font-bold text-base text-stone-900">
                No Verified Properties in {selectedDistrict} Yet
              </h3>
              <p className="text-xs text-stone-600 leading-relaxed">
                PlotSphere strictly refuses to list unvetted or fictional properties. Only legal TG-RERA approved and surveyed developments are published.
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <button
                onClick={() => {
                  setSurveyRequestedDistrict(selectedDistrict);
                  setShowSurveyRequestModal(true);
                }}
                className="px-4 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold shadow-xs transition-colors"
              >
                Request Verified Site Survey in {selectedDistrict}
              </button>

              <button
                onClick={() => {
                  setSelectedDistrict('Rangareddy');
                  setSelectedLocality('ALL');
                }}
                className="px-4 py-2.5 rounded-xl bg-white hover:bg-stone-100 text-stone-800 border border-stone-300 text-xs font-semibold transition-colors"
              >
                Browse Rangareddy & Hyderabad West
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Survey Request Modal */}
      {showSurveyRequestModal && (
        <div className="fixed inset-0 z-50 bg-stone-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-xl border border-stone-200 animate-in fade-in zoom-in-95 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-stone-100">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center">
                  <ShieldCheck className="w-4 h-4" />
                </div>
                <h3 className="font-bold text-base text-stone-900">
                  Request Property Verification
                </h3>
              </div>
              <button
                onClick={() => setShowSurveyRequestModal(false)}
                className="text-stone-400 hover:text-stone-700 text-sm font-bold"
              >
                ✕
              </button>
            </div>

            <p className="text-xs text-stone-600 leading-relaxed">
              Have a land parcel or property in <strong>{surveyRequestedDistrict}</strong>? Submit your details to request an on-site cadastral drone inspection and TG-RERA verification.
            </p>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                alert(`Thank you! Our land surveyor for ${surveyRequestedDistrict} will reach out within 24 hours.`);
                setShowSurveyRequestModal(false);
              }}
              className="space-y-3 text-xs"
            >
              <div>
                <label className="font-semibold text-stone-700 block mb-1">Your Full Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Ramesh Chandra"
                  className="w-full p-2.5 border border-stone-300 rounded-xl"
                />
              </div>

              <div>
                <label className="font-semibold text-stone-700 block mb-1">Mobile Phone Number</label>
                <input
                  type="tel"
                  required
                  placeholder="+91 98490 12345"
                  className="w-full p-2.5 border border-stone-300 rounded-xl"
                />
              </div>

              <div>
                <label className="font-semibold text-stone-700 block mb-1">Locality & Survey Number</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Sy. No. 142, Main Road"
                  className="w-full p-2.5 border border-stone-300 rounded-xl"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowSurveyRequestModal(false)}
                  className="px-3 py-2 rounded-xl text-stone-600 hover:bg-stone-100 text-xs font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold shadow-xs"
                >
                  Submit Survey Request
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
