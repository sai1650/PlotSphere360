'use client';

import React, { useState } from 'react';
import {
  X,
  Building,
  MapPin,
  FileCheck,
  ShieldCheck,
  CheckCircle2,
  DollarSign,
  Compass,
  Phone,
  Mail,
  User,
  AlertCircle
} from 'lucide-react';
import { ApiVenture, createAdminVenture, updateAdminVenture } from '@/services/api';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (venture: ApiVenture) => void;
  ventureToEdit?: ApiVenture | null;
}

const TELANGANA_DISTRICTS = [
  'Hyderabad', 'Rangareddy', 'Medchal-Malkajgiri', 'Sangareddy', 'Yadadri Bhuvanagiri',
  'Siddipet', 'Hanumakonda', 'Warangal', 'Khammam', 'Bhadradri Kothagudem',
  'Karimnagar', 'Nizamabad', 'Mahabubnagar', 'Nalgonda', 'Suryapet', 'Mancherial'
];

export function VentureOnboardingModal({ isOpen, onClose, onSuccess, ventureToEdit }: Props) {
  if (!isOpen) return null;

  const isEdit = !!ventureToEdit;

  // Form State initialized with 10 data collection points
  const [formData, setFormData] = useState({
    name: ventureToEdit?.name || '',
    developer_name: ventureToEdit?.developer_name || '',
    developer_phone: ventureToEdit?.developer_phone || '',
    developer_email: ventureToEdit?.developer_email || '',
    location: ventureToEdit?.location || '',
    city: ventureToEdit?.city || 'Hyderabad',
    district: ventureToEdit?.district || 'Rangareddy',
    locality: ventureToEdit?.locality || '',
    state: ventureToEdit?.state || 'Telangana',
    latitude: ventureToEdit?.latitude ? String(ventureToEdit.latitude) : '17.4326',
    longitude: ventureToEdit?.longitude ? String(ventureToEdit.longitude) : '78.1874',
    google_place_id: ventureToEdit?.google_place_id || '',
    street_view_available: ventureToEdit?.street_view_available || false,
    total_area_acres: ventureToEdit?.total_area_acres ? String(ventureToEdit.total_area_acres) : '20.0',
    price_per_unit: ventureToEdit?.price_per_unit ? String(ventureToEdit.price_per_unit) : '22000',
    price_range_min: ventureToEdit?.price_range_min ? String(ventureToEdit.price_range_min) : '4400000',
    price_range_max: ventureToEdit?.price_range_max ? String(ventureToEdit.price_range_max) : '8800000',
    unit_measure: ventureToEdit?.unit_measure || 'sq. yd.',
    property_type: ventureToEdit?.property_type || 'PLOTTED_VENTURE',
    master_layout_url: ventureToEdit?.master_layout_url || '/ventures/common/master_layout_reference.jpg',
    rera_number: ventureToEdit?.rera_number || '',
    approval_docs_text: Array.isArray(ventureToEdit?.approval_documents)
      ? (ventureToEdit.approval_documents as string[]).join('\n')
      : 'DTCP Approved Layout LP No. 124/2025/H\nTelangana RERA Verified Certificate',
    description: ventureToEdit?.description || '',
    status: ventureToEdit?.status || 'ACTIVE',
  });

  const [activeTab, setActiveTab] = useState<'DETAILS' | 'LOCATION' | 'LEGAL' | 'PRICING'>('DETAILS');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  React.useEffect(() => {
    if (isOpen) {
      setFormData({
        name: ventureToEdit?.name || '',
        developer_name: ventureToEdit?.developer_name || '',
        developer_phone: ventureToEdit?.developer_phone || '',
        developer_email: ventureToEdit?.developer_email || '',
        location: ventureToEdit?.location || '',
        city: ventureToEdit?.city || 'Hyderabad',
        district: ventureToEdit?.district || 'Sangareddy',
        locality: ventureToEdit?.locality || '',
        state: ventureToEdit?.state || 'Telangana',
        latitude: ventureToEdit?.latitude ? String(ventureToEdit.latitude) : '17.4326',
        longitude: ventureToEdit?.longitude ? String(ventureToEdit.longitude) : '78.1874',
        google_place_id: ventureToEdit?.google_place_id || '',
        street_view_available: ventureToEdit?.street_view_available || false,
        total_area_acres: ventureToEdit?.total_area_acres ? String(ventureToEdit.total_area_acres) : '20.0',
        price_per_unit: ventureToEdit?.price_per_unit ? String(ventureToEdit.price_per_unit) : '22000',
        price_range_min: ventureToEdit?.price_range_min ? String(ventureToEdit.price_range_min) : '4400000',
        price_range_max: ventureToEdit?.price_range_max ? String(ventureToEdit.price_range_max) : '8800000',
        unit_measure: ventureToEdit?.unit_measure || 'sq. yd.',
        property_type: ventureToEdit?.property_type || 'PLOTTED_VENTURE',
        master_layout_url: ventureToEdit?.master_layout_url || '/ventures/common/master_layout_reference.jpg',
        rera_number: ventureToEdit?.rera_number || '',
        approval_docs_text: Array.isArray(ventureToEdit?.approval_documents)
          ? (ventureToEdit.approval_documents as string[]).join('\n')
          : 'DTCP Approved Layout LP No. 124/2025/H\nTelangana RERA Verified Certificate',
        description: ventureToEdit?.description || '',
        status: ventureToEdit?.status || 'ACTIVE',
      });
      setActiveTab('DETAILS');
      setErrorMessage(null);
    }
  }, [isOpen, ventureToEdit]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.location.trim()) {
      setErrorMessage('Venture Name and Location are required fields.');
      return;
    }

    setIsSubmitting(true);
    setErrorMessage(null);

    const payload = {
      name: formData.name.trim(),
      developer_name: formData.developer_name.trim() || null,
      developer_phone: formData.developer_phone.trim() || null,
      developer_email: formData.developer_email.trim() || null,
      location: formData.location.trim(),
      city: formData.city.trim(),
      district: formData.district.trim(),
      locality: formData.locality.trim() || formData.city.trim(),
      state: formData.state.trim(),
      latitude: formData.latitude ? parseFloat(formData.latitude) : 17.4326,
      longitude: formData.longitude ? parseFloat(formData.longitude) : 78.1874,
      google_place_id: formData.google_place_id.trim() || null,
      street_view_available: formData.street_view_available,
      total_area_acres: formData.total_area_acres ? parseFloat(formData.total_area_acres) : 0,
      price_per_unit: formData.price_per_unit ? parseFloat(formData.price_per_unit) : 0,
      price_range_min: formData.price_range_min ? parseFloat(formData.price_range_min) : 0,
      price_range_max: formData.price_range_max ? parseFloat(formData.price_range_max) : 0,
      unit_measure: formData.unit_measure,
      property_type: formData.property_type as any,
      master_layout_url: formData.master_layout_url.trim() || '/ventures/common/master_layout_reference.jpg',
      rera_number: formData.rera_number.trim() || null,
      approval_documents: formData.approval_docs_text.split('\n').map(s => s.trim()).filter(Boolean),
      description: formData.description.trim() || null,
      status: formData.status,
    };

    try {
      let result: ApiVenture;
      if (isEdit && ventureToEdit) {
        result = await updateAdminVenture(ventureToEdit.id, payload);
      } else {
        result = await createAdminVenture(payload);
      }
      onSuccess(result);
      onClose();
    } catch (err: any) {
      setErrorMessage(err.message || 'Failed to save venture record.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-900/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="bg-white rounded-3xl w-full max-w-3xl max-h-[90vh] shadow-2xl border border-stone-200 flex flex-col overflow-hidden">
        {/* Modal Header */}
        <div className="px-6 py-5 bg-gradient-to-r from-emerald-950 via-stone-900 to-emerald-900 text-white flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-400 text-amber-950 uppercase tracking-wider">
                Partner Onboarding
              </span>
              <span className="text-xs text-stone-300">10-Point Survey Verification</span>
            </div>
            <h2 className="text-xl font-bold font-serif mt-1">
              {isEdit ? `Edit Venture: ${ventureToEdit?.name}` : 'Register Real Plotted Venture'}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-stone-400 hover:text-white hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Switcher */}
        <div className="flex border-b border-stone-200 bg-stone-50 px-6 pt-2">
          {[
            { id: 'DETAILS', label: '1. Venture & Company', icon: Building },
            { id: 'LOCATION', label: '2. Maps & Coordinates', icon: MapPin },
            { id: 'LEGAL', label: '3. Layout & RERA', icon: ShieldCheck },
            { id: 'PRICING', label: '4. Pricing & Status', icon: DollarSign },
          ].map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center gap-2 px-4 py-3 text-xs font-bold border-b-2 transition-all ${
                  activeTab === tab.id
                    ? 'border-emerald-700 text-emerald-900 bg-white rounded-t-xl'
                    : 'border-transparent text-stone-500 hover:text-stone-800'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-6">
          {errorMessage && (
            <div className="p-3.5 bg-red-50 border border-red-200 rounded-2xl flex items-center gap-2.5 text-xs text-red-800">
              <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* TAB 1: DETAILS */}
          {activeTab === 'DETAILS' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-stone-700 mb-1">
                    Venture Name *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Sri Balaji Emerald Enclave"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 text-sm focus:ring-2 focus:ring-emerald-700 focus:outline-hidden"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1">
                    Developer / Company Name
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Sri Balaji Mega Infra Projects Pvt. Ltd."
                    value={formData.developer_name}
                    onChange={(e) => setFormData({ ...formData, developer_name: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 text-sm focus:ring-2 focus:ring-emerald-700 focus:outline-hidden"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1">
                    Property Category
                  </label>
                  <select
                    value={formData.property_type}
                    onChange={(e) => setFormData({ ...formData, property_type: e.target.value as any })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 text-sm focus:ring-2 focus:ring-emerald-700 focus:outline-hidden bg-white"
                  >
                    <option value="PLOTTED_VENTURE">Plotted Venture (Gated Community)</option>
                    <option value="RESIDENTIAL_PLOT">Residential Plots (DTCP / HMDA)</option>
                    <option value="VILLA_COMMUNITY">Luxury Villa Community</option>
                    <option value="APARTMENT_FLAT">Residential Apartment Tower</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1">
                    Authorized Contact Phone
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. +91 94401 88992"
                    value={formData.developer_phone}
                    onChange={(e) => setFormData({ ...formData, developer_phone: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 text-sm focus:ring-2 focus:ring-emerald-700 focus:outline-hidden"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1">
                    Official Email Address
                  </label>
                  <input
                    type="email"
                    placeholder="e.g. sales@sribalajimegainfra.com"
                    value={formData.developer_email}
                    onChange={(e) => setFormData({ ...formData, developer_email: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 text-sm focus:ring-2 focus:ring-emerald-700 focus:outline-hidden"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-stone-700 mb-1">
                    Venture Overview Description
                  </label>
                  <textarea
                    rows={3}
                    placeholder="Detailed description of layout, blacktop roads, underground electricity, clubhouse..."
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 text-sm focus:ring-2 focus:ring-emerald-700 focus:outline-hidden"
                  />
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: LOCATION */}
          {activeTab === 'LOCATION' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-stone-700 mb-1">
                    Address / Site Location *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Near IIT Hyderabad, NH-65 Mumbai Highway, Kandi"
                    value={formData.location}
                    onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 text-sm focus:ring-2 focus:ring-emerald-700 focus:outline-hidden"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1">
                    Telangana District
                  </label>
                  <select
                    value={formData.district}
                    onChange={(e) => setFormData({ ...formData, district: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 text-sm focus:ring-2 focus:ring-emerald-700 focus:outline-hidden bg-white"
                  >
                    {TELANGANA_DISTRICTS.map((d) => (
                      <option key={d} value={d}>{d}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1">
                    Locality / Mandal / Town
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Kandi / Sangareddy"
                    value={formData.locality}
                    onChange={(e) => setFormData({ ...formData, locality: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 text-sm focus:ring-2 focus:ring-emerald-700 focus:outline-hidden"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1">
                    Google Maps Latitude
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. 17.5855"
                    value={formData.latitude}
                    onChange={(e) => setFormData({ ...formData, latitude: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 text-sm focus:ring-2 focus:ring-emerald-700 focus:outline-hidden"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1">
                    Google Maps Longitude
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. 78.1189"
                    value={formData.longitude}
                    onChange={(e) => setFormData({ ...formData, longitude: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 text-sm focus:ring-2 focus:ring-emerald-700 focus:outline-hidden"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1">
                    Google Maps Place ID (Optional)
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. ChIJL2vX2uV1zjsR..."
                    value={formData.google_place_id}
                    onChange={(e) => setFormData({ ...formData, google_place_id: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 text-sm focus:ring-2 focus:ring-emerald-700 focus:outline-hidden"
                  />
                </div>

                <div className="flex items-center gap-3 pt-6">
                  <input
                    type="checkbox"
                    id="street_view_available"
                    checked={formData.street_view_available}
                    onChange={(e) => setFormData({ ...formData, street_view_available: e.target.checked })}
                    className="w-4 h-4 text-emerald-700 rounded-md focus:ring-emerald-700"
                  />
                  <label htmlFor="street_view_available" className="text-xs font-bold text-stone-700 cursor-pointer">
                    Enable Street View for nearby road junction
                  </label>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: LEGAL & LAYOUT */}
          {activeTab === 'LEGAL' && (
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">
                  TG-RERA Registration Number
                </label>
                <input
                  type="text"
                  placeholder="e.g. TG-RERA: P02400008892"
                  value={formData.rera_number}
                  onChange={(e) => setFormData({ ...formData, rera_number: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 text-sm focus:ring-2 focus:ring-emerald-700 focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">
                  Master Layout Plan Image URL
                </label>
                <input
                  type="text"
                  placeholder="e.g. /ventures/common/master_layout_reference.jpg"
                  value={formData.master_layout_url}
                  onChange={(e) => setFormData({ ...formData, master_layout_url: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 text-sm focus:ring-2 focus:ring-emerald-700 focus:outline-hidden"
                />
                <span className="text-[11px] text-stone-500 mt-1 block">
                  This image serves as the 2D layout canvas where plot coordinate pins will be mapped.
                </span>
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">
                  Approval Documents (One per line)
                </label>
                <textarea
                  rows={4}
                  placeholder="DTCP Approval LP No. 124/2025/H&#10;Gram Panchayat NOC&#10;Clear Title Deed & Encumbrance Certificate"
                  value={formData.approval_docs_text}
                  onChange={(e) => setFormData({ ...formData, approval_docs_text: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 text-sm focus:ring-2 focus:ring-emerald-700 focus:outline-hidden font-mono text-xs"
                />
              </div>
            </div>
          )}

          {/* TAB 4: PRICING & STATUS */}
          {activeTab === 'PRICING' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1">
                    Total Venture Acreage (Acres)
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    placeholder="e.g. 25.0"
                    value={formData.total_area_acres}
                    onChange={(e) => setFormData({ ...formData, total_area_acres: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 text-sm focus:ring-2 focus:ring-emerald-700 focus:outline-hidden"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1">
                    Base Rate per Square Yard (₹ INR)
                  </label>
                  <input
                    type="number"
                    step="100"
                    placeholder="e.g. 22000"
                    value={formData.price_per_unit}
                    onChange={(e) => setFormData({ ...formData, price_per_unit: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 text-sm focus:ring-2 focus:ring-emerald-700 focus:outline-hidden"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1">
                    Min Plot Budget (₹ INR)
                  </label>
                  <input
                    type="number"
                    step="10000"
                    placeholder="e.g. 4400000"
                    value={formData.price_range_min}
                    onChange={(e) => setFormData({ ...formData, price_range_min: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 text-sm focus:ring-2 focus:ring-emerald-700 focus:outline-hidden"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1">
                    Max Plot Budget (₹ INR)
                  </label>
                  <input
                    type="number"
                    step="10000"
                    placeholder="e.g. 8800000"
                    value={formData.price_range_max}
                    onChange={(e) => setFormData({ ...formData, price_range_max: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 text-sm focus:ring-2 focus:ring-emerald-700 focus:outline-hidden"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-stone-700 mb-1">
                    Publishing Status
                  </label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 text-sm focus:ring-2 focus:ring-emerald-700 focus:outline-hidden bg-white"
                  >
                    <option value="ACTIVE">ACTIVE — Published to Client Property Discovery</option>
                    <option value="DRAFT">DRAFT — In Progress (Private Admin only)</option>
                    <option value="VERIFIED">VERIFIED — Fully Audited & Legal Clearance</option>
                  </select>
                </div>
              </div>
            </div>
          )}

          {/* Modal Footer */}
          <div className="pt-4 border-t border-stone-200 flex items-center justify-between">
            <span className="text-xs text-stone-500">
              {activeTab === 'DETAILS' && 'Step 1 of 4'}
              {activeTab === 'LOCATION' && 'Step 2 of 4'}
              {activeTab === 'LEGAL' && 'Step 3 of 4'}
              {activeTab === 'PRICING' && 'Step 4 of 4'}
            </span>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-xl text-stone-600 hover:bg-stone-100 text-xs font-bold transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="px-6 py-2.5 rounded-xl bg-emerald-800 hover:bg-emerald-900 text-white text-xs font-bold transition-all shadow-xs flex items-center gap-2 disabled:opacity-50"
              >
                {isSubmitting ? (
                  <span>Saving...</span>
                ) : (
                  <>
                    <CheckCircle2 className="w-4 h-4 text-emerald-300" />
                    <span>{isEdit ? 'Update Venture Record' : 'Register Venture'}</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
