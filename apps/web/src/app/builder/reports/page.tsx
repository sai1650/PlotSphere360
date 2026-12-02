'use client';

import React from 'react';
import { FileBarChart2, Download, ShieldCheck, Calendar } from 'lucide-react';

export default function BuilderReportsPage() {
  const reports = [
    { id: '1', title: 'Subfloor Moisture Content Audit (8.2% Passed)', date: 'Nov 19, 2026', engineer: 'Kavita Reddy, PE', status: 'VERIFIED', size: '1.2 MB' },
    { id: '2', title: 'M25 Reinforced Concrete 28-Day Strength Test Report', date: 'Oct 30, 2026', engineer: 'Kavita Reddy, PE', status: 'VERIFIED', size: '3.4 MB' },
    { id: '3', title: 'Anti-Termite Substructure Soil Barrier Warranty', date: 'Sep 25, 2026', engineer: 'Austin Pest Controls', status: 'VERIFIED', size: '980 KB' },
    { id: '4', title: 'Laser Geometric Leveling & 20ft Atrium Height Audit', date: 'Nov 12, 2026', engineer: 'Ananya Sharma, IIA', status: 'VERIFIED', size: '2.1 MB' }
  ];

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      <div className="flex flex-wrap items-baseline justify-between gap-4 pb-3 border-b border-border-subtle">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-warm-amber block mb-1">
            Engineering Certifications
          </span>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-charcoal-900">
            Project Quality & Inspection Reports
          </h1>
          <p className="text-xs sm:text-sm text-charcoal-600 mt-1">
            Official engineering test sign-offs and structural reports for Lot #01 duplex residence.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {reports.map((r) => (
          <div key={r.id} className="customer-card p-5 rounded-2xl bg-white border border-border-subtle flex flex-col justify-between">
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-forest-700 bg-forest-50 px-2 py-0.5 rounded border border-forest-100 flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>{r.status}</span>
                </span>
                <span className="text-charcoal-400">{r.size}</span>
              </div>
              <strong className="text-sm font-serif font-bold text-charcoal-900 block leading-snug">
                {r.title}
              </strong>
              <div className="text-xs text-charcoal-500 flex items-center gap-2">
                <span>{r.engineer}</span>
                <span>•</span>
                <span>{r.date}</span>
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-border-subtle flex justify-end">
              <button
                onClick={() => alert(`Downloading verified report: ${r.title}`)}
                className="px-3 py-1.5 rounded-xl bg-ivory-100 hover:bg-forest-50 hover:text-forest-800 text-charcoal-800 text-xs font-semibold border border-border-subtle transition-colors flex items-center gap-1.5 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5 text-forest-700" />
                <span>Download Report</span>
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
