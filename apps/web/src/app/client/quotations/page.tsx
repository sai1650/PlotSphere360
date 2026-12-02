'use client';

import React from 'react';
import { QuotationManager } from '@/components/quotation/QuotationManager';

export default function ClientQuotationsPage() {
  return (
    <div className="animate-in fade-in duration-200">
      <QuotationManager />
    </div>
  );
}
