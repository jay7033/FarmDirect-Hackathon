import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  Sprout, LogOut, ChevronDown, Home, Store, ArrowLeftRight, ChartNoAxesColumnIncreasing,
  LifeBuoy, UserRound, Settings, Download, ShieldCheck, SlidersHorizontal, Truck,
  Users, Search, Globe
} from 'lucide-react';

const primaryNavigation = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'marketplace', label: 'Marketplace', icon: Store },
  { id: 'orders', label: 'Trade', icon: ArrowLeftRight },
  { id: 'pricing', label: 'Pricing', icon: ChartNoAxesColumnIncreasing },
  { id: 'support', label: 'Support', icon: LifeBuoy },
  { id: 'profile', label: 'Profile', icon: UserRound },
  { id: 'settings', label: 'Settings', icon: Settings },
];

const adminNavigation = [
  { id: 'policy', label: 'Rationing Policy', icon: SlidersHorizontal },
  { id: 'kyc', label: 'Compliance & KYC', icon: ShieldCheck },
  { id: 'tickets', label: 'Disputes & Tickets', icon: LifeBuoy },
  { id: 'logistics', label: 'Logistics', icon: Truck },
  { id: 'users', label: 'Users', icon: Users },
];

export const Navbar: React.FC = () => {
  const { role, setRole, activeTab, setActiveTab, logout, currentUser, farmerName, buyerName, language, setLanguage } = useApp();
  const [menuOpen, setMenuOpen] = useState(false);
  const isAdmin = role === 'ADMIN';
  const selectedTab = activeTab === 'overview' ? 'home' : activeTab === 'admin-orders' ? 'orders' : activeTab;
  const displayName = currentUser?.name || (role === 'FARMER' ? farmerName : role === 'BUYER' ? buyerName : 'FarmDirect Admin');
  const navItems = isAdmin ? [...primaryNavigation, ...adminNavigation] : primaryNavigation;

  const selectTab = (tab: string) => {
    setActiveTab(isAdmin && tab === 'home' ? 'overview' : tab);
  };

  const navigationButtons = (mobile = false) => navItems.map(({ id, label, icon: Icon }) => {
    const active = selectedTab === id;
    return (
      <button
        key={id}
        type="button"
        onClick={() => selectTab(id)}
        className={`flex ${mobile ? 'min-w-[66px] flex-col items-center justify-center px-2 py-2' : 'w-full items-center gap-3 px-3 py-2.5'} rounded-xl text-left text-sm transition-colors ${
          active ? 'bg-emerald-100/80 font-semibold text-[#0E3B2B]' : 'text-stone-600 hover:bg-stone-100 hover:text-stone-950'
        }`}
      >
        <Icon className={`${mobile ? 'h-5 w-5' : 'h-[18px] w-[18px]'} shrink-0`} />
        <span className={mobile ? 'mt-1 text-[10px]' : ''}>{label}</span>
      </button>
    );
  });

  return (
    <>
      <header className="sticky top-0 z-40 h-[68px] border-b border-stone-200 bg-white/95 backdrop-blur-md">
        <div className="flex h-full items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <button type="button" onClick={() => selectTab('home')} className="flex shrink-0 items-center gap-2 text-left">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
              <Sprout className="h-6 w-6" />
            </div>
            <span className="text-lg font-extrabold tracking-tight text-[#0E3B2B]">FarmDirect</span>
          </button>

          <button
            type="button"
            onClick={() => selectTab('marketplace')}
            className="hidden max-w-xl flex-1 items-center gap-3 rounded-full border border-stone-200 bg-stone-50 px-4 py-2.5 text-left text-sm text-stone-500 transition hover:border-emerald-300 hover:bg-white md:flex"
          >
            <Search className="h-4 w-4" />
            <span>Search for crops, buyers, or services...</span>
          </button>

          <div className="flex items-center gap-2">
            <a href="/downloads/farmdirect-latest.apk" download="farmdirect-latest.apk" className="hidden items-center gap-2 rounded-full bg-[#08763f] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-emerald-800 sm:flex">
              <Download className="h-4 w-4" /> Download APK
            </a>
            <span className="hidden items-center gap-1.5 rounded-full border border-emerald-200 px-3 py-2 text-xs font-semibold text-emerald-800 lg:flex">
              <ShieldCheck className="h-4 w-4" /> Govt Agri-Stack Aligned
            </span>
            <div className="relative">
              <button type="button" onClick={() => setMenuOpen(!menuOpen)} className="flex items-center gap-2 rounded-full p-1.5 pr-2 text-sm hover:bg-stone-100">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#0E3B2B] font-semibold text-white">{displayName.charAt(0).toUpperCase()}</span>
                <span className="hidden max-w-36 truncate font-medium sm:block">{displayName}</span>
                <ChevronDown className="h-4 w-4 text-stone-500" />
              </button>
              {menuOpen && (
                <div className="absolute right-0 mt-2 w-60 rounded-2xl border border-stone-200 bg-white p-2 shadow-xl">
                  <div className="border-b border-stone-100 px-3 py-2">
                    <p className="truncate text-sm font-semibold text-stone-900">{displayName}</p>
                    <p className="text-xs text-stone-500">{role.toLowerCase()} account</p>
                  </div>
                  <button type="button" onClick={() => { selectTab('profile'); setMenuOpen(false); }} className="w-full rounded-lg px-3 py-2 text-left text-sm text-stone-700 hover:bg-stone-50">My profile</button>
                  <button type="button" onClick={() => { selectTab('settings'); setMenuOpen(false); }} className="w-full rounded-lg px-3 py-2 text-left text-sm text-stone-700 hover:bg-stone-50">Settings</button>
                  <div className="mt-1 border-t border-stone-100 pt-1">
                    <p className="px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-stone-400">Switch workspace</p>
                    {(['FARMER', 'BUYER', 'ADMIN'] as const).map((nextRole) => (
                      <button key={nextRole} type="button" onClick={() => { setRole(nextRole); setActiveTab(nextRole === 'ADMIN' ? 'overview' : 'home'); setMenuOpen(false); }} className="w-full rounded-lg px-3 py-2 text-left text-sm text-stone-700 hover:bg-emerald-50">
                        {nextRole === 'FARMER' ? 'Farmer' : nextRole === 'BUYER' ? 'Buyer' : 'Admin'}
                      </button>
                    ))}
                  </div>
                  <button type="button" onClick={() => { setMenuOpen(false); logout(); }} className="mt-1 flex w-full items-center gap-2 border-t border-stone-100 px-3 py-2.5 text-left text-sm font-medium text-red-700 hover:bg-red-50">
                    <LogOut className="h-4 w-4" /> Sign out
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      <aside className="fixed bottom-0 left-0 top-[68px] z-30 hidden w-40 flex-col border-r border-stone-200 bg-white px-3 py-5 lg:flex">
        <p className="px-3 pb-3 text-[10px] font-bold uppercase tracking-[0.16em] text-stone-400">Workspace</p>
        <nav className="space-y-1">{navigationButtons()}</nav>
        <div className="mt-auto rounded-2xl bg-emerald-50 p-4">
          <Sprout className="h-6 w-6 text-emerald-700" />
          <p className="mt-2 text-sm font-bold text-emerald-950">Grow Together</p>
          <p className="text-xs text-emerald-800">Fair trade, from farm to you.</p>
          <button type="button" onClick={() => selectTab('marketplace')} className="mt-3 text-xs font-bold text-emerald-800 hover:underline">Explore marketplace →</button>
        </div>
        {role === 'FARMER' && <button type="button" onClick={() => setLanguage(language === 'hi' ? 'en' : 'hi')} className="mt-3 flex items-center gap-2 rounded-lg px-3 py-2 text-xs text-stone-500 hover:bg-stone-50"><Globe className="h-4 w-4" />{language === 'hi' ? 'हिंदी · बदलें' : 'English · Change'}</button>}
      </aside>

      <nav className="fixed bottom-0 left-0 right-0 z-50 border-t border-stone-200 bg-white/95 px-1 pb-[env(safe-area-inset-bottom)] shadow-[0_-4px_12px_rgba(0,0,0,0.05)] backdrop-blur-lg lg:hidden">
        <div className="flex items-center justify-between gap-1 overflow-x-auto py-1 no-scrollbar">{navigationButtons(true)}</div>
      </nav>
    </>
  );
};
