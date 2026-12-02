'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Inbox,
  Clock,
  ArrowRight,
  User,
  Building,
  FileSpreadsheet,
  CheckCircle2
} from 'lucide-react';
import { getBuilderRequests } from '@/services/api';
import { formatCurrency } from '@/lib/utils';

export default function BuilderRequestsPage() {
  const [requests, setRequests] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getBuilderRequests()
      .then((data) => setRequests(data))
      .catch((err) => console.warn('Requests fallback:', err))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      <div className="flex flex-wrap items-baseline justify-between gap-4 pb-3 border-b border-border-subtle">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-warm-amber block mb-1">
            Client Requirement Inflow
          </span>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-charcoal-900">
            Received Client Requests
          </h1>
          <p className="text-xs sm:text-sm text-charcoal-600 mt-1">
            Incoming design specifications and quotation requests submitted by verified parcel buyers.
          </p>
        </div>
      </div>

      {loading ? (
        <div className="p-12 text-center text-xs text-charcoal-500">Loading client requirements...</div>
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
                    {r.client_name}
                  </strong>
                  <span className="px-2.5 py-0.5 rounded-full bg-forest-50 text-forest-800 text-[10px] font-bold border border-forest-100">
                    {r.plot_number}
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-ivory-100 text-charcoal-700 text-[10px] font-semibold border border-border-subtle">
                    {r.status}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-charcoal-600">
                  <span>Client Email: <strong className="text-charcoal-900">{r.client_email}</strong></span>
                  <span>Target Budget: <strong className="text-forest-700">{formatCurrency(r.target_budget)}</strong></span>
                  <span>Received: <span className="text-charcoal-500">{r.created_at}</span></span>
                </div>

                {r.requirements_brief && (
                  <div className="p-3 rounded-xl bg-ivory-50 border border-border-subtle text-xs space-y-1">
                    <span className="text-charcoal-700 font-semibold block">
                      Style: {r.requirements_brief.style || 'Modern Duplex'} • {r.requirements_brief.floors || '2 Floors'}
                    </span>
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {(r.requirements_brief.features || []).map((f: string) => (
                        <span key={f} className="px-2 py-0.5 rounded-md bg-white text-charcoal-800 text-[10px] border border-border-subtle">
                          {f}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div className="flex items-center gap-3">
                <Link
                  href={`/builder/quotations?requestId=${r.id}`}
                  className="px-4 py-2.5 rounded-xl bg-forest-700 hover:bg-forest-800 text-white text-xs font-bold shadow-soft transition-colors flex items-center gap-1.5"
                >
                  <FileSpreadsheet className="w-4 h-4" />
                  <span>Prepare Quotation</span>
                </Link>
                <Link
                  href="/builder/messages"
                  className="px-4 py-2.5 rounded-xl bg-ivory-100 hover:bg-ivory-200 text-charcoal-900 text-xs font-semibold border border-border-subtle transition-colors"
                >
                  Message Client
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
