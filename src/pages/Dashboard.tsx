import React from 'react';
import {
  Users, LogIn, LogOut, IndianRupee, Layers, CheckCircle2,
  AlertTriangle, ArrowRight, ShieldCheck, Bed, Sparkles, Clock
} from 'lucide-react';
import { usePMS } from '../context/PMSContext';

interface DashboardProps {
  onNavigate: (tab: string, param?: any) => void;
}

export const Dashboard: React.FC<DashboardProps> = ({ onNavigate }) => {
  const { rooms, stays, reservations, invoices, handovers, getGuest, getRoom, calculateInvoiceTotals } = usePMS();
  const today = new Date().toISOString().split('T')[0];

  // Room counts
  const totalRooms = rooms.length;
  const availableRooms = rooms.filter(r => r.status === 'AVAILABLE').length;
  const occupiedRooms = rooms.filter(r => r.status === 'OCCUPIED').length;
  const reservedRooms = rooms.filter(r => r.status === 'RESERVED').length;
  const cleaningRooms = rooms.filter(r => r.status === 'CLEANING').length;
  const outOfOrderRooms = rooms.filter(r => r.status === 'OUT_OF_ORDER').length;
  const occupancyRate = totalRooms > 0 ? Math.round((occupiedRooms / totalRooms) * 100) : 0;

  // Active operations
  const todayArrivals = reservations.filter(r => r.checkInDate === today && r.status === 'CONFIRMED');
  const activeStays = stays.filter(s => s.status === 'ACTIVE');
  const todayDepartures = activeStays.filter(s => s.expectedCheckOut <= today);

  // Financial totals
  const totalPendingBalance = invoices.reduce((sum, inv) => {
    // only active stay invoices
    const stay = stays.find(s => s.id === inv.stayId);
    if (stay && stay.status === 'ACTIVE') {
      const { balance } = calculateInvoiceTotals(inv);
      return sum + balance;
    }
    return sum;
  }, 0);

  const latestHandover = handovers[0];

  // Group rooms by floor
  const floors = Array.from(new Set(rooms.map(r => r.floor))).sort((a, b) => a - b);

  return (
    <div className="space-y-6">
      {/* Top Banner / Welcome */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-amber-950 rounded-2xl p-6 text-white shadow-lg relative overflow-hidden">
        <div className="absolute right-0 top-0 bottom-0 w-1/3 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-amber-500/20 via-transparent to-transparent pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-amber-500/20 border border-amber-500/30 text-amber-300 text-xs font-semibold mb-2">
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              <span>WCSC PMS • Operations Hub</span>
            </div>
            <h1 className="text-2xl font-extrabold tracking-tight">Welcome to WCSC Luxury Hotel & Suites</h1>
            <p className="text-slate-300 text-xs mt-1 max-w-xl">
              Live room status, arrival check-in, folio management, and billing in Indian Rupees (₹).
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => onNavigate('walk-in')}
              className="cursor-pointer px-4 py-2 bg-emerald-600 hover:bg-emerald-500 active:scale-95 text-white font-semibold text-xs rounded-xl shadow-md transition-all flex items-center gap-2"
            >
              <span>Fast Walk-In</span>
            </button>
            <button
              onClick={() => onNavigate('matrix')}
              className="cursor-pointer px-4 py-2 bg-white/10 hover:bg-white/20 active:scale-95 text-white font-semibold text-xs rounded-xl border border-white/20 backdrop-blur-md transition-all flex items-center gap-2"
            >
              <span>Room Rack</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* KPI Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {/* Metric 1: Occupancy Rate */}
        <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Occupancy Rate</span>
            <div className="w-8 h-8 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center font-bold text-xs">
              %
            </div>
          </div>
          <div className="text-2xl font-extrabold text-slate-900 tracking-tight">{occupancyRate}%</div>
          <div className="w-full bg-slate-100 rounded-full h-1.5 mt-2 overflow-hidden">
            <div className="bg-amber-500 h-1.5 rounded-full transition-all duration-500" style={{ width: `${occupancyRate}%` }} />
          </div>
          <div className="text-[11px] text-slate-500 mt-2 font-medium">
            <strong className="text-slate-800">{occupiedRooms}</strong> of {totalRooms} rooms occupied
          </div>
        </div>

        {/* Metric 2: Today Arrivals */}
        <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Today's Arrivals</span>
            <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <LogIn className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-extrabold text-emerald-600 tracking-tight">{todayArrivals.length}</div>
          <div className="text-[11px] text-slate-500 mt-3 font-medium flex items-center justify-between">
            <span>Awaiting check-in</span>
            <button onClick={() => onNavigate('arrivals')} className="text-emerald-700 font-bold hover:underline cursor-pointer">
              View &rarr;
            </button>
          </div>
        </div>

        {/* Metric 3: In-House Guests */}
        <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">In-House Stays</span>
            <div className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-extrabold text-indigo-600 tracking-tight">{activeStays.length}</div>
          <div className="text-[11px] text-slate-500 mt-3 font-medium flex items-center justify-between">
            <span>{todayDepartures.length} due checkout</span>
            <button onClick={() => onNavigate('in-house')} className="text-indigo-700 font-bold hover:underline cursor-pointer">
              View &rarr;
            </button>
          </div>
        </div>

        {/* Metric 4: Pending Folio Balance */}
        <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Active Balance Due</span>
            <div className="w-8 h-8 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center">
              <IndianRupee className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-extrabold text-rose-600 tracking-tight">₹{totalPendingBalance.toLocaleString('en-IN')}</div>
          <div className="text-[11px] text-slate-500 mt-3 font-medium flex items-center justify-between">
            <span>Cash in drawer: ₹{(latestHandover?.cashInDrawer || 0).toLocaleString('en-IN')}</span>
          </div>
        </div>
      </div>

      {/* Room Status Pill Bar */}
      <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Bed className="w-4 h-4 text-slate-400" />
          <span className="text-xs font-bold text-slate-700 uppercase tracking-wider">Live Inventory</span>
        </div>
        <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
          <span className="px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200/60 flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
            Available ({availableRooms})
          </span>
          <span className="px-3 py-1 rounded-full bg-rose-50 text-rose-700 border border-rose-200/60 flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-rose-500"></span>
            Occupied ({occupiedRooms})
          </span>
          <span className="px-3 py-1 rounded-full bg-amber-50 text-amber-700 border border-amber-200/60 flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-amber-500"></span>
            Reserved ({reservedRooms})
          </span>
          <span className="px-3 py-1 rounded-full bg-orange-50 text-orange-700 border border-orange-200/60 flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-orange-500"></span>
            Cleaning ({cleaningRooms})
          </span>
          {outOfOrderRooms > 0 && (
            <span className="px-3 py-1 rounded-full bg-slate-100 text-slate-700 border border-slate-300 flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-slate-500"></span>
              Out of Order ({outOfOrderRooms})
            </span>
          )}
        </div>
      </div>

      {/* Two Column Grid: Operations */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Today's Expected Arrivals */}
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden flex flex-col">
          <div className="px-5 py-4 border-b border-slate-200/80 flex items-center justify-between bg-slate-50/50">
            <div className="flex items-center gap-2">
              <LogIn className="w-4 h-4 text-emerald-600" />
              <h2 className="text-sm font-bold text-slate-800">Today's Expected Arrivals</h2>
            </div>
            <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800">
              {todayArrivals.length}
            </span>
          </div>

          <div className="divide-y divide-slate-100 flex-1 overflow-y-auto max-h-72">
            {todayArrivals.length > 0 ? (
              todayArrivals.map(res => {
                const guest = getGuest(res.guestId);
                const assignedRoom = res.assignedRoomId ? getRoom(res.assignedRoomId) : null;
                return (
                  <div key={res.id} className="p-4 flex items-center justify-between hover:bg-slate-50/80 transition-colors">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-sm text-slate-900">{guest?.firstName} {guest?.lastName}</span>
                        {assignedRoom ? (
                          <span className="px-2 py-0.5 rounded-md text-[11px] font-bold bg-slate-100 text-slate-700 border border-slate-200">
                            Room {assignedRoom.roomNumber}
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded-md text-[11px] font-bold bg-amber-100 text-amber-800 border border-amber-200">
                            Room Unassigned
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-slate-500 mt-1 font-medium">
                        {res.bookingReference} &bull; {guest?.phone} &bull; ₹{res.ratePerNight.toLocaleString('en-IN')}/night
                      </div>
                    </div>

                    <button
                      onClick={() => onNavigate('arrivals', { checkInReservationId: res.id })}
                      className="cursor-pointer px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 active:scale-95 text-white text-xs font-semibold shadow-xs transition-all"
                    >
                      Check-In
                    </button>
                  </div>
                );
              })
            ) : (
              <div className="p-8 text-center text-slate-400 text-xs">
                No more arrivals scheduled for today.
              </div>
            )}
          </div>
          <div className="p-3 bg-slate-50 border-t border-slate-100 text-center">
            <button onClick={() => onNavigate('arrivals')} className="text-xs font-bold text-emerald-700 hover:underline cursor-pointer">
              View All Arrivals &rarr;
            </button>
          </div>
        </div>

        {/* Today's Departures */}
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden flex flex-col">
          <div className="px-5 py-4 border-b border-slate-200/80 flex items-center justify-between bg-slate-50/50">
            <div className="flex items-center gap-2">
              <LogOut className="w-4 h-4 text-rose-600" />
              <h2 className="text-sm font-bold text-slate-800">Departures Due Today</h2>
            </div>
            <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-rose-100 text-rose-800">
              {todayDepartures.length}
            </span>
          </div>

          <div className="divide-y divide-slate-100 flex-1 overflow-y-auto max-h-72">
            {todayDepartures.length > 0 ? (
              todayDepartures.map(stay => {
                const guest = getGuest(stay.guestId);
                const room = getRoom(stay.roomId);
                const inv = invoices.find(i => i.stayId === stay.id);
                const totals = inv ? calculateInvoiceTotals(inv) : { balance: 0 };
                return (
                  <div key={stay.id} className="p-4 flex items-center justify-between hover:bg-slate-50/80 transition-colors">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-sm text-slate-900">{guest?.firstName} {guest?.lastName}</span>
                        <span className="px-2 py-0.5 rounded-md text-[11px] font-bold bg-rose-50 text-rose-700 border border-rose-200">
                          Room {room?.roomNumber}
                        </span>
                      </div>
                      <div className="text-xs text-slate-500 mt-1 font-medium">
                        Balance Due: <strong className={totals.balance > 0 ? 'text-rose-600' : 'text-emerald-600'}>₹{totals.balance.toLocaleString('en-IN')}</strong>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      {inv && (
                        <button
                          onClick={() => onNavigate('invoice', inv.id)}
                          className="cursor-pointer px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold"
                        >
                          Folio
                        </button>
                      )}
                      <button
                        onClick={() => onNavigate('checkout', stay.id)}
                        className="cursor-pointer px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 active:scale-95 text-white text-xs font-semibold shadow-xs transition-all"
                      >
                        Check-Out
                      </button>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="p-8 text-center text-slate-400 text-xs">
                No departures due today.
              </div>
            )}
          </div>
          <div className="p-3 bg-slate-50 border-t border-slate-100 text-center">
            <button onClick={() => onNavigate('departures')} className="text-xs font-bold text-rose-700 hover:underline cursor-pointer">
              View All Departures &rarr;
            </button>
          </div>
        </div>
      </div>

      {/* Mini Floor Rack Snapshot */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Layers className="w-4 h-4 text-amber-600" />
            <h2 className="text-sm font-bold text-slate-800">Front Office Room Rack Quick Overview</h2>
          </div>
          <button
            onClick={() => onNavigate('matrix')}
            className="text-xs font-bold text-amber-600 hover:text-amber-700 flex items-center gap-1 cursor-pointer"
          >
            <span>Open Interactive Room Rack</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="space-y-4">
          {floors.map(floorNum => {
            const floorRooms = rooms.filter(r => r.floor === floorNum);
            return (
              <div key={floorNum} className="space-y-2">
                <div className="text-[11px] font-extrabold text-slate-400 uppercase tracking-wider">Floor {floorNum}</div>
                <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 lg:grid-cols-10 gap-2">
                  {floorRooms.map(r => {
                    const statusColors = {
                      AVAILABLE: 'bg-emerald-50 text-emerald-800 border-emerald-300 hover:bg-emerald-100',
                      OCCUPIED: 'bg-rose-50 text-rose-800 border-rose-300 hover:bg-rose-100',
                      RESERVED: 'bg-amber-50 text-amber-800 border-amber-300 hover:bg-amber-100',
                      CLEANING: 'bg-orange-50 text-orange-800 border-orange-300 hover:bg-orange-100',
                      OUT_OF_ORDER: 'bg-slate-100 text-slate-600 border-slate-300'
                    };
                    return (
                      <button
                        key={r.id}
                        onClick={() => onNavigate('matrix')}
                        className={`p-2 rounded-xl border text-center transition-all cursor-pointer ${statusColors[r.status]}`}
                      >
                        <div className="font-extrabold text-sm">{r.roomNumber}</div>
                        <div className="text-[9px] uppercase font-bold tracking-tight opacity-75">{r.status.slice(0, 4)}</div>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
