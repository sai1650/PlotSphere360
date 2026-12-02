'use client';

import React from 'react';
import {
  X,
  Phone,
  Mail,
  MessageCircle,
  Building2,
  ShieldCheck,
  MapPin,
  Clock,
  ExternalLink
} from 'lucide-react';

interface ContactVentureOwnerModalProps {
  isOpen: boolean;
  onClose: () => void;
  ventureName: string;
  plotNumber?: string;
  developerName?: string;
  developerPhone?: string;
  developerEmail?: string;
}

export function ContactVentureOwnerModal({
  isOpen,
  onClose,
  ventureName,
  plotNumber,
  developerName = 'Sri Balaji Mega Infra Developers',
  developerPhone = '+91 98490 23456',
  developerEmail = 'partner@plotsphere.com',
}: ContactVentureOwnerModalProps) {
  if (!isOpen) return null;

  const cleanPhone = developerPhone.replace(/[^0-9+]/g, '');
  const whatsappText = encodeURIComponent(
    `Hello, I am interested in ${ventureName} (${plotNumber || 'Plotted Venture'}). Please provide available layout and documentation details.`
  );
  const whatsappUrl = `https://wa.me/${cleanPhone.replace('+', '')}?text=${whatsappText}`;

  return (
    <div className="fixed inset-0 z-50 bg-stone-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto animate-in fade-in duration-200">
      <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-7 shadow-2xl border border-stone-200 space-y-5 my-8">
        {/* Header */}
        <div className="flex items-start justify-between pb-3 border-b border-stone-100">
          <div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-900 border border-emerald-200 mb-1">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-700" />
              <span>Verified Developer Partner</span>
            </div>
            <h3 className="text-xl font-bold font-serif text-stone-900">
              Contact Venture Owner
            </h3>
            <p className="text-xs text-stone-500 mt-0.5">
              Direct connection with authorized executive representatives.
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full text-stone-400 hover:text-stone-700 hover:bg-stone-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Developer Card */}
        <div className="p-4 rounded-2xl bg-stone-50 border border-stone-200 space-y-3 text-xs">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-emerald-800 text-white flex items-center justify-center font-bold text-base shadow-xs">
              <Building2 className="w-6 h-6" />
            </div>
            <div>
              <h4 className="font-bold text-stone-900 text-sm">{developerName}</h4>
              <p className="text-[11px] text-stone-500">
                Authorized Promoter • {ventureName}
              </p>
            </div>
          </div>

          <div className="pt-2 border-t border-stone-200/80 space-y-1.5 text-stone-600">
            <div className="flex items-center gap-2">
              <MapPin className="w-3.5 h-3.5 text-stone-400 shrink-0" />
              <span>Telangana State Office: Financial District, Nanakramguda, Hyderabad</span>
            </div>
            <div className="flex items-center gap-2">
              <Clock className="w-3.5 h-3.5 text-stone-400 shrink-0" />
              <span>Operating Hours: 09:30 AM — 06:30 PM (Mon - Sat)</span>
            </div>
          </div>
        </div>

        {/* Communication Notice */}
        <div className="p-3 rounded-xl bg-amber-50/70 border border-amber-200/70 text-[11px] text-amber-900 leading-relaxed">
          <span className="font-bold">Human-to-Human Verification:</span> We do not use automated bot responses. Calls and messages are handled manually by authorized venture relationship managers.
        </div>

        {/* Action Direct Links */}
        <div className="space-y-2.5">
          {/* Call Directly */}
          <a
            href={`tel:${cleanPhone}`}
            data-testid="contact-call-btn"
            className="w-full py-2.5 px-4 rounded-xl bg-emerald-800 hover:bg-emerald-900 text-white font-bold text-xs shadow-xs transition-colors flex items-center justify-center gap-2"
          >
            <Phone className="w-4 h-4" />
            <span>Call Venture Owner ({developerPhone})</span>
          </a>

          {/* WhatsApp Direct */}
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            data-testid="contact-whatsapp-btn"
            className="w-full py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-xs transition-colors flex items-center justify-center gap-2"
          >
            <MessageCircle className="w-4 h-4" />
            <span>Chat via WhatsApp</span>
            <ExternalLink className="w-3 h-3 ml-1 text-emerald-200" />
          </a>

          {/* Email Direct */}
          <a
            href={`mailto:${developerEmail}?subject=${encodeURIComponent(`Enquiry for ${ventureName}`)}`}
            data-testid="contact-email-btn"
            className="w-full py-2 px-4 rounded-xl bg-white hover:bg-stone-50 border border-stone-200 text-stone-700 font-semibold text-xs transition-colors flex items-center justify-center gap-2"
          >
            <Mail className="w-4 h-4 text-stone-500" />
            <span>Send Formal Email ({developerEmail})</span>
          </a>
        </div>

        <button
          onClick={onClose}
          className="w-full py-2 text-stone-500 hover:text-stone-800 font-medium text-xs text-center"
        >
          Close
        </button>
      </div>
    </div>
  );
}
