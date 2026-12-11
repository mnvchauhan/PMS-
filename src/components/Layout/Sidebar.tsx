import React from 'react';
import {
  LayoutDashboard, Grid3X3, UserPlus, LogIn, LogOut, Users,
  CalendarCheck, BookOpen, BedDouble, Bell, ClipboardList,
  BarChart3, X, Hotel, ShieldCheck
} from 'lucide-react';
import { usePMS } from '../../context/PMSContext';

interface SidebarProps {
  currentTab: string;
  onNavigate: (tab: string, param?: any) => void;
  isOpen: boolean;
  onClose: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ currentTab, onNavigate, isOpen, onClose }) => {
  const { reservations, stays, requests } = usePMS();
  const today = new Date().toISOString().split('T')[0];

  const todayArrivalsCount = reservations.filter(r => r.checkInDate === today && r.status === 'CONFIRMED').length;
  const inHouseCount = stays.filter(s => s.status === 'ACTIVE').length;
  const pendingRequestsCount = requests.filter(r => r.status === 'PENDING' || r.status === 'IN_PROGRESS').length;

  const normalizedCurrent = currentTab.toLowerCase().replace(/[-_]/g, '');

  const navItem = (id: string, label: string, icon: React.ReactNode, badge?: number | string, badgeColor = 'bg-amber-100 text-amber-800') => {
    const normalizedId = id.toLowerCase().replace(/[-_]/g, '');
    const isActive = normalizedCurrent === normalizedId;

    return (
      <button
        onClick={() => {
          onNavigate(id);
          onClose();
        }}
        className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
          isActive
            ? 'bg-gradient-to-r from-amber-600 to-amber-500 text-white shadow-md shadow-amber-500/20'
            : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/90 active:bg-slate-200/60'
        }`}
      >
        <div className="flex items-center gap-2.5">
          <span className={`${isActive ? 'text-white' : 'text-slate-500'}`}>{icon}</span>
          <span>{label}</span>
        </div>
        {badge !== undefined && (
          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${isActive ? 'bg-white/25 text-white' : badgeColor}`}>
            {badge}
          </span>
        )}
      </button>
    );
  };

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div
          onClick={onClose}
          className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs z-50 lg:hidden transition-opacity"
        />
      )}

      {/* Sidebar Panel */}
      <aside
        className={`fixed top-0 bottom-0 left-0 w-64 bg-white/95 backdrop-blur-md border-r border-slate-200/80 z-50 flex flex-col transition-transform duration-300 ease-in-out lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand Header */}
        <div className="h-16 px-4 border-b border-slate-200/80 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-9 rounded-xl bg-gradient-to-br from-amber-500 via-amber-600 to-amber-700 flex items-center justify-center text-white font-black text-[11px] tracking-tighter shadow-md shadow-amber-500/30">
              WCSC
            </div>
            <div>
              <div className="font-extrabold text-sm text-slate-900 tracking-tight leading-none">WCSC PMS</div>
              <div className="text-[10px] font-bold text-amber-600 tracking-wide uppercase mt-0.5">Luxury Hotel OS</div>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 lg:hidden cursor-pointer"
            aria-label="Close menu"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Sections */}
        <div className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
          {/* Section 1: Front Desk */}
          <div>
            <div className="px-3 text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Front Desk Operations</div>
            <div className="space-y-1">
              {navItem('dashboard', 'Dashboard', <LayoutDashboard className="w-4 h-4" />)}
              {navItem('matrix', 'Room Rack Matrix', <Grid3X3 className="w-4 h-4" />)}
              {navItem('walkin', 'Walk-In Check-In', <UserPlus className="w-4 h-4" />)}
              {navItem('arrivals', "Today's Arrivals", <LogIn className="w-4 h-4" />, todayArrivalsCount > 0 ? todayArrivalsCount : undefined, 'bg-emerald-100 text-emerald-800')}
              {navItem('departures', 'Departures', <LogOut className="w-4 h-4" />)}
              {navItem('inhouse', 'In-House Guests', <Users className="w-4 h-4" />, inHouseCount, 'bg-rose-100 text-rose-800')}
            </div>
          </div>

          {/* Section 2: Reservations & Guests */}
          <div>
            <div className="px-3 text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Bookings & Guests</div>
            <div className="space-y-1">
              {navItem('reservations', 'Reservations', <CalendarCheck className="w-4 h-4" />)}
              {navItem('guests', 'Guest Directory', <BookOpen className="w-4 h-4" />)}
            </div>
          </div>

          {/* Section 3: Operations */}
          <div>
            <div className="px-3 text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Hotel Operations</div>
            <div className="space-y-1">
              {navItem('rooms', 'Rooms & Rates (₹)', <BedDouble className="w-4 h-4" />)}
              {navItem('requests', 'Service Requests', <Bell className="w-4 h-4" />, pendingRequestsCount > 0 ? pendingRequestsCount : undefined, 'bg-amber-100 text-amber-900')}
              {navItem('handovers', 'Shift Handover Log', <ClipboardList className="w-4 h-4" />)}
            </div>
          </div>

          {/* Section 4: Reports & Analytics */}
          <div>
            <div className="px-3 text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Audit & Finance</div>
            <div className="space-y-1">
              {navItem('reports', 'Revenue & Reports', <BarChart3 className="w-4 h-4" />)}
            </div>
          </div>
        </div>

        {/* Footer: User profile / Shift info */}
        <div className="p-3 border-t border-slate-200/80 bg-slate-50/70">
          <div className="flex items-center gap-2.5 p-2 rounded-xl bg-white border border-slate-200/70 shadow-xs">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-amber-600 to-amber-500 text-white flex items-center justify-center font-bold text-xs shadow-xs">
              FD
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-xs font-bold text-slate-800 truncate">Front Desk Associate</div>
              <div className="text-[10px] text-emerald-600 font-semibold flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                Terminal Active (₹ INR)
              </div>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
};
