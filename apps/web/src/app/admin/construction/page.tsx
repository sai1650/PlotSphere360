'use client';

import React from 'react';
import { Building, HardHat, CheckCircle2, ShieldCheck, Eye } from 'lucide-react';
import { ConstructionTracker } from '@/components/construction/ConstructionTracker';

export default function AdminConstructionPage() {
  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      <div className="flex flex-wrap items-baseline justify-between gap-4 pb-3 border-b border-border-subtle">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-forest-700 block mb-1">
            Site Progress & Milestone Oversight
          </span>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-charcoal-900">
            Construction Monitoring
          </h1>
          <p className="text-xs sm:text-sm text-charcoal-600 mt-1">
            Audit live site progress, photo uploads, milestone completions, and quality tickets.
          </p>
        </div>
      </div>

      <ConstructionTracker />
    </div>
  );
}
