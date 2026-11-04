import React, { useState } from 'react';
import { Bell, Plus, CheckCircle2, Clock, X, AlertCircle } from 'lucide-react';
import { usePMS } from '../context/PMSContext';
import { RequestPriority, RequestStatus } from '../types/pms';

interface ServiceRequestsProps {
  onNavigate?: (tab: string, param?: any) => void;
}

export const ServiceRequests: React.FC<ServiceRequestsProps> = () => {
  const { requests, rooms, guests, getGuest, getRoom, createGuestRequest, updateRequestStatus } = usePMS();

  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [showAddModal, setShowAddModal] = useState(false);

  // New Request Form
  const [roomId, setRoomId] = useState<number>(rooms[0]?.id || 1);
  const [guestId, setGuestId] = useState<number>(guests[0]?.id || 1);
  const [requestText, setRequestText] = useState('');
  const [priority, setPriority] = useState<RequestPriority>('MEDIUM');

  const filtered = requests.filter(r => {
    if (statusFilter !== 'ALL' && r.status !== statusFilter) return false;
    return true;
  });

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!requestText) return;
    createGuestRequest({
      roomId: Number(roomId),
      guestId: Number(guestId),
      requestText,
      priority
    });
    setRequestText('');
    setShowAddModal(false);
  };

  const priorityColors: Record<RequestPriority, string> = {
    LOW: 'bg-slate-100 text-slate-700 border-slate-200',
    MEDIUM: 'bg-blue-50 text-blue-700 border-blue-200',
    HIGH: 'bg-amber-50 text-amber-800 border-amber-200',
    URGENT: 'bg-rose-50 text-rose-800 border-rose-300 font-extrabold animate-pulse'
  };

  const statusColors: Record<RequestStatus, string> = {
    PENDING: 'bg-amber-50 text-amber-800 border-amber-200',
    IN_PROGRESS: 'bg-blue-50 text-blue-700 border-blue-200',
    COMPLETED: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    CANCELLED: 'bg-slate-100 text-slate-600 border-slate-200'
  };

  return (
    <div className="space-y-6">
      {/* Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-extrabold text-slate-900 tracking-tight">Guest Service Requests</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Track housekeeping, bell desk, maintenance, and concierge tasks for in-house guests.
          </p>
        </div>

        <button
          onClick={() => setShowAddModal(true)}
          className="cursor-pointer px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 active:scale-95 text-white text-xs font-semibold shadow-xs flex items-center gap-1.5 self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Log Request</span>
        </button>
      </div>

      {/* Filter Bar */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-xs flex items-center gap-3">
        <span className="text-xs font-bold text-slate-500">Filter by Status:</span>
        <div className="flex flex-wrap items-center gap-2">
          {['ALL', 'PENDING', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED'].map(st => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                statusFilter === st
                  ? 'bg-amber-500 text-white shadow-xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {st.replace('_', ' ')}
            </button>
          ))}
        </div>
      </div>

      {/* Requests Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map(req => {
          const room = getRoom(req.roomId);
          const guest = getGuest(req.guestId);

          return (
            <div key={req.id} className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs flex flex-col justify-between space-y-4">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <span className="font-extrabold text-sm px-2.5 py-0.5 rounded-lg bg-slate-100 text-slate-900 border border-slate-200">
                      Room {room?.roomNumber}
                    </span>
                    <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold border ${priorityColors[req.priority]}`}>
                      {req.priority}
                    </span>
                  </div>

                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${statusColors[req.status]}`}>
                    {req.status.replace('_', ' ')}
                  </span>
                </div>

                <p className="text-xs font-bold text-slate-800 leading-relaxed mt-2">{req.requestText}</p>

                <div className="text-[11px] text-slate-400 mt-2">
                  Guest: <strong className="text-slate-600">{guest?.firstName} {guest?.lastName}</strong> ({guest?.phone})
                </div>
              </div>

              {/* Status Action Buttons */}
              <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                <span className="text-[10px] text-slate-400 font-mono">
                  {req.createdAt.slice(11, 16)}
                </span>

                <div className="flex items-center gap-1.5">
                  {req.status === 'PENDING' && (
                    <button
                      onClick={() => updateRequestStatus(req.id, 'IN_PROGRESS')}
                      className="cursor-pointer px-2.5 py-1 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700 font-bold text-[11px] border border-blue-200"
                    >
                      Start Task
                    </button>
                  )}
                  {req.status !== 'COMPLETED' && (
                    <button
                      onClick={() => updateRequestStatus(req.id, 'COMPLETED')}
                      className="cursor-pointer px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[11px] shadow-xs flex items-center gap-1"
                    >
                      <CheckCircle2 className="w-3 h-3" />
                      <span>Complete</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Add Request Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full border border-slate-200 shadow-2xl p-6 space-y-4 animate-scale-up">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-extrabold text-base text-slate-900">Log Guest Service Request</h3>
              <button onClick={() => setShowAddModal(false)} className="p-1 rounded-lg text-slate-400 hover:bg-slate-100">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreate} className="space-y-3.5">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Target Room *</label>
                <select
                  value={roomId}
                  onChange={e => setRoomId(Number(e.target.value))}
                  className="w-full text-xs font-semibold px-3 py-2 rounded-xl border border-slate-200 bg-slate-50"
                >
                  {rooms.map(r => (
                    <option key={r.id} value={r.id}>Room {r.roomNumber} ({r.status})</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Guest Name *</label>
                <select
                  value={guestId}
                  onChange={e => setGuestId(Number(e.target.value))}
                  className="w-full text-xs font-semibold px-3 py-2 rounded-xl border border-slate-200 bg-slate-50"
                >
                  {guests.map(g => (
                    <option key={g.id} value={g.id}>{g.firstName} {g.lastName}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Urgency / Priority</label>
                <select
                  value={priority}
                  onChange={e => setPriority(e.target.value as any)}
                  className="w-full text-xs font-semibold px-3 py-2 rounded-xl border border-slate-200 bg-slate-50"
                >
                  <option value="LOW">Low (Routine maintenance)</option>
                  <option value="MEDIUM">Medium (Housekeeping items)</option>
                  <option value="HIGH">High (Airport transfer, urgent delivery)</option>
                  <option value="URGENT">Urgent (Immediate assistance required)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Request Details *</label>
                <textarea
                  required
                  rows={3}
                  value={requestText}
                  onChange={e => setRequestText(e.target.value)}
                  placeholder="e.g. 2 Extra towels, laundry pickup, late checkout request..."
                  className="w-full text-xs font-medium px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 resize-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-bold text-white bg-amber-500 hover:bg-amber-600 active:scale-95 rounded-xl shadow-xs"
                >
                  Create Request
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
