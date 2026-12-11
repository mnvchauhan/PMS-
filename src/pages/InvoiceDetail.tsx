import React, { useState } from 'react';
import {
  Receipt, ArrowLeft, Plus, CreditCard, Printer, CheckCircle,
  IndianRupee, X, Hotel, ShieldCheck, Sparkles
} from 'lucide-react';
import { usePMS } from '../context/PMSContext';
import { InvoiceCategory, PaymentMethod } from '../types/pms';

interface InvoiceDetailProps {
  onNavigate: (tab: string, param?: any) => void;
  invoiceId?: number;
}

export const InvoiceDetail: React.FC<InvoiceDetailProps> = ({ onNavigate, invoiceId }) => {
  const { invoices, stays, rooms, guests, getGuest, getRoom, calculateInvoiceTotals, addInvoiceItem, recordPayment } = usePMS();

  // Find invoice
  const invoice = invoices.find(inv => inv.id === Number(invoiceId)) || invoices[0];
  const stay = invoice ? stays.find(s => s.id === invoice.stayId) : null;
  const guest = invoice ? getGuest(invoice.guestId) : null;
  const room = stay ? getRoom(stay.roomId) : null;

  const totals = invoice ? calculateInvoiceTotals(invoice) : { subtotal: 0, discount: 0, tax: 0, total: 0, paid: 0, balance: 0 };

  // Modals state
  const [showAddChargeModal, setShowAddChargeModal] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);

  // Add Charge Form
  const [category, setCategory] = useState<InvoiceCategory>('ROOM_SERVICE');
  const [description, setDescription] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [unitPrice, setUnitPrice] = useState<number>(350);

  // Payment Form
  const [payAmount, setPayAmount] = useState<number>(totals.balance);
  const [payMethod, setPayMethod] = useState<PaymentMethod>('UPI_ONLINE');
  const [transactionId, setTransactionId] = useState('');
  const [payNotes, setPayNotes] = useState('');

  if (!invoice) {
    return (
      <div className="p-8 text-center text-slate-500 text-xs">
        Invoice not found. <button onClick={() => onNavigate('dashboard')} className="text-amber-600 underline">Return to Dashboard</button>
      </div>
    );
  }

  const handleAddCharge = (e: React.FormEvent) => {
    e.preventDefault();
    if (!description || unitPrice <= 0) return;
    addInvoiceItem(invoice.id, {
      category,
      description,
      quantity: Number(quantity),
      unitPrice: Number(unitPrice)
    });
    setShowAddChargeModal(false);
    setDescription('');
  };

  const handleRecordPayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (payAmount <= 0) return;
    recordPayment(invoice.id, {
      amount: Number(payAmount),
      paymentMethod: payMethod,
      transactionId,
      notes: payNotes
    });
    setShowPaymentModal(false);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Top Action Bar (Hidden on print) */}
      <div className="print:hidden flex flex-wrap items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs">
        <div className="flex items-center gap-3">
          <button
            onClick={() => onNavigate(stay?.status === 'ACTIVE' ? 'in-house' : 'dashboard')}
            className="p-2 rounded-xl text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <h1 className="text-base font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
              <span>Guest Folio #{invoice.invoiceNumber}</span>
              <span className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold border ${
                totals.balance <= 0
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                  : 'bg-rose-50 text-rose-700 border-rose-200'
              }`}>
                {totals.balance <= 0 ? 'SETTLED & PAID' : 'PENDING BALANCE'}
              </span>
            </h1>
            <p className="text-[11px] text-slate-500">
              Assigned to Room {room?.roomNumber} &bull; {guest?.firstName} {guest?.lastName}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {stay?.status === 'ACTIVE' && (
            <button
              onClick={() => setShowAddChargeModal(true)}
              className="cursor-pointer px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold flex items-center gap-1.5 transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Charge</span>
            </button>
          )}

          {totals.balance > 0 && (
            <button
              onClick={() => {
                setPayAmount(totals.balance);
                setShowPaymentModal(true);
              }}
              className="cursor-pointer px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 active:scale-95 text-white text-xs font-semibold shadow-xs flex items-center gap-1.5 transition-all"
            >
              <CreditCard className="w-3.5 h-3.5" />
              <span>Record Payment</span>
            </button>
          )}

          <button
            onClick={handlePrint}
            className="cursor-pointer px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-900 text-white text-xs font-semibold shadow-xs flex items-center gap-1.5 transition-all"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print Folio</span>
          </button>
        </div>
      </div>

      {/* Luxury Printable Invoice Card */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-8 print:p-0 print:border-none print:shadow-none space-y-6">
        {/* Folio Brand Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200/80 pb-6">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-amber-500 to-amber-700 flex items-center justify-center text-white font-black text-xs tracking-tight shadow-md shadow-amber-500/20">
              WCSC
            </div>
            <div>
              <h2 className="text-xl font-black text-slate-900 tracking-tight">WCSC Luxury Hotel & Suites</h2>
              <p className="text-xs text-slate-500 font-medium">WCSC PMS • Guest Billing & Tax Folio</p>
              <p className="text-[10px] text-slate-400 mt-0.5">GSTIN: 07WCSCA0000W1Z5 &bull; reservations@wcschotel.com</p>
            </div>
          </div>

          <div className="text-left sm:text-right space-y-1">
            <div className="text-xs font-extrabold text-amber-700 font-mono text-base">{invoice.invoiceNumber}</div>
            <div className="text-xs text-slate-500 font-medium">Date: {invoice.createdAt.slice(0, 10)}</div>
            <div className="text-xs text-slate-500 font-medium">Currency: <strong>INR (₹)</strong></div>
          </div>
        </div>

        {/* Guest & Stay Meta */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-2xl bg-slate-50 border border-slate-100 text-xs">
          <div>
            <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Guest Particulars</div>
            <div className="font-extrabold text-sm text-slate-900">{guest?.firstName} {guest?.lastName}</div>
            <div className="text-slate-600 mt-0.5">Phone: {guest?.phone}</div>
            <div className="text-slate-500">{guest?.address || 'Address on record'} &bull; {guest?.nationality}</div>
          </div>

          <div className="sm:text-right">
            <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Stay Details</div>
            <div className="font-extrabold text-sm text-slate-900">Room {room?.roomNumber}</div>
            <div className="text-slate-600 mt-0.5">Check-in: {stay?.checkInTime.slice(0, 10)}</div>
            <div className="text-slate-500">Departure: {stay?.actualCheckOutTime ? stay.actualCheckOutTime.slice(0, 10) : stay?.expectedCheckOut}</div>
          </div>
        </div>

        {/* Line Items Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50/80 text-slate-400 font-bold uppercase tracking-wider text-[10px] border-b border-slate-200">
              <tr>
                <th className="py-3 px-3">Date</th>
                <th className="py-3 px-3">Description</th>
                <th className="py-3 px-3">Category</th>
                <th className="py-3 px-3 text-center">Qty</th>
                <th className="py-3 px-3 text-right">Unit Rate</th>
                <th className="py-3 px-3 text-right">Amount (₹)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium">
              {invoice.items.map(item => (
                <tr key={item.id} className="hover:bg-slate-50/50">
                  <td className="py-3 px-3 text-slate-400 font-mono text-[11px]">{item.dateCharged}</td>
                  <td className="py-3 px-3 font-bold text-slate-900">{item.description}</td>
                  <td className="py-3 px-3">
                    <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-slate-100 text-slate-600 border border-slate-200/60">
                      {item.category.replace('_', ' ')}
                    </span>
                  </td>
                  <td className="py-3 px-3 text-center">{item.quantity}</td>
                  <td className="py-3 px-3 text-right text-slate-600">₹{item.unitPrice.toLocaleString('en-IN')}</td>
                  <td className="py-3 px-3 text-right font-extrabold text-slate-900">₹{item.amount.toLocaleString('en-IN')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Bill Calculations Box */}
        <div className="flex flex-col sm:flex-row justify-end border-t border-slate-200/80 pt-4">
          <div className="w-full sm:w-80 space-y-2 text-xs">
            <div className="flex justify-between text-slate-600">
              <span>Subtotal:</span>
              <span className="font-semibold text-slate-900">₹{totals.subtotal.toLocaleString('en-IN')}</span>
            </div>

            {totals.discount > 0 && (
              <div className="flex justify-between text-emerald-600">
                <span>Discount ({invoice.discountReason || 'Authorized'}):</span>
                <span className="font-semibold">-₹{totals.discount.toLocaleString('en-IN')}</span>
              </div>
            )}

            <div className="flex justify-between text-slate-600">
              <span>Goods & Services Tax ({invoice.taxRatePercent}%):</span>
              <span className="font-semibold text-slate-900">₹{totals.tax.toLocaleString('en-IN')}</span>
            </div>

            <div className="border-t border-slate-200 pt-2 flex justify-between items-center text-sm font-extrabold text-slate-900">
              <span>Grand Total:</span>
              <span className="text-base text-slate-900">₹{totals.total.toLocaleString('en-IN')}</span>
            </div>

            <div className="flex justify-between text-emerald-700 font-semibold">
              <span>Total Paid Already:</span>
              <span>-₹{totals.paid.toLocaleString('en-IN')}</span>
            </div>

            <div className="border-t-2 border-slate-900 pt-2 flex justify-between items-center text-base font-black">
              <span className="text-slate-900">Balance Due:</span>
              <span className={totals.balance > 0 ? 'text-rose-600' : 'text-emerald-600'}>
                ₹{totals.balance.toLocaleString('en-IN')}
              </span>
            </div>
          </div>
        </div>

        {/* Payment History Section */}
        {invoice.payments.length > 0 && (
          <div className="border-t border-slate-200/80 pt-4 space-y-3">
            <h3 className="text-xs font-extrabold text-slate-400 uppercase tracking-wider">Settlement & Payments History</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-400 font-bold uppercase tracking-wider text-[10px]">
                  <tr>
                    <th className="py-2 px-3">Date</th>
                    <th className="py-2 px-3">Method</th>
                    <th className="py-2 px-3">Transaction / UPI Ref</th>
                    <th className="py-2 px-3">Cashier</th>
                    <th className="py-2 px-3 text-right">Amount Paid (₹)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-medium">
                  {invoice.payments.map(p => (
                    <tr key={p.id}>
                      <td className="py-2.5 px-3 text-slate-500 font-mono text-[11px]">{p.paymentDate.slice(0, 16).replace('T', ' ')}</td>
                      <td className="py-2.5 px-3 font-bold text-slate-800">{p.paymentMethod.replace('_', ' ')}</td>
                      <td className="py-2.5 px-3 font-mono text-slate-600">{p.transactionId || '--'}</td>
                      <td className="py-2.5 px-3 text-slate-500">{p.recordedBy || 'Front Desk'}</td>
                      <td className="py-2.5 px-3 text-right font-extrabold text-emerald-600">₹{p.amount.toLocaleString('en-IN')}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Footer Note */}
        <div className="text-center text-[10px] text-slate-400 border-t border-slate-100 pt-6">
          Thank you for choosing WCSC Luxury Hotel & Suites. We wish you a delightful onward journey!
        </div>
      </div>

      {/* Modal 1: Add Charge */}
      {showAddChargeModal && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full border border-slate-200 shadow-2xl p-6 space-y-4 animate-scale-up">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-extrabold text-base text-slate-900">Post Charge to Guest Folio</h3>
              <button onClick={() => setShowAddChargeModal(false)} className="p-1 rounded-lg text-slate-400 hover:bg-slate-100">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddCharge} className="space-y-3.5">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Category</label>
                <select
                  value={category}
                  onChange={e => setCategory(e.target.value as any)}
                  className="w-full text-xs font-semibold px-3 py-2 rounded-xl border border-slate-200 bg-slate-50"
                >
                  <option value="ROOM_SERVICE">Room Service / Dining</option>
                  <option value="MINIBAR">Minibar</option>
                  <option value="LAUNDRY">Laundry Service</option>
                  <option value="SPA">Spa & Wellness</option>
                  <option value="MISC">Miscellaneous / Airport Transfer</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Charge Description *</label>
                <input
                  type="text"
                  required
                  value={description}
                  onChange={e => setDescription(e.target.value)}
                  placeholder="e.g. Dry Cleaning - 2 Suits, Club Sandwich"
                  className="w-full text-xs font-semibold px-3 py-2 rounded-xl border border-slate-200 bg-slate-50"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Quantity</label>
                  <input
                    type="number"
                    min="1"
                    value={quantity}
                    onChange={e => setQuantity(Number(e.target.value))}
                    className="w-full text-xs font-semibold px-3 py-2 rounded-xl border border-slate-200 bg-slate-50"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Unit Price (₹) *</label>
                  <input
                    type="number"
                    required
                    min="1"
                    value={unitPrice}
                    onChange={e => setUnitPrice(Number(e.target.value))}
                    className="w-full text-xs font-semibold px-3 py-2 rounded-xl border border-slate-200 bg-slate-50"
                  />
                </div>
              </div>

              <div className="p-3 bg-slate-50 rounded-xl text-xs flex justify-between font-bold">
                <span>Charge Amount:</span>
                <span className="text-amber-700">₹{(quantity * unitPrice).toLocaleString('en-IN')}</span>
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowAddChargeModal(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-bold text-white bg-amber-500 hover:bg-amber-600 active:scale-95 rounded-xl shadow-xs"
                >
                  Add Charge
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal 2: Record Payment */}
      {showPaymentModal && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full border border-slate-200 shadow-2xl p-6 space-y-4 animate-scale-up">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-extrabold text-base text-slate-900">Record Payment</h3>
              <button onClick={() => setShowPaymentModal(false)} className="p-1 rounded-lg text-slate-400 hover:bg-slate-100">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleRecordPayment} className="space-y-3.5">
              <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs flex justify-between items-center">
                <span className="font-bold text-rose-800">Outstanding Balance:</span>
                <span className="text-base font-black text-rose-700">₹{totals.balance.toLocaleString('en-IN')}</span>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Payment Method</label>
                <select
                  value={payMethod}
                  onChange={e => setPayMethod(e.target.value as any)}
                  className="w-full text-xs font-semibold px-3 py-2 rounded-xl border border-slate-200 bg-slate-50"
                >
                  <option value="UPI_ONLINE">UPI / QR Code / Online</option>
                  <option value="CREDIT_CARD">Credit Card</option>
                  <option value="DEBIT_CARD">Debit Card</option>
                  <option value="CASH">Cash at Front Desk</option>
                  <option value="BANK_TRANSFER">Bank Wire / Corporate Direct</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Amount Paid (₹) *</label>
                <input
                  type="number"
                  required
                  min="1"
                  max={totals.balance + 1000}
                  value={payAmount}
                  onChange={e => setPayAmount(Number(e.target.value))}
                  className="w-full text-xs font-semibold px-3 py-2 rounded-xl border border-slate-200 bg-slate-50"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Transaction Ref / UPI UTR / Card Auth</label>
                <input
                  type="text"
                  value={transactionId}
                  onChange={e => setTransactionId(e.target.value)}
                  placeholder="e.g. UPI-992102910291"
                  className="w-full text-xs font-semibold px-3 py-2 rounded-xl border border-slate-200 bg-slate-50"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Payment Notes</label>
                <input
                  type="text"
                  value={payNotes}
                  onChange={e => setPayNotes(e.target.value)}
                  placeholder="Payment receipt memo..."
                  className="w-full text-xs font-semibold px-3 py-2 rounded-xl border border-slate-200 bg-slate-50"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowPaymentModal(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 active:scale-95 rounded-xl shadow-xs"
                >
                  Confirm Payment
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
