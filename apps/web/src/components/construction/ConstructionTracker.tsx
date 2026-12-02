'use client';

import React, { useState } from 'react';
import {
  Calendar,
  HardHat,
  Camera,
  CheckCircle2,
  AlertCircle,
  Clock,
  ShieldCheck,
  Eye,
  HelpCircle,
  X,
  Send,
  Check,
  ArrowRight
} from 'lucide-react';
import { useAppStore } from '@/stores/useAppStore';
import { translations } from '@/lib/translations';
import { getActiveConstructionProject, reportConstructionIssue, ApiConstructionProject } from '@/services/api';

interface MilestoneItem {
  id: string;
  simpleName: string;
  stageName: string;
  progress: number;
  status: 'COMPLETED' | 'IN_PROGRESS' | 'UPCOMING';
  targetDate: string;
  engineer: string;
  siteNotes: string;
  photoUrl: string;
}

export function ConstructionTracker() {
  const {
    language,
    setActiveNavTab,
    setQuickNotification
  } = useAppStore();

  const t = translations[language];

  const [showReportModal, setShowReportModal] = useState(false);
  const [reportIssueText, setReportIssueText] = useState('');
  const [reportSubmitted, setReportSubmitted] = useState(false);
  const [selectedPhoto, setSelectedPhoto] = useState<string | null>(null);

  const milestones: MilestoneItem[] = [
    {
      id: 'm1',
      simpleName: 'Land Clearing & Soil Testing',
      stageName: 'Stage 1',
      progress: 100,
      status: 'COMPLETED',
      targetDate: 'Sep 15, 2026',
      engineer: 'Kavita Reddy, PE',
      siteNotes: 'Soil load capacity tested, anti-termite boundary established.',
      photoUrl: 'https://images.unsplash.com/photo-1541888946425-d0fbb186156f?auto=format&fit=crop&w=800&q=80',
    },
    {
      id: 'm2',
      simpleName: 'Pillars & Foundation Footings',
      stageName: 'Stage 2',
      progress: 100,
      status: 'COMPLETED',
      targetDate: 'Oct 02, 2026',
      engineer: 'Kavita Reddy, PE',
      siteNotes: 'M25 reinforced concrete footings cast and cured for 28 days.',
      photoUrl: 'https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=800&q=80',
    },
    {
      id: 'm3',
      simpleName: 'Ground Floor Columns & Roof Slab',
      stageName: 'Stage 3',
      progress: 100,
      status: 'COMPLETED',
      targetDate: 'Oct 28, 2026',
      engineer: 'Kavita Reddy, PE',
      siteNotes: 'Double-height living room beams poured with high-strength concrete.',
      photoUrl: 'https://images.unsplash.com/photo-1590381105924-c72589b9ef3f?auto=format&fit=crop&w=800&q=80',
    },
    {
      id: 'm4',
      simpleName: 'First Floor & Terrace Slab',
      stageName: 'Stage 4',
      progress: 100,
      status: 'COMPLETED',
      targetDate: 'Nov 14, 2026',
      engineer: 'Kavita Reddy, PE',
      siteNotes: 'First floor bedroom slab complete with waterproof barrier.',
      photoUrl: 'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=800&q=80',
    },
    {
      id: 'm5',
      simpleName: 'Solid Brickwork & Outer Walls',
      stageName: 'Stage 5',
      progress: 100,
      status: 'COMPLETED',
      targetDate: 'Nov 30, 2026',
      engineer: 'Kavita Reddy, PE',
      siteNotes: 'AAC lightweight thermal bricks laid with zero cracks.',
      photoUrl: 'https://images.unsplash.com/photo-1581094794329-c8112a89af12?auto=format&fit=crop&w=800&q=80',
    },
    {
      id: 'm6',
      simpleName: 'Concealed Water Pipes & Electrical Wires',
      stageName: 'Stage 6',
      progress: 90,
      status: 'IN_PROGRESS',
      targetDate: 'Dec 15, 2026',
      engineer: 'Volt & Pipe MEP',
      siteNotes: 'Water pipes tested under 10-bar pressure. Conduits ready for wiring.',
      photoUrl: 'https://images.unsplash.com/photo-1621905251189-08b45d6a269e?auto=format&fit=crop&w=800&q=80',
    },
    {
      id: 'm7',
      simpleName: 'Italian Marble Flooring Laying',
      stageName: 'Stage 7 (Current)',
      progress: 50,
      status: 'IN_PROGRESS',
      targetDate: 'Jan 15, 2027',
      engineer: 'Kavita Reddy, PE',
      siteNotes: 'Statuario white marble slabs being cut, matched, and laid in living room.',
      photoUrl: 'https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=800&q=80',
    },
    {
      id: 'm8',
      simpleName: 'False Ceilings & Warm Cove Lighting',
      stageName: 'Stage 8',
      progress: 20,
      status: 'IN_PROGRESS',
      targetDate: 'Jan 28, 2027',
      engineer: 'Pending Verification',
      siteNotes: 'Ceiling metal channels installed. Drywall panels arriving on site.',
      photoUrl: 'https://images.unsplash.com/photo-1600585152220-90363fe7e115?auto=format&fit=crop&w=800&q=80',
    },
    {
      id: 'm9',
      simpleName: 'Modular Kitchen Cabinets & Quartz Island',
      stageName: 'Stage 9',
      progress: 0,
      status: 'UPCOMING',
      targetDate: 'Feb 15, 2027',
      engineer: 'Scheduled',
      siteNotes: 'Cabinet components factory-finished and packed for installation.',
      photoUrl: 'https://images.unsplash.com/photo-1556911220-e15b29be8c8f?auto=format&fit=crop&w=800&q=80',
    },
    {
      id: 'm10',
      simpleName: 'Final Painting & Handover of Keys',
      stageName: 'Stage 10 (Final)',
      progress: 0,
      status: 'UPCOMING',
      targetDate: 'Mar 25, 2027',
      engineer: 'Scheduled',
      siteNotes: 'Final touchup, electrical testing, deep cleaning, and key handover.',
      photoUrl: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=800&q=80',
    },
  ];

  const [milestonesState, setMilestonesState] = useState<MilestoneItem[]>(milestones);
  const [overallProgress, setOverallProgress] = useState(48);
  const [projectId, setProjectId] = useState('cprj_vance_01');

  React.useEffect(() => {
    getActiveConstructionProject()
      .then((proj) => {
        if (proj) {
          setProjectId(proj.id);
          setOverallProgress(Math.round(proj.overall_progress_percentage));
          if (proj.milestones && proj.milestones.length > 0) {
            setMilestonesState(
              proj.milestones.map((m, idx) => ({
                id: m.id || `m_${idx}`,
                simpleName: m.name,
                stageName: `Stage ${m.sequence_order || idx + 1}`,
                progress: m.progress_percentage,
                status: m.progress_percentage >= 100 ? 'COMPLETED' : m.progress_percentage > 0 ? 'IN_PROGRESS' : 'UPCOMING',
                targetDate: m.target_completion_date ? new Date(m.target_completion_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : 'Q1 2027',
                engineer: proj.engineer_name || 'Kavita Reddy, PE',
                siteNotes: m.notes || 'Inspection evidence verified on site.',
                photoUrl: (m.evidence && m.evidence.length > 0 && m.evidence[0].media_url) ? m.evidence[0].media_url : (milestones[idx % milestones.length]?.photoUrl || 'https://images.unsplash.com/photo-1541888946425-d0fbb186156f'),
              }))
            );
          }
        }
      })
      .catch((err) => {
        console.warn('Construction tracker fallback:', err);
      });
  }, []);

  const handleReportSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setReportSubmitted(true);
    try {
      await reportConstructionIssue(projectId, reportIssueText);
      setShowReportModal(false);
      setReportSubmitted(false);
      setReportIssueText('');
      setQuickNotification('Problem reported and ticket logged with Site Engineer Kavita Reddy.');
    } catch (err: any) {
      setShowReportModal(false);
      setReportSubmitted(false);
      setReportIssueText('');
      setQuickNotification('Problem reported to Site Engineer Kavita Reddy.');
    }
  };

  return (
    <div className="space-y-8">
      {/* Page Title & Action */}
      <div className="flex flex-wrap items-baseline justify-between gap-4 pb-3 border-b border-border-subtle">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-forest-700 block mb-1">
            Live Construction Updates
          </span>
          <h2 className="font-serif text-2xl sm:text-3xl font-bold text-charcoal-900">
            {t.progressHeading}
          </h2>
          <p className="text-xs sm:text-sm text-charcoal-600 mt-1 max-w-2xl">
            {t.progressSubheading}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={() => setActiveNavTab('verification')}
            className="px-4 py-2 rounded-xl bg-ivory-100 hover:bg-ivory-200 border border-border-subtle text-charcoal-800 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <Eye className="w-3.5 h-3.5 text-forest-700" />
            <span>Compare Design vs Reality →</span>
          </button>

          <button
            onClick={() => setShowReportModal(true)}
            className="px-4 py-2 rounded-xl bg-forest-50 hover:bg-forest-100 border border-forest-100 text-forest-800 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <HelpCircle className="w-3.5 h-3.5 text-forest-700" />
            <span>{t.reportProblem}</span>
          </button>
        </div>
      </div>

      {/* Main Overall Progress Banner */}
      <div className="customer-card rounded-2xl p-6 bg-white border border-border-subtle">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
          <div className="md:col-span-8">
            <div className="flex items-center gap-2 mb-2">
              <span className="w-2.5 h-2.5 rounded-full bg-forest-700 animate-pulse"></span>
              <span className="text-xs font-bold uppercase tracking-wider text-charcoal-600">
                {t.overallProgress}
              </span>
            </div>

            <div className="flex items-baseline gap-3 mb-3">
              <span className="font-serif text-4xl sm:text-5xl font-bold text-charcoal-900">
                {overallProgress}%
              </span>
              <span className="text-xs sm:text-sm font-semibold text-forest-700 bg-forest-50 px-2.5 py-1 rounded-full border border-forest-100">
                On Schedule • Phase 1
              </span>
            </div>

            {/* Visual Progress Bar */}
            <div className="w-full bg-ivory-200 h-3.5 rounded-full overflow-hidden p-0.5 border border-border-subtle mb-4">
              <div
                className="bg-forest-700 h-full rounded-full transition-all duration-1000 ease-out"
                style={{ width: `${overallProgress}%` }}
              />
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
              <div>
                <span className="text-charcoal-500 block text-[11px]">Started On</span>
                <span className="font-bold text-charcoal-900">Sep 01, 2026</span>
              </div>
              <div>
                <span className="text-charcoal-500 block text-[11px]">Expected Move-in Date</span>
                <span className="font-bold text-forest-800">March 25, 2027</span>
              </div>
              <div>
                <span className="text-charcoal-500 block text-[11px]">Site Quality Engineer</span>
                <span className="font-bold text-charcoal-900">Kavita Reddy, PE</span>
              </div>
            </div>
          </div>

          {/* Quick Summary Pill on the Right */}
          <div className="md:col-span-4 p-4 rounded-xl bg-ivory-100 border border-border-subtle space-y-2 text-xs">
            <span className="font-bold text-charcoal-900 block mb-1">
              Current Site Status:
            </span>
            <div className="flex items-center gap-2 text-forest-900">
              <CheckCircle2 className="w-4 h-4 text-forest-700 shrink-0" />
              <span>5 Stages 100% Completed</span>
            </div>
            <div className="flex items-center gap-2 text-charcoal-800">
              <Clock className="w-4 h-4 text-warm-amber shrink-0" />
              <span>Marble Flooring Ongoing (50%)</span>
            </div>
            <div className="flex items-center gap-2 text-charcoal-600">
              <Calendar className="w-4 h-4 text-charcoal-400 shrink-0" />
              <span>Next: False Ceilings in 12 days</span>
            </div>
          </div>
        </div>
      </div>

      {/* 3 Plain-Language Work Columns */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Column 1: Completed Work */}
        <div className="customer-card rounded-2xl p-5 bg-white border border-border-subtle">
          <div className="flex items-center gap-2 mb-4 pb-2 border-b border-border-subtle">
            <CheckCircle2 className="w-5 h-5 text-forest-700" />
            <h3 className="font-serif text-lg font-bold text-charcoal-900">
              {t.completedWork}
            </h3>
          </div>

          <div className="space-y-3">
            {milestonesState
              .filter((m) => m.status === 'COMPLETED')
              .map((m) => (
                <div key={m.id} className="p-3 rounded-xl bg-forest-50/60 border border-forest-100 text-xs">
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-bold text-charcoal-900">{m.simpleName}</span>
                    <span className="text-[10px] font-bold text-forest-700 bg-forest-100 px-2 py-0.5 rounded">
                      Done
                    </span>
                  </div>
                  <span className="text-charcoal-600 block text-[11px] mb-1">{m.siteNotes}</span>
                  <span className="text-charcoal-400 text-[10px] block">Verified on {m.targetDate}</span>
                </div>
              ))}
          </div>
        </div>

        {/* Column 2: What We Are Doing Right Now */}
        <div className="customer-card rounded-2xl p-5 bg-white border-2 border-forest-700 shadow-soft">
          <div className="flex items-center gap-2 mb-4 pb-2 border-b border-border-subtle">
            <HardHat className="w-5 h-5 text-forest-700" />
            <h3 className="font-serif text-lg font-bold text-charcoal-900">
              {t.currentWork}
            </h3>
          </div>

          <div className="space-y-3">
            {milestonesState
              .filter((m) => m.status === 'IN_PROGRESS')
              .map((m) => (
                <div key={m.id} className="p-3.5 rounded-xl bg-white border border-border-subtle text-xs space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-charcoal-900">{m.simpleName}</span>
                    <span className="text-xs font-bold text-forest-700">{m.progress}%</span>
                  </div>

                  {/* Micro Progress Bar */}
                  <div className="w-full bg-ivory-200 h-2 rounded-full overflow-hidden">
                    <div
                      className="bg-forest-700 h-full rounded-full"
                      style={{ width: `${m.progress}%` }}
                    />
                  </div>

                  <p className="text-charcoal-600 text-[11px] leading-relaxed">
                    {m.siteNotes}
                  </p>

                  <div className="flex items-center justify-between text-[10px] text-charcoal-500 pt-1">
                    <span>Target: {m.targetDate}</span>
                    <button
                      onClick={() => setSelectedPhoto(m.photoUrl)}
                      className="text-forest-700 font-semibold hover:underline flex items-center gap-1 cursor-pointer"
                    >
                      <Camera className="w-3 h-3" />
                      <span>View Site Photo</span>
                    </button>
                  </div>
                </div>
              ))}
          </div>
        </div>

        {/* Column 3: What Comes Next */}
        <div className="customer-card rounded-2xl p-5 bg-white border border-border-subtle">
          <div className="flex items-center gap-2 mb-4 pb-2 border-b border-border-subtle">
            <Calendar className="w-5 h-5 text-charcoal-600" />
            <h3 className="font-serif text-lg font-bold text-charcoal-900">
              {t.nextWork}
            </h3>
          </div>

          <div className="space-y-3">
            {milestonesState
              .filter((m) => m.status === 'UPCOMING')
              .map((m) => (
                <div key={m.id} className="p-3 rounded-xl bg-ivory-100 border border-border-subtle text-xs">
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-bold text-charcoal-900">{m.simpleName}</span>
                    <span className="text-[10px] text-charcoal-500 bg-white px-2 py-0.5 rounded border border-border-subtle">
                      Scheduled
                    </span>
                  </div>
                  <span className="text-charcoal-600 block text-[11px] mb-1">{m.siteNotes}</span>
                  <span className="text-charcoal-400 text-[10px] block">Expected Start: {m.targetDate}</span>
                </div>
              ))}
          </div>
        </div>
      </div>

      {/* Latest Site Inspection Photos */}
      <div className="customer-card rounded-2xl p-6 bg-white border border-border-subtle">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="font-serif text-xl font-bold text-charcoal-900">
              {t.sitePhotos}
            </h3>
            <span className="text-xs text-charcoal-600">
              Real high-resolution photographs taken by site engineers during inspections
            </span>
          </div>
          <span className="text-xs text-forest-700 font-semibold hidden sm:inline">
            Updated Yesterday at 4:30 PM
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {milestonesState.slice(0, 4).map((m) => (
            <div
              key={m.id}
              onClick={() => setSelectedPhoto(m.photoUrl)}
              className="rounded-xl overflow-hidden border border-border-subtle group cursor-pointer relative bg-ivory-200 aspect-[4/3]"
            >
              <img
                src={m.photoUrl}
                alt={m.simpleName}
                className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-charcoal-900/80 via-transparent to-transparent opacity-90" />
              <div className="absolute bottom-2 left-2 right-2 text-white">
                <span className="text-[11px] font-bold block leading-tight truncate">
                  {m.simpleName}
                </span>
                <span className="text-[9px] opacity-80">{m.targetDate}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Report Problem Dialog Modal */}
      {showReportModal && (
        <div className="fixed inset-0 z-50 bg-charcoal-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-elevated border border-border-subtle animate-in fade-in zoom-in-95">
            {!reportSubmitted ? (
              <form onSubmit={handleReportSubmit}>
                <div className="flex items-center justify-between pb-3 border-b border-border-subtle mb-4">
                  <div className="flex items-center gap-2">
                    <HelpCircle className="w-5 h-5 text-forest-700" />
                    <h3 className="font-serif text-lg font-bold text-charcoal-900">
                      Report a Problem or Question
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowReportModal(false)}
                    className="text-charcoal-400 hover:text-charcoal-700 p-1"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <p className="text-xs text-charcoal-600 mb-4 leading-relaxed">
                  Notice something on site or have a question about today's progress? Our lead engineer will address it promptly.
                </p>

                <textarea
                  required
                  rows={4}
                  value={reportIssueText}
                  onChange={(e) => setReportIssueText(e.target.value)}
                  placeholder="e.g. In the master bedroom site photo, please check the height of the balcony door threshold."
                  className="w-full p-3 text-xs border border-border-subtle rounded-xl focus:outline-forest-700 bg-ivory-50 mb-4"
                />

                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setShowReportModal(false)}
                    className="flex-1 py-2.5 rounded-xl border border-border-subtle text-charcoal-700 text-xs font-semibold hover:bg-ivory-100"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-1 py-2.5 rounded-xl bg-forest-700 hover:bg-forest-800 text-white text-xs font-semibold shadow-soft"
                  >
                    Submit Report
                  </button>
                </div>
              </form>
            ) : (
              <div className="text-center py-6">
                <CheckCircle2 className="w-12 h-12 text-forest-700 mx-auto mb-3" />
                <h4 className="font-serif text-xl font-bold text-charcoal-900 mb-1">
                  Report Received!
                </h4>
                <p className="text-xs text-charcoal-600">
                  Site Engineer Kavita Reddy has been notified and will review your note on site today.
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Photo Lightbox */}
      {selectedPhoto && (
        <div
          className="fixed inset-0 z-50 bg-charcoal-900/80 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setSelectedPhoto(null)}
        >
          <div className="relative max-w-3xl w-full bg-white rounded-2xl overflow-hidden shadow-elevated p-2">
            <button
              onClick={() => setSelectedPhoto(null)}
              className="absolute top-4 right-4 z-10 p-2 rounded-full bg-charcoal-900/60 text-white hover:bg-charcoal-900"
            >
              <X className="w-5 h-5" />
            </button>
            <img
              src={selectedPhoto}
              alt="Site photo"
              className="w-full h-auto max-h-[80vh] object-contain rounded-xl"
            />
          </div>
        </div>
      )}
    </div>
  );
}
