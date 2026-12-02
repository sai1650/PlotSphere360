'use client';

import React, { useState } from 'react';
import { ConstructionTracker } from '@/components/construction/ConstructionTracker';
import { DesignVsRealityVerification } from '@/components/construction/DesignVsRealityVerification';
import { Eye, HardHat } from 'lucide-react';

export default function ClientProgressPage() {
  const [activeView, setActiveView] = useState<'timeline' | 'verification'>('timeline');

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      <div className="flex items-center gap-2 border-b border-border-subtle pb-3">
        <button
          onClick={() => setActiveView('timeline')}
          className={`px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 transition-all cursor-pointer ${
            activeView === 'timeline'
              ? 'bg-forest-700 text-white shadow-soft'
              : 'bg-ivory-100 text-charcoal-700 hover:bg-ivory-200'
          }`}
        >
          <HardHat className="w-4 h-4" />
          <span>Milestone Timeline & Site Photos</span>
        </button>

        <button
          onClick={() => setActiveView('verification')}
          className={`px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 transition-all cursor-pointer ${
            activeView === 'verification'
              ? 'bg-forest-700 text-white shadow-soft'
              : 'bg-ivory-100 text-charcoal-700 hover:bg-ivory-200'
          }`}
        >
          <Eye className="w-4 h-4" />
          <span>Compare Design vs Reality (AI Verified)</span>
        </button>
      </div>

      {activeView === 'timeline' ? (
        <ConstructionTracker />
      ) : (
        <DesignVsRealityVerification />
      )}
    </div>
  );
}
