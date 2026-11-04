import React, { useState } from 'react';
import { ClipboardList, Plus, IndianRupee, Clock, CheckCircle2, User, AlertCircle } from 'lucide-react';
import { usePMS } from '../context/PMSContext';
import { ShiftType } from '../types/pms';

interface ShiftHandoversProps {
  onNavigate?: (tab: string, param?: any) => void;
}

export const ShiftHandovers: React.FC<ShiftHandoversProps> = () => {
  const { handovers, createShiftHandover } = usePMS();

  const [shift, setShift] = useState<ShiftType>('MORNING');
  const [cashInDrawer, setCashInDrawer] = useState<number>(15000);
  const [notes, setNotes] = useState('');
  const [pendingMatters, setPendingMatters] = useState('');
  const [successMsg, setSuccessMsg] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!notes || !pendingMatters) {
      alert('Please fill in both shift notes and pending matters.');
      return;
    }

    createShiftHandover({
      shift,
      cashInDrawer: Number(cashInDrawer),
      notes,
      pendingMatters
    });

    setNotes('');
    setPendingMatters('');
    setSuccessMsg(true);
    setTimeout(() => setSuccessMsg(false), 3000);
  };

  return (
    <div className="space-y-6">
      {/* Title */}
      <div>
        <h1 className="text-xl font-extrabold text-slate-900 tracking-tight">Front Office Shift Handover Log</h1>
        <p className="text-xs text-slate-500 mt-0.5">
          Record cash in drawer in INR (₹), key front desk events, VIP arrivals, and unresolved matters for incoming shifts.
        </p>
      </div>

      {successMsg && (
        <div className="p-3.5 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold rounded-xl flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          <span>Shift handover logged successfully!</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Handover History (7 cols) */}
        <div className="lg:col-span-7 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-extrabold text-slate-400 uppercase tracking-wider">Handover Records ({handovers.length})</h2>
          </div>

          <div className="space-y-3.5">
            {handovers.map(ho => (
              <div key={ho.id} className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-1 rounded-lg text-xs font-extrabold bg-amber-50 text-amber-800 border border-amber-200">
                      {ho.shift} SHIFT
                    </span>
                    <span className="text-xs font-bold text-slate-700">{ho.date}</span>
                  </div>

                  <div className="px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-extrabold flex items-center gap-1">
                    <span>Drawer:</span>
                    <span>₹{ho.cashInDrawer.toLocaleString('en-IN')}</span>
                  </div>
                </div>

                {/* Shift Notes */}
                <div className="text-xs text-slate-700 bg-slate-50 p-3 rounded-xl border border-slate-100">
                  <div className="font-bold text-slate-900 mb-1">Key Shift Events & Observations:</div>
                  <div className="whitespace-pre-line leading-relaxed">{ho.notes}</div>
                </div>

                {/* Pending Tasks */}
                {ho.pendingMatters && (
                  <div className="text-xs text-rose-900 bg-rose-50/70 p-3 rounded-xl border border-rose-200/80">
                    <div className="font-bold text-rose-800 mb-1 flex items-center gap-1">
                      <AlertCircle className="w-3.5 h-3.5 text-rose-600" />
                      <span>Pending Follow-ups for Next Shift:</span>
                    </div>
                    <div className="whitespace-pre-line leading-relaxed">{ho.pendingMatters}</div>
                  </div>
                )}

                <div className="flex items-center justify-between text-[11px] text-slate-400 pt-2 border-t border-slate-100 font-medium">
                  <span>Handed over by: <strong className="text-slate-600">{ho.handedOverBy || 'Front Desk'}</strong></span>
                  <span>Logged at: {ho.createdAt.slice(11, 16)}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right: Record New Shift Handover (5 cols) */}
        <div className="lg:col-span-5">
          <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs space-y-4 sticky top-24">
            <h2 className="text-xs font-extrabold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
              <ClipboardList className="w-4 h-4 text-amber-600" />
              <span>Record New Shift Handover</span>
            </h2>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Current Shift *</label>
                <select
                  value={shift}
                  onChange={e => setShift(e.target.value as any)}
                  className="w-full text-xs font-semibold px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-slate-900"
                >
                  <option value="MORNING">Morning Shift (07:00 - 15:00)</option>
                  <option value="EVENING">Evening Shift (15:00 - 23:00)</option>
                  <option value="NIGHT">Night Audit Shift (23:00 - 07:00)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Physical Cash Count in Drawer (₹) *</label>
                <input
                  type="number"
                  required
                  min="0"
                  value={cashInDrawer}
                  onChange={e => setCashInDrawer(Number(e.target.value))}
                  className="w-full text-xs font-semibold px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-slate-900"
                />
                <span className="text-[10px] text-slate-400 mt-0.5 block">Enter verified physical currency in front desk cash register.</span>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Key Shift Events & Observations *</label>
                <textarea
                  required
                  rows={3}
                  value={notes}
                  onChange={e => setNotes(e.target.value)}
                  placeholder="Events during shift, VIP arrivals, complaints, room repairs..."
                  className="w-full text-xs font-medium px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 resize-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-rose-700 mb-1">Pending Follow-ups for Incoming Shift *</label>
                <textarea
                  required
                  rows={3}
                  value={pendingMatters}
                  onChange={e => setPendingMatters(e.target.value)}
                  placeholder="Tasks that must be completed by the next shift..."
                  className="w-full text-xs font-medium px-3 py-2 rounded-xl border border-rose-200 bg-rose-50/30 text-slate-900 resize-none"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2.5 bg-amber-500 hover:bg-amber-600 active:scale-95 text-white font-bold text-xs rounded-xl shadow-xs transition-all flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Save & Hand Over Shift</span>
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};
