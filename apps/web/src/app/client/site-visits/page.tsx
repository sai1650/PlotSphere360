'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  CalendarCheck,
  MapPin,
  Clock,
  User,
  Phone,
  CheckCircle2,
  Calendar,
  Compass,
  Car
} from 'lucide-react';

interface VisitRecord {
  id: string;
  ventureName: string;
  location: string;
  date: string;
  timeSlot: string;
  status: 'CONFIRMED' | 'COMPLETED' | 'CANCELLED';
  assignedRep: string;
  repPhone: string;
  cabAssistance: boolean;
}

export default function SiteVisitsPage() {
  const [visits, setVisits] = useState<VisitRecord[]>([
    {
      id: 'sv_01',
      ventureName: 'Aura Celestial Greens',
      location: 'Mokila - Shankarpally Highway, Hyderabad West',
      date: 'Nov 24, 2026',
      timeSlot: '10:30 AM — 12:00 PM',
      status: 'CONFIRMED',
      assignedRep: 'Vikram R. (Site Relationship Manager)',
      repPhone: '+91 98491 55670',
      cabAssistance: true
    },
    {
      id: 'sv_02',
      ventureName: 'Khammam Royal Palm City',
      location: 'Wyra Road, Khammam',
      date: 'Nov 12, 2026',
      timeSlot: '03:00 PM — 04:30 PM',
      status: 'COMPLETED',
      assignedRep: 'Suresh Babu (Telangana Plotted Lead)',
      repPhone: '+91 94401 22390',
      cabAssistance: false
    }
  ]);

  const [bookingModalOpen, setBookingModalOpen] = useState(false);
  const [selectedVenture, setSelectedVenture] = useState('Aura Celestial Greens');
  const [visitDate, setVisitDate] = useState('2026-11-28');
  const [timeSlot, setTimeSlot] = useState('11:00 AM');
  const [cabNeeded, setCabNeeded] = useState(true);

  const handleBookVisit = (e: React.FormEvent) => {
    e.preventDefault();
    const newVisit: VisitRecord = {
      id: `sv_${Date.now()}`,
      ventureName: selectedVenture,
      location: selectedVenture.includes('Khammam') ? 'Wyra Road, Khammam' : 'Mokila, Hyderabad West',
      date: visitDate,
      timeSlot: `${timeSlot} — 1 Hour Duration`,
      status: 'CONFIRMED',
      assignedRep: 'Harish Naidu (Site Operations)',
      repPhone: '+91 98490 88210',
      cabAssistance: cabNeeded
    };
    setVisits([newVisit, ...visits]);
    setBookingModalOpen(false);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-stone-200">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-900 border border-emerald-200 mb-2">
            <CalendarCheck className="w-3.5 h-3.5 text-emerald-700" />
            <span>On-Site Cadastral Inspection</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-serif font-bold text-stone-900">
            Site Visits & Guided Tours
          </h1>
          <p className="text-xs sm:text-sm text-stone-600 mt-1">
            Book physical site inspections with complimentary chauffeur pick-up across Hyderabad and Telangana.
          </p>
        </div>

        <button
          onClick={() => setBookingModalOpen(true)}
          data-testid="book-site-visit-btn"
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-800 hover:bg-emerald-900 text-white text-xs font-bold shadow-xs transition-colors self-start sm:self-auto cursor-pointer"
        >
          <Calendar className="w-4 h-4" />
          <span>Schedule New Visit</span>
        </button>
      </div>

      {/* Visits List */}
      <div className="space-y-4">
        {visits.map((v) => (
          <div
            key={v.id}
            className="bg-white rounded-2xl border border-stone-200 p-5 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4"
          >
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <span
                  className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                    v.status === 'CONFIRMED'
                      ? 'bg-emerald-100 text-emerald-900 border border-emerald-200'
                      : 'bg-stone-100 text-stone-700 border border-stone-200'
                  }`}
                >
                  {v.status === 'CONFIRMED' ? '✓ Appointment Confirmed' : 'Completed Inspection'}
                </span>
                {v.cabAssistance && (
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-medium bg-blue-50 text-blue-800 border border-blue-200 flex items-center gap-1">
                    <Car className="w-3 h-3 text-blue-600" />
                    Chauffeur Arranged
                  </span>
                )}
              </div>

              <h3 className="font-bold text-stone-900 text-base">{v.ventureName}</h3>
              <div className="flex items-center gap-1 text-xs text-stone-500">
                <MapPin className="w-3.5 h-3.5 text-stone-400 shrink-0" />
                <span>{v.location}</span>
              </div>

              <div className="flex flex-wrap items-center gap-4 text-xs text-stone-600 pt-1">
                <span className="flex items-center gap-1 font-semibold text-emerald-900">
                  <Clock className="w-3.5 h-3.5 text-emerald-700" />
                  {v.date} • {v.timeSlot}
                </span>
                <span className="flex items-center gap-1">
                  <User className="w-3.5 h-3.5 text-stone-400" />
                  {v.assignedRep}
                </span>
                <span className="flex items-center gap-1 text-emerald-800 font-medium">
                  <Phone className="w-3.5 h-3.5" />
                  {v.repPhone}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <Link
                href="/client/properties"
                className="px-3.5 py-2 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-700 text-xs font-semibold transition-colors"
              >
                Inspect Layout
              </Link>
              <a
                href={`tel:${v.repPhone}`}
                className="px-4 py-2 rounded-xl bg-emerald-800 hover:bg-emerald-900 text-white text-xs font-bold transition-colors"
              >
                Call Escort
              </a>
            </div>
          </div>
        ))}
      </div>

      {/* Booking Modal */}
      {bookingModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-900/50 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-stone-100">
              <h3 className="font-bold text-stone-900 text-base">Schedule Site Visit</h3>
              <button
                onClick={() => setBookingModalOpen(false)}
                className="text-stone-400 hover:text-stone-700 text-xs font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleBookVisit} className="space-y-3 text-xs">
              <div>
                <label className="font-semibold text-stone-700 block mb-1">Select Venture</label>
                <select
                  value={selectedVenture}
                  onChange={(e) => setSelectedVenture(e.target.value)}
                  className="w-full p-2.5 border border-stone-300 rounded-xl bg-stone-50"
                >
                  <option value="Aura Celestial Greens">Aura Celestial Greens (Mokila, Hyderabad)</option>
                  <option value="The Monarch Reserve Estates">The Monarch Reserve (Shamshabad)</option>
                  <option value="Khammam Royal Palm City">Khammam Royal Palm City (Wyra Road)</option>
                  <option value="Bhadradri Green Meadows">Bhadradri Green Meadows (Palwancha)</option>
                  <option value="Aura Heights Gachibowli">Aura Heights (Gachibowli Financial District)</option>
                </select>
              </div>

              <div>
                <label className="font-semibold text-stone-700 block mb-1">Preferred Date</label>
                <input
                  type="date"
                  value={visitDate}
                  onChange={(e) => setVisitDate(e.target.value)}
                  className="w-full p-2.5 border border-stone-300 rounded-xl"
                  required
                />
              </div>

              <div>
                <label className="font-semibold text-stone-700 block mb-1">Preferred Time Slot</label>
                <select
                  value={timeSlot}
                  onChange={(e) => setTimeSlot(e.target.value)}
                  className="w-full p-2.5 border border-stone-300 rounded-xl bg-stone-50"
                >
                  <option value="10:00 AM">10:00 AM Morning</option>
                  <option value="11:30 AM">11:30 AM Morning</option>
                  <option value="02:30 PM">02:30 PM Afternoon</option>
                  <option value="04:30 PM">04:30 PM Evening</option>
                </select>
              </div>

              <div className="flex items-center gap-2 pt-2">
                <input
                  type="checkbox"
                  id="cabCheck"
                  checked={cabNeeded}
                  onChange={(e) => setCabNeeded(e.target.checked)}
                  className="rounded text-emerald-800"
                />
                <label htmlFor="cabCheck" className="text-stone-700 cursor-pointer">
                  Require complimentary chauffeur pick-up from my residence
                </label>
              </div>

              <div className="pt-3 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setBookingModalOpen(false)}
                  className="px-3 py-2 rounded-xl text-stone-600 hover:bg-stone-100 font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-emerald-800 hover:bg-emerald-900 text-white font-bold"
                >
                  Confirm Appointment
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
