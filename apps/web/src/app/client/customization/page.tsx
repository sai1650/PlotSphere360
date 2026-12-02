'use client';

import React from 'react';
import { Interior3DViewer } from '@/components/three-d/Interior3DViewer';

export default function ClientCustomizationPage() {
  return (
    <div className="animate-in fade-in duration-200">
      <Interior3DViewer />
    </div>
  );
}
