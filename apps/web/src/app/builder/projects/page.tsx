'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Building2,
  Calendar,
  CheckCircle2,
  HardHat,
  ArrowRight,
  UploadCloud,
  MessageSquare
} from 'lucide-react';
import { getBuilderProjects } from '@/services/api';

export default function BuilderProjectsPage() {
  const [projects, setProjects] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getBuilderProjects()
      .then((data) => setProjects(data))
      .catch((err) => console.warn('Projects fallback:', err))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      <div className="flex flex-wrap items-baseline justify-between gap-4 pb-3 border-b border-border-subtle">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-warm-amber block mb-1">
            Contractor Project Portfolio
          </span>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-charcoal-900">
            Assigned Construction Projects
          </h1>
          <p className="text-xs sm:text-sm text-charcoal-600 mt-1">
            Real estate properties and villa builds under your active general contractor license.
          </p>
        </div>
      </div>

      <div className="space-y-4">
        {projects.map((p) => (
          <div
            key={p.id}
            className="customer-card rounded-2xl p-6 bg-white border border-border-subtle space-y-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-4 pb-3 border-b border-border-subtle">
              <div>
                <strong className="text-lg font-serif font-bold text-charcoal-900 block">
                  {p.title}
                </strong>
                <span className="text-xs text-charcoal-600">
                  Client: <strong>{p.client_name}</strong> • Started on {p.start_date}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <span className="px-3 py-1 rounded-full bg-forest-50 text-forest-800 text-xs font-bold border border-forest-100">
                  {p.status}
                </span>
                <span className="px-3 py-1 rounded-full bg-ivory-100 text-charcoal-800 text-xs font-bold border border-border-subtle">
                  Target Handover: {p.target_handover}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
              <div className="p-3.5 rounded-xl bg-ivory-50 border border-border-subtle">
                <span className="text-charcoal-500 block text-[11px] mb-1">Overall Progress</span>
                <strong className="text-forest-700 text-lg font-bold">{p.overall_progress}%</strong>
                <div className="w-full bg-ivory-200 h-2 rounded-full overflow-hidden mt-1.5">
                  <div className="bg-forest-700 h-full rounded-full" style={{ width: `${p.overall_progress}%` }} />
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-ivory-50 border border-border-subtle">
                <span className="text-charcoal-500 block text-[11px] mb-1">Milestones Completed</span>
                <strong className="text-charcoal-900 text-base font-bold">{p.completed_milestones} of {p.milestones_count} Stages</strong>
                <span className="text-forest-700 text-[11px] block mt-1">Verified on site</span>
              </div>

              <div className="p-3.5 rounded-xl bg-ivory-50 border border-border-subtle">
                <span className="text-charcoal-500 block text-[11px] mb-1">Current Active Stage</span>
                <strong className="text-warm-amber text-base font-bold">{p.current_milestone}</strong>
                <span className="text-charcoal-500 text-[11px] block mt-1">Curing & Tile Laying</span>
              </div>
            </div>

            <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
              <span className="text-xs text-charcoal-500">Site Engineer: Kavita Reddy, PE</span>
              <div className="flex items-center gap-3">
                <Link
                  href="/builder/site-updates"
                  className="px-4 py-2 rounded-xl bg-forest-700 hover:bg-forest-800 text-white text-xs font-bold shadow-soft transition-colors flex items-center gap-1.5"
                >
                  <UploadCloud className="w-4 h-4" />
                  <span>Upload Site Photo & Progress</span>
                </Link>
                <Link
                  href="/builder/messages"
                  className="px-4 py-2 rounded-xl bg-ivory-100 hover:bg-ivory-200 text-charcoal-900 text-xs font-semibold border border-border-subtle transition-colors flex items-center gap-1.5"
                >
                  <MessageSquare className="w-4 h-4 text-forest-700" />
                  <span>Message Client</span>
                </Link>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
