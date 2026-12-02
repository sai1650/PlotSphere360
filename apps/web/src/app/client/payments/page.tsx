'use client';

import React from 'react';
import {
  CreditCard,
  ShieldCheck,
  CheckCircle2,
  Clock,
  Download,
  AlertCircle
} from 'lucide-react';
import { formatCurrency } from '@/lib/utils';

export default function ClientPaymentsPage() {
  const drawStages = [
    { stage: 1, name: 'Foundation Stage Completed', amount: 54000, status: 'PAID', date: 'Sep 28, 2026', invoice: 'INV-2026-001' },
    { stage: 2, name: 'Ground Floor Slab Cast', amount: 72000, status: 'PAID', date: 'Oct 30, 2026', invoice: 'INV-2026-002' },
    { stage: 3, name: 'First Floor Slab & Brickwork', amount: 90000, status: 'PAID', date: 'Nov 18, 2026', invoice: 'INV-2026-003' },
    { stage: 4, name: 'Plumbing & Concealed Electrical', amount: 54000, status: 'IN_ESCROW', date: 'Pending Stage Sign-off', invoice: 'INV-2026-004' },
    { stage: 5, name: 'Italian Marble Flooring & Kitchen Work', amount: 54000, status: 'UPCOMING', date: 'Expected Jan 2027', invoice: 'Pending' },
    { stage: 6, name: 'Final Paint, Inspection & Key Handover', amount: 36000, status: 'UPCOMING', date: 'Expected Mar 2027', invoice: 'Pending' }
  ];

  const totalContract = 360000;
  const paidToDate = 216000;
  const inEscrow = 54000;

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      <div className="flex flex-wrap items-baseline justify-between gap-4 pb-3 border-b border-border-subtle">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-forest-700 block mb-1">
            Safe Title Escrow & Draw Schedule
          </span>
          <h2 className="font-serif text-2xl sm:text-3xl font-bold text-charcoal-900">
            Payments & Building Cost Schedule
          </h2>
          <p className="text-xs sm:text-sm text-charcoal-600 mt-1">
            Your money is held in regulated bank escrow and only released to the builder after you approve each construction milestone.
          </p>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="customer-card p-5 rounded-2xl bg-white border border-border-subtle">
          <span className="text-xs text-charcoal-500 font-medium block mb-1">Total Agreed Building Cost</span>
          <strong className="text-2xl font-serif font-bold text-charcoal-900">{formatCurrency(totalContract)}</strong>
          <span className="text-[11px] text-charcoal-500 mt-1 block">Sri Balaji Mega Infra Contract</span>
        </div>

        <div className="customer-card p-5 rounded-2xl bg-white border border-border-subtle">
          <span className="text-xs text-forest-700 font-medium block mb-1">Total Paid & Released</span>
          <strong className="text-2xl font-serif font-bold text-forest-800">{formatCurrency(paidToDate)}</strong>
          <span className="text-[11px] text-forest-700 mt-1 block">Stages 1, 2, and 3 Verified</span>
        </div>

        <div className="customer-card p-5 rounded-2xl bg-white border border-border-subtle">
          <span className="text-xs text-warm-amber font-medium block mb-1">Protected in Escrow</span>
          <strong className="text-2xl font-serif font-bold text-warm-amber">{formatCurrency(inEscrow)}</strong>
          <span className="text-[11px] text-charcoal-500 mt-1 block">Awaiting Stage 4 Verification</span>
        </div>
      </div>

      {/* Stage-by-Stage Draw Table */}
      <div className="customer-card rounded-2xl overflow-hidden bg-white border border-border-subtle">
        <div className="p-4 sm:p-5 bg-ivory-100 border-b border-border-subtle flex items-center justify-between">
          <h3 className="font-serif text-lg font-bold text-charcoal-900">
            Contract Draw Payment Schedule
          </h3>
          <span className="text-xs text-charcoal-600">6 Verified Milestone Draws</span>
        </div>

        <div className="divide-y divide-border-subtle">
          {drawStages.map((s) => (
            <div key={s.stage} className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="w-5 h-5 rounded-full bg-forest-100 text-forest-800 font-bold text-xs flex items-center justify-center">
                    {s.stage}
                  </span>
                  <strong className="text-sm text-charcoal-900">{s.name}</strong>
                  {s.status === 'PAID' && (
                    <span className="px-2 py-0.5 rounded-full bg-forest-50 text-forest-800 text-[10px] font-bold border border-forest-100">
                      ✓ Paid & Certified
                    </span>
                  )}
                  {s.status === 'IN_ESCROW' && (
                    <span className="px-2 py-0.5 rounded-full bg-warm-goldLight text-warm-amber text-[10px] font-bold border border-warm-gold/30">
                      ● Funds in Escrow
                    </span>
                  )}
                </div>
                <div className="text-xs text-charcoal-500 flex items-center gap-3">
                  <span>{s.date}</span>
                  {s.invoice !== 'Pending' && <span>Invoice: <strong>{s.invoice}</strong></span>}
                </div>
              </div>

              <div className="flex items-center gap-4 justify-between sm:justify-end">
                <strong className="text-sm font-serif font-bold text-charcoal-900">
                  {formatCurrency(s.amount)}
                </strong>
                {s.invoice !== 'Pending' && (
                  <button
                    onClick={() => alert(`Downloading ${s.invoice} receipt.`)}
                    className="p-2 rounded-lg text-charcoal-600 hover:bg-ivory-100 border border-border-subtle"
                    title="Download Receipt"
                  >
                    <Download className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
