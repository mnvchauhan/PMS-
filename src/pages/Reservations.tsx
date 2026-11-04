import React, { useState, useEffect } from 'react';
import {
  CalendarCheck, Plus, Search, Filter, LogIn, X, Check,
  User, Phone, Mail, Sparkles, Bed
} from 'lucide-react';
import { usePMS } from '../context/PMSContext';
import { ReservationStatus } from '../types/pms';

interface ReservationsProps {
  onNavigate: (tab: string, param?: any) => void;
  param?: { openAdd?: boolean };
}

export const Reservations: React.FC<ReservationsProps> = ({ onNavigate, param }) => {
  const {
    reservations, rooms, roomTypes, guests,
    getGuest, getRoom, getRoomType, createReservation
  } = usePMS();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [showAddModal, setShowAddModal] = useState(param?.openAdd || false);

  useEffect(() => {
    if (param?.openAdd) {
      setShowAddModal(true);
    }
  }, [param?.openAdd]);

  // Form states
  const today = new Date().toISOString().split('T')[0];
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const tomorrowStr = tomorrow.toISOString().split('T')[0];

  const [guestMode, setGuestMode] = useState<'EXISTING' | 'NEW'>('EXISTING');
  const [selectedGuestId, setSelectedGuestId] = useState<number>(guests[0]?.id || 1);
  const [newFirstName, setNewFirstName] = useState('');
  const [newLastName, setNewLastName] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [roomTypeId, setRoomTypeId] = useState<number>(roomTypes[0]?.id || 1);
  const [assignedRoomId, setAssignedRoomId] = useState<string>('');
  const [checkInDate, setCheckInDate] = useState(today);
  const [checkOutDate, setCheckOutDate] = useState(tomorrowStr);
  const [numAdults, setNumAdults] = useState(1);
  const [numChildren, setNumChildren] = useState(0);
  const [customRate, setCustomRate] = useState<string>('');
  const [specialRequests, setSpecialRequests] = useState('');

  // Selected room type rate
  const selectedType = roomTypes.find(rt => rt.id === Number(roomTypeId));
  const ratePerNight = customRate ? Number(customRate) : (selectedType?.baseRate || 2000);

  // Calculate nights
  const diffTime = Math.abs(new Date(checkOutDate).getTime() - new Date(checkInDate).getTime());
  const nights = Math.max(1, Math.ceil(diffTime / (1000 * 60 * 60 * 24)));
  const estimatedTotal = nights * ratePerNight;

  // Filtered reservations
  const filtered = reservations.filter(res => {
    const guest = getGuest(res.guestId);
    const q = search.toLowerCase();
    const matchSearch =
      res.bookingReference.toLowerCase().includes(q) ||
      (guest && (guest.firstName.toLowerCase().includes(q) || guest.lastName.toLowerCase().includes(q) || guest.phone.includes(q)));

    if (!matchSearch) return false;
    if (statusFilter !== 'ALL' && res.status !== statusFilter) return false;
    return true;
  });

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (checkOutDate <= checkInDate) {
      alert('Check-out date must be after check-in date');
      return;
    }

    createReservation({
      guestId: guestMode === 'EXISTING' ? Number(selectedGuestId) : undefined,
      newGuest: guestMode === 'NEW' ? {
        firstName: newFirstName,
        lastName: newLastName,
        phone: newPhone,
        email: newEmail
      } : undefined,
      roomTypeId: Number(roomTypeId),
      assignedRoomId: assignedRoomId ? Number(assignedRoomId) : null,
      checkInDate,
      checkOutDate,
      numAdults: Number(numAdults),
      numChildren: Number(numChildren),
      ratePerNight,
      specialRequests
    });

    setShowAddModal(false);
  };

  return (
    <div className="space-y-6">
      {/* Page Title & Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-extrabold text-slate-900 tracking-tight">Reservation Bookings</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Manage advance hotel bookings, assign rooms, and check in arriving guests.
          </p>
        </div>

        <button
          onClick={() => setShowAddModal(true)}
          className="cursor-pointer px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 active:scale-95 text-white text-xs font-semibold shadow-xs flex items-center gap-1.5 self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>New Reservation</span>
        </button>
      </div>

      {/* Search & Filters */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-xs flex flex-wrap items-center justify-between gap-3">
        <div className="flex-1 min-w-[240px] relative">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search by booking ref, guest name, or phone..."
            className="w-full text-xs font-medium pl-9 pr-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-slate-800 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500"
          />
        </div>

        <div className="flex items-center gap-2">
          <select
            value={statusFilter}
            onChange={e => setStatusFilter(e.target.value)}
            className="text-xs font-semibold px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-slate-700 focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500"
          >
            <option value="ALL">All Statuses</option>
            <option value="CONFIRMED">Confirmed</option>
            <option value="CHECKED_IN">Checked In</option>
            <option value="CHECKED_OUT">Checked Out</option>
            <option value="CANCELLED">Cancelled</option>
          </select>
        </div>
      </div>

      {/* Reservations Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50/80 text-slate-400 font-bold uppercase tracking-wider text-[10px] border-b border-slate-200/80">
              <tr>
                <th className="px-5 py-3.5">Booking Ref</th>
                <th className="px-4 py-3.5">Guest Name</th>
                <th className="px-4 py-3.5">Room Category</th>
                <th className="px-4 py-3.5">Assigned Room</th>
                <th className="px-4 py-3.5">Stay Dates</th>
                <th className="px-4 py-3.5">Est. Total</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium">
              {filtered.length > 0 ? (
                filtered.map(res => {
                  const guest = getGuest(res.guestId);
                  const rt = getRoomType(res.roomTypeId);
                  const assignedRoom = res.assignedRoomId ? getRoom(res.assignedRoomId) : null;

                  const statusColors: Record<ReservationStatus, string> = {
                    CONFIRMED: 'bg-amber-50 text-amber-800 border-amber-200',
                    CHECKED_IN: 'bg-emerald-50 text-emerald-800 border-emerald-200',
                    CHECKED_OUT: 'bg-slate-100 text-slate-700 border-slate-200',
                    CANCELLED: 'bg-rose-50 text-rose-800 border-rose-200',
                    NO_SHOW: 'bg-red-50 text-red-800 border-red-200'
                  };

                  return (
                    <tr key={res.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="px-5 py-3.5">
                        <span className="font-extrabold text-amber-700 tracking-tight font-mono">{res.bookingReference}</span>
                        <div className="text-[10px] text-slate-400 mt-0.5">{res.createdAt.slice(0, 10)}</div>
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="font-bold text-slate-900">{guest?.firstName} {guest?.lastName}</div>
                        <div className="text-[11px] text-slate-400">{guest?.phone}</div>
                      </td>
                      <td className="px-4 py-3.5">
                        <span className="font-semibold text-slate-800">{rt?.name}</span>
                        <div className="text-[10px] text-slate-400">{rt?.code}</div>
                      </td>
                      <td className="px-4 py-3.5">
                        {assignedRoom ? (
                          <span className="px-2.5 py-1 rounded-lg text-xs font-extrabold bg-slate-100 text-slate-800 border border-slate-200">
                            Room {assignedRoom.roomNumber}
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-amber-50 text-amber-800 border border-amber-200">
                            Unassigned
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="text-slate-800 font-semibold">{res.checkInDate} &rarr; {res.checkOutDate}</div>
                        <div className="text-[11px] text-slate-400">
                          {Math.max(1, Math.ceil(Math.abs(new Date(res.checkOutDate).getTime() - new Date(res.checkInDate).getTime()) / (1000 * 60 * 60 * 24)))} Nights
                        </div>
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="font-extrabold text-slate-900">
                          ₹{(res.ratePerNight * Math.max(1, Math.ceil(Math.abs(new Date(res.checkOutDate).getTime() - new Date(res.checkInDate).getTime()) / (1000 * 60 * 60 * 24)))).toLocaleString('en-IN')}
                        </div>
                        <div className="text-[10px] text-slate-400">₹{res.ratePerNight.toLocaleString('en-IN')}/nt</div>
                      </td>
                      <td className="px-4 py-3.5">
                        <span className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold border ${statusColors[res.status]}`}>
                          {res.status.replace('_', ' ')}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        {res.status === 'CONFIRMED' && (
                          <button
                            onClick={() => onNavigate('arrivals', { checkInReservationId: res.id })}
                            className="cursor-pointer px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 active:scale-95 text-white text-xs font-semibold shadow-xs transition-all inline-flex items-center gap-1"
                          >
                            <LogIn className="w-3.5 h-3.5" />
                            <span>Check-In</span>
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={8} className="px-5 py-8 text-center text-slate-400">
                    No reservations matching filter criteria.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Reservation Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-xl w-full border border-slate-200 shadow-2xl overflow-hidden animate-scale-up">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
              <div className="flex items-center gap-2">
                <CalendarCheck className="w-5 h-5 text-amber-500" />
                <h3 className="font-extrabold text-base text-slate-900">Create New Reservation</h3>
              </div>
              <button onClick={() => setShowAddModal(false)} className="p-1 rounded-lg text-slate-400 hover:bg-slate-200">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreate} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
              {/* Guest Selection Toggle */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">Guest Profile</label>
                <div className="grid grid-cols-2 gap-2 p-1 bg-slate-100 rounded-xl">
                  <button
                    type="button"
                    onClick={() => setGuestMode('EXISTING')}
                    className={`py-1.5 text-xs font-bold rounded-lg transition-all ${
                      guestMode === 'EXISTING' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500 hover:text-slate-900'
                    }`}
                  >
                    Select Existing Guest
                  </button>
                  <button
                    type="button"
                    onClick={() => setGuestMode('NEW')}
                    className={`py-1.5 text-xs font-bold rounded-lg transition-all ${
                      guestMode === 'NEW' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500 hover:text-slate-900'
                    }`}
                  >
                    + Register New Guest
                  </button>
                </div>
              </div>

              {guestMode === 'EXISTING' ? (
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Select Guest</label>
                  <select
                    value={selectedGuestId}
                    onChange={e => setSelectedGuestId(Number(e.target.value))}
                    className="w-full text-xs font-semibold px-3 py-2 rounded-xl border border-slate-200 bg-slate-50"
                  >
                    {guests.map(g => (
                      <option key={g.id} value={g.id}>{g.firstName} {g.lastName} ({g.phone})</option>
                    ))}
                  </select>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-3 p-3 bg-slate-50 rounded-xl border border-slate-200/60">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">First Name *</label>
                    <input
                      type="text"
                      required
                      value={newFirstName}
                      onChange={e => setNewFirstName(e.target.value)}
                      placeholder="e.g. Ramesh"
                      className="w-full text-xs font-medium px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">Last Name *</label>
                    <input
                      type="text"
                      required
                      value={newLastName}
                      onChange={e => setNewLastName(e.target.value)}
                      placeholder="e.g. Kumar"
                      className="w-full text-xs font-medium px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white"
                    />
                  </div>
                  <div className="col-span-2">
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">Phone Number *</label>
                    <input
                      type="text"
                      required
                      value={newPhone}
                      onChange={e => setNewPhone(e.target.value)}
                      placeholder="+91 98765 00000"
                      className="w-full text-xs font-medium px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white"
                    />
                  </div>
                </div>
              )}

              {/* Room Type & Assignment */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Room Category *</label>
                  <select
                    value={roomTypeId}
                    onChange={e => setRoomTypeId(Number(e.target.value))}
                    className="w-full text-xs font-semibold px-3 py-2 rounded-xl border border-slate-200 bg-slate-50"
                  >
                    {roomTypes.map(rt => (
                      <option key={rt.id} value={rt.id}>{rt.name} (₹{rt.baseRate}/nt)</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Assign Room (Optional)</label>
                  <select
                    value={assignedRoomId}
                    onChange={e => setAssignedRoomId(e.target.value)}
                    className="w-full text-xs font-semibold px-3 py-2 rounded-xl border border-slate-200 bg-slate-50"
                  >
                    <option value="">Leave unassigned for arrival</option>
                    {rooms
                      .filter(r => r.roomTypeId === Number(roomTypeId))
                      .map(r => (
                        <option key={r.id} value={r.id}>Room {r.roomNumber} ({r.status})</option>
                      ))}
                  </select>
                </div>
              </div>

              {/* Dates */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Check-In Date *</label>
                  <input
                    type="date"
                    required
                    min={today}
                    value={checkInDate}
                    onChange={e => setCheckInDate(e.target.value)}
                    className="w-full text-xs font-semibold px-3 py-2 rounded-xl border border-slate-200 bg-slate-50"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Check-Out Date *</label>
                  <input
                    type="date"
                    required
                    min={checkInDate}
                    value={checkOutDate}
                    onChange={e => setCheckOutDate(e.target.value)}
                    className="w-full text-xs font-semibold px-3 py-2 rounded-xl border border-slate-200 bg-slate-50"
                  />
                </div>
              </div>

              {/* Rate & Occupants */}
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Adults</label>
                  <input
                    type="number"
                    min="1"
                    max="6"
                    value={numAdults}
                    onChange={e => setNumAdults(Number(e.target.value))}
                    className="w-full text-xs font-semibold px-3 py-2 rounded-xl border border-slate-200 bg-slate-50"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Children</label>
                  <input
                    type="number"
                    min="0"
                    max="4"
                    value={numChildren}
                    onChange={e => setNumChildren(Number(e.target.value))}
                    className="w-full text-xs font-semibold px-3 py-2 rounded-xl border border-slate-200 bg-slate-50"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Rate / Nt (₹)</label>
                  <input
                    type="number"
                    value={customRate}
                    onChange={e => setCustomRate(e.target.value)}
                    placeholder={`₹${selectedType?.baseRate || 2000}`}
                    className="w-full text-xs font-semibold px-3 py-2 rounded-xl border border-slate-200 bg-slate-50"
                  />
                </div>
              </div>

              {/* Summary Pill */}
              <div className="p-3 bg-amber-50/80 border border-amber-200 rounded-xl text-xs flex items-center justify-between">
                <div>
                  <span className="text-slate-500 font-medium">Estimated Stay: </span>
                  <strong className="text-slate-900">{nights} night{nights > 1 ? 's' : ''}</strong>
                </div>
                <div className="font-extrabold text-amber-700 text-sm">
                  Total: ₹{estimatedTotal.toLocaleString('en-IN')}
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-bold text-white bg-amber-500 hover:bg-amber-600 active:scale-95 rounded-xl shadow-xs transition-all cursor-pointer"
                >
                  Confirm Reservation
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
