import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Navbar } from './components/Navbar';
import { Toast } from './components/Toast';
import { AuthFlow } from './components/AuthFlow';
import { FarmerDashboard } from './components/FarmerDashboard';
import { BuyerMarketplace } from './components/BuyerMarketplace';
import { AdminDashboard } from './components/AdminDashboard';
import { ErrorBoundary } from './components/ErrorBoundary';
import { PriceTransparencyView } from './components/PriceTransparencyView';
import { HomeWelcome, ProfileView, SettingsView, SupportView } from './components/WorkspaceViews';

const MainAppContent: React.FC = () => {
  const { isAuthenticated, role, activeTab } = useApp();

  if (!isAuthenticated) {
    return (
      <>
        <AuthFlow />
        <Toast />
      </>
    );
  }

  const renderRoleDashboard = () => {
    switch (role) {
      case 'FARMER':
        return <FarmerDashboard />;
      case 'BUYER':
        return <BuyerMarketplace />;
      case 'ADMIN':
        return <AdminDashboard />;
      default:
        return <FarmerDashboard />;
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FBFBFA] text-stone-900 font-sans selection:bg-emerald-100 selection:text-emerald-950 pb-20 lg:pb-0">
      <Navbar />

      <main className="flex-1 w-full px-4 py-6 sm:px-6 lg:ml-40 lg:px-4 lg:py-8">
        <div className="mx-auto max-w-7xl">
          {activeTab === 'pricing' ? (
            <PriceTransparencyView />
          ) : activeTab === 'support' ? (
            <SupportView />
          ) : activeTab === 'profile' ? (
            <ProfileView />
          ) : activeTab === 'settings' ? (
            <SettingsView />
          ) : activeTab === 'marketplace' ? (
            <BuyerMarketplace />
          ) : (
            <>
              {(activeTab === 'home' || activeTab === 'overview') && <HomeWelcome />}
              {renderRoleDashboard()}
            </>
          )}
        </div>
      </main>

      <Toast />

      <footer className="bg-white border-t border-stone-200/80 mt-auto py-6 mb-16 lg:mb-0 lg:ml-40">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-stone-400">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-stone-700 font-serif">FarmDirect</span>
            <span>·</span>
            <span>Direct farm-to-buyer agricultural marketplace</span>
          </div>
          <div className="text-[11px] text-stone-400">
            Transparent pricing · Shared cold-chain transport
          </div>
        </div>
      </footer>
    </div>
  );
};

export default function App() {
  return (
    <ErrorBoundary fallbackTitle="FarmDirect Application Notice">
      <AppProvider>
        <MainAppContent />
      </AppProvider>
    </ErrorBoundary>
  );
}
