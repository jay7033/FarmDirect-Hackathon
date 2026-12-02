import React, { useEffect, useState } from 'react';
import { ArrowRight, BadgeCheck, CircleHelp, Leaf, MessageSquareText, PackageCheck, Save, ShieldCheck, Sprout, UserRound, Globe, Bell, LifeBuoy } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { GrievanceModal } from './GrievanceModal';

export const HomeWelcome: React.FC = () => {
  const { role, setRole, setActiveTab, setBuyerTier, currentUser } = useApp();

  const chooseRole = (nextRole: 'FARMER' | 'BUYER', tier?: 'RETAIL' | 'WHOLESALE') => {
    setRole(nextRole);
    if (tier) setBuyerTier(tier);
    setActiveTab('home');
  };

  return (
    <section className="mb-7 grid overflow-hidden rounded-[28px] border border-emerald-100 bg-white shadow-sm lg:min-h-[390px] lg:grid-cols-[1fr_1.02fr]">
      <div className="relative flex min-h-[330px] flex-col justify-end overflow-hidden bg-[#0E3B2B] p-7 text-white sm:p-10 lg:min-h-[390px] lg:justify-center">
        <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(8,48,31,.94)_0%,rgba(8,48,31,.62)_48%,rgba(8,48,31,.05)_100%)]" />
        <div className="absolute inset-0 bg-cover bg-center opacity-55" style={{ backgroundImage: "url('https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1400&q=85')" }} />
        <div className="relative z-10 max-w-xl">
          <span className="inline-flex items-center gap-2 rounded-full bg-emerald-900/80 px-3 py-1.5 text-xs font-semibold text-emerald-50">
            <ShieldCheck className="h-4 w-4 text-amber-300" /> A fairer way to trade
          </span>
          <h1 className="mt-5 text-4xl font-extrabold leading-[1.05] tracking-tight sm:text-5xl">
            Good food.<br /><span className="text-lime-300">Fair value.</span><br />From farm to you.
          </h1>
          <p className="mt-4 max-w-md text-sm leading-6 text-emerald-50 sm:text-base">
            A trusted marketplace connecting farmers directly with households and businesses—with verified identities and transparent prices.
          </p>
          <button type="button" onClick={() => setActiveTab('marketplace')} className="mt-6 inline-flex items-center gap-2 rounded-full bg-emerald-600 px-6 py-3 text-sm font-bold text-white shadow-lg transition hover:bg-emerald-500">
            Start trading <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="flex flex-col justify-center p-5 sm:p-8 lg:p-9">
        <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-emerald-700"><Leaf className="h-4 w-4" /> Get started</p>
        <h2 className="mt-3 text-2xl font-extrabold tracking-tight text-stone-900 sm:text-3xl">How will you use FarmDirect?</h2>
        <p className="mt-2 text-sm text-stone-600">Choose a profile to continue. You can switch roles anytime.</p>
        <div className="mt-5 space-y-3">
          <button type="button" onClick={() => chooseRole('FARMER')} className={`group flex w-full items-center gap-4 rounded-2xl border p-3 text-left transition hover:-translate-y-0.5 hover:shadow-md sm:p-4 ${role === 'FARMER' ? 'border-emerald-400 bg-emerald-50' : 'border-emerald-100 bg-emerald-50/60 hover:border-emerald-300'}`}>
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-3xl">👨🏽‍🌾</div>
            <span className="min-w-0 flex-1"><strong className="block text-base font-bold text-stone-900">I’m a Farmer</strong><span className="mt-1 block text-sm text-stone-600">Sell your harvest directly with land verification.</span></span>
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-emerald-700 text-white"><ArrowRight className="h-5 w-5" /></span>
          </button>
          <button type="button" onClick={() => chooseRole('BUYER', 'RETAIL')} className={`group flex w-full items-center gap-4 rounded-2xl border p-3 text-left transition hover:-translate-y-0.5 hover:shadow-md sm:p-4 ${role === 'BUYER' ? 'border-amber-300 bg-amber-50' : 'border-amber-100 bg-amber-50/70 hover:border-amber-300'}`}>
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-amber-100 text-3xl">🧺</div>
            <span className="min-w-0 flex-1"><strong className="block text-base font-bold text-stone-900">Household Buyer</strong><span className="mt-1 block text-sm text-stone-600">Shop fresh produce for your home.</span></span>
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-amber-200 text-stone-900"><ArrowRight className="h-5 w-5" /></span>
          </button>
          <button type="button" onClick={() => chooseRole('BUYER', 'WHOLESALE')} className="group flex w-full items-center gap-4 rounded-2xl border border-blue-100 bg-blue-50/70 p-3 text-left transition hover:-translate-y-0.5 hover:border-blue-300 hover:shadow-md sm:p-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-blue-100 text-3xl">🏢</div>
            <span className="min-w-0 flex-1"><strong className="block text-base font-bold text-stone-900">Business Buyer</strong><span className="mt-1 block text-sm text-stone-600">Source in bulk with GSTIN support.</span></span>
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-200 text-stone-900"><ArrowRight className="h-5 w-5" /></span>
          </button>
        </div>
        {currentUser?.name && <p className="mt-4 text-xs text-stone-500">Signed in as {currentUser.name}</p>}
      </div>
    </section>
  );
};

