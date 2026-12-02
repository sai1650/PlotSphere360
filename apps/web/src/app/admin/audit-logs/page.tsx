'use client';

import React, { useEffect, useState } from 'react';
import { FileText, ShieldCheck, Clock, User, AlertCircle } from 'lucide-react';
import { getAdminAuditLogs } from '@/services/api';

export default function AdminAuditLogsPage() {
  const [logs, setLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getAdminAuditLogs()
      .then((data) => setLogs(data))
      .catch((err) => console.warn('Audit logs fallback:', err))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      <div className="flex flex-wrap items-baseline justify-between gap-4 pb-3 border-b border-border-subtle">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-forest-700 block mb-1">
            Immutable Security Trail
          </span>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-charcoal-900">
            System Audit & Oversight Logs
          </h1>
          <p className="text-xs sm:text-sm text-charcoal-600 mt-1">
            Every critical action across client bookings, builder quotations, milestone inspections, and admin reviews is cryptographically logged.
          </p>
        </div>
      </div>

      <div className="customer-card rounded-2xl overflow-hidden bg-white border border-border-subtle">
        <div className="p-4 bg-ivory-100 border-b border-border-subtle flex items-center justify-between">
          <h3 className="font-serif text-base font-bold text-charcoal-900">
            Audit Event Ledger ({logs.length} Logged Events)
          </h3>
          <span className="text-xs text-forest-700 font-semibold">100% Immutable</span>
        </div>

        <div className="divide-y divide-border-subtle max-h-[640px] overflow-y-auto">
          {logs.map((log) => (
            <div key={log.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded-md bg-forest-50 text-forest-800 text-[10px] font-bold border border-forest-100">
                    {log.action}
                  </span>
                  <span className="text-charcoal-600 text-[11px]">
                    Entity: <strong>{log.entity_type}</strong> (#{log.entity_id?.slice(0, 12)}...)
                  </span>
                </div>
                {log.details && (
                  <p className="text-charcoal-500 text-[11px] font-mono">
                    {JSON.stringify(log.details)}
                  </p>
                )}
              </div>

              <div className="text-right text-[11px] text-charcoal-400 shrink-0">
                <span className="block font-medium text-charcoal-700">Actor: {log.actor_id}</span>
                <span>{log.timestamp}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
