import React, { useState } from 'react';
import { usePMS } from '../context/PMSContext';
import {
  BarChart3,
  Download,
  IndianRupee,
  TrendingUp,
  Percent,
  CreditCard,
  FileSpreadsheet,
  CheckCircle2,
  PieChart
} from 'lucide-react';

interface ReportsProps {
  onNavigate?: (tab: string, param?: any) => void;
}

export const Reports: React.FC<ReportsProps> = ({ onNavigate }) => {
  const { rooms, stays, reservations, invoices, guests, calculateInvoiceTotals } = usePMS();
  const [reportDate, setReportDate] = useState(new Date().toISOString().split('T')[0]);
  const [downloadSuccess, setDownloadSuccess] = useState<string | null>(null);

  // Calculations
  const totalRooms = rooms.length;
  const occupiedRooms = rooms.filter(r => r.status === 'OCCUPIED').length;
  const reservedRooms = rooms.filter(r => r.status === 'RESERVED').length;
  const availableRooms = rooms.filter(r => r.status === 'AVAILABLE').length;
  const occupancyRate = totalRooms > 0 ? Math.round((occupiedRooms / totalRooms) * 100) : 0;

  // Active revenue
  let totalInvoiced = 0;
  let totalCollected = 0;
  let totalOutstanding = 0;

  invoices.forEach(inv => {
    const totals = calculateInvoiceTotals(inv);
    totalInvoiced += totals.total;
    totalCollected += totals.paid;
    totalOutstanding += totals.balance;
  });

  // All payments breakdown
  const allPayments = invoices.flatMap(inv => inv.payments);
  const upiPayments = allPayments.filter(p => p.paymentMethod === 'UPI_ONLINE').reduce((sum, p) => sum + p.amount, 0);
  const cardPayments = allPayments.filter(p => p.paymentMethod === 'CREDIT_CARD' || p.paymentMethod === 'DEBIT_CARD').reduce((sum, p) => sum + p.amount, 0);
  const cashPayments = allPayments.filter(p => p.paymentMethod === 'CASH').reduce((sum, p) => sum + p.amount, 0);
  const corpPayments = allPayments.filter(p => p.paymentMethod === 'BANK_TRANSFER').reduce((sum, p) => sum + p.amount, 0);

  // ADR & RevPAR (Average Daily Rate & Revenue Per Available Room)
  const activeStays = stays.filter(s => s.status === 'ACTIVE');
  const totalRoomRevenue = activeStays.reduce((sum, s) => sum + s.ratePerNight, 0);
  const adr = occupiedRooms > 0 ? Math.round(totalRoomRevenue / occupiedRooms) : 0;
  const revpar = totalRooms > 0 ? Math.round(totalRoomRevenue / totalRooms) : 0;

  // Export functions
  const downloadCSV = (filename: string, content: string) => {
    const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setDownloadSuccess(`Downloaded "${filename}"`);
    setTimeout(() => setDownloadSuccess(null), 3000);
  };

  const exportStaysCSV = () => {
    let csv = 'Stay ID,Room ID,Guest Name,Phone,Check In,Expected Check Out,Status,Daily Rate (INR),Total Spend (INR)\n';
    stays.forEach(s => {
      const g = guests.find(guest => guest.id === s.guestId);
      const inv = invoices.find(i => i.stayId === s.id);
      const totals = inv ? calculateInvoiceTotals(inv) : { total: 0 };
      const guestName = g ? `${g.firstName} ${g.lastName}` : 'Unknown';
      csv += `"${s.id}","${s.roomId}","${guestName}","${g?.phone || ''}","${s.checkInTime}","${s.expectedCheckOut}","${s.status}","${s.ratePerNight}","${totals.total}"\n`;
    });
    downloadCSV(`stays-report-${reportDate}.csv`, csv);
  };

  const exportInvoicesCSV = () => {
    let csv = 'Invoice Number,Stay ID,Guest,Total (INR),Paid (INR),Balance (INR),Status,Created Date\n';
    invoices.forEach(inv => {
      const g = guests.find(guest => guest.id === inv.guestId);
      const totals = calculateInvoiceTotals(inv);
      const guestName = g ? `${g.firstName} ${g.lastName}` : 'Guest';
      csv += `"${inv.invoiceNumber}","${inv.stayId}","${guestName}","${totals.total}","${totals.paid}","${totals.balance}","${inv.status}","${inv.createdAt}"\n`;
    });
    downloadCSV(`financial-invoices-${reportDate}.csv`, csv);
  };

  const exportOccupancySummaryCSV = () => {
    let csv = 'Room Number,Floor,Room Type ID,Status,Housekeeping,Current Rate (INR)\n';
    rooms.forEach(r => {
      csv += `"${r.roomNumber}","${r.floor}","${r.roomTypeId}","${r.status}","${r.cleanStatus}","${r.currentRate || 'Standard'}"\n`;
    });
    downloadCSV(`room-inventory-${reportDate}.csv`, csv);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2.5">
            <BarChart3 className="w-7 h-7 text-emerald-600" />
            Hotel Analytics & Night Audit Reports
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Comprehensive front-office KPI metrics, daily cashier collections in INR, and CSV audit exports.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <input
            type="date"
            value={reportDate}
            onChange={(e) => setReportDate(e.target.value)}
            className="px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs text-slate-800 font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 shadow-xs"
          />
        </div>
      </div>

      {downloadSuccess && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs px-4 py-3 rounded-xl flex items-center gap-2 shadow-xs transition-all">
          <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
          <span>{downloadSuccess}</span>
        </div>
      )}

      {/* Top Level KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-medium">Occupancy Rate</span>
            <span className="p-2 bg-emerald-50 text-emerald-600 rounded-xl">
              <Percent className="w-4 h-4" />
            </span>
          </div>
          <div className="text-2xl font-bold text-slate-900">{occupancyRate}%</div>
          <p className="text-xs text-slate-400 mt-1">
            {occupiedRooms} occupied of {totalRooms} rooms
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-medium">Average Daily Rate (ADR)</span>
            <span className="p-2 bg-blue-50 text-blue-600 rounded-xl">
              <TrendingUp className="w-4 h-4" />
            </span>
          </div>
          <div className="text-2xl font-bold text-slate-900 flex items-center">
            <IndianRupee className="w-5 h-5 text-emerald-600" />
            {adr.toLocaleString('en-IN')}
          </div>
          <p className="text-xs text-slate-400 mt-1">Per occupied room / night</p>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-medium">RevPAR</span>
            <span className="p-2 bg-purple-50 text-purple-600 rounded-xl">
              <IndianRupee className="w-4 h-4" />
            </span>
          </div>
          <div className="text-2xl font-bold text-slate-900 flex items-center">
            <IndianRupee className="w-5 h-5 text-emerald-600" />
            {revpar.toLocaleString('en-IN')}
          </div>
          <p className="text-xs text-slate-400 mt-1">Across all {totalRooms} rooms</p>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-medium">Total Collected (INR)</span>
            <span className="p-2 bg-amber-50 text-amber-600 rounded-xl">
              <CreditCard className="w-4 h-4" />
            </span>
          </div>
          <div className="text-2xl font-bold text-emerald-600 flex items-center">
            <IndianRupee className="w-5 h-5" />
            {totalCollected.toLocaleString('en-IN')}
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Pending: ₹{totalOutstanding.toLocaleString('en-IN')}
          </p>
        </div>
      </div>

      {/* Revenue & Collections Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Payment Channels */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs">
          <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2 mb-4">
            <CreditCard className="w-4 h-4 text-emerald-600" />
            Cashier Collections by Payment Mode
          </h2>
          <div className="space-y-4 text-xs">
            {/* UPI */}
            <div>
              <div className="flex justify-between items-center mb-1 text-slate-700 font-medium">
                <span className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
                  UPI (GPay / PhonePe / Paytm / QR)
                </span>
                <span className="font-bold text-slate-900 flex items-center">
                  <IndianRupee className="w-3 h-3 text-emerald-600" />
                  {upiPayments.toLocaleString('en-IN')}
                </span>
              </div>
              <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                <div
                  className="bg-emerald-500 h-2 rounded-full"
                  style={{ width: `${totalCollected > 0 ? (upiPayments / totalCollected) * 100 : 0}%` }}
                ></div>
              </div>
            </div>

            {/* Credit / Debit Card */}
            <div>
              <div className="flex justify-between items-center mb-1 text-slate-700 font-medium">
                <span className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-blue-500"></span>
                  Credit / Debit Cards (POS Terminal)
                </span>
                <span className="font-bold text-slate-900 flex items-center">
                  <IndianRupee className="w-3 h-3 text-emerald-600" />
                  {cardPayments.toLocaleString('en-IN')}
                </span>
              </div>
              <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                <div
                  className="bg-blue-500 h-2 rounded-full"
                  style={{ width: `${totalCollected > 0 ? (cardPayments / totalCollected) * 100 : 0}%` }}
                ></div>
              </div>
            </div>

            {/* Cash */}
            <div>
              <div className="flex justify-between items-center mb-1 text-slate-700 font-medium">
                <span className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-500"></span>
                  Cash in Drawer
                </span>
                <span className="font-bold text-slate-900 flex items-center">
                  <IndianRupee className="w-3 h-3 text-emerald-600" />
                  {cashPayments.toLocaleString('en-IN')}
                </span>
              </div>
              <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                <div
                  className="bg-amber-500 h-2 rounded-full"
                  style={{ width: `${totalCollected > 0 ? (cashPayments / totalCollected) * 100 : 0}%` }}
                ></div>
              </div>
            </div>

            {/* Corporate */}
            <div>
              <div className="flex justify-between items-center mb-1 text-slate-700 font-medium">
                <span className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-purple-500"></span>
                  Bank Transfer / Corporate Billing
                </span>
                <span className="font-bold text-slate-900 flex items-center">
                  <IndianRupee className="w-3 h-3 text-emerald-600" />
                  {corpPayments.toLocaleString('en-IN')}
                </span>
              </div>
              <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                <div
                  className="bg-purple-500 h-2 rounded-full"
                  style={{ width: `${totalCollected > 0 ? (corpPayments / totalCollected) * 100 : 0}%` }}
                ></div>
              </div>
            </div>
          </div>
        </div>

        {/* Room Inventory Distribution */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs">
          <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2 mb-4">
            <PieChart className="w-4 h-4 text-emerald-600" />
            Inventory Status Breakdown
          </h2>
          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="p-3 bg-emerald-50/70 border border-emerald-200/60 rounded-xl">
              <span className="text-emerald-800 font-semibold block">Available</span>
              <span className="text-xl font-bold text-emerald-900 mt-1 block">{availableRooms}</span>
              <span className="text-emerald-700/80 text-[11px]">Ready for check-in</span>
            </div>

            <div className="p-3 bg-rose-50/70 border border-rose-200/60 rounded-xl">
              <span className="text-rose-800 font-semibold block">Occupied</span>
              <span className="text-xl font-bold text-rose-900 mt-1 block">{occupiedRooms}</span>
              <span className="text-rose-700/80 text-[11px]">In-house guests</span>
            </div>

            <div className="p-3 bg-amber-50/70 border border-amber-200/60 rounded-xl">
              <span className="text-amber-800 font-semibold block">Reserved</span>
              <span className="text-xl font-bold text-amber-900 mt-1 block">{reservedRooms}</span>
              <span className="text-amber-700/80 text-[11px]">Booked for arrival</span>
            </div>

            <div className="p-3 bg-sky-50/70 border border-sky-200/60 rounded-xl">
              <span className="text-sky-800 font-semibold block">Cleaning / Turnover</span>
              <span className="text-xl font-bold text-sky-900 mt-1 block">
                {rooms.filter(r => r.cleanStatus === 'DIRTY').length}
              </span>
              <span className="text-sky-700/80 text-[11px]">Housekeeping queue</span>
            </div>
          </div>
        </div>
      </div>

      {/* CSV Exporters Card */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
          <div>
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <FileSpreadsheet className="w-5 h-5 text-emerald-600" />
              Download Audit Reports & Spreadsheets
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Generate formatted CSV sheets for accounting, GST reconciliation, and hotel records.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <button
            onClick={exportStaysCSV}
            className="flex items-center justify-between p-4 border border-slate-200 hover:border-emerald-500 hover:bg-emerald-50/30 rounded-xl transition-all text-left group cursor-pointer"
          >
            <div>
              <h3 className="font-semibold text-slate-900 text-xs group-hover:text-emerald-700">Guest Stays Roster</h3>
              <p className="text-[11px] text-slate-500 mt-0.5">Full check-in/out logs & rate tariffs</p>
            </div>
            <Download className="w-4 h-4 text-slate-400 group-hover:text-emerald-600 transition-colors shrink-0" />
          </button>

          <button
            onClick={exportInvoicesCSV}
            className="flex items-center justify-between p-4 border border-slate-200 hover:border-emerald-500 hover:bg-emerald-50/30 rounded-xl transition-all text-left group cursor-pointer"
          >
            <div>
              <h3 className="font-semibold text-slate-900 text-xs group-hover:text-emerald-700">Financial Invoices</h3>
              <p className="text-[11px] text-slate-500 mt-0.5">GST folios, payments & balance ledger</p>
            </div>
            <Download className="w-4 h-4 text-slate-400 group-hover:text-emerald-600 transition-colors shrink-0" />
          </button>

          <button
            onClick={exportOccupancySummaryCSV}
            className="flex items-center justify-between p-4 border border-slate-200 hover:border-emerald-500 hover:bg-emerald-50/30 rounded-xl transition-all text-left group cursor-pointer"
          >
            <div>
              <h3 className="font-semibold text-slate-900 text-xs group-hover:text-emerald-700">Room Inventory List</h3>
              <p className="text-[11px] text-slate-500 mt-0.5">Room status, categories & housekeeping</p>
            </div>
            <Download className="w-4 h-4 text-slate-400 group-hover:text-emerald-600 transition-colors shrink-0" />
          </button>
        </div>
      </div>
    </div>
  );
};
