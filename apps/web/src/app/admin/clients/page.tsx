'use client';

import React, { useEffect, useState } from 'react';
import { Users, Mail, Phone, Calendar, ShieldCheck, CheckCircle2 } from 'lucide-react';
import { getAdminClients } from '@/services/api';

export default function AdminClientsPage() {
  const [clients, setClients] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getAdminClients()
      .then((data) => setClients(data))
      .catch((err) => console.warn('Clients fallback:', err))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      <div className="flex flex-wrap items-baseline justify-between gap-4 pb-3 border-b border-border-subtle">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-forest-700 block mb-1">
            Registered Buyer Directory
          </span>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-charcoal-900">
            Client Management
          </h1>
          <p className="text-xs sm:text-sm text-charcoal-600 mt-1">
            Verified property buyers, active design submissions, and legal title status.
          </p>
        </div>
      </div>

      <div className="customer-card rounded-2xl overflow-hidden bg-white border border-border-subtle">
        <div className="p-4 bg-ivory-100 border-b border-border-subtle flex items-center justify-between">
          <h3 className="font-serif text-base font-bold text-charcoal-900">
            Client Roster ({clients.length} Registered Buyers)
          </h3>
          <span className="text-xs text-charcoal-500">RERA Compliant</span>
        </div>

        <div className="divide-y divide-border-subtle">
          {clients.map((c) => (
            <div key={c.id} className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <strong className="text-sm font-serif font-bold text-charcoal-900">{c.full_name}</strong>
                  <span className="px-2 py-0.5 rounded-full bg-forest-50 text-forest-800 text-[10px] font-bold border border-forest-100">
                    {c.status}
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-charcoal-500">
                  <span className="flex items-center gap-1">
                    <Mail className="w-3.5 h-3.5" />
                    <span>{c.email}</span>
                  </span>
                  <span className="flex items-center gap-1">
                    <Phone className="w-3.5 h-3.5" />
                    <span>{c.phone}</span>
                  </span>
                  <span className="flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5" />
                    <span>Registered: {c.registered_at}</span>
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <span className="px-3 py-1 rounded-xl bg-ivory-100 text-charcoal-800 font-semibold border border-border-subtle">
                  {c.requests_count} Design Requests
                </span>
                <button
                  onClick={() => alert(`Client Profile: ${c.full_name} (ID: ${c.id})`)}
                  className="px-3 py-1.5 rounded-xl bg-forest-700 hover:bg-forest-800 text-white font-bold transition-colors"
                >
                  Manage Client
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
