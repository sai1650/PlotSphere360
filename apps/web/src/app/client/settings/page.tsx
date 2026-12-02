'use client';

import React, { useState } from 'react';
import {
  Settings,
  User,
  ShieldCheck,
  Bell,
  Lock,
  Mail,
  Phone,
  CheckCircle2,
  MapPin
} from 'lucide-react';
import { useAppStore } from '@/stores/useAppStore';

export default function ClientSettingsPage() {
  const { authenticatedUser } = useAppStore();

  const [savedSuccess, setSavedSuccess] = useState(false);
  const [preferredDistrict, setPreferredDistrict] = useState('Rangareddy');
  const [phone, setPhone] = useState('+91 98490 12345');
  const [notifications, setNotifications] = useState({
    siteProgress: true,
    whatsappUpdates: true,
    inspectionReports: true
  });

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  return (
    <div className="max-w-4xl space-y-6 animate-in fade-in duration-200">
      <div className="pb-4 border-b border-stone-200">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-900 border border-emerald-200 mb-2">
          <Settings className="w-3.5 h-3.5 text-emerald-700" />
          <span>Account Preferences</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-serif font-bold text-stone-900">
          Client Settings
        </h1>
        <p className="text-xs sm:text-sm text-stone-600 mt-1">
          Manage your verified customer profile, location preferences, and construction milestone alerts.
        </p>
      </div>

      {savedSuccess && (
        <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-700" />
          <span>Profile preferences saved successfully.</span>
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-6">
        {/* Profile Details */}
        <div className="bg-white rounded-2xl border border-stone-200 p-6 space-y-4 shadow-xs">
          <h2 className="text-base font-bold text-stone-900 flex items-center gap-2">
            <User className="w-4 h-4 text-emerald-700" />
            <span>Customer Profile</span>
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="font-semibold text-stone-700 block mb-1">Full Legal Name</label>
              <input
                type="text"
                defaultValue={authenticatedUser?.full_name || 'K. Vikram Reddy'}
                className="w-full p-2.5 bg-stone-50 border border-stone-300 rounded-xl font-medium"
              />
            </div>

            <div>
              <label className="font-semibold text-stone-700 block mb-1">Primary Email Address</label>
              <input
                type="email"
                defaultValue={authenticatedUser?.email || 'client@plotsphere.ai'}
                disabled
                className="w-full p-2.5 bg-stone-100 border border-stone-200 rounded-xl text-stone-500 cursor-not-allowed"
              />
              <span className="text-[10px] text-stone-400 mt-1 block">RERA-verified primary email identifier</span>
            </div>

            <div>
              <label className="font-semibold text-stone-700 block mb-1">Mobile Contact (+91)</label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full p-2.5 bg-stone-50 border border-stone-300 rounded-xl font-medium"
              />
            </div>

            <div>
              <label className="font-semibold text-stone-700 block mb-1">Preferred Telangana District</label>
              <select
                value={preferredDistrict}
                onChange={(e) => setPreferredDistrict(e.target.value)}
                className="w-full p-2.5 bg-stone-50 border border-stone-300 rounded-xl font-medium"
              >
                <option value="Rangareddy">Rangareddy (Mokila, Gachibowli, Shamshabad)</option>
                <option value="Hyderabad">Hyderabad Central</option>
                <option value="Medchal-Malkajgiri">Medchal-Malkajgiri (Miyapur, Kompally)</option>
                <option value="Sangareddy">Sangareddy (IIT Kandi, Patancheru)</option>
                <option value="Khammam">Khammam (Wyra Road)</option>
                <option value="Bhadradri Kothagudem">Bhadradri Kothagudem (Palwancha)</option>
              </select>
            </div>
          </div>
        </div>

        {/* Milestone Notifications */}
        <div className="bg-white rounded-2xl border border-stone-200 p-6 space-y-4 shadow-xs">
          <h2 className="text-base font-bold text-stone-900 flex items-center gap-2">
            <Bell className="w-4 h-4 text-emerald-700" />
            <span>Inspection & Milestone Alerts</span>
          </h2>

          <div className="space-y-3 text-xs">
            <label className="flex items-center gap-3 p-3 rounded-xl border border-stone-100 hover:bg-stone-50 cursor-pointer">
              <input
                type="checkbox"
                checked={notifications.siteProgress}
                onChange={(e) => setNotifications({ ...notifications, siteProgress: e.target.checked })}
                className="rounded text-emerald-800"
              />
              <div>
                <div className="font-semibold text-stone-900">Daily Site Progress Photos</div>
                <div className="text-stone-500 text-[11px]">Receive daily verified photos when your engineer uploads inspection logs.</div>
              </div>
            </label>

            <label className="flex items-center gap-3 p-3 rounded-xl border border-stone-100 hover:bg-stone-50 cursor-pointer">
              <input
                type="checkbox"
                checked={notifications.whatsappUpdates}
                onChange={(e) => setNotifications({ ...notifications, whatsappUpdates: e.target.checked })}
                className="rounded text-emerald-800"
              />
              <div>
                <div className="font-semibold text-stone-900">WhatsApp Dispatch & Chauffeur Updates</div>
                <div className="text-stone-500 text-[11px]">Receive booking confirmations and site visit escort details on WhatsApp.</div>
              </div>
            </label>

            <label className="flex items-center gap-3 p-3 rounded-xl border border-stone-100 hover:bg-stone-50 cursor-pointer">
              <input
                type="checkbox"
                checked={notifications.inspectionReports}
                onChange={(e) => setNotifications({ ...notifications, inspectionReports: e.target.checked })}
                className="rounded text-emerald-800"
              />
              <div>
                <div className="font-semibold text-stone-900">Structural Engineer Audit Reports</div>
                <div className="text-stone-500 text-[11px]">Receive signed laboratory cube test and steel certificate PDFs immediately upon issue.</div>
              </div>
            </label>
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 pt-2">
          <button
            type="submit"
            className="px-6 py-2.5 rounded-xl bg-emerald-800 hover:bg-emerald-900 text-white font-bold text-xs shadow-xs transition-colors"
          >
            Save Preferences
          </button>
        </div>
      </form>
    </div>
  );
}
