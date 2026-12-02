'use client';

import React from 'react';
import { Settings, ShieldCheck, Lock, Key, Users, CheckCircle2 } from 'lucide-react';

export default function AdminSettingsPage() {
  const roles = [
    { name: 'CLIENT', desc: 'Home buyer access to personal plots, AI designs, building costs, and documents.', routes: '/client/*' },
    { name: 'BUILDER', desc: 'General contractor access to assigned projects, incoming requests, and site updates.', routes: '/builder/*' },
    { name: 'ADMIN', desc: 'Platform management, assignment controls, communication oversight, and audit logs.', routes: '/admin/*' }
  ];

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      <div className="flex flex-wrap items-baseline justify-between gap-4 pb-3 border-b border-border-subtle">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-forest-700 block mb-1">
            System Administration
          </span>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-charcoal-900">
            Platform Settings & Role Access Matrix
          </h1>
          <p className="text-xs sm:text-sm text-charcoal-600 mt-1">
            Configure server-side security boundaries, API token lifecycles, and compliance rules.
          </p>
        </div>
      </div>

      <div className="customer-card rounded-2xl p-6 bg-white border border-border-subtle space-y-4">
        <h3 className="font-serif text-lg font-bold text-charcoal-900">
          Enforced Role Isolation Matrix (RBAC)
        </h3>

        <div className="divide-y divide-border-subtle">
          {roles.map((r) => (
            <div key={r.name} className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-full bg-forest-50 text-forest-800 font-bold border border-forest-100 text-[10px]">
                    {r.name}
                  </span>
                  <strong className="text-charcoal-900 font-mono">{r.routes}</strong>
                </div>
                <p className="text-charcoal-600">{r.desc}</p>
              </div>

              <span className="px-3 py-1 rounded-xl bg-ivory-100 text-forest-800 text-xs font-bold border border-border-subtle shrink-0">
                ✓ Server Enforced
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
