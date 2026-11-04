import React, { useState } from 'react';
import { LogOut, ArrowLeft, CheckCircle2, IndianRupee, ShieldAlert, Sparkles } from 'lucide-react';
import { usePMS } from '../context/PMSContext';
import { PaymentMethod } from '../types/pms';

interface CheckOutProps {
  onNavigate: (tab: string, param?: any) => void;
  stayId?: number;
}

export const CheckOut: React.FC<CheckOutProps> = ({ onNavigate, stayId }) => {
  const { stays, rooms, guests, invoices, getGuest, getRoom, calculateInvoiceTotals, checkOutStay } = usePMS();

  const stay = stays.find(s => s.id === Number(stayId)) || stays.find(s => s.status === 'ACTIVE') || stays[0];
  const guest = stay ? getGuest(stay.guestId) : null;
  const room = stay ? getRoom(stay.roomId) : null;
  const invoice = stay ? invoices.find(inv => inv.stayId === stay.id) : null;
  const totals = invoice ? calculateInvoiceTotals(invoice) : { subtotal: 0, discount: 0, tax: 0, total: 0, paid: 0, balance: 0 };

  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('UPI_ONLINE');
  const [amountPaid, setAmountPaid] = useState<number>(totals.balance);
  const [transactionId, setTransactionId] = useState('');
  const [discountAmount, setDiscountAmount] = useState<number>(0);
  const [discountReason, setDiscountReason] = useState('');
  const [notes, setNotes] = useState('');

  if (!stay || !invoice) {
    return (
      <div className="p-8 text-center text-slate-500 text-xs">
        Stay or folio not found. <button onClick={() => onNavigate('departures')} className="text-amber-600 underline">Return to Departures</button>
      </div>
    );
  }

  // Live remaining balance calculation accounting for discount & amount paid
  const remainingDue = Math.max(0, totals.balance - discountAmount - amountPaid);

  const handleProcessCheckOut = (e: React.FormEvent) => {
    e.preventDefault();
    checkOutStay({
      stayId: stay.id,
      paymentMethod,
      amountPaid: Number(amountPaid),
      transactionId,
      discountAmount: Number(discountAmount),
      discountReason,
      notes
    });

    onNavigate('invoice', invoice.id);
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Title Bar */}
      <div className="flex items-center gap-3">
        <button
          onClick={() => onNavigate('departures')}
          className="p-2 rounded-xl text-slate-500 hover:text-slate-800 hover:bg-white border border-slate-200 transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
        </button>
        <div>
          <h1 className="text-xl font-extrabold text-slate-900 tracking-tight">Process Guest Check-Out</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Room {room?.roomNumber} &bull; {guest?.firstName} {guest?.lastName} &bull; Settle folio and release room to cleaning.
          </p>
        </div>
      </div>

      <form onSubmit={handleProcessCheckOut} className="space-y-6">
        {/* Bill Summary Card */}
        <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs space-y-4">
          <h2 className="text-xs font-extrabold text-slate-400 uppercase tracking-wider">Folio Balance Summary</h2>

          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 space-y-2.5 text-xs">
            <div className="flex justify-between text-slate-600">
              <span>Room & Incidentals Subtotal:</span>
              <span className="font-semibold text-slate-900">₹{totals.subtotal.toLocaleString('en-IN')}</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>GST & Taxes ({invoice.taxRatePercent}%):</span>
              <span className="font-semibold text-slate-900">₹{totals.tax.toLocaleString('en-IN')}</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>Total Folio Amount:</span>
              <strong className="text-slate-900">₹{totals.total.toLocaleString('en-IN')}</strong>
            </div>
            <div className="flex justify-between text-emerald-700 font-semibold border-t border-slate-200 pt-2">
              <span>Total Paid Prior to Check-Out:</span>
              <span>-₹{totals.paid.toLocaleString('en-IN')}</span>
            </div>
            <div className="flex justify-between items-center text-sm font-extrabold border-t border-slate-200 pt-2 text-rose-600">
              <span>Net Outstanding Balance:</span>
              <span className="text-base font-black">₹{totals.balance.toLocaleString('en-IN')}</span>
            </div>
          </div>
        </div>

        {/* Manager Discount & Final Payment Card */}
        <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs space-y-4">
          <h2 className="text-xs font-extrabold text-slate-400 uppercase tracking-wider">Payment & Settlement</h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Settlement Payment Method <span className="text-rose-500">*</span>
              </label>
              <select
                value={paymentMethod}
                onChange={e => setPaymentMethod(e.target.value as any)}
                className="w-full text-xs font-semibold px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-slate-900"
              >
                <option value="UPI_ONLINE">UPI / QR Transfer</option>
                <option value="CREDIT_CARD">Credit Card</option>
                <option value="DEBIT_CARD">Debit Card</option>
                <option value="CASH">Cash in Drawer</option>
                <option value="BANK_TRANSFER">Bank Wire / Corporate Account</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Payment Received Now (₹) <span className="text-rose-500">*</span>
              </label>
              <input
                type="number"
                required
                min="0"
                value={amountPaid}
                onChange={e => setAmountPaid(Number(e.target.value))}
                className="w-full text-xs font-semibold px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-slate-900"
              />
              <span className="text-[10px] text-slate-400 mt-0.5 block">Pre-filled with outstanding balance.</span>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Card Approval / UPI Ref Code</label>
              <input
                type="text"
                value={transactionId}
                onChange={e => setTransactionId(e.target.value)}
                placeholder="e.g. UPI-33829102"
                className="w-full text-xs font-semibold px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-slate-900"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Manager Courtesy Discount (₹)</label>
              <input
                type="number"
                min="0"
                value={discountAmount}
                onChange={e => {
                  const val = Number(e.target.value);
                  setDiscountAmount(val);
                  setAmountPaid(Math.max(0, totals.balance - val));
                }}
                className="w-full text-xs font-semibold px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-slate-900"
              />
            </div>

            {discountAmount > 0 && (
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-slate-700 mb-1">Discount Reason / Authorization</label>
                <input
                  type="text"
                  value={discountReason}
                  onChange={e => setDiscountReason(e.target.value)}
                  placeholder="e.g. Management courtesy, loyalty perk, service recovery"
                  className="w-full text-xs font-semibold px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-slate-900"
                />
              </div>
            )}

            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-slate-700 mb-1">Check-Out Notes</label>
              <input
                type="text"
                value={notes}
                onChange={e => setNotes(e.target.value)}
                placeholder="Keys returned, room minibar checked, taxi arranged..."
                className="w-full text-xs font-semibold px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-slate-900"
              />
            </div>
          </div>

          {/* Housekeeping release alert */}
          <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-900 flex items-center gap-2.5">
            <ShieldAlert className="w-4 h-4 text-amber-600 shrink-0" />
            <span>
              <strong>Housekeeping Notice:</strong> Completing check-out will mark Room {room?.roomNumber} as <strong>CLEANING & DIRTY</strong>. It will not be assigned to new guests until marked clean.
            </span>
          </div>

          <div className="pt-2 flex items-center justify-end gap-3 border-t border-slate-100">
            <button
              type="button"
              onClick={() => onNavigate('departures')}
              className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-6 py-2.5 bg-rose-600 hover:bg-rose-700 active:scale-95 text-white font-bold text-xs rounded-xl shadow-md shadow-rose-600/20 transition-all flex items-center gap-1.5 cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Settle & Complete Check-Out</span>
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};
