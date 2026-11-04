import React, { useState } from 'react';
import {
  Layers, Filter, Sparkles, AlertCircle, CheckCircle, Bed,
  CalendarCheck, User, Receipt, LogOut, Brush, ArrowRight, LogIn
} from 'lucide-react';
import { usePMS } from '../context/PMSContext';
import { RoomStatus } from '../types/pms';

interface RoomMatrixProps {
  onNavigate: (tab: string, param?: any) => void;
}

export const RoomMatrix: React.FC<RoomMatrixProps> = ({ onNavigate }) => {
  const {
    rooms, roomTypes, reservations, stays, invoices,
    getRoomType, getGuest, markRoomClean, updateRoomStatus, getStayForRoom
  } = usePMS();

  const [typeFilter, setTypeFilter] = useState<string>('ALL');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');

  const today = new Date().toISOString().split('T')[0];

  // Unassigned reservations for today (e.g. Bobby Sir's reservation)
  const unassignedReservations = reservations.filter(
    r => !r.assignedRoomId && r.status === 'CONFIRMED' && r.checkInDate <= today && r.checkOutDate >= today
  );

  // Filtered rooms
  const filteredRooms = rooms.filter(r => {
    if (typeFilter !== 'ALL' && r.roomTypeId !== Number(typeFilter)) return false;
    if (statusFilter !== 'ALL' && r.status !== statusFilter) return false;
    return true;
  });

  const floors = Array.from(new Set(rooms.map(r => r.floor))).sort((a, b) => a - b);

  return (
    <div className="space-y-6">
      {/* Page Title & Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-extrabold text-slate-900 tracking-tight">Front Desk Room Rack & Matrix</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Real-time visual floor plan, housekeeping statuses, and 1-click front desk actions.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => onNavigate('walk-in')}
            className="cursor-pointer px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 active:scale-95 text-white text-xs font-semibold shadow-xs flex items-center gap-1.5"
          >
            <Bed className="w-3.5 h-3.5" />
            <span>Walk-In Check-In</span>
          </button>
        </div>
      </div>

      {/* Unassigned Reservations Banner */}
      {unassignedReservations.length > 0 && (
        <div className="bg-amber-50 border border-amber-300 rounded-2xl p-4 shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-3 animate-fade-in">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500 text-white flex items-center justify-center shrink-0 shadow-xs">
              <CalendarCheck className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs font-extrabold text-amber-900 uppercase tracking-wide">
                {unassignedReservations.length} Reservation{unassignedReservations.length > 1 ? 's' : ''} Awaiting Room Assignment Today
              </div>
              <div className="text-xs text-amber-800 font-medium mt-0.5 flex flex-wrap gap-2">
                {unassignedReservations.map(ures => {
                  const guest = getGuest(ures.guestId);
                  const rt = getRoomType(ures.roomTypeId);
                  return (
                    <span key={ures.id} className="font-semibold underline decoration-amber-400">
                      {guest?.firstName} {guest?.lastName} ({rt?.code} - {ures.bookingReference})
                    </span>
                  );
                })}
              </div>
            </div>
          </div>

          <button
            onClick={() => onNavigate('arrivals')}
            className="cursor-pointer px-3 py-1.5 bg-amber-900 hover:bg-amber-950 text-amber-100 text-xs font-bold rounded-lg shrink-0 flex items-center gap-1"
          >
            <span>Assign Rooms & Check-In</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Filter and Legend Bar */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-xs flex flex-wrap items-center justify-between gap-4">
        {/* Filters */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1.5 text-xs font-bold text-slate-500">
            <Filter className="w-3.5 h-3.5" />
            <span>Filters:</span>
          </div>

          <select
            value={typeFilter}
            onChange={e => setTypeFilter(e.target.value)}
            className="text-xs font-semibold px-3 py-1.5 rounded-lg border border-slate-200 bg-slate-50 text-slate-700 focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500"
          >
            <option value="ALL">All Room Types</option>
            {roomTypes.map(rt => (
              <option key={rt.id} value={rt.id}>{rt.name} ({rt.code})</option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={e => setStatusFilter(e.target.value)}
            className="text-xs font-semibold px-3 py-1.5 rounded-lg border border-slate-200 bg-slate-50 text-slate-700 focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500"
          >
            <option value="ALL">All Statuses</option>
            <option value="AVAILABLE">Available</option>
            <option value="OCCUPIED">Occupied</option>
            <option value="RESERVED">Reserved</option>
            <option value="CLEANING">Cleaning</option>
            <option value="OUT_OF_ORDER">Out of Order</option>
          </select>

          {(typeFilter !== 'ALL' || statusFilter !== 'ALL') && (
            <button
              onClick={() => { setTypeFilter('ALL'); setStatusFilter('ALL'); }}
              className="text-xs font-bold text-amber-600 hover:text-amber-700 cursor-pointer"
            >
              Reset
            </button>
          )}
        </div>

        {/* Legend */}
        <div className="flex flex-wrap items-center gap-3 text-xs font-medium text-slate-600">
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span> Available
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-rose-500"></span> Occupied
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-500"></span> Reserved
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-orange-500"></span> Cleaning
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-slate-400"></span> Out of Order
          </span>
        </div>
      </div>

      {/* Floor Groups */}
      <div className="space-y-6">
        {floors.map(floorNum => {
          const floorRooms = filteredRooms.filter(r => r.floor === floorNum);
          if (floorRooms.length === 0) return null;

          return (
            <div key={floorNum} className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs">
              <div className="flex items-center justify-between mb-4 border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-lg bg-slate-100 flex items-center justify-center text-xs font-black text-slate-700">
                    {floorNum}
                  </div>
                  <h2 className="text-sm font-extrabold text-slate-800 tracking-tight">Floor {floorNum}</h2>
                </div>
                <span className="text-xs text-slate-500 font-semibold">{floorRooms.length} Rooms</span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-2.5 sm:gap-3.5">
                {floorRooms.map(r => {
                  const roomType = getRoomType(r.roomTypeId);
                  const effectiveRate = r.currentRate || roomType?.baseRate || 2000;
                  const stay = getStayForRoom(r.id);
                  const occupant = stay ? getGuest(stay.guestId) : null;
                  const reservation = reservations.find(res => res.assignedRoomId === r.id && res.status === 'CONFIRMED');
                  const reservedGuest = reservation ? getGuest(reservation.guestId) : null;
                  const stayInvoice = stay ? invoices.find(inv => inv.stayId === stay.id) : null;

                  // Card border & badge color mapping
                  const statusConfig = {
                    AVAILABLE: {
                      border: 'border-emerald-200 bg-white hover:border-emerald-400',
                      badge: 'bg-emerald-50 text-emerald-700 border-emerald-200',
                      label: 'Available'
                    },
                    OCCUPIED: {
                      border: 'border-rose-200 bg-rose-50/20 hover:border-rose-400',
                      badge: 'bg-rose-50 text-rose-700 border-rose-200',
                      label: 'Occupied'
                    },
                    RESERVED: {
                      border: 'border-amber-200 bg-amber-50/20 hover:border-amber-400',
                      badge: 'bg-amber-50 text-amber-700 border-amber-200',
                      label: 'Reserved'
                    },
                    CLEANING: {
                      border: 'border-orange-200 bg-orange-50/20 hover:border-orange-400',
                      badge: 'bg-orange-50 text-orange-700 border-orange-200',
                      label: 'Cleaning'
                    },
                    OUT_OF_ORDER: {
                      border: 'border-slate-300 bg-slate-50',
                      badge: 'bg-slate-100 text-slate-700 border-slate-300',
                      label: 'Out of Order'
                    }
                  }[r.status];

                  return (
                    <div
                      key={r.id}
                      className={`rounded-2xl border p-3.5 flex flex-col justify-between transition-all duration-200 card-hover-lift shadow-2xs ${statusConfig.border}`}
                    >
                      <div>
                        {/* Header: Room Number & Status Badge */}
                        <div className="flex items-center justify-between mb-1.5">
                          <span className="font-extrabold text-base text-slate-900 tracking-tight">
                            {r.roomNumber}
                          </span>
                          <span className={`px-2 py-0.5 rounded-md text-[10px] font-extrabold border ${statusConfig.badge}`}>
                            {statusConfig.label}
                          </span>
                        </div>

                        {/* Room Type & Rate */}
                        <div className="flex items-center justify-between text-xs text-slate-500 mb-2 font-medium">
                          <span className="font-bold text-slate-700">{roomType?.code}</span>
                          <span className="font-bold text-slate-900">₹{effectiveRate.toLocaleString('en-IN')}<span className="text-[10px] text-slate-400 font-normal">/nt</span></span>
                        </div>

                        {/* Clean Status Pill with 1-click toggle */}
                        <div className="mb-2.5">
                          <button
                            onClick={() => {
                              if (r.cleanStatus === 'DIRTY') markRoomClean(r.id);
                            }}
                            title={r.cleanStatus === 'DIRTY' ? 'Click to mark clean' : 'Clean room'}
                            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold border transition-colors cursor-pointer ${
                              r.cleanStatus === 'CLEAN'
                                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                : 'bg-amber-50 text-amber-800 border-amber-300 hover:bg-emerald-100'
                            }`}
                          >
                            <Brush className="w-2.5 h-2.5" />
                            <span>{r.cleanStatus}</span>
                            {r.cleanStatus === 'DIRTY' && <span className="underline ml-0.5">&rarr; Clean</span>}
                          </button>
                        </div>

                        {/* Occupant / Reservation Details */}
                        {occupant && stay && (
                          <div className="bg-white/80 border border-slate-200/80 rounded-xl p-2 mb-2 text-xs">
                            <div className="font-bold text-slate-800 truncate flex items-center gap-1">
                              <User className="w-3 h-3 text-rose-500 shrink-0" />
                              <span className="truncate">{occupant.firstName} {occupant.lastName}</span>
                            </div>
                            <div className="text-[11px] text-slate-500 mt-0.5">
                              Dep: {stay.expectedCheckOut}
                            </div>
                          </div>
                        )}

                        {reservedGuest && reservation && !occupant && (
                          <div className="bg-amber-50/80 border border-amber-200 rounded-xl p-2 mb-2 text-xs">
                            <div className="font-bold text-amber-900 truncate flex items-center gap-1">
                              <CalendarCheck className="w-3 h-3 text-amber-600 shrink-0" />
                              <span className="truncate">{reservedGuest.firstName} {reservedGuest.lastName}</span>
                            </div>
                            <div className="text-[10px] text-amber-700 mt-0.5 font-mono">
                              {reservation.bookingReference}
                            </div>
                          </div>
                        )}
                      </div>

                      {/* 1-Click Action Buttons */}
                      <div className="pt-2 border-t border-slate-100 mt-2">
                        {r.status === 'AVAILABLE' && (
                          <button
                            onClick={() => onNavigate('walk-in', { preselectedRoomId: r.id })}
                            className="w-full py-1.5 px-2 bg-emerald-600 hover:bg-emerald-700 active:scale-95 text-white text-xs font-semibold rounded-lg shadow-2xs transition-all flex items-center justify-center gap-1 cursor-pointer"
                          >
                            <Bed className="w-3 h-3" />
                            <span>Check-In</span>
                          </button>
                        )}

                        {r.status === 'OCCUPIED' && stay && (
                          <div className="grid grid-cols-2 gap-1.5">
                            {stayInvoice && (
                              <button
                                onClick={() => onNavigate('invoice', stayInvoice.id)}
                                className="py-1 px-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-lg transition-colors flex items-center justify-center gap-1 cursor-pointer"
                              >
                                <Receipt className="w-3 h-3" />
                                <span>Folio</span>
                              </button>
                            )}
                            <button
                              onClick={() => onNavigate('checkout', stay.id)}
                              className="py-1 px-2 bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold rounded-lg shadow-2xs transition-colors flex items-center justify-center gap-1 cursor-pointer"
                            >
                              <LogOut className="w-3 h-3" />
                              <span>Out</span>
                            </button>
                          </div>
                        )}

                        {r.status === 'RESERVED' && reservation && (
                          <button
                            onClick={() => onNavigate('arrivals', { checkInReservationId: reservation.id })}
                            className="w-full py-1.5 px-2 bg-amber-500 hover:bg-amber-600 active:scale-95 text-white text-xs font-semibold rounded-lg shadow-2xs transition-all flex items-center justify-center gap-1 cursor-pointer"
                          >
                            <LogIn className="w-3 h-3" />
                            <span>Check-In Res</span>
                          </button>
                        )}

                        {r.status === 'CLEANING' && (
                          <button
                            onClick={() => markRoomClean(r.id)}
                            className="w-full py-1.5 px-2 bg-amber-500 hover:bg-amber-600 text-white text-xs font-semibold rounded-lg shadow-2xs transition-all flex items-center justify-center gap-1 cursor-pointer"
                          >
                            <CheckCircle className="w-3 h-3" />
                            <span>Mark Clean</span>
                          </button>
                        )}

                        {r.status === 'OUT_OF_ORDER' && (
                          <button
                            onClick={() => updateRoomStatus(r.id, 'AVAILABLE')}
                            className="w-full py-1.5 px-2 bg-slate-200 hover:bg-slate-300 text-slate-800 text-xs font-semibold rounded-lg transition-colors cursor-pointer"
                          >
                            Restore Room
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
