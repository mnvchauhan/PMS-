import React, { useState } from 'react';
import { usePMS } from '../context/PMSContext';
import { RoomStatus, CleanStatus } from '../types/pms';
import {
  BedDouble,
  Sparkles,
  Wrench,
  CheckCircle2,
  AlertTriangle,
  IndianRupee,
  Layers,
  Search
} from 'lucide-react';

interface RoomsManagementProps {
  onNavigate?: (tab: string, param?: any) => void;
}

export const RoomsManagement: React.FC<RoomsManagementProps> = ({ onNavigate }) => {
  const { rooms, roomTypes, updateRoomStatus, markRoomClean } = usePMS();
  const [floorFilter, setFloorFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [cleanlinessFilter, setCleanlinessFilter] = useState<string>('all');
  const [searchNumber, setSearchNumber] = useState('');
  const [feedback, setFeedback] = useState<string | null>(null);

  const floors = Array.from(new Set(rooms.map(r => r.floor))).sort((a, b) => a - b);

  const filteredRooms = rooms.filter(room => {
    if (floorFilter !== 'all' && room.floor.toString() !== floorFilter) return false;
    if (statusFilter !== 'all' && room.status !== statusFilter) return false;
    if (cleanlinessFilter !== 'all' && room.cleanStatus !== cleanlinessFilter) return false;
    if (searchNumber && !room.roomNumber.includes(searchNumber)) return false;
    return true;
  });

  const handleCleanToggle = (roomId: number, currentClean: CleanStatus) => {
    if (currentClean === 'DIRTY') {
      markRoomClean(roomId);
      showTempFeedback(`Room marked as Clean.`);
    } else {
      updateRoomStatus(roomId, 'CLEANING');
      showTempFeedback(`Room queued for cleaning.`);
    }
  };

  const handleMaintenanceToggle = (roomId: number, currentStatus: RoomStatus) => {
    if (currentStatus === 'OUT_OF_ORDER') {
      updateRoomStatus(roomId, 'AVAILABLE');
      showTempFeedback(`Room returned to service (Available).`);
    } else {
      updateRoomStatus(roomId, 'OUT_OF_ORDER');
      showTempFeedback(`Room placed Out of Order (Maintenance).`);
    }
  };

  const showTempFeedback = (msg: string) => {
    setFeedback(msg);
    setTimeout(() => setFeedback(null), 3000);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2.5">
            <BedDouble className="w-7 h-7 text-emerald-600" />
            Rooms & Inventory Management
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Configure hotel rooms, housekeeping readiness, maintenance locks, and tier rates in INR.
          </p>
        </div>
      </div>

      {feedback && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs px-4 py-3 rounded-xl flex items-center gap-2 shadow-xs transition-all">
          <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
          <span>{feedback}</span>
        </div>
      )}

      {/* Room Types & Pricing Summary Cards */}
      <div>
        <h2 className="text-sm font-semibold text-slate-800 uppercase tracking-wider mb-3 flex items-center gap-2">
          <Layers className="w-4 h-4 text-emerald-600" />
          Room Categories & Nightly Tariffs (INR ₹)
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {roomTypes.map(rt => {
            const count = rooms.filter(r => r.roomTypeId === rt.id).length;
            const availableCount = rooms.filter(r => r.roomTypeId === rt.id && r.status === 'AVAILABLE').length;
            return (
              <div key={rt.id} className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs hover:border-slate-300 transition-all">
                <div className="flex items-start justify-between">
                  <div>
                    <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                      {rt.code}
                    </span>
                    <h3 className="font-bold text-slate-900 text-sm mt-1">{rt.name}</h3>
                  </div>
                  <div className="text-right">
                    <span className="text-xs text-slate-400 block">Base Tariff</span>
                    <span className="font-bold text-slate-900 flex items-center text-sm">
                      <IndianRupee className="w-3.5 h-3.5 text-emerald-600" />
                      {rt.baseRate.toLocaleString('en-IN')}
                    </span>
                  </div>
                </div>
                <p className="text-xs text-slate-500 mt-2 line-clamp-1">{rt.description}</p>
                <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-600">
                  <span>Capacity: {rt.maxOccupancy} guests</span>
                  <span className="font-medium text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
                    {availableCount} / {count} Free
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Filters Toolbar */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Room #..."
                value={searchNumber}
                onChange={(e) => setSearchNumber(e.target.value)}
                className="pl-8 pr-3 py-1.5 border border-slate-200 rounded-xl text-xs w-28 text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
              />
            </div>

            {/* Floor filter */}
            <select
              value={floorFilter}
              onChange={(e) => setFloorFilter(e.target.value)}
              className="px-3 py-1.5 border border-slate-200 rounded-xl text-xs text-slate-700 bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
            >
              <option value="all">All Floors</option>
              {floors.map(f => (
                <option key={f} value={f.toString()}>Floor {f}</option>
              ))}
            </select>

            {/* Status filter */}
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-1.5 border border-slate-200 rounded-xl text-xs text-slate-700 bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
            >
              <option value="all">All Occupancy</option>
              <option value="AVAILABLE">Available</option>
              <option value="OCCUPIED">Occupied</option>
              <option value="RESERVED">Reserved</option>
              <option value="CLEANING">Cleaning</option>
              <option value="OUT_OF_ORDER">Out of Order</option>
            </select>

            {/* Cleanliness filter */}
            <select
              value={cleanlinessFilter}
              onChange={(e) => setCleanlinessFilter(e.target.value)}
              className="px-3 py-1.5 border border-slate-200 rounded-xl text-xs text-slate-700 bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
            >
              <option value="all">All Clean Status</option>
              <option value="CLEAN">Clean</option>
              <option value="DIRTY">Dirty</option>
            </select>
          </div>

          <div className="text-xs text-slate-500 font-medium">
            Showing <span className="font-bold text-slate-800">{filteredRooms.length}</span> of {rooms.length} rooms
          </div>
        </div>
      </div>

      {/* Room Table */}
      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="bg-slate-50/80 border-b border-slate-200 text-slate-500 font-semibold uppercase tracking-wider">
                <th className="px-5 py-3.5">Room</th>
                <th className="px-5 py-3.5">Type & Floor</th>
                <th className="px-5 py-3.5">Tariff (INR ₹)</th>
                <th className="px-5 py-3.5">Front Office Status</th>
                <th className="px-5 py-3.5">Housekeeping</th>
                <th className="px-5 py-3.5 text-right">Housekeeping Actions</th>
                <th className="px-5 py-3.5 text-right">Maintenance Lock</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {filteredRooms.map(room => {
                const rt = roomTypes.find(t => t.id === room.roomTypeId);
                const effectiveRate = room.currentRate ?? rt?.baseRate ?? 0;

                return (
                  <tr key={room.id} className="hover:bg-slate-50/70 transition-colors">
                    {/* Room Number */}
                    <td className="px-5 py-4 font-mono font-bold text-slate-900 text-sm">
                      {room.roomNumber}
                    </td>

                    {/* Room Type */}
                    <td className="px-5 py-4">
                      <div className="font-semibold text-slate-800">{rt?.name || 'Standard'}</div>
                      <div className="text-slate-400 text-[11px]">Floor {room.floor}</div>
                    </td>

                    {/* Rate */}
                    <td className="px-5 py-4 font-bold text-slate-900">
                      <span className="flex items-center">
                        <IndianRupee className="w-3.5 h-3.5 text-emerald-600" />
                        {effectiveRate.toLocaleString('en-IN')}
                      </span>
                    </td>

                    {/* Occupancy Status */}
                    <td className="px-5 py-4">
                      {room.status === 'AVAILABLE' && (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                          Available
                        </span>
                      )}
                      {room.status === 'OCCUPIED' && (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-rose-50 text-rose-700 border border-rose-200">
                          <span className="w-1.5 h-1.5 rounded-full bg-rose-500"></span>
                          Occupied
                        </span>
                      )}
                      {room.status === 'RESERVED' && (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-50 text-amber-700 border border-amber-200">
                          <span className="w-1.5 h-1.5 rounded-full bg-amber-500"></span>
                          Reserved
                        </span>
                      )}
                      {room.status === 'CLEANING' && (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-sky-50 text-sky-700 border border-sky-200">
                          <span className="w-1.5 h-1.5 rounded-full bg-sky-500"></span>
                          Cleaning
                        </span>
                      )}
                      {room.status === 'OUT_OF_ORDER' && (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-slate-100 text-slate-700 border border-slate-300">
                          <span className="w-1.5 h-1.5 rounded-full bg-slate-500"></span>
                          Out of Order
                        </span>
                      )}
                    </td>

                    {/* Cleanliness */}
                    <td className="px-5 py-4">
                      {room.cleanStatus === 'CLEAN' ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-medium bg-emerald-50 text-emerald-700 border border-emerald-200">
                          <Sparkles className="w-3 h-3 text-emerald-600" />
                          Clean
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-medium bg-amber-50 text-amber-800 border border-amber-200">
                          <AlertTriangle className="w-3 h-3 text-amber-600" />
                          Dirty
                        </span>
                      )}
                    </td>

                    {/* Quick Housekeeping Action */}
                    <td className="px-5 py-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => handleCleanToggle(room.id, room.cleanStatus)}
                          className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-[11px] font-medium transition-colors"
                        >
                          Cycle
                        </button>
                        <button
                          onClick={() => markRoomClean(room.id)}
                          disabled={room.cleanStatus === 'CLEAN'}
                          className={`px-2 py-1 rounded-lg text-[11px] font-medium transition-colors ${
                            room.cleanStatus === 'CLEAN'
                              ? 'text-slate-300 cursor-not-allowed'
                              : 'bg-emerald-50 hover:bg-emerald-100 text-emerald-700'
                          }`}
                        >
                          Mark Clean
                        </button>
                      </div>
                    </td>

                    {/* Maintenance Lock */}
                    <td className="px-5 py-4 text-right">
                      <button
                        onClick={() => handleMaintenanceToggle(room.id, room.status)}
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-medium transition-colors ${
                          room.status === 'OUT_OF_ORDER'
                            ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                            : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                        }`}
                      >
                        <Wrench className="w-3 h-3" />
                        {room.status === 'OUT_OF_ORDER' ? 'Unlock Room' : 'Out of Order'}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
