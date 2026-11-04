import React, { useState, useEffect } from 'react';
import { LogIn, Calendar, Bed, CheckCircle2, ArrowRight, X } from 'lucide-react';
import { usePMS } from '../context/PMSContext';

interface ArrivalsProps {
  onNavigate: (tab: string, param?: any) => void;
  param?: { checkInReservationId?: number };
}

export const Arrivals: React.FC<ArrivalsProps> = ({ onNavigate, param }) => {
  const {
    reservations, rooms, roomTypes, guests,
    getGuest, getRoom, getRoomType, checkInReservation
  } = usePMS();

  const today = new Date().toISOString().split('T')[0];
  const [targetDate, setTargetDate] = useState(today);

  // Selected reservation to check in
  const [selectedResId, setSelectedResId] = useState<number | null>(param?.checkInReservationId || null);
  const [selectedRoomId, setSelectedRoomId] = useState<number | null>(null);
  const [checkInNotes, setCheckInNotes] = useState('');
  const [numOccupants, setNumOccupants] = useState(1);

  useEffect(() => {
    if (param?.checkInReservationId) {
      handleOpenCheckIn(param.checkInReservationId);
    }
  }, [param?.checkInReservationId]);

  const selectedRes = selectedResId ? reservations.find(r => r.id === selectedResId) : null;
  const selectedGuest = selectedRes ? getGuest(selectedRes.guestId) : null;
  const resRoomType = selectedRes ? getRoomType(selectedRes.roomTypeId) : null;

  // Filter reservations arriving on targetDate and CONFIRMED
  const arrivingReservations = reservations.filter(
    r => r.checkInDate === targetDate && r.status === 'CONFIRMED'
  );

  const handleOpenCheckIn = (resId: number) => {
    const res = reservations.find(r => r.id === resId);
    if (!res) return;
    setSelectedResId(resId);
    setNumOccupants(res.numAdults);
    setCheckInNotes(res.specialRequests || '');

    // If already assigned room, use it; else find first clean available room of that type
    if (res.assignedRoomId) {
      setSelectedRoomId(res.assignedRoomId);
    } else {
      const available = rooms.find(r => r.roomTypeId === res.roomTypeId && r.status === 'AVAILABLE');
      setSelectedRoomId(available?.id || null);
    }
  };

  const handleConfirmCheckIn = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedResId || !selectedRoomId) {
      alert('Please select an available room.');
      return;
    }

    const { invoiceId } = checkInReservation(selectedResId, selectedRoomId, numOccupants, checkInNotes);
    setSelectedResId(null);
    onNavigate('invoice', invoiceId);
  };

  return (
    <div className="space-y-6">
      {/* Title & Date Picker */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-extrabold text-slate-900 tracking-tight">Front Desk Arrivals</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Arriving guests scheduled for check-in today. Assign rooms, issue keys, and generate billing folios.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Calendar className="w-4 h-4 text-slate-400" />
          <input
            type="date"
            value={targetDate}
            onChange={e => setTargetDate(e.target.value)}
            className="text-xs font-semibold px-3 py-1.5 rounded-xl border border-slate-200 bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
          />
        </div>
      </div>

      {/* Arrivals List Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50/80 text-slate-400 font-bold uppercase tracking-wider text-[10px] border-b border-slate-200/80">
              <tr>
                <th className="px-5 py-3.5">Booking Ref</th>
                <th className="px-4 py-3.5">Guest Name</th>
                <th className="px-4 py-3.5">Category</th>
                <th className="px-4 py-3.5">Assigned Room</th>
                <th className="px-4 py-3.5">Departure Date</th>
                <th className="px-4 py-3.5">Est. Bill</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium">
              {arrivingReservations.length > 0 ? (
                arrivingReservations.map(res => {
                  const guest = getGuest(res.guestId);
                  const rt = getRoomType(res.roomTypeId);
                  const room = res.assignedRoomId ? getRoom(res.assignedRoomId) : null;
                  const diffTime = Math.abs(new Date(res.checkOutDate).getTime() - new Date(res.checkInDate).getTime());
                  const nights = Math.max(1, Math.ceil(diffTime / (1000 * 60 * 60 * 24)));
                  const total = nights * res.ratePerNight;

                  return (
                    <tr key={res.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="px-5 py-3.5 font-bold font-mono text-emerald-700">
                        {res.bookingReference}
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
                        {room ? (
                          <span className="px-2.5 py-1 rounded-lg text-xs font-extrabold bg-slate-100 text-slate-800 border border-slate-200">
                            Room {room.roomNumber}
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-amber-50 text-amber-800 border border-amber-200">
                            Awaiting Room
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="text-slate-800 font-semibold">{res.checkOutDate}</div>
                        <div className="text-[10px] text-slate-400">{nights} night{nights > 1 ? 's' : ''}</div>
                      </td>
                      <td className="px-4 py-3.5 font-extrabold text-slate-900">
                        ₹{total.toLocaleString('en-IN')}
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <button
                          onClick={() => handleOpenCheckIn(res.id)}
                          className="cursor-pointer px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 active:scale-95 text-white text-xs font-semibold shadow-xs transition-all inline-flex items-center gap-1.5"
                        >
                          <LogIn className="w-3.5 h-3.5" />
                          <span>Check In</span>
                        </button>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={7} className="px-5 py-8 text-center text-slate-400">
                    No confirmed arrivals found for {targetDate}.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Check-In Modal */}
      {selectedRes && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full border border-slate-200 shadow-2xl overflow-hidden animate-scale-up">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
              <div className="flex items-center gap-2">
                <LogIn className="w-5 h-5 text-emerald-600" />
                <h3 className="font-extrabold text-base text-slate-900">Check In Arriving Guest</h3>
              </div>
              <button onClick={() => setSelectedResId(null)} className="p-1 rounded-lg text-slate-400 hover:bg-slate-200 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleConfirmCheckIn} className="p-6 space-y-4">
              <div className="p-3.5 rounded-xl bg-emerald-50/60 border border-emerald-200 text-xs">
                <div className="font-bold text-sm text-slate-900">{selectedGuest?.firstName} {selectedGuest?.lastName}</div>
                <div className="text-slate-600 mt-0.5">
                  Ref: <span className="font-mono font-bold text-emerald-800">{selectedRes.bookingReference}</span> &bull; {resRoomType?.name} (₹{selectedRes.ratePerNight}/nt)
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Assign Room <span className="text-rose-500">*</span>
                </label>
                <select
                  required
                  value={selectedRoomId || ''}
                  onChange={e => setSelectedRoomId(Number(e.target.value))}
                  className="w-full text-xs font-semibold px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 focus:bg-white"
                >
                  <option value="">-- Choose Room --</option>
                  {rooms
                    .filter(r => r.status === 'AVAILABLE' || r.id === selectedRes.assignedRoomId)
                    .map(r => {
                      const rt = getRoomType(r.roomTypeId);
                      return (
                        <option key={r.id} value={r.id}>
                          Room {r.roomNumber} - {rt?.name} ({r.status})
                        </option>
                      );
                    })}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Number of Occupants</label>
                  <input
                    type="number"
                    min="1"
                    max="6"
                    value={numOccupants}
                    onChange={e => setNumOccupants(Number(e.target.value))}
                    className="w-full text-xs font-semibold px-3 py-2 rounded-xl border border-slate-200 bg-slate-50"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Rate per Night (₹)</label>
                  <input
                    type="text"
                    disabled
                    value={`₹${selectedRes.ratePerNight}`}
                    className="w-full text-xs font-semibold px-3 py-2 rounded-xl border border-slate-200 bg-slate-100 text-slate-500 cursor-not-allowed"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Arrival Notes</label>
                <input
                  type="text"
                  value={checkInNotes}
                  onChange={e => setCheckInNotes(e.target.value)}
                  placeholder="Key issued, luggage assistance..."
                  className="w-full text-xs font-semibold px-3 py-2 rounded-xl border border-slate-200 bg-slate-50"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setSelectedResId(null)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 active:scale-95 rounded-xl shadow-xs transition-all cursor-pointer"
                >
                  Confirm Check-In
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
