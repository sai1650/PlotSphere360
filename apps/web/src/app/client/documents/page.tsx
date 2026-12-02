'use client';

import React, { useEffect, useState } from 'react';
import {
  FileText,
  Download,
  ShieldCheck,
  Calendar,
  FileCheck2,
  FileSpreadsheet
} from 'lucide-react';
import { getClientDocuments } from '@/services/api';

export default function ClientDocumentsPage() {
  const [documents, setDocuments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getClientDocuments()
      .then((data) => setDocuments(data))
      .catch((err) => console.warn('Docs fallback:', err))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      <div className="flex flex-wrap items-baseline justify-between gap-4 pb-3 border-b border-border-subtle">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-forest-700 block mb-1">
            Verified Legal & Engineering Records
          </span>
          <h2 className="font-serif text-2xl sm:text-3xl font-bold text-charcoal-900">
            Property & Construction Documents
          </h2>
          <p className="text-xs sm:text-sm text-charcoal-600 mt-1">
            All title deeds, soil test certificates, approved 3D blueprints, and moisture reports are stored securely here.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {documents.map((doc) => (
          <div
            key={doc.id}
            className="customer-card rounded-2xl p-5 bg-white border border-border-subtle flex flex-col justify-between"
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-wider bg-forest-50 text-forest-800 px-2.5 py-0.5 rounded border border-forest-100">
                  {doc.category}
                </span>
                <span className="text-xs text-charcoal-500 font-medium">{doc.file_size}</span>
              </div>

              <h3 className="font-serif text-base font-bold text-charcoal-900 leading-snug">
                {doc.title}
              </h3>

              <div className="flex items-center gap-3 text-xs text-charcoal-500 pt-1">
                <span className="flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 text-charcoal-400" />
                  <span>{doc.date}</span>
                </span>
                <span className="flex items-center gap-1 text-forest-700 font-semibold">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>{doc.status}</span>
                </span>
              </div>
            </div>

            <div className="mt-5 pt-3 border-t border-border-subtle flex items-center justify-between">
              <span className="text-[11px] text-charcoal-500">Official verified file</span>
              <button
                onClick={() => alert(`Downloading verified document: ${doc.title}`)}
                className="px-3 py-1.5 rounded-xl bg-ivory-100 hover:bg-forest-50 hover:text-forest-800 text-charcoal-800 text-xs font-semibold border border-border-subtle transition-colors flex items-center gap-1.5 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5 text-forest-700" />
                <span>Download PDF</span>
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
