import React, { useState, useEffect } from 'react';
import { Plus, UserPlus, CalendarPlus, RotateCcw, Menu, Sparkles, Hotel } from 'lucide-react';
import { usePMS } from '../../context/PMSContext';

interface TopbarProps {
  onNavigate: (tab: string, param?: any) => void;
  onOpenMobileMenu: () => void;
}

export const Topbar: React.FC<TopbarProps> = ({ onNavigate, onOpenMobileMenu }) => {
  const [currentTime, setCurrentTime] = useState(new Date());
  const { resetToDemoData } = usePMS();

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const timeStr = currentTime.toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true
  });

  const dateStr = currentTime.toLocaleDateString('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short'
  });

  return (
    <header className="h-16 bg-white/95 backdrop-blur-md border-b border-slate-200/80 px-3 sm:px-6 flex items-center justify-between sticky top-0 z-30 shadow-xs">
      {/* Left: Mobile hamburger & breadcrumb/title */}
      <div className="flex items-center gap-2 sm:gap-3 min-w-0">
        <button
          onClick={onOpenMobileMenu}
          className="lg:hidden p-2 -ml-1 rounded-xl text-slate-700 hover:bg-slate-100 active:bg-slate-200 transition-colors cursor-pointer"
          aria-label="Open menu"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2 min-w-0">
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-50/90 border border-amber-200 text-amber-900 text-xs font-semibold truncate shadow-xs">
            <Sparkles className="w-3.5 h-3.5 text-amber-600 shrink-0" />
            <span className="truncate font-bold">WCSC PMS</span>
          </div>
          <span className="hidden sm:inline text-slate-300">/</span>
          <span className="hidden sm:inline text-xs text-slate-500 font-medium">Front Desk Portal (₹ INR)</span>
        </div>
      </div>

      {/* Right: Clock & Quick Action Buttons */}
      <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
        {/* Live IST Clock */}
        <div className="hidden xs:flex items-center gap-2 px-2.5 py-1 rounded-xl bg-slate-100/90 border border-slate-200/70 text-right shadow-2xs">
          <div className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
          </div>
          <div className="text-xs">
            <div className="font-bold text-slate-800 font-mono tracking-tight leading-none">{timeStr}</div>
            <div className="text-[10px] text-slate-500 font-medium leading-none mt-0.5">{dateStr}</div>
          </div>
        </div>

        {/* Quick Walk-In Button */}
        <button
          onClick={() => onNavigate('walkin')}
          className="cursor-pointer inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 active:scale-95 text-white text-xs font-semibold rounded-xl shadow-xs transition-all"
        >
          <UserPlus className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Walk-In</span>
        </button>

        {/* New Reservation Button */}
        <button
          onClick={() => onNavigate('reservations', { openAdd: true })}
          className="cursor-pointer inline-flex items-center gap-1.5 px-3 py-1.5 bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-700 hover:to-amber-600 active:scale-95 text-white text-xs font-semibold rounded-xl shadow-xs transition-all"
        >
          <CalendarPlus className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">New Res</span>
        </button>

        {/* Reset Demo Data Button */}
        <button
          onClick={() => {
            if (confirm('Fresh initial hotel data (Bobby Sir reservation, rooms in ₹, active guests) reload karein?')) {
              resetToDemoData();
            }
          }}
          title="Reset Demo Data"
          className="cursor-pointer p-1.5 sm:p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 active:bg-slate-200 transition-colors"
        >
          <RotateCcw className="w-4 h-4" />
        </button>
      </div>
    </header>
  );
};
