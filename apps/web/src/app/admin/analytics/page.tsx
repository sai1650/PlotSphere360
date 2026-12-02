'use client';

import React from 'react';
import { OwnerAnalyticsDashboard } from '@/components/dashboard/OwnerAnalyticsDashboard';

export default function AdminAnalyticsPage() {
  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      <div className="flex flex-wrap items-baseline justify-between gap-4 pb-3 border-b border-border-subtle">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-forest-700 block mb-1">
            Financial & Operations Intelligence
          </span>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-charcoal-900">
            Executive Analytics & Ledger Metrics
          </h1>
          <p className="text-xs sm:text-sm text-charcoal-600 mt-1">
            Real-time financial velocity, escrow collections, inventory turnover, and contractor milestone timelines.
          </p>
        </div>
      </div>

      <OwnerAnalyticsDashboard />
    </div>
  );
}
