'use client';

import React, { useState } from 'react';
import {
  FileSpreadsheet,
  CheckCircle2,
  DollarSign,
  Send,
  Plus,
  Trash2,
  ShieldCheck,
  Calculator
} from 'lucide-react';
import { createBuilderQuotation } from '@/services/api';
import { formatCurrency } from '@/lib/utils';
import { useAppStore } from '@/stores/useAppStore';

export default function BuilderQuotationsPage() {
  const { setQuickNotification } = useAppStore();

  const [civilCost, setCivilCost] = useState(147315);
  const [mepCost, setMepCost] = useState(83835);
  const [finishesCost, setFinishesCost] = useState(82800);
  const [laborCost, setLaborCost] = useState(46050);
  const [contingency, setContingency] = useState(5.0);
  const [notes, setNotes] = useState('Standard Sri Balaji Mega Infra quotation based on Italian Statuario marble specs and 20ft double-height ceiling.');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedId, setSubmittedId] = useState<string | null>(null);

  const subtotal = civilCost + mepCost + finishesCost + laborCost;
  const contingencyAmount = (subtotal * contingency) / 100;
  const totalAmount = subtotal + contingencyAmount;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const res = await createBuilderQuotation({
        builder_request_id: 'brq_vance_01',
        subtotal_civil: civilCost,
        subtotal_mep: mepCost,
        subtotal_finishes: finishesCost,
        subtotal_labor: laborCost,
        contingency_percentage: contingency,
        notes,
      });
      setIsSubmitting(false);
      setSubmittedId(res.quotation_id);
      setQuickNotification('Quotation successfully generated and transmitted to K. Vikram Reddy!');
    } catch (err: any) {
      setIsSubmitting(false);
      setQuickNotification(`Notice: ${err.message}`);
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      <div className="flex flex-wrap items-baseline justify-between gap-4 pb-3 border-b border-border-subtle">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-warm-amber block mb-1">
            Cost Estimation & Bidding
          </span>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-charcoal-900">
            Prepare & Transmit Quotations
          </h1>
          <p className="text-xs sm:text-sm text-charcoal-600 mt-1">
            Create itemized CSI MasterFormat cost estimates for client design requests.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Quotation Editor Form */}
        <div className="lg:col-span-8 customer-card rounded-2xl p-6 bg-white border border-border-subtle space-y-6">
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="p-3.5 rounded-xl bg-ivory-50 border border-border-subtle flex items-center justify-between text-xs">
              <div>
                <span className="text-charcoal-500 block">Target Client</span>
                <strong className="text-charcoal-900 text-sm">K. Vikram & Ananya Reddy (Plot #01)</strong>
              </div>
              <span className="px-2.5 py-1 rounded-md bg-forest-50 text-forest-800 font-bold border border-forest-100">
                Duplex Villa Specs v1.0
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-charcoal-800 mb-1">
                  1. Substructure & Civil Subtotal (₹)
                </label>
                <input
                  type="number"
                  value={civilCost}
                  onChange={(e) => setCivilCost(Number(e.target.value))}
                  className="w-full px-3 py-2 text-xs bg-ivory-50 border border-border-subtle rounded-xl text-charcoal-900 focus:outline-none focus:ring-2 focus:ring-forest-700"
                />
                <span className="text-[10px] text-charcoal-500 mt-0.5 block">Footings, concrete beams, AAC blocks</span>
              </div>

              <div>
                <label className="block text-xs font-semibold text-charcoal-800 mb-1">
                  2. MEP (Electrical & Plumbing) (₹)
                </label>
                <input
                  type="number"
                  value={mepCost}
                  onChange={(e) => setMepCost(Number(e.target.value))}
                  className="w-full px-3 py-2 text-xs bg-ivory-50 border border-border-subtle rounded-xl text-charcoal-900 focus:outline-none focus:ring-2 focus:ring-forest-700"
                />
                <span className="text-[10px] text-charcoal-500 mt-0.5 block">FRLS copper wiring, CPVC pipes, conduits</span>
              </div>

              <div>
                <label className="block text-xs font-semibold text-charcoal-800 mb-1">
                  3. Interior Finishes & Marble (₹)
                </label>
                <input
                  type="number"
                  value={finishesCost}
                  onChange={(e) => setFinishesCost(Number(e.target.value))}
                  className="w-full px-3 py-2 text-xs bg-ivory-50 border border-border-subtle rounded-xl text-charcoal-900 focus:outline-none focus:ring-2 focus:ring-forest-700"
                />
                <span className="text-[10px] text-charcoal-500 mt-0.5 block">Italian Statuario marble, Asian Paints</span>
              </div>

              <div>
                <label className="block text-xs font-semibold text-charcoal-800 mb-1">
                  4. Site Labor & Supervision (₹)
                </label>
                <input
                  type="number"
                  value={laborCost}
                  onChange={(e) => setLaborCost(Number(e.target.value))}
                  className="w-full px-3 py-2 text-xs bg-ivory-50 border border-border-subtle rounded-xl text-charcoal-900 focus:outline-none focus:ring-2 focus:ring-forest-700"
                />
                <span className="text-[10px] text-charcoal-500 mt-0.5 block">Site supervisor, skilled masons, safety crew</span>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-charcoal-800 mb-1">
                Contingency Reserve Percentage (%)
              </label>
              <input
                type="number"
                step="0.5"
                value={contingency}
                onChange={(e) => setContingency(Number(e.target.value))}
                className="w-full sm:w-48 px-3 py-2 text-xs bg-ivory-50 border border-border-subtle rounded-xl text-charcoal-900 focus:outline-none focus:ring-2 focus:ring-forest-700"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-charcoal-800 mb-1">
                Builder Scope & Milestone Notes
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
              <Send className="w-4 h-4" />
              <span>{isSubmitting ? 'Transmitting...' : 'Submit Official Quotation to Client'}</span>
            </button>
          </form>

          {submittedId && (
            <div className="p-4 rounded-xl bg-forest-50 border border-forest-100 text-xs text-forest-900 space-y-1">
              <strong className="block">✓ Quotation Transmitted Successfully!</strong>
              <p className="text-[11px] text-charcoal-600">
                Quotation ID: {submittedId}. Victoria Vance has received this in her Building Cost module.
              </p>
            </div>
          )}
        </div>

        {/* Live Calculation Preview Card */}
        <div className="lg:col-span-4 customer-card rounded-2xl p-6 bg-white border border-border-subtle h-fit space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-border-subtle">
            <Calculator className="w-5 h-5 text-forest-700" />
            <h3 className="font-serif text-lg font-bold text-charcoal-900">
              Quotation Summary
            </h3>
          </div>

          <div className="space-y-2.5 text-xs">
            <div className="flex justify-between text-charcoal-600">
              <span>Civil & Foundation:</span>
              <span className="font-semibold">{formatCurrency(civilCost)}</span>
            </div>
            <div className="flex justify-between text-charcoal-600">
              <span>MEP Systems:</span>
              <span className="font-semibold">{formatCurrency(mepCost)}</span>
            </div>
            <div className="flex justify-between text-charcoal-600">
              <span>Finishes & Marble:</span>
              <span className="font-semibold">{formatCurrency(finishesCost)}</span>
            </div>
            <div className="flex justify-between text-charcoal-600">
              <span>Labor & Management:</span>
              <span className="font-semibold">{formatCurrency(laborCost)}</span>
            </div>
            <div className="pt-2 border-t border-border-subtle flex justify-between text-charcoal-700">
              <span>Base Subtotal:</span>
              <span className="font-bold">{formatCurrency(subtotal)}</span>
            </div>
            <div className="flex justify-between text-charcoal-600 text-[11px]">
              <span>Contingency ({contingency}%):</span>
              <span>{formatCurrency(contingencyAmount)}</span>
            </div>
            <div className="pt-2 border-t border-border-subtle flex justify-between text-base font-serif font-bold text-forest-900">
              <span>Grand Total:</span>
              <span>{formatCurrency(totalAmount)}</span>
            </div>
          </div>

          <div className="p-3 rounded-xl bg-ivory-50 border border-border-subtle text-[11px] text-charcoal-500">
            Escrow draw payments will be scheduled across 6 milestones upon client approval.
          </div>
        </div>
      </div>
    </div>
  );
}