export const ProfileView: React.FC = () => {
  const { currentUser, role, updateCurrentUserProfile, showToast } = useApp();
  const [name, setName] = useState(currentUser?.name || '');
  const [phone, setPhone] = useState(currentUser?.phone || '');
  const [location, setLocation] = useState(currentUser?.location || '');

  useEffect(() => {
    setName(currentUser?.name || '');
    setPhone(currentUser?.phone || '');
    setLocation(currentUser?.location || '');
  }, [currentUser]);

  const saveProfile = (event: React.FormEvent) => {
    event.preventDefault();
    if (!currentUser) {
      showToast('error', 'Profile unavailable', 'Sign in again before updating your profile.');
      return;
    }
    if (!name.trim() || !phone.trim() || !location.trim()) {
      showToast('warning', 'Complete your profile', 'Name, phone number, and location are required.');
      return;
    }
    updateCurrentUserProfile({ name: name.trim(), phone: phone.trim(), location: location.trim() });
    showToast('success', 'Profile updated', 'Your profile details have been saved on this device.');
  };

  return (
    <section className="mx-auto max-w-3xl space-y-6">
      <div><p className="text-xs font-bold uppercase tracking-widest text-emerald-700">Account</p><h1 className="mt-1 text-3xl font-extrabold text-stone-900">Your profile</h1><p className="mt-2 text-sm text-stone-600">Keep your contact and delivery details up to date.</p></div>
      <form onSubmit={saveProfile} className="rounded-3xl border border-stone-200 bg-white p-5 shadow-sm sm:p-8">
        <div className="mb-6 flex items-center gap-4 border-b border-stone-100 pb-6">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-2xl font-bold text-emerald-800">{name.charAt(0).toUpperCase() || <UserRound />}</div>
          <div><h2 className="text-lg font-bold text-stone-900">{name || 'FarmDirect member'}</h2><p className="text-sm text-stone-500">{role.toLowerCase()} account · {currentUser?.verificationStatus || 'Verified'}</p></div>
          {currentUser?.verificationStatus === 'VERIFIED' && <BadgeCheck className="ml-auto h-6 w-6 text-emerald-600" />}
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="text-sm font-semibold text-stone-700">Full name<input value={name} onChange={(e) => setName(e.target.value)} className="mt-2 w-full rounded-xl border border-stone-200 px-3 py-2.5 font-normal outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100" /></label>
          <label className="text-sm font-semibold text-stone-700">Phone number<input value={phone} onChange={(e) => setPhone(e.target.value)} type="tel" className="mt-2 w-full rounded-xl border border-stone-200 px-3 py-2.5 font-normal outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100" /></label>
          <label className="text-sm font-semibold text-stone-700 sm:col-span-2">Location<input value={location} onChange={(e) => setLocation(e.target.value)} className="mt-2 w-full rounded-xl border border-stone-200 px-3 py-2.5 font-normal outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100" /></label>
        </div>
        <button type="submit" className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#0E3B2B] px-5 py-3 text-sm font-bold text-white hover:bg-emerald-800"><Save className="h-4 w-4" /> Save profile</button>
      </form>
      <div className="flex items-start gap-3 rounded-2xl border border-emerald-100 bg-emerald-50 p-4 text-sm text-emerald-950"><ShieldCheck className="mt-0.5 h-5 w-5 shrink-0" /><span><strong>Verified identity</strong><br />Your profile is used to build trust between farmers and buyers.</span></div>
    </section>
  );
};

