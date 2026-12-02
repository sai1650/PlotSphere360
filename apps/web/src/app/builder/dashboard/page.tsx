'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Briefcase,
  Inbox,
  Building2,
  FileSpreadsheet,
  CheckSquare,
  UploadCloud,
  ArrowRight,
  TrendingUp,
  Clock,
  ShieldCheck,
  HardHat
} from 'lucide-react';
import { getBuilderOverview } from '@/services/api';
import { formatCurrency } from '@/lib/utils';

export default function BuilderDashboardPage() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getBuilderOverview()
      .then((res) => setData(res))
      .catch((err) => console.warn('Builder overview fallback:', err))
      .finally(() => setLoading(false));
  }, []);

  const metrics = data?.metrics || {
    active_projects_count: 1,
    pending_requests_count: 2,
    total_requests_count: 3,
    quotations_count: 1,
    total_contract_value_usd: 11735000,
    on_time_completion_rate: 96.8
  };

  const tasks = data?.active_tasks || [
    { id: 't1', project_title: 'Plot #01 - Contemporary Villa', milestone_name: 'Italian Marble Flooring Laying', progress: 50, target_date: 'Jan 15, 2027', status: 'IN_PROGRESS' },
    { id: 't2', project_title: 'Plot #01 - Contemporary Villa', milestone_name: 'False Ceilings & Warm Cove Lighting', progress: 20, target_date: 'Jan 28, 2027', status: 'IN_PROGRESS' }
  ];

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Top Banner */}
      <div className="customer-card rounded-2xl p-6 bg-white border border-border-subtle flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-warm-amber block mb-1">
            Contractor Command Console
          </span>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-charcoal-900">
            Welcome, C. Venkatesh Rao
          </h1>
          <p className="text-xs text-charcoal-600 mt-1">
            Sri Balaji Mega Infra • Managing execution for <strong>Aura Celestial Greens</strong>
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href="/builder/requests"
            className="px-4 py-2.5 rounded-xl bg-forest-700 hover:bg-forest-800 text-white text-xs font-bold shadow-soft transition-colors flex items-center gap-1.5"
          >
            <Inbox className="w-4 h-4" />
            <span>Review Client Requests ({metrics.pending_requests_count})</span>
          </Link>
          <Link
            href="/builder/site-updates"
            className="px-4 py-2.5 rounded-xl bg-ivory-100 hover:bg-ivory-200 text-charcoal-900 text-xs font-semibold border border-border-subtle transition-colors flex items-center gap-1.5"
          >
            <UploadCloud className="w-4 h-4 text-forest-700" />
            <span>Upload Site Photo</span>
          </Link>
        </div>
      </div>

      {/* 4 Financial & Job Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="customer-card p-5 rounded-2xl bg-white border border-border-subtle">
          <div className="flex items-center justify-between text-charcoal-500 mb-1 text-xs">
            <span className="uppercase font-bold tracking-wider text-[10px]">Active Building Sites</span>
            <Building2 className="w-4 h-4 text-warm-amber" />
          </div>
          <strong className="text-2xl font-serif font-bold text-charcoal-900 block">
            {metrics.active_projects_count} Site
          </strong>
          <span className="text-xs text-forest-700 font-semibold mt-1 block">
            Plot #01 (K. Vikram Reddy)
          </span>
        </div>

        <div className="customer-card p-5 rounded-2xl bg-white border border-border-subtle">
          <div className="flex items-center justify-between text-charcoal-500 mb-1 text-xs">
            <span className="uppercase font-bold tracking-wider text-[10px]">New Requests</span>
            <Inbox className="w-4 h-4 text-forest-700" />
          </div>
          <strong className="text-2xl font-serif font-bold text-forest-800 block">
            {metrics.pending_requests_count} Pending
          </strong>
          <span className="text-xs text-charcoal-500 mt-1 block">
            Awaiting Quotation Drafting
          </span>
        </div>

        <div className="customer-card p-5 rounded-2xl bg-white border border-border-subtle">
          <div className="flex items-center justify-between text-charcoal-500 mb-1 text-xs">
            <span className="uppercase font-bold tracking-wider text-[10px]">Contract Portfolio</span>
            <FileSpreadsheet className="w-4 h-4 text-forest-700" />
          </div>
          <strong className="text-2xl font-serif font-bold text-charcoal-900 block">
            {formatCurrency(metrics.total_contract_value_usd)}
          </strong>
          <span className="text-xs text-charcoal-500 mt-1 block">
            Approved Milestone Contract
          </span>
        </div>

        <div className="customer-card p-5 rounded-2xl bg-white border border-border-subtle">
          <div className="flex items-center justify-between text-charcoal-500 mb-1 text-xs">
            <span className="uppercase font-bold tracking-wider text-[10px]">On-Time Milestone Rate</span>
            <TrendingUp className="w-4 h-4 text-forest-700" />
          </div>
          <strong className="text-2xl font-serif font-bold text-charcoal-900 block">
            {metrics.on_time_completion_rate}%
          </strong>
          <span className="text-xs text-forest-700 font-semibold mt-1 block">
            Zero Verified Quality Defects
          </span>
        </div>
      </div>

      {/* Immediate Tasks & Site Execution Board */}
      <div className="customer-card rounded-2xl p-6 bg-white border border-border-subtle">
        <div className="flex items-center justify-between mb-4 pb-2 border-b border-border-subtle">
          <h2 className="font-serif text-lg font-bold text-charcoal-900">
            Immediate Milestone Tasks & Site Inspection Targets
          </h2>
          <span className="text-xs text-charcoal-500">Live Stage Execution</span>
        </div>

        <div className="divide-y divide-border-subtle">
          {tasks.map((task: any) => (
            <div key={task.id} className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <span className="text-xs text-charcoal-500 block mb-0.5">{task.project_title}</span>
                <strong className="text-sm text-charcoal-900 block">{task.milestone_name}</strong>
                <span className="text-xs text-charcoal-600 block mt-1">Target Inspection: <strong>{task.target_date}</strong></span>
              </div>

              <div className="flex items-center gap-4">
                <div className="w-32 bg-ivory-200 h-2 rounded-full overflow-hidden">
                  <div className="bg-forest-700 h-full rounded-full" style={{ width: `${task.progress}%` }} />
                </div>
                <span className="text-xs font-bold text-forest-700 w-12 text-right">{task.progress}%</span>
                <Link
                  href="/builder/site-updates"
                  className="px-3 py-1.5 rounded-lg bg-ivory-100 hover:bg-ivory-200 text-charcoal-800 text-xs font-semibold border border-border-subtle"
                >
                  Update
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
