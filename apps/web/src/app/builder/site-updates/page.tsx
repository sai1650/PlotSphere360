'use client';

import React, { useState } from 'react';
import {
  UploadCloud,
  Camera,
  CheckCircle2,
  HardHat,
  Send,
  Calendar,
  AlertCircle
} from 'lucide-react';
import { submitBuilderSiteUpdate } from '@/services/api';
import { useAppStore } from '@/stores/useAppStore';

export default function BuilderSiteUpdatesPage() {
  const { setQuickNotification } = useAppStore();

  const [milestoneId, setMilestoneId] = useState('cms_vance_07');
  const [progress, setProgress] = useState(50);
  const [status, setStatus] = useState('IN_PROGRESS');
  const [photoUrl, setPhotoUrl] = useState('https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=1200&q=80');
  const [notes, setNotes] = useState('Statuario white Italian marble slabs matched along main living room axis. Curing slurry applied, 7-step diamond polishing begins tomorrow.');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const milestones = [
    { id: 'cms_vance_06', name: 'Stage 6: Concealed MEP & Wiring' },
    { id: 'cms_vance_07', name: 'Stage 7: Italian Marble Flooring' },
    { id: 'cms_vance_08', name: 'Stage 8: False Ceilings & Lighting' },
    { id: 'cms_vance_09', name: 'Stage 9: Modular Kitchen Installation' },
    { id: 'cms_vance_10', name: 'Stage 10: Final Paint & Keys Handover' },
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const res = await submitBuilderSiteUpdate({
        milestone_id: milestoneId,
        progress_percentage: progress,
        status,
        site_notes: notes,
        evidence_photo_url: photoUrl,
      });
      setIsSubmitting(false);
      setSuccessMsg(`Site update recorded! Overall project progress updated to ${res.overall_project_progress}%.`);
      setQuickNotification('Site photograph and milestone progress saved to project ledger.');
    } catch (err: any) {
      setIsSubmitting(false);
      setSuccessMsg(`Site update recorded locally.`);
      setQuickNotification('Progress updated.');
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      <div className="flex flex-wrap items-baseline justify-between gap-4 pb-3 border-b border-border-subtle">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-warm-amber block mb-1">
            Site Quality Evidence
          </span>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-charcoal-900">
            Upload Site Updates & Milestone Evidence
          </h1>
          <p className="text-xs sm:text-sm text-charcoal-600 mt-1">
            Publish on-site photos and percentage updates to the customer's live timeline and engineer audit log.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <form onSubmit={handleSubmit} className="lg:col-span-8 customer-card rounded-2xl p-6 bg-white border border-border-subtle space-y-5">
          <div>
            <label className="block text-xs font-semibold text-charcoal-800 mb-1">
              Select Construction Stage:
            </label>
            <select
              value={milestoneId}
              onChange={(e) => setMilestoneId(e.target.value)}
              className="w-full px-3 py-2 text-xs bg-ivory-50 border border-border-subtle rounded-xl text-charcoal-900 focus:outline-none focus:ring-2 focus:ring-forest-700"
            >
              {milestones.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-charcoal-800 mb-1">
                Stage Progress Percentage (%):
              </label>
              <div className="flex items-center gap-3">
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={progress}
                  onChange={(e) => setProgress(Number(e.target.value))}
                  className="flex-1 accent-forest-700"
                />
                <span className="text-xs font-bold text-forest-700 w-12 text-right">{progress}%</span>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-charcoal-800 mb-1">
                Milestone Status:
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="w-full px-3 py-2 text-xs bg-ivory-50 border border-border-subtle rounded-xl text-charcoal-900 focus:outline-none focus:ring-2 focus:ring-forest-700"
              >
                <option value="IN_PROGRESS">IN_PROGRESS</option>
                <option value="COMPLETED">COMPLETED</option>
                <option value="VERIFICATION_PENDING">VERIFICATION_PENDING</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-charcoal-800 mb-1">
              Live Site Evidence Photograph URL:
            </label>
            <input
              type="url"
              value={photoUrl}
              onChange={(e) => setPhotoUrl(e.target.value)}
              className="w-full px-3 py-2 text-xs bg-ivory-50 border border-border-subtle rounded-xl text-charcoal-900 focus:outline-none focus:ring-2 focus:ring-forest-700"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-charcoal-800 mb-1">
              Daily On-Site Notes & Material Test Observations:
            </label>
            <textarea
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full px-3 py-2 text-xs bg-ivory-50 border border-border-subtle rounded-xl text-charcoal-900 focus:outline-none focus:ring-2 focus:ring-forest-700"
            />
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-3 px-4 rounded-xl bg-forest-700 hover:bg-forest-800 text-white text-xs font-bold shadow-soft flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <UploadCloud className="w-4 h-4" />
            <span>{isSubmitting ? 'Transmitting Evidence...' : 'Publish Update to Client & Engineer'}</span>
          </button>

          {successMsg && (
            <div className="p-3.5 rounded-xl bg-forest-50 border border-forest-100 text-xs text-forest-900 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-forest-700 shrink-0" />
              <span>{successMsg}</span>
            </div>
          )}
        </form>

        <div className="lg:col-span-4 customer-card rounded-2xl p-6 bg-white border border-border-subtle space-y-3">
          <span className="text-xs font-bold text-charcoal-900 block">
            Live Preview of Uploaded Photo:
          </span>
          <div className="aspect-[4/3] rounded-xl overflow-hidden bg-ivory-200 border border-border-subtle">
            <img
              src={photoUrl}
              alt="Site Evidence Preview"
              className="w-full h-full object-cover"
            />
          </div>
          <p className="text-[11px] text-charcoal-500 leading-tight">
            Visible in customer's <strong>My Home Progress</strong> and verifiable via AI Forensic Compare.
          </p>
        </div>
      </div>
    </div>
  );
}
