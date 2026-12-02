'use client';

import React, { useEffect, useState } from 'react';
import { HardHat, Phone, Mail, Award, CheckCircle2, ShieldCheck } from 'lucide-react';
import { getAdminBuilders } from '@/services/api';

export default function AdminBuildersPage() {
  const [builders, setBuilders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getAdminBuilders()
      .then((data) => setBuilders(data))
      .catch((err) => console.warn('Builders fallback:', err))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      <div className="flex flex-wrap items-baseline justify-between gap-4 pb-3 border-b border-border-subtle">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-forest-700 block mb-1">
            Contractor Licensing & Quality
          </span>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-charcoal-900">
            Builder Management
          </h1>
          <p className="text-xs sm:text-sm text-charcoal-600 mt-1">
            Licensed general contractors, performance ratings, active building sites, and bonding.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {builders.map((b) => (
          <div key={b.id} className="customer-card p-6 rounded-2xl bg-white border border-border-subtle space-y-3">
            <div className="flex items-center justify-between">
              <span className="px-2.5 py-0.5 rounded-full bg-forest-50 text-forest-800 text-[10px] font-bold border border-forest-100 flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>{b.license_status}</span>
              </span>
              <span className="text-xs font-bold text-warm-amber flex items-center gap-1">
                ★ {b.rating} Quality Score
              </span>
            </div>

            <div>
              <strong className="text-base font-serif font-bold text-charcoal-900 block">
                {b.full_name}
              </strong>
              <span className="text-xs text-charcoal-500">{b.email} • {b.phone}</span>
            </div>

            <div className="p-3 rounded-xl bg-ivory-50 border border-border-subtle flex items-center justify-between text-xs">
              <span className="text-charcoal-600">Active Allocated Sites:</span>
              <strong className="text-forest-700 font-bold">{b.assigned_projects_count} Home Project</strong>
            </div>

            <div className="pt-2 flex justify-end">
              <button
                onClick={() => alert(`Reviewing Contractor: ${b.full_name}`)}
                className="px-4 py-1.5 rounded-xl bg-forest-700 hover:bg-forest-800 text-white text-xs font-bold transition-colors cursor-pointer"
              >
                Inspect Contractor Workload
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
