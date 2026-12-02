'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Users,
  HardHat,
  Compass,
  FileSpreadsheet,
  Building,
  Eye,
  DollarSign,
  ShieldCheck,
  ArrowRight,
  TrendingUp,
  FileText
} from 'lucide-react';
import { VentureMediaManager } from '@/components/admin/VentureMediaManager';
import { getAdminOverview } from '@/services/api';
import { formatCurrency } from '@/lib/utils';

export default function AdminDashboardPage() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getAdminOverview()
      .then((res) => setData(res))
      .catch((err) => console.warn('Admin overview fallback:', err))
      .finally(() => setLoading(false));
  }, []);

  const metrics = data?.platform_metrics || {
    total_clients: 12,
    total_builders: 4,
    total_ventures: 2,
    total_plots: 24,
    available_plots: 14,
    booked_plots: 10,
    total_requests: 6,
    pending_quotes: 1,
    approved_quotes: 2,
    active_construction: 1,
    total_sales_volume_usd: 185000000,
    escrow_deposits_collected_usd: 24000000,
    total_audit_events: 18
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      <div className="flex flex-wrap items-baseline justify-between gap-4 pb-3 border-b border-border-subtle">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-forest-700 block mb-1">
            Executive Oversight
          </span>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-charcoal-900">
            Platform Command Center
          </h1>
          <p className="text-xs sm:text-sm text-charcoal-600 mt-1">
            Global monitoring of ventures, plot sales, builder allocations, communications, and title escrows.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href="/admin/communications"
            className="px-4 py-2.5 rounded-xl bg-forest-700 hover:bg-forest-800 text-white text-xs font-bold shadow-soft flex items-center gap-1.5 transition-colors"
          >
            <Eye className="w-4 h-4" />
            <span>Review Message Oversight</span>
          </Link>
          <Link
            href="/admin/audit-logs"
            className="px-4 py-2.5 rounded-xl bg-ivory-100 hover:bg-ivory-200 text-charcoal-900 text-xs font-semibold border border-border-subtle transition-colors flex items-center gap-1.5"
          >
            <FileText className="w-4 h-4 text-forest-700" />
            <span>Audit Trail ({metrics.total_audit_events})</span>
          </Link>
        </div>
      </div>

      {/* 4 Financial Key Indicators */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="customer-card p-5 rounded-2xl bg-white border border-border-subtle">
          <span className="text-[10px] font-bold uppercase tracking-wider text-charcoal-500 block mb-1">Gross Sales Volume</span>
          <strong className="text-2xl font-serif font-bold text-charcoal-900 block">{formatCurrency(metrics.total_sales_volume_usd)}</strong>
          <span className="text-xs text-forest-700 font-semibold mt-1 block">↑ +24.8% Year-over-Year</span>
        </div>

        <div className="customer-card p-5 rounded-2xl bg-white border border-border-subtle">
          <span className="text-[10px] font-bold uppercase tracking-wider text-charcoal-500 block mb-1">Escrow In Trust</span>
          <strong className="text-2xl font-serif font-bold text-forest-800 block">{formatCurrency(metrics.escrow_deposits_collected_usd)}</strong>
          <span className="text-xs text-charcoal-500 mt-1 block">Regulated Title Custody</span>
        </div>

        <div className="customer-card p-5 rounded-2xl bg-white border border-border-subtle">
          <span className="text-[10px] font-bold uppercase tracking-wider text-charcoal-500 block mb-1">Registered Clients</span>
          <strong className="text-2xl font-serif font-bold text-charcoal-900 block">{metrics.total_clients} Clients</strong>
          <span className="text-xs text-forest-700 mt-1 block">100% RERA Verified</span>
        </div>

        <div className="customer-card p-5 rounded-2xl bg-white border border-border-subtle">
          <span className="text-[10px] font-bold uppercase tracking-wider text-charcoal-500 block mb-1">Contractor Network</span>
          <strong className="text-2xl font-serif font-bold text-charcoal-900 block">{metrics.total_builders} Builders</strong>
          <span className="text-xs text-warm-amber font-semibold mt-1 block">Active On-Site Crews</span>
        </div>
      </div>

      {/* Grid of Platform Breakdown Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="customer-card rounded-2xl p-6 bg-white border border-border-subtle space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-border-subtle">
            <h3 className="font-serif text-lg font-bold text-charcoal-900">
              Ventures & Land Inventory
            </h3>
            <Link href="/admin/ventures" className="text-xs text-forest-700 font-bold hover:underline">
              View All →
            </Link>
          </div>

          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="p-3.5 rounded-xl bg-ivory-50 border border-border-subtle">
              <span className="text-charcoal-500 block mb-0.5">Total Ventures</span>
              <strong className="text-lg font-serif font-bold text-charcoal-900">{metrics.total_ventures} Communities</strong>
            </div>
            <div className="p-3.5 rounded-xl bg-ivory-50 border border-border-subtle">
              <span className="text-charcoal-500 block mb-0.5">Total Plots</span>
              <strong className="text-lg font-serif font-bold text-charcoal-900">{metrics.total_plots} Plots</strong>
            </div>
            <div className="p-3.5 rounded-xl bg-forest-50 border border-forest-100 text-forest-900">
              <span className="block mb-0.5">Available for Sale</span>
              <strong className="text-lg font-serif font-bold text-forest-800">{metrics.available_plots} Available</strong>
            </div>
            <div className="p-3.5 rounded-xl bg-ivory-100 border border-border-subtle">
              <span className="text-charcoal-600 block mb-0.5">Booked / Sold</span>
              <strong className="text-lg font-serif font-bold text-charcoal-900">{metrics.booked_plots} Secured</strong>
            </div>
          </div>
        </div>

        <div className="customer-card rounded-2xl p-6 bg-white border border-border-subtle space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-border-subtle">
            <h3 className="font-serif text-lg font-bold text-charcoal-900">
              Construction & Milestone Health
            </h3>
            <Link href="/admin/construction" className="text-xs text-forest-700 font-bold hover:underline">
              View All →
            </Link>
          </div>

          <div className="space-y-3 text-xs">
            <div className="p-3 rounded-xl bg-ivory-50 border border-border-subtle flex items-center justify-between">
              <div>
                <strong className="text-charcoal-900 block">Plot #01 - Contemporary Villa</strong>
                <span className="text-charcoal-500 text-[11px]">Sri Balaji Mega Infra (C. Venkatesh Rao)</span>
              </div>
              <span className="px-2.5 py-1 rounded-full bg-forest-50 text-forest-800 font-bold text-[11px]">
                48% On Schedule
              </span>
            </div>

            <div className="p-3.5 rounded-xl bg-forest-50 border border-forest-100 flex items-center justify-between">
              <div>
                <span className="text-forest-900 font-bold block">Audit Trail Recorded</span>
                <span className="text-[11px] text-charcoal-600">All client & builder milestones verified with on-site photos.</span>
              </div>
              <ShieldCheck className="w-5 h-5 text-forest-700 shrink-0" />
            </div>
          </div>
        </div>
      </div>

      {/* Admin Venture Photos & Architectural Media Management */}
      <VentureMediaManager />
    </div>
  );
}
