import React, { useState, useEffect } from 'react';
import { usePMS } from '../context/PMSContext';
import { Guest } from '../types/pms';
import {
  Users,
  Search,
  Plus,
  Mail,
  Phone,
  MapPin,
  ShieldCheck,
  Calendar,
  IndianRupee,
  X,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';

interface GuestsProps {
  onNavigate?: (tab: string, param?: any) => void;
  param?: { guestId?: number };
}

export const Guests: React.FC<GuestsProps> = ({ onNavigate, param }) => {
  const { guests, stays, invoices, createGuest, calculateInvoiceTotals } = usePMS();
  const [searchTerm, setSearchTerm] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedGuest, setSelectedGuest] = useState<Guest | null>(null);

  useEffect(() => {
    if (param?.guestId) {
      const g = guests.find(guest => guest.id === Number(param.guestId));
      if (g) setSelectedGuest(g);
    }
  }, [param?.guestId, guests]);

  // New guest form
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [nationality, setNationality] = useState('Indian');
  const [idType, setIdType] = useState<'PASSPORT' | 'DRIVING_LICENSE' | 'NATIONAL_ID' | 'OTHER'>('NATIONAL_ID');
  const [idNumber, setIdNumber] = useState('');
  const [preferences, setPreferences] = useState('');
  const [feedback, setFeedback] = useState<string | null>(null);

  const filteredGuests = guests.filter(g => {
    const fullName = `${g.firstName} ${g.lastName}`.toLowerCase();
    const q = searchTerm.toLowerCase();
    return (
      fullName.includes(q) ||
      g.phone.includes(searchTerm) ||
      (g.email && g.email.toLowerCase().includes(q)) ||
      (g.idNumber && g.idNumber.toLowerCase().includes(q))
    );
  });

  const handleCreateGuest = (e: React.FormEvent) => {
    e.preventDefault();
    if (!firstName || !phone) {
      setFeedback('Guest First Name and Phone Number are required.');
      return;
    }
    const newGuest = createGuest({
      firstName,
      lastName,
      phone,
      email,
      address,
      nationality,
      idType,
      idNumber,
      preferences,
      remarks: ''
    });
    setFeedback(`Guest "${newGuest.firstName} ${newGuest.lastName}" added successfully.`);
    setTimeout(() => {
      setShowAddModal(false);
      setFeedback(null);
      setFirstName('');
      setLastName('');
      setPhone('');
      setEmail('');
      setAddress('');
      setIdNumber('');
      setPreferences('');
    }, 1000);
  };

  const getGuestStayHistory = (guestId: number) => {
    return stays.filter(s => s.guestId === guestId);
  };

  const getGuestTotalSpend = (guestId: number) => {
    const guestStays = stays.filter(s => s.guestId === guestId);
    const stayIds = guestStays.map(s => s.id);
    const guestInvoices = invoices.filter(inv => stayIds.includes(inv.stayId));
    return guestInvoices.reduce((sum, inv) => {
      const totals = calculateInvoiceTotals(inv);
      return sum + totals.total;
    }, 0);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2.5">
            <Users className="w-7 h-7 text-emerald-600" />
            Guest Directory & Profiles
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Maintain verified guest profiles, ID proof records, and lifetime stay history.
          </p>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-medium rounded-xl text-sm transition-all shadow-sm shadow-emerald-600/20"
        >
          <Plus className="w-4 h-4" />
          Add New Guest
        </button>
      </div>

      {/* Search Bar */}
      <div className="relative">
        <Search className="w-5 h-5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          placeholder="Search guests by name, phone, email, or ID document number..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all shadow-sm"
        />
      </div>

      {/* Guest Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredGuests.map(guest => {
          const guestStays = getGuestStayHistory(guest.id);
          const totalSpend = getGuestTotalSpend(guest.id);
          const isSelected = selectedGuest?.id === guest.id;
          const fullName = `${guest.firstName} ${guest.lastName}`.trim();

          return (
            <div
              key={guest.id}
              onClick={() => setSelectedGuest(isSelected ? null : guest)}
              className={`bg-white border rounded-2xl p-5 transition-all cursor-pointer relative ${
                isSelected
                  ? 'border-emerald-500 ring-2 ring-emerald-500/20 shadow-md'
                  : 'border-slate-200 hover:border-slate-300 hover:shadow-md'
              }`}
            >
              {/* Header card info */}
              <div className="flex items-start justify-between gap-3 mb-3">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-500 text-white flex items-center justify-center font-bold text-base shadow-sm">
                    {guest.firstName.charAt(0)}
                  </div>
                  <div>
                    <h3 className="font-semibold text-slate-900 leading-snug">{fullName}</h3>
                    <p className="text-xs text-slate-400 font-mono">ID: #{guest.id}</p>
                  </div>
                </div>
                <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
                  {guestStays.length} Stays
                </span>
              </div>

              {/* Details */}
              <div className="space-y-2 text-xs text-slate-600 my-4 border-t border-slate-100 pt-3">
                <div className="flex items-center gap-2">
                  <Phone className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span className="font-medium text-slate-700">{guest.phone}</span>
                </div>
                {guest.email && (
                  <div className="flex items-center gap-2">
                    <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span className="truncate">{guest.email}</span>
                  </div>
                )}
                {guest.idType && guest.idNumber && (
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    <span>
                      {guest.idType}: <strong className="font-mono text-slate-700">•••• {guest.idNumber.slice(-4)}</strong>
                    </span>
                  </div>
                )}
                {guest.address && (
                  <div className="flex items-start gap-2">
                    <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                    <span className="text-slate-500 line-clamp-1">{guest.address}</span>
                  </div>
                )}
              </div>

              {/* Spend badge */}
              <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                <span className="text-slate-400">Lifetime Spend</span>
                <span className="font-bold text-slate-900 flex items-center text-sm">
                  <IndianRupee className="w-3.5 h-3.5 text-emerald-600" />
                  {totalSpend.toLocaleString('en-IN')}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {filteredGuests.length === 0 && (
        <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center text-slate-400">
          <Users className="w-12 h-12 mx-auto mb-3 opacity-30" />
          <p className="font-medium text-slate-600">No guests match your search criteria</p>
          <p className="text-xs text-slate-400 mt-1">Try another search term or create a new guest profile.</p>
        </div>
      )}

      {/* Selected Guest Detailed Drawer / Modal */}
      {selectedGuest && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 border border-slate-100">
            <div className="flex items-start justify-between pb-4 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-500 text-white flex items-center justify-center font-bold text-lg">
                  {selectedGuest.firstName.charAt(0)}
                </div>
                <div>
                  <h2 className="text-xl font-bold text-slate-900">{selectedGuest.firstName} {selectedGuest.lastName}</h2>
                  <p className="text-xs text-slate-500">Guest ID: #{selectedGuest.id} • Nationality: {selectedGuest.nationality}</p>
                </div>
              </div>
              <button
                onClick={() => setSelectedGuest(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-4 py-5 border-b border-slate-100 text-sm">
              <div>
                <p className="text-xs text-slate-400">Phone</p>
                <p className="font-medium text-slate-800 mt-0.5">{selectedGuest.phone}</p>
              </div>
              <div>
                <p className="text-xs text-slate-400">Email</p>
                <p className="font-medium text-slate-800 mt-0.5">{selectedGuest.email || '—'}</p>
              </div>
              <div>
                <p className="text-xs text-slate-400">ID Document</p>
                <p className="font-medium text-slate-800 mt-0.5">
                  {selectedGuest.idType}: {selectedGuest.idNumber || '—'}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-400">Address / City</p>
                <p className="font-medium text-slate-800 mt-0.5">{selectedGuest.address || '—'}</p>
              </div>
              {selectedGuest.preferences && (
                <div className="col-span-2 bg-amber-50 rounded-xl p-3 border border-amber-200/60 text-xs text-amber-900">
                  <span className="font-semibold">Guest Notes / Preferences:</span> {selectedGuest.preferences}
                </div>
              )}
            </div>

            {/* Stays History */}
            <div className="pt-4">
              <h3 className="font-semibold text-slate-900 text-sm mb-3 flex items-center gap-2">
                <Calendar className="w-4 h-4 text-emerald-600" />
                Stay History
              </h3>
              {getGuestStayHistory(selectedGuest.id).length === 0 ? (
                <p className="text-xs text-slate-400">No recorded stays yet.</p>
              ) : (
                <div className="space-y-2">
                  {getGuestStayHistory(selectedGuest.id).map(stay => (
                    <div
                      key={stay.id}
                      className="flex items-center justify-between p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs"
                    >
                      <div>
                        <p className="font-semibold text-slate-800">Stay #{stay.id} • Room #{stay.roomId}</p>
                        <p className="text-slate-500 mt-0.5">
                          In: {stay.checkInTime.split(' ')[0]} • Expected Out: {stay.expectedCheckOut} • Status: <span className="capitalize font-medium text-slate-700">{stay.status}</span>
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-slate-400">Rate / Night</p>
                        <p className="font-semibold text-slate-900 flex items-center justify-end">
                          <IndianRupee className="w-3 h-3 text-emerald-600" />
                          {stay.ratePerNight.toLocaleString('en-IN')}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Add New Guest Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 border border-slate-100">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                <Users className="w-5 h-5 text-emerald-600" />
                Create Guest Profile
              </h2>
              <button
                onClick={() => setShowAddModal(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {feedback && (
              <div
                className={`my-3 p-3 rounded-xl text-xs flex items-center gap-2 ${
                  feedback.includes('success')
                    ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                    : 'bg-rose-50 text-rose-800 border border-rose-200'
                }`}
              >
                {feedback.includes('success') ? (
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                ) : (
                  <AlertCircle className="w-4 h-4 shrink-0" />
                )}
                <span>{feedback}</span>
              </div>
            )}

            <form onSubmit={handleCreateGuest} className="space-y-3.5 mt-4 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-slate-700 mb-1">First Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Ramesh"
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                  />
                </div>
                <div>
                  <label className="block font-medium text-slate-700 mb-1">Last Name</label>
                  <input
                    type="text"
                    placeholder="e.g. Kumar"
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-slate-700 mb-1">Phone Number *</label>
                  <input
                    type="tel"
                    required
                    placeholder="+91 98765 43210"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                  />
                </div>
                <div>
                  <label className="block font-medium text-slate-700 mb-1">Email</label>
                  <input
                    type="email"
                    placeholder="guest@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-slate-700 mb-1">ID Document Type</label>
                  <select
                    value={idType}
                    onChange={(e) => setIdType(e.target.value as any)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-slate-800 bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                  >
                    <option value="NATIONAL_ID">Aadhaar Card / National ID</option>
                    <option value="PASSPORT">Passport</option>
                    <option value="DRIVING_LICENSE">Driving Licence</option>
                    <option value="OTHER">Voter ID / Other</option>
                  </select>
                </div>
                <div>
                  <label className="block font-medium text-slate-700 mb-1">ID Number</label>
                  <input
                    type="text"
                    placeholder="e.g. 5432 8765 1290"
                    value={idNumber}
                    onChange={(e) => setIdNumber(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-slate-800 font-mono focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                  />
                </div>
              </div>

              <div>
                <label className="block font-medium text-slate-700 mb-1">Permanent Address / City</label>
                <input
                  type="text"
                  placeholder="e.g. Mumbai, Maharashtra"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="block font-medium text-slate-700 mb-1">Special Preferences / Notes</label>
                <textarea
                  rows={2}
                  placeholder="VIP, quiet room, late check-out requested..."
                  value={preferences}
                  onChange={(e) => setPreferences(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 resize-none"
                />
              </div>

              <div className="pt-3 flex items-center justify-end gap-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-3.5 py-2 border border-slate-200 rounded-lg text-slate-600 hover:bg-slate-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-medium rounded-lg transition-colors shadow-sm"
                >
                  Save Profile
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
