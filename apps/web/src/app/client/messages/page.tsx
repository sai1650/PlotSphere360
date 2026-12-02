'use client';

import React from 'react';
import { ChatCenter } from '@/components/messaging/ChatCenter';

export default function ClientMessagesPage() {
  return (
    <div className="animate-in fade-in duration-200">
      <div className="mb-4">
        <h2 className="font-serif text-2xl font-bold text-charcoal-900">
          Messages with Builder
        </h2>
        <p className="text-xs text-charcoal-600">
          Chat directly with C. Venkatesh Rao (Sri Balaji Mega Infra) regarding your Plot #01 villa construction.
        </p>
      </div>
      <ChatCenter />
    </div>
  );
}
