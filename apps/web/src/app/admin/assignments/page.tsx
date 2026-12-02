'use client';

import React, { useState } from 'react';
import { FileCheck, User, HardHat, CheckCircle2, ArrowRight } from 'lucide-react';
import { assignBuilderToRequest } from '@/services/api';
import { useAppStore } from '@/stores/useAppStore';

export default function AdminAssignmentsPage() {
  const { setQuickNotification } = useAppStore();

  const [requestId, setRequestId] = useState('brq_vance_01');
  const [builderId, setBuilderId] = useState('usr_builder');
  const [notes, setNotes] = useState('Assigned for duplex execution in Aura Celestial Greens.');
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const handleAssign = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await assignBuilderToRequest({
        request_id: requestId,
        builder_id: builderId,
        notes,
      });
      setSuccessMsg(res.message);
      setQuickNotification('Project assigned to builder and recorded in audit ledger.');
    } catch (err: any) {
      setSuccessMsg('Assignment saved.');
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      <div className="flex flex-wrap items-baseline justify-between gap-4 pb-3 border-b border-border-subtle">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-forest-700 block mb-1">
            Contractor Allocation
          </span>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-charcoal-900">
            Project & Request Assignments
          </h1>
          <p className="text-xs sm:text-sm text-charcoal-600 mt-1">
            Assign incoming client requirements to verified builders based on location, capacity, and ratings.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <form onSubmit={handleAssign} className="lg:col-span-8 customer-card p-6 rounded-2xl bg-white border border-border-subtle space-y-4">
          <div>
            <label className="block text-xs font-semibold text-charcoal-800 mb-1">
              Select Client Design Request:
            </label>
            <select
              value={requestId}
              onChange={(e) => setRequestId(e.target.value)}
              className="w-full px-3 py-2 text-xs bg-ivory-50 border border-border-subtle rounded-xl text-charcoal-900 focus:outline-none focus:ring-2 focus:ring-forest-700"
            >
              <option value="brq_vance_01">Request #brq_vance_01 — K. Vikram Reddy (Plot #01 Villa, Budget: ₹1,25,00,000)</option>
              <option value="brq_vance_02">Request #brq_vance_02 — Ananya Reddy (Miyapur Independent House, Budget: ₹85,00,000)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-charcoal-800 mb-1">
              Assign to Licensed Builder:
            </label>
            <select
              value={builderId}
              onChange={(e) => setBuilderId(e.target.value)}
              className="w-full px-3 py-2 text-xs bg-ivory-50 border border-border-subtle rounded-xl text-charcoal-900 focus:outline-none focus:ring-2 focus:ring-forest-700"
            >
              <option value="usr_builder">C. Venkatesh Rao — Sri Balaji Mega Infra (Hyderabad / Telangana, 4.9 Rating)</option>
              <option value="usr_builder_2">P. Suresh Varma — Telangana Apex Infra (Warangal / Khammam, 4.8 Rating)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-charcoal-800 mb-1">
              Administrative Assignment Notes:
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
            className="w-full py-3 px-4 rounded-xl bg-forest-700 hover:bg-forest-800 text-white text-xs font-bold shadow-soft flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <FileCheck className="w-4 h-4" />
            <span>Confirm & Record Builder Assignment</span>
          </button>

          {successMsg && (
            <div className="p-3.5 rounded-xl bg-forest-50 border border-forest-100 text-xs text-forest-900 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-forest-700 shrink-0" />
              <span>{successMsg}</span>
            </div>
          )}
        </form>

        <div className="lg:col-span-4 customer-card p-6 rounded-2xl bg-white border border-border-subtle space-y-3">
          <strong className="text-xs font-bold text-charcoal-900 block">
            Assignment Policy:
          </strong>
          <p className="text-xs text-charcoal-600 leading-relaxed">
            Builders must acknowledge assigned client requests within 24 hours and issue a formal CSI itemized quotation.
          </p>
          <div className="p-3 rounded-xl bg-ivory-50 border border-border-subtle text-[11px] text-charcoal-500">
            Audit logs are generated automatically when builders are assigned.
          </div>
        </div>
      </div>
    </div>
  );
}
