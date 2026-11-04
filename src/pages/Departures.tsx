import React, { useState } from 'react';
import { LogOut, Calendar, Receipt, IndianRupee } from 'lucide-react';
import { usePMS } from '../context/PMSContext';

interface DeparturesProps {
  onNavigate: (tab: string, param?: any) => void;
}

export const Departures: React.FC<DeparturesProps> = ({ onNavigate }) => {
  const { stays, rooms, guests, invoices, getGuest, getRoom, calculateInvoiceTotals } = usePMS();

  const today = new Date().toISOString().split('T')[0];
  const [targetDate, setTargetDate] = useState(today);

  // Active stays scheduled for departure on or before targetDate
  const departingStays = stays.filter(s => s.status === 'ACTIVE' && s.expectedCheckOut <= targetDate);

  return (
    <div className="space-y-6">
      {/* Title & Filter */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-extrabold text-slate-900 tracking-tight">Front Desk Departures</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Guests due for check-out. Review guest folios, settle balances in ₹, and release rooms to housekeeping.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Calendar className="w-4 h-4 text-slate-400" />
          <input
            type="date"
            value={targetDate}
            onChange={e => setTargetDate(e.target.value)}
            className="text-xs font-semibold px-3 py-1.5 rounded-xl border border-slate-200 bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500"
          />
        </div>
      </div>

      {/* Departures Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50/80 text-slate-400 font-bold uppercase tracking-wider text-[10px] border-b border-slate-200/80">
              <tr>
                <th className="px-5 py-3.5">Room</th>
                <th className="px-4 py-3.5">Guest Name</th>
                <th className="px-4 py-3.5">Phone</th>
                <th className="px-4 py-3.5">Check-In Time</th>
                <th className="px-4 py-3.5">Folio Total</th>
                <th className="px-4 py-3.5">Paid So Far</th>
                <th className="px-4 py-3.5">Outstanding Balance</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium">
              {departingStays.length > 0 ? (
                departingStays.map(stay => {
                  const guest = getGuest(stay.guestId);
                  const room = getRoom(stay.roomId);
                  const invoice = invoices.find(inv => inv.stayId === stay.id);
                  const totals = invoice ? calculateInvoiceTotals(invoice) : { total: 0, paid: 0, balance: 0 };

                  return (
                    <tr key={stay.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="px-5 py-3.5">
                        <span className="font-extrabold text-sm px-2.5 py-1 rounded-lg bg-rose-50 text-rose-700 border border-rose-200">
                          Room {room?.roomNumber}
                        </span>
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="font-bold text-slate-900">{guest?.firstName} {guest?.lastName}</div>
                        <div className="text-[11px] text-slate-400">{guest?.nationality}</div>
                      </td>
                      <td className="px-4 py-3.5 text-slate-600 font-mono">
                        {guest?.phone}
                      </td>
                      <td className="px-4 py-3.5 text-slate-500">
                        {stay.checkInTime.slice(0, 16).replace('T', ' ')}
                      </td>
                      <td className="px-4 py-3.5 font-bold text-slate-800">
                        ₹{totals.total.toLocaleString('en-IN')}
                      </td>
                      <td className="px-4 py-3.5 text-emerald-600 font-semibold">
                        ₹{totals.paid.toLocaleString('en-IN')}
                      </td>
                      <td className="px-4 py-3.5">
                        <span className={`font-extrabold text-xs ${totals.balance > 0 ? 'text-rose-600' : 'text-emerald-600'}`}>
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
                    No departures pending for {targetDate}.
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
