'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  FileCheck2,
  Clock,
  ArrowRight,
  ShieldCheck,
  Building,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import { getClientRequests } from '@/services/api';
import { formatCurrency } from '@/lib/utils';

export default function ClientRequestsPage() {
  const [requests, setRequests] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getClientRequests()
      .then((data) => {
        setRequests(data);
      })
      .catch((err) => {
        console.warn('Requests fallback:', err);
      })
      .finally(() => setLoading(false));
  }, []);

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'QUOTATION_ISSUED':
        return <span className="px-2.5 py-1 rounded-full bg-forest-50 text-forest-800 border border-forest-100 text-[11px] font-bold">✓ Quotation Issued</span>;
      case 'UNDER_REVIEW':
        return <span className="px-2.5 py-1 rounded-full bg-warm-goldLight text-warm-amber border border-warm-gold/30 text-[11px] font-bold">● Under Builder Review</span>;
      default:
        return <span className="px-2.5 py-1 rounded-full bg-blue-50 text-blue-800 border border-blue-100 text-[11px] font-bold">Submitted</span>;
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      <div className="flex flex-wrap items-baseline justify-between gap-4 pb-3 border-b border-border-subtle">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-forest-700 block mb-1">
            Requirements Transmitted to Builders
          </span>
          <h2 className="font-serif text-2xl sm:text-3xl font-bold text-charcoal-900">
            My Design Requests
          </h2>
          <p className="text-xs sm:text-sm text-charcoal-600 mt-1">
            Track the status of home design specifications you sent to verified builder partners.
          </p>
        </div>

        <Link
          href="/client/ai-design"
          className="px-4 py-2 rounded-xl bg-forest-700 hover:bg-forest-800 text-white text-xs font-bold shadow-soft transition-colors"
        >
          + Submit New Design Request
        </Link>
      </div>

      {loading ? (
        <div className="p-12 text-center text-xs text-charcoal-500">Loading your transmitted requests...</div>
      ) : (
        <div className="space-y-4">
          {requests.map((r) => (
            <div
              key={r.id}
              className="customer-card rounded-2xl p-6 bg-white border border-border-subtle flex flex-col md:flex-row md:items-center justify-between gap-6"
            >
              <div className="space-y-2">
                <div className="flex items-center gap-3">
                  <strong className="text-base font-serif font-bold text-charcoal-900">
                    Request #{r.id}
                  </strong>
                  {getStatusBadge(r.status)}
                </div>

                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-charcoal-600">
                  <span>Assigned Builder: <strong className="text-charcoal-900">{r.builder_name}</strong></span>
                  <span>Target Budget: <strong className="text-forest-700">{formatCurrency(r.target_budget)}</strong></span>
                  <span>Date: <span className="text-charcoal-500">{r.created_at}</span></span>
                </div>

                {r.requirements && (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    <span className="px-2 py-0.5 rounded-md bg-ivory-100 text-charcoal-700 text-[10px] font-medium border border-border-subtle">
                      {r.requirements.style || 'Modern Duplex'}
                    </span>
                    <span className="px-2 py-0.5 rounded-md bg-ivory-100 text-charcoal-700 text-[10px] font-medium border border-border-subtle">
                      {r.requirements.floors || '2 Floors'}
                    </span>
                    {(r.requirements.features || []).map((f: string) => (
                      <span key={f} className="px-2 py-0.5 rounded-md bg-forest-50 text-forest-800 text-[10px] font-medium border border-forest-100">
                        {f}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex items-center gap-3">
                <Link
                  href="/client/quotations"
                  className="px-4 py-2 rounded-xl bg-ivory-100 hover:bg-ivory-200 text-charcoal-900 text-xs font-semibold border border-border-subtle transition-colors flex items-center gap-1.5"
                >
                  <span>View Building Cost</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
                <Link
                  href="/client/messages"
                  className="px-4 py-2 rounded-xl bg-forest-700 hover:bg-forest-800 text-white text-xs font-bold shadow-soft transition-colors"
                >
                  Chat with Builder
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
