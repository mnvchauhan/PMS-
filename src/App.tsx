import React, { useState } from 'react';
import { PMSProvider } from './context/PMSContext';
import { Sidebar } from './components/Layout/Sidebar';
import { Topbar } from './components/Layout/Topbar';
import { MobileNav } from './components/Layout/MobileNav';

// Pages
import { Dashboard } from './pages/Dashboard';
import { RoomMatrix } from './pages/RoomMatrix';
import { WalkInCheckIn } from './pages/WalkInCheckIn';
import { Reservations } from './pages/Reservations';
import { Arrivals } from './pages/Arrivals';
import { Departures } from './pages/Departures';
import { InHouse } from './pages/InHouse';
import { InvoiceDetail } from './pages/InvoiceDetail';
import { CheckOut } from './pages/CheckOut';
import { ShiftHandovers } from './pages/ShiftHandovers';
import { ServiceRequests } from './pages/ServiceRequests';
import { Guests } from './pages/Guests';
import { RoomsManagement } from './pages/RoomsManagement';
import { Reports } from './pages/Reports';

const AppContent: React.FC = () => {
  const [currentTab, setCurrentTab] = useState<string>('dashboard');
  const [currentParam, setCurrentParam] = useState<any>(null);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState<boolean>(false);

  const handleNavigate = (tab: string, param?: any) => {
    setCurrentTab(tab);
    setCurrentParam(param);
    setIsMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Normalize tab key to prevent any hyphen / case mismatches
  const normalizedTab = currentTab.toLowerCase().replace(/[-_]/g, '');

  // Parameter normalizers for invoice & stay IDs
  const effectiveInvoiceId = typeof currentParam === 'number'
    ? currentParam
    : (currentParam?.invoiceId || undefined);

  const effectiveStayId = typeof currentParam === 'number'
    ? currentParam
    : (currentParam?.stayId || undefined);

  const effectiveWalkInParam = typeof currentParam === 'number'
    ? { preselectedRoomId: currentParam }
    : currentParam;

  return (
    <div className="min-h-screen flex bg-slate-50 text-slate-800 font-sans antialiased selection:bg-amber-500 selection:text-white">
      {/* Sidebar for Desktop & Mobile Slide Drawer */}
      <Sidebar
        currentTab={currentTab}
        onNavigate={handleNavigate}
        isOpen={isMobileMenuOpen}
        onClose={() => setIsMobileMenuOpen(false)}
      />

      {/* Main Content Column */}
      <div className="flex-1 flex flex-col min-w-0 min-h-screen lg:pl-64">
        {/* Sticky Topbar */}
        <Topbar
          onNavigate={handleNavigate}
          onOpenMobileMenu={() => setIsMobileMenuOpen(true)}
        />

        {/* Page Container with Mobile Bottom Nav Padding */}
        <main className="flex-1 p-3.5 sm:p-6 lg:p-8 pb-24 lg:pb-8 max-w-7xl w-full mx-auto">
          {normalizedTab === 'dashboard' && (
            <Dashboard onNavigate={handleNavigate} />
          )}

          {normalizedTab === 'matrix' && (
            <RoomMatrix onNavigate={handleNavigate} />
          )}

          {normalizedTab === 'walkin' && (
            <WalkInCheckIn onNavigate={handleNavigate} param={effectiveWalkInParam} />
          )}

          {normalizedTab === 'reservations' && (
            <Reservations onNavigate={handleNavigate} param={currentParam} />
          )}

          {normalizedTab === 'arrivals' && (
            <Arrivals onNavigate={handleNavigate} param={currentParam} />
          )}

          {normalizedTab === 'departures' && (
            <Departures onNavigate={handleNavigate} />
          )}

          {normalizedTab === 'inhouse' && (
            <InHouse onNavigate={handleNavigate} />
          )}

          {(normalizedTab === 'invoice' || normalizedTab === 'folio') && (
            <InvoiceDetail
              onNavigate={handleNavigate}
              invoiceId={effectiveInvoiceId}
            />
          )}

          {normalizedTab === 'checkout' && (
            <CheckOut
              onNavigate={handleNavigate}
              stayId={effectiveStayId}
            />
          )}

          {normalizedTab === 'handovers' && (
            <ShiftHandovers onNavigate={handleNavigate} />
          )}

          {normalizedTab === 'requests' && (
            <ServiceRequests onNavigate={handleNavigate} />
          )}

          {normalizedTab === 'guests' && (
            <Guests onNavigate={handleNavigate} param={currentParam} />
          )}

          {normalizedTab === 'rooms' && (
            <RoomsManagement onNavigate={handleNavigate} />
          )}

          {normalizedTab === 'reports' && (
            <Reports onNavigate={handleNavigate} />
          )}
        </main>

        {/* Mobile Bottom Navigation Bar (Phone users only) */}
        <MobileNav
          currentTab={currentTab}
          onNavigate={handleNavigate}
          onOpenMenu={() => setIsMobileMenuOpen(true)}
        />
      </div>
    </div>
  );
};

export function App() {
  return (
    <PMSProvider>
      <AppContent />
    </PMSProvider>
  );
}

export default App;