export const SettingsView: React.FC = () => {
  const { language, setLanguage, showToast } = useApp();
  return (
    <section className="mx-auto max-w-3xl space-y-6">
      <div><p className="text-xs font-bold uppercase tracking-widest text-emerald-700">Preferences</p><h1 className="mt-1 text-3xl font-extrabold text-stone-900">Settings</h1><p className="mt-2 text-sm text-stone-600">Personalize your FarmDirect experience.</p></div>
      <div className="divide-y divide-stone-100 rounded-3xl border border-stone-200 bg-white px-5 shadow-sm sm:px-7">
        <div className="flex items-center gap-4 py-5"><Globe className="h-5 w-5 text-emerald-700" /><div className="flex-1"><p className="font-semibold text-stone-900">Language</p><p className="text-sm text-stone-500">Choose the language used across your workspace.</p></div><select value={language} onChange={(e) => { setLanguage(e.target.value as 'hi' | 'en'); showToast('success', 'Language updated', 'Your language preference has been saved.'); }} className="rounded-lg border border-stone-200 bg-white px-3 py-2 text-sm"><option value="en">English</option><option value="hi">हिंदी</option></select></div>
        <div className="flex items-center gap-4 py-5"><Bell className="h-5 w-5 text-emerald-700" /><div className="flex-1"><p className="font-semibold text-stone-900">Order updates</p><p className="text-sm text-stone-500">Updates appear in your orders and trade workspace.</p></div><span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-800">Enabled</span></div>
        <div className="flex items-center gap-4 py-5"><ShieldCheck className="h-5 w-5 text-emerald-700" /><div className="flex-1"><p className="font-semibold text-stone-900">Privacy & account security</p><p className="text-sm text-stone-500">Your account information stays in your FarmDirect profile.</p></div></div>
      </div>
    </section>
  );
};

export const SupportView: React.FC = () => {
  const { tickets, fetchTickets, currentUser } = useApp();
  const [isGrievanceOpen, setIsGrievanceOpen] = useState(false);

  useEffect(() => { void fetchTickets(); }, []);

  const myTickets = tickets.filter((ticket) => !currentUser?.id || ticket.userId === currentUser.id);

  return (
    <section className="mx-auto max-w-4xl space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div><p className="text-xs font-bold uppercase tracking-widest text-emerald-700">We’re here to help</p><h1 className="mt-1 text-3xl font-extrabold text-stone-900">Support center</h1><p className="mt-2 text-sm text-stone-600">Get assistance with orders, produce quality, payments, or delivery.</p></div>
        <button type="button" onClick={() => setIsGrievanceOpen(true)} className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#0E3B2B] px-5 py-3 text-sm font-bold text-white hover:bg-emerald-800"><MessageSquareText className="h-4 w-4" /> Raise a support ticket</button>
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        {[{ title: 'Order & delivery', desc: 'Track dispatches and resolve delivery issues.', icon: PackageCheck }, { title: 'Payments & escrow', desc: 'Get help with payments, refunds, and payouts.', icon: ShieldCheck }, { title: 'Talk to our team', desc: 'Raise a ticket and follow its status here.', icon: CircleHelp }].map(({ title, desc, icon: Icon }) => <article key={title} className="rounded-2xl border border-stone-200 bg-white p-5"><Icon className="h-6 w-6 text-emerald-700" /><h2 className="mt-3 font-bold text-stone-900">{title}</h2><p className="mt-1 text-sm leading-5 text-stone-600">{desc}</p></article>)}
      </div>
      <div className="rounded-3xl border border-stone-200 bg-white p-5 shadow-sm sm:p-7">
        <div className="flex items-center gap-3 border-b border-stone-100 pb-4"><LifeBuoy className="h-5 w-5 text-emerald-700" /><h2 className="text-lg font-bold text-stone-900">Your support tickets</h2></div>
        {myTickets.length ? <div className="divide-y divide-stone-100">{myTickets.map((ticket) => <div key={ticket.id} className="flex flex-wrap items-center justify-between gap-3 py-4"><div><p className="font-semibold text-stone-900">{ticket.subject}</p><p className="mt-1 text-xs text-stone-500">{ticket.ticketNumber}{ticket.orderId ? ` · Order ${ticket.orderId}` : ''} · {new Date(ticket.createdAt).toLocaleDateString()}</p></div><span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold capitalize text-amber-800">{ticket.status.toLowerCase().replace(/_/g, ' ')}</span></div>)}</div> : <div className="py-10 text-center"><Sprout className="mx-auto h-8 w-8 text-emerald-600" /><p className="mt-3 font-semibold text-stone-900">No support tickets yet</p><p className="mt-1 text-sm text-stone-500">If you need help, our team is one click away.</p></div>}
      </div>
      <GrievanceModal isOpen={isGrievanceOpen} onClose={() => { setIsGrievanceOpen(false); void fetchTickets(); }} />
    </section>
  );
};
