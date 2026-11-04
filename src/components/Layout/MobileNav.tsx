import React from 'react';
import { LayoutDashboard, Grid3X3, UserPlus, Users, Menu } from 'lucide-react';
import { usePMS } from '../../context/PMSContext';

interface MobileNavProps {
  currentTab: string;
  onNavigate: (tab: string, param?: any) => void;
  onOpenMenu: () => void;
}

export const MobileNav: React.FC<MobileNavProps> = ({ currentTab, onNavigate, onOpenMenu }) => {
  const { stays } = usePMS();
  const inHouseCount = stays.filter(s => s.status === 'ACTIVE').length;

  const normalized = currentTab.toLowerCase().replace(/[-_]/g, '');

  return (
    <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-lg border-t border-slate-200/90 shadow-[0_-4px_20px_rgba(0,0,0,0.06)] px-2 py-1.5 safe-area-pb">
      <div className="flex items-center justify-around max-w-lg mx-auto">
        {/* Dashboard */}
        <button
          onClick={() => onNavigate('dashboard')}
          className={`flex flex-col items-center justify-center flex-1 py-1 px-1 rounded-xl transition-all cursor-pointer ${
            normalized === 'dashboard'
              ? 'text-amber-600 font-bold scale-105'
              : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          <LayoutDashboard className="w-5 h-5 mb-0.5" />
          <span className="text-[10px] leading-tight tracking-tight">Dashboard</span>
        </button>

        {/* Room Rack Matrix */}
        <button
          onClick={() => onNavigate('matrix')}
          className={`flex flex-col items-center justify-center flex-1 py-1 px-1 rounded-xl transition-all cursor-pointer ${
            normalized === 'matrix'
              ? 'text-amber-600 font-bold scale-105'
              : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          <Grid3X3 className="w-5 h-5 mb-0.5" />
          <span className="text-[10px] leading-tight tracking-tight">Rack</span>
        </button>

        {/* Walk-In Highlighted Button */}
        <button
          onClick={() => onNavigate('walkin')}
          className="flex flex-col items-center justify-center -mt-4 px-2 cursor-pointer group"
        >
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-amber-600 via-amber-500 to-amber-400 text-white flex items-center justify-center shadow-lg shadow-amber-500/30 group-active:scale-95 transition-transform border-2 border-white">
            <UserPlus className="w-6 h-6" />
          </div>
          <span className="text-[10px] font-bold text-amber-700 mt-0.5">Walk-In</span>
        </button>

        {/* In-House Guests */}
        <button
          onClick={() => onNavigate('inhouse')}
          className={`flex flex-col items-center justify-center flex-1 py-1 px-1 rounded-xl transition-all relative cursor-pointer ${
            normalized === 'inhouse'
              ? 'text-amber-600 font-bold scale-105'
              : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          <div className="relative">
            <Users className="w-5 h-5 mb-0.5" />
            {inHouseCount > 0 && (
              <span className="absolute -top-1 -right-2 px-1.5 py-0.2 rounded-full text-[9px] font-bold bg-rose-500 text-white shadow-xs">
                {inHouseCount}
              </span>
            )}
          </div>
          <span className="text-[10px] leading-tight tracking-tight">In-House</span>
        </button>

        {/* More / Menu */}
        <button
          onClick={onOpenMenu}
          className="flex flex-col items-center justify-center flex-1 py-1 px-1 rounded-xl text-slate-500 hover:text-slate-800 transition-all cursor-pointer"
        >
          <Menu className="w-5 h-5 mb-0.5" />
          <span className="text-[10px] leading-tight tracking-tight">Menu</span>
        </button>
      </div>
    </nav>
  );
};

