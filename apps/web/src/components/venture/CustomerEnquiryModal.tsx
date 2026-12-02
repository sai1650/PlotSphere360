'use client';

import React, { useState, useEffect } from 'react';
import {
  CheckCircle2,
  X,
  Send,
  Building,
  User,
  Phone,
  Mail,
  IndianRupee,
  FileText,
  ShieldCheck,
  AlertCircle
} from 'lucide-react';
import { useAppStore } from '@/stores/useAppStore';
import { submitCustomerEnquiry, ApiEnquiry, getStoredUser } from '@/services/api';
import { formatINR } from '@/lib/currency';

interface CustomerEnquiryModalProps {
  isOpen: boolean;
  onClose: () => void;
  ventureId: string;
  ventureName: string;
  plotId?: string;
  plotNumber?: string;
  initialBudget?: number;
  initialFacing?: string;
  onSuccess?: (enquiry: ApiEnquiry) => void;
}

export function CustomerEnquiryModal({
  isOpen,
  onClose,
  ventureId,
  ventureName,
  plotId,
  plotNumber,
  initialBudget,
  initialFacing,
  onSuccess,
}: CustomerEnquiryModalProps) {
  const { authenticatedUser, setQuickNotification } = useAppStore();
  const stored = getStoredUser();

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [budget, setBudget] = useState<number | ''>('');
  const [requirements, setRequirements] = useState('');
  const [consentGiven, setConsentGiven] = useState(true);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submittedEnquiry, setSubmittedEnquiry] = useState<ApiEnquiry | null>(null);

  // Pre-populate customer and property information automatically
  useEffect(() => {
    if (isOpen) {
      const defaultName = authenticatedUser?.full_name || stored?.full_name || 'K. Vikram Reddy';
      const defaultEmail = authenticatedUser?.email || stored?.email || 'client@plotsphere.com';
      const defaultPhone = (authenticatedUser as { phone?: string } | null)?.phone || stored?.phone || '+91 98490 23456';

      setName(defaultName);
      setEmail(defaultEmail);
      setPhone(defaultPhone);
      setBudget(initialBudget || 5000000);
      setRequirements(
        plotNumber
          ? `Interested in ${plotNumber} at ${ventureName}. Requesting physical site survey schedule and boundary stone verification.`
          : `Interested in available plots at ${ventureName}. Please share approved layout and pricing.`
      );
      setConsentGiven(true);
      setErrorMsg(null);
      setSubmittedEnquiry(null);
    }
  }, [isOpen, authenticatedUser, stored, initialBudget, plotNumber, ventureName]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!consentGiven) {
      setErrorMsg('Please provide consent to share details with verified venture representatives.');
      return;
    }

    setIsSubmitting(true);
    setErrorMsg(null);

    try {
      const res = await submitCustomerEnquiry({
        venture_id: ventureId,
        plot_id: plotId,
        plot_number: plotNumber || undefined,
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
        preferred_budget: budget ? Number(budget) : undefined,
        preferred_facing: initialFacing,
        requirements: requirements.trim(),
        consent_given: consentGiven,
      });

      setSubmittedEnquiry(res);
      setQuickNotification(`Enquiry submitted successfully! Ref: ${res.id}`);
      if (onSuccess) onSuccess(res);
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to submit enquiry. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-stone-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto animate-in fade-in duration-200">
      <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-7 shadow-2xl border border-stone-200 space-y-5 my-8">
        {/* Modal Header */}
        <div className="flex items-start justify-between pb-3 border-b border-stone-100">
          <div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-900 border border-emerald-200 mb-1">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-700" />
              <span>Direct Customer Enquiry</span>
            </div>
            <h3 className="text-xl font-bold font-serif text-stone-900">
              I Am Interested
            </h3>
            <p className="text-xs text-stone-500 mt-0.5">
              Submit your enquiry directly to the verified venture owner.
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full text-stone-400 hover:text-stone-700 hover:bg-stone-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Confirmation Screen */}
        {submittedEnquiry ? (
          <div className="text-center py-4 space-y-4 animate-in fade-in zoom-in-95 duration-200">
            <div className="w-16 h-16 rounded-full bg-emerald-100 border-2 border-emerald-500/30 flex items-center justify-center mx-auto shadow-xs">
              <CheckCircle2 className="w-9 h-9 text-emerald-700" />
            </div>

            <div className="space-y-1">
              <h4 className="text-xl font-bold font-serif text-stone-900">
                Enquiry Successfully Registered!
              </h4>
              <p className="text-xs text-stone-600 max-w-md mx-auto">
                Your enquiry reference is <span className="font-mono font-bold text-emerald-800">{submittedEnquiry.id}</span>.
                The venture partner has received an immediate notification.
              </p>
            </div>

            {/* Summary Details */}
            <div className="p-4 rounded-2xl bg-stone-50 border border-stone-200 text-xs text-left space-y-2">
              <div className="flex justify-between items-center py-1 border-b border-stone-200/60">
                <span className="text-stone-500">Venture:</span>
                <span className="font-semibold text-stone-900">{submittedEnquiry.venture_name || ventureName}</span>
              </div>
              <div className="flex justify-between items-center py-1 border-b border-stone-200/60">
                <span className="text-stone-500">Selected Plot:</span>
                <span className="font-bold text-emerald-800">{submittedEnquiry.plot_number || plotNumber || 'General Enquiry'}</span>
              </div>
              <div className="flex justify-between items-center py-1 border-b border-stone-200/60">
                <span className="text-stone-500">Customer Name:</span>
                <span className="font-semibold text-stone-900">{submittedEnquiry.name}</span>
              </div>
              <div className="flex justify-between items-center py-1 border-b border-stone-200/60">
                <span className="text-stone-500">Registered Phone:</span>
                <span className="font-mono font-semibold text-stone-900">{submittedEnquiry.phone}</span>
              </div>
              {submittedEnquiry.preferred_budget && (
                <div className="flex justify-between items-center py-1">
                  <span className="text-stone-500">Preferred Budget:</span>
                  <span className="font-bold text-stone-900">{formatINR(submittedEnquiry.preferred_budget)}</span>
                </div>
              )}
            </div>

            <p className="text-[11px] text-stone-500 italic">
              Venture owners contact customers manually via authorized phone or WhatsApp. No automated spam is generated.
            </p>

            <button
              onClick={onClose}
              data-testid="enquiry-success-done-btn"
              className="w-full py-2.5 px-4 rounded-xl bg-emerald-800 hover:bg-emerald-900 text-white font-bold text-xs shadow-xs transition-colors"
            >
              Done & Return to Property
            </button>
          </div>
        ) : (
          /* Enquiry Form */
          <form onSubmit={handleSubmit} className="space-y-4 text-xs">
            {errorMsg && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
                <span>{errorMsg}</span>
              </div>
            )}

            {/* Selected Property Context */}
            <div className="p-3 rounded-2xl bg-emerald-50/70 border border-emerald-100 flex items-center justify-between">
              <div>
                <span className="text-[10px] font-bold uppercase text-emerald-800 block">Selected Property</span>
                <span className="font-bold text-stone-900 text-sm">{ventureName}</span>
              </div>
              <span className="px-3 py-1 rounded-full bg-emerald-800 text-white font-bold text-xs shadow-2xs">
                {plotNumber || 'General Parcel'}
              </span>
            </div>

            {/* Customer Name */}
            <div>
              <label className="font-semibold text-stone-700 block mb-1">
                Customer Name <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-stone-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  required
                  data-testid="enquiry-name-input"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. K. Vikram Reddy"
                  className="w-full pl-9 pr-3 py-2 border border-stone-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-700 text-stone-900"
                />
              </div>
            </div>

            {/* Phone & Email Row */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="font-semibold text-stone-700 block mb-1">
                  Phone Number (+91) <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-stone-400 absolute left-3 top-2.5" />
                  <input
                    type="tel"
                    required
                    data-testid="enquiry-phone-input"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98490 23456"
                    className="w-full pl-9 pr-3 py-2 border border-stone-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-700 text-stone-900"
                  />
                </div>
              </div>

              <div>
                <label className="font-semibold text-stone-700 block mb-1">
                  Email Address <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-stone-400 absolute left-3 top-2.5" />
                  <input
                    type="email"
                    required
                    data-testid="enquiry-email-input"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="client@plotsphere.com"
                    className="w-full pl-9 pr-3 py-2 border border-stone-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-700 text-stone-900"
                  />
                </div>
              </div>
            </div>

            {/* Preferred Budget in INR */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="font-semibold text-stone-700 block">
                  Preferred Budget (INR ₹)
                </label>
                {budget && (
                  <span className="text-[11px] font-bold text-emerald-800">
                    {formatINR(Number(budget))}
                  </span>
                )}
              </div>
              <div className="relative">
                <IndianRupee className="w-4 h-4 text-stone-400 absolute left-3 top-2.5" />
                <input
                  type="number"
                  data-testid="enquiry-budget-input"
                  value={budget}
                  onChange={(e) => setBudget(e.target.value ? Number(e.target.value) : '')}
                  placeholder="5000000"
                  className="w-full pl-9 pr-3 py-2 border border-stone-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-700 text-stone-900"
                />
              </div>
            </div>

            {/* Additional Requirements */}
            <div>
              <label className="font-semibold text-stone-700 block mb-1">
                Additional Requirements / Preferences
              </label>
              <textarea
                rows={3}
                data-testid="enquiry-requirements-input"
                value={requirements}
                onChange={(e) => setRequirements(e.target.value)}
                placeholder="Mention specific facing orientation, timeline for registration, boundary stone verification, or bank loan requirements..."
                className="w-full p-2.5 border border-stone-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-700 text-stone-900"
              />
            </div>

            {/* Consent Checkbox */}
            <div className="flex items-start gap-2.5 pt-1">
              <input
                type="checkbox"
                id="consentCheckbox"
                data-testid="enquiry-consent-checkbox"
                checked={consentGiven}
                onChange={(e) => setConsentGiven(e.target.checked)}
                className="mt-0.5 rounded text-emerald-800 focus:ring-emerald-700 w-4 h-4"
              />
              <label htmlFor="consentCheckbox" className="text-[11px] text-stone-600 cursor-pointer">
                I authorize PlotSphere and the verified venture owner to contact me regarding this property. I understand contact data is protected under strict privacy policies.
              </label>
            </div>

            {/* Action Buttons */}
            <div className="pt-3 flex items-center justify-end gap-3 border-t border-stone-100">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 rounded-xl text-stone-600 hover:bg-stone-100 font-semibold transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                data-testid="enquiry-submit-btn"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-800 hover:bg-emerald-900 text-white font-bold shadow-xs transition-colors disabled:opacity-50 cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
                <span>{isSubmitting ? 'Registering Enquiry...' : 'Submit Enquiry'}</span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
