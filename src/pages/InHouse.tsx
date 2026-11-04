import React, { useState } from 'react';
import { Users, Search, Receipt, LogOut, ArrowRight, Bed } from 'lucide-react';
import { usePMS } from '../context/PMSContext';

interface InHouseProps {
  onNavigate: (tab: string, param?: any) => void;
}

export const InHouse: React.FC<InHouseProps> = ({ onNavigate }) => {
  const { stays, rooms, guests, invoices, getGuest, getRoom, calculateInvoiceTotals } = usePMS();
  const [search, setSearch] = useState('');

  const activeStays = stays.filter(s => s.status === 'ACTIVE');

  const filtered = activeStays.filter(s => {
    const guest = getGuest(s.guestId);
    const room = getRoom(s.roomId);
    const q = search.toLowerCase();
    return (
      (guest && (guest.firstName.toLowerCase().includes(q) || guest.lastName.toLowerCase().includes(q) || guest.phone.includes(q))) ||
      (room && room.roomNumber.includes(q))
    );
  });

  return (
    <div className="space-y-6">
      {/* Title & Count */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-extrabold text-slate-900 tracking-tight">In-House Guests</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            All active guests currently staying in the hotel. Manage folios, record incidental charges, or check out.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="px-3 py-1.5 rounded-xl bg-indigo-50 border border-indigo-200 text-indigo-700 text-xs font-bold">
            {activeStays.length} Active Stays
          </span>
        </div>
      </div>

      {/* Search Bar */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-xs">
        <div className="relative max-w-md">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search by guest name, room number, or phone..."
            className="w-full text-xs font-medium pl-9 pr-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-slate-800 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500"
          />
        </div>
      </div>

      {/* In-House Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50/80 text-slate-400 font-bold uppercase tracking-wider text-[10px] border-b border-slate-200/80">
              <tr>
                <th className="px-5 py-3.5">Room</th>
                <th className="px-4 py-3.5">Guest Name</th>
                <th className="px-4 py-3.5">Contact Phone</th>
                <th className="px-4 py-3.5">Check-In Time</th>
                <th className="px-4 py-3.5">Expected Departure</th>
                <th className="px-4 py-3.5">Folio Total</th>
                <th className="px-4 py-3.5">Balance Due</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium">
              {filtered.length > 0 ? (
                filtered.map(stay => {
                  const guest = getGuest(stay.guestId);
                  const room = getRoom(stay.roomId);
                  const invoice = invoices.find(inv => inv.stayId === stay.id);
                  const totals = invoice ? calculateInvoiceTotals(invoice) : { total: 0, balance: 0 };

                  return (
                    <tr key={stay.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="px-5 py-3.5">
                        <span className="font-extrabold text-sm px-2.5 py-1 rounded-lg bg-rose-50 text-rose-700 border border-rose-200">
                          Room {room?.roomNumber}
                        </span>
                      </td>
                      <td className="px-4 py-3.5">
                        <button
                          onClick={() => onNavigate('guests', { guestId: stay.guestId })}
                          className="font-bold text-slate-900 hover:text-amber-600 text-left cursor-pointer"
                        >
                          {guest?.firstName} {guest?.lastName}
                        </button>
                        <div className="text-[11px] text-slate-400">{guest?.nationality}</div>
                      </td>
                      <td className="px-4 py-3.5 font-mono text-slate-600">
                        {guest?.phone}
                      </td>
                      <td className="px-4 py-3.5 text-slate-500">
                        {stay.checkInTime.slice(0, 16).replace('T', ' ')}
                      </td>
                      <td className="px-4 py-3.5">
                        <span className="font-semibold text-slate-800">{stay.expectedCheckOut}</span>
                      </td>
                      <td className="px-4 py-3.5 font-extrabold text-slate-900">
                        ₹{totals.total.toLocaleString('en-IN')}
                      </td>
                      <td className="px-4 py-3.5">
                        <span className={`font-extrabold ${totals.balance > 0 ? 'text-rose-600' : 'text-emerald-600'}`}>
                          ₹{totals.balance.toLocaleString('en-IN')}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          {invoice && (
                            <button
                              onClick={() => onNavigate('invoice', invoice.id)}
                              className="cursor-pointer px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold flex items-center gap-1"
                            >
                              <Receipt className="w-3.5 h-3.5" />
                              <span>Folio</span>
                            </button>
                          )}
                          <button
                            onClick={() => onNavigate('checkout', stay.id)}
                            className="cursor-pointer px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 active:scale-95 text-white text-xs font-semibold shadow-xs flex items-center gap-1"
                          >
                            <LogOut className="w-3.5 h-3.5" />
                            <span>Check-Out</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={8} className="px-5 py-8 text-center text-slate-400">
                    No active in-house stays found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
