'use client';

import React, { useState, useEffect } from 'react';
import { 
  Camera, 
  Upload, 
  ShieldCheck, 
  AlertTriangle, 
  Trash2, 
  Check, 
  Plus, 
  Layers, 
  Compass, 
  CheckCircle2, 
  FileCheck,
  RefreshCw,
  X
} from 'lucide-react';
import { 
  getAdminVentureMedia, 
  uploadAdminVentureMedia, 
  verifyAdminVentureMedia, 
  deleteAdminVentureMedia,
  ApiVentureMedia 
} from '@/services/api';

interface Props {
  ventureId?: string;
  onClose?: () => void;
}

export function VentureMediaManager({ ventureId, onClose }: Props = {}) {
  const [selectedVentureId, setSelectedVentureId] = useState<string>(ventureId || 'vnt_celestial_greens');
  const [mediaList, setMediaList] = useState<ApiVentureMedia[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [showUploadModal, setShowUploadModal] = useState<boolean>(false);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [actionNotice, setActionNotice] = useState<string | null>(null);

  // Form State
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('ENTRANCE');
  const [mediaType, setMediaType] = useState<'STANDARD_IMAGE' | 'PANORAMA_360'>('STANDARD_IMAGE');
  const [plotId, setPlotId] = useState('');
  const [capturedDate, setCapturedDate] = useState('2026-11-20');
  const [latitude, setLatitude] = useState('17.4326');
  const [longitude, setLongitude] = useState('78.1874');
  const [verificationStatus, setVerificationStatus] = useState<'VERIFIED' | 'REPRESENTATIVE'>('VERIFIED');
  const [source, setSource] = useState('Admin Authorized On-Site Verification');
  const [description, setDescription] = useState('');
  const [mediaUrlInput, setMediaUrlInput] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const loadMedia = async () => {
    setLoading(true);
    try {
      const data = await getAdminVentureMedia(selectedVentureId);
      setMediaList(data);
    } catch (err: any) {
      console.warn('Admin media load fallback:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMedia();
  }, [selectedVentureId]);

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const formData = new FormData();
      formData.append('title', title);
      formData.append('category', category);
      formData.append('media_type', mediaType);
      if (plotId) {
        formData.append('plot_id', plotId);
      }
      if (capturedDate) {
        formData.append('captured_date', capturedDate);
      }
      if (latitude) {
        formData.append('latitude', latitude);
      }
      if (longitude) {
        formData.append('longitude', longitude);
      }
      formData.append('verification_status', verificationStatus);
      formData.append('source', source);
      formData.append('description', description);
      formData.append('is_published', 'true');
      if (selectedFile) {
        formData.append('file', selectedFile);
      }
      if (mediaUrlInput) {
        formData.append('media_url_input', mediaUrlInput);
      }

      await uploadAdminVentureMedia(selectedVentureId, formData);
      setActionNotice(`Successfully added "${title}" to venture media repository!`);
      setShowUploadModal(false);
      // Reset form
      setTitle('');
      setDescription('');
      setPlotId('');
      setMediaType('STANDARD_IMAGE');
      setMediaUrlInput('');
      setSelectedFile(null);
      await loadMedia();
    } catch (err: any) {
      setActionNotice(`Upload note: ${err.message}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleToggleVerification = async (media: ApiVentureMedia) => {
    const nextStatus = media.verification_status === 'VERIFIED' ? 'REPRESENTATIVE' : 'VERIFIED';
    try {
      await verifyAdminVentureMedia(media.id, {
        verification_status: nextStatus,
        is_published: media.is_published
      });
      setActionNotice(`Status updated to ${nextStatus} for "${media.title}".`);
      await loadMedia();
    } catch (err: any) {
      setActionNotice(`Failed to update status: ${err.message}`);
    }
  };

  const handleDelete = async (mediaId: string, mediaTitle: string) => {
    if (!confirm(`Are you sure you want to delete "${mediaTitle}"?`)) return;
    try {
      await deleteAdminVentureMedia(mediaId);
      setActionNotice(`Media item "${mediaTitle}" deleted.`);
      await loadMedia();
    } catch (err: any) {
      setActionNotice(`Failed to delete: ${err.message}`);
    }
  };

  return (
    <div className="customer-card rounded-3xl p-6 sm:p-8 bg-white border border-border-subtle shadow-soft space-y-6">
      {/* Header and Controls */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-border-subtle">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-forest-700 text-white text-[10px] font-bold uppercase tracking-wider">
              <Camera className="w-3.5 h-3.5" />
              <span>Admin Media Curation</span>
            </span>
            <span className="text-xs text-charcoal-500">Legal Verification Oversight</span>
          </div>
          <h3 className="font-serif text-xl sm:text-2xl font-bold text-charcoal-900">
            Venture Photos & Architectural Assets
          </h3>
          <p className="text-xs text-charcoal-600">
            Upload and audit drone photography, monumental entrance photos, and approved statutory layouts.
          </p>
        </div>

        <div className="flex items-center gap-3">
          {/* Venture Selector Dropdown */}
          <select
            value={selectedVentureId}
            onChange={(e) => setSelectedVentureId(e.target.value)}
            className="px-3.5 py-2 rounded-xl border border-border-subtle bg-white text-xs font-semibold text-charcoal-800 focus:outline-forest-700 shadow-xs"
          >
            <option value="vnt_celestial_greens">Aura Celestial Greens (Mokila)</option>
            <option value="vnt_monarch_reserve">The Monarch Reserve Estates (Shamshabad)</option>
          </select>

          <button
            onClick={() => setShowUploadModal(true)}
            className="px-4 py-2 rounded-xl bg-forest-700 hover:bg-forest-800 text-white text-xs font-bold shadow-soft flex items-center gap-1.5 transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>Upload Photo</span>
          </button>

          {onClose && (
            <button
              onClick={onClose}
              className="p-2 rounded-xl text-stone-400 hover:text-stone-700 hover:bg-stone-100 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>
      </div>

      {actionNotice && (
        <div className="p-3 rounded-xl bg-forest-50 border border-forest-100 text-xs text-forest-800 flex items-center justify-between">
          <span>{actionNotice}</span>
          <button onClick={() => setActionNotice(null)} className="text-forest-700 font-bold ml-2">×</button>
        </div>
      )}

      {/* Media Cards Grid */}
      {mediaList.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {mediaList.map((m) => (
            <div
              key={m.id}
              className="rounded-2xl overflow-hidden border border-border-subtle bg-white hover:shadow-medium transition-all flex flex-col justify-between"
            >
              <div className="relative aspect-[16/10] bg-ivory-200 overflow-hidden">
                <img
                  src={m.media_url}
                  alt={m.title}
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = '/ventures/common/placeholder-representative.png';
                  }}
                  className="w-full h-full object-cover"
                />
                <div className="absolute top-2.5 left-2.5">
                  <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                    m.verification_status === 'VERIFIED'
                      ? 'bg-forest-800 text-white'
                      : 'bg-amber-700 text-white'
                  }`}>
                    {m.verification_status === 'VERIFIED' ? '✓ Verified Site Photo' : 'Representative Concept'}
                  </span>
                </div>

                <div className="absolute top-2.5 right-2.5 flex items-center gap-1">
                  {m.media_type === 'PANORAMA_360' && (
                    <span className="px-2 py-0.5 rounded bg-emerald-600 text-white text-[10px] font-bold flex items-center gap-1 shadow-xs">
                      <Compass className="w-3 h-3 animate-spin-slow" />
                      360° Pano
                    </span>
                  )}
                  <span className="px-2 py-0.5 rounded bg-black/60 text-white text-[10px] font-mono">
                    {m.category}
                  </span>
                </div>
              </div>

              <div className="p-4 space-y-2 flex-1 flex flex-col justify-between">
                <div>
                  <h4 className="font-serif font-bold text-sm text-charcoal-900 line-clamp-1">{m.title}</h4>
                  <p className="text-[11px] text-charcoal-600 line-clamp-2 mt-0.5">{m.description || 'Verified site asset'}</p>
                </div>

                <div className="pt-2 border-t border-border-subtle space-y-2 text-[11px]">
                  <div className="text-charcoal-500 truncate">Source: <strong>{m.source || 'Authorized Admin'}</strong></div>
                  
                  <div className="flex items-center justify-between gap-2 pt-1">
                    <button
                      onClick={() => handleToggleVerification(m)}
                      className={`px-2.5 py-1 rounded-lg text-[10px] font-bold border transition-colors ${
                        m.verification_status === 'VERIFIED'
                          ? 'border-amber-300 bg-amber-50 text-amber-800 hover:bg-amber-100'
                          : 'border-forest-300 bg-forest-50 text-forest-800 hover:bg-forest-100'
                      }`}
                    >
                      {m.verification_status === 'VERIFIED' ? 'Mark Representative' : 'Mark Verified'}
                    </button>

                    <button
                      onClick={() => handleDelete(m.id, m.title)}
                      className="p-1 rounded-lg hover:bg-red-50 text-red-600"
                      title="Delete Photo"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="p-8 text-center text-charcoal-500 border border-dashed border-border-subtle rounded-2xl">
          {loading ? 'Loading venture media repository...' : 'No media items found for this venture. Click "Upload Photo" to add on-site images.'}
        </div>
      )}

      {/* Upload Modal */}
      {showUploadModal && (
        <div className="fixed inset-0 z-50 bg-charcoal-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-elevated border border-border-subtle animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between pb-3 border-b border-border-subtle mb-4">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-forest-100 text-forest-700 flex items-center justify-center">
                  <Upload className="w-4 h-4" />
                </div>
                <h3 className="font-serif text-xl font-bold text-charcoal-900">Upload Venture Media</h3>
              </div>
              <button onClick={() => setShowUploadModal(false)} className="text-charcoal-400 hover:text-charcoal-700">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleUpload} className="space-y-4 text-xs">
              <div>
                <label className="font-semibold text-charcoal-800 block mb-1">Asset Title</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Grand Entrance Gatehouse & Boom Barriers"
                  className="w-full p-2.5 border border-border-subtle rounded-xl"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-charcoal-800 block mb-1">Media Format</label>
                  <select
                    value={mediaType}
                    onChange={(e) => setMediaType(e.target.value as any)}
                    className="w-full p-2.5 border border-border-subtle rounded-xl bg-white font-medium"
                  >
                    <option value="STANDARD_IMAGE">Standard 2D Photo</option>
                    <option value="PANORAMA_360">360° Spherical Panorama</option>
                  </select>
                </div>

                <div>
                  <label className="font-semibold text-charcoal-800 block mb-1">Category</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full p-2.5 border border-border-subtle rounded-xl bg-white"
                  >
                    <option value="ENTRANCE">Entrance & Gates</option>
                    <option value="DRONE_AERIAL">Drone Aerial 4K</option>
                    <option value="ROADS_INFRA">Boulevards & Infrastructure</option>
                    <option value="LAYOUT_PLAN">Approved Layout Plan</option>
                    <option value="SITE_PROGRESS">Site Progress & Civil Works</option>
                    <option value="PLOT_SPECIFIC">Individual Surveyed Plot</option>
                  </select>
                </div>
              </div>

              {(category === 'PLOT_SPECIFIC' || mediaType === 'PANORAMA_360') && (
                <div className="space-y-3 p-3 rounded-2xl bg-forest-50/60 border border-forest-200/60">
                  <div>
                    <label className="font-semibold text-charcoal-800 block mb-1">
                      Plot ID / Demarcated Number (Optional)
                    </label>
                    <input
                      type="text"
                      value={plotId}
                      onChange={(e) => setPlotId(e.target.value)}
                      placeholder="e.g. plt_cg_42 or 42"
                      className="w-full p-2.5 border border-border-subtle rounded-xl font-mono bg-white"
                    />
                  </div>

                  <div className="grid grid-cols-3 gap-2">
                    <div>
                      <label className="font-semibold text-charcoal-800 block mb-1">Capture Date</label>
                      <input
                        type="date"
                        value={capturedDate}
                        onChange={(e) => setCapturedDate(e.target.value)}
                        className="w-full p-2 border border-border-subtle rounded-xl bg-white"
                      />
                    </div>
                    <div>
                      <label className="font-semibold text-charcoal-800 block mb-1">Latitude (°N)</label>
                      <input
                        type="text"
                        value={latitude}
                        onChange={(e) => setLatitude(e.target.value)}
                        placeholder="17.4326"
                        className="w-full p-2 border border-border-subtle rounded-xl font-mono bg-white"
                      />
                    </div>
                    <div>
                      <label className="font-semibold text-charcoal-800 block mb-1">Longitude (°E)</label>
                      <input
                        type="text"
                        value={longitude}
                        onChange={(e) => setLongitude(e.target.value)}
                        placeholder="78.1874"
                        className="w-full p-2 border border-border-subtle rounded-xl font-mono bg-white"
                      />
                    </div>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-charcoal-800 block mb-1">Verification Status</label>
                  <select
                    value={verificationStatus}
                    onChange={(e) => setVerificationStatus(e.target.value as any)}
                    className="w-full p-2.5 border border-border-subtle rounded-xl bg-white"
                  >
                    <option value="VERIFIED">✓ Verified On-Site Photo</option>
                    <option value="REPRESENTATIVE">Representative Concept Only</option>
                  </select>
                </div>

                <div>
                  <label className="font-semibold text-charcoal-800 block mb-1">Source / Inspection Entity</label>
                  <input
                    type="text"
                    required
                    value={source}
                    onChange={(e) => setSource(e.target.value)}
                    placeholder="e.g. PlotSphere Drone Team"
                    className="w-full p-2.5 border border-border-subtle rounded-xl"
                  />
                </div>
              </div>

              <div>
                <label className="font-semibold text-charcoal-800 block mb-1">Photo Description / Milestone Note</label>
                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Details about infrastructure completion, material testing, or gatehouse security..."
                  className="w-full p-2.5 border border-border-subtle rounded-xl"
                />
              </div>

              <div className="p-3 rounded-2xl bg-ivory-50 border border-border-subtle space-y-2">
                <span className="font-bold text-charcoal-900 block">Select Image File</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
                  className="w-full text-xs text-charcoal-700 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-forest-100 file:text-forest-800 hover:file:bg-forest-200"
                />
                <span className="text-[10px] text-charcoal-500 block">
                  Or enter relative asset URL:
                </span>
                <input
                  type="text"
                  value={mediaUrlInput}
                  onChange={(e) => setMediaUrlInput(e.target.value)}
                  placeholder="/ventures/celestial-greens/entrance.png"
                  className="w-full p-2 border border-border-subtle rounded-xl font-mono text-[11px]"
                />
              </div>

              <div className="flex items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowUploadModal(false)}
                  className="flex-1 py-2.5 rounded-xl border border-border-subtle text-charcoal-700 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex-1 py-2.5 rounded-xl bg-forest-700 hover:bg-forest-800 text-white font-bold shadow-soft"
                >
                  {isSubmitting ? 'Uploading...' : 'Save & Publish Asset'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
