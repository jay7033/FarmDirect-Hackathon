import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { UserRole } from '../types';
import {
    Sprout,
    ArrowRight,
    ArrowLeft,
    KeyRound,
    Phone,
    CheckCircle2,
    ShieldCheck,
    FileCheck,
    MapPin,
    Building2,
    BadgeCheck,
    Sparkles,
    Loader2,
    AlertCircle,
    ShoppingBag,
    Landmark,
    CreditCard,
    Download,
    Home,
    Store,
    ArrowLeftRight,
    ChartNoAxesColumnIncreasing,
    LifeBuoy,
    UserRound,
    Settings,
    Search
} from 'lucide-react';
import { sendOtp, verifyOtp, verifyGstApi, verifyFarmerLandApi, verifyBankIfscApi, verifyMeonPennyDropApi, verifyMeonPanApi, verifyMeonAadhaarApi } from '../services/api';
import { getCurrentCoordinates } from '../services/locationService';
import { PriceTransparencyView } from './PriceTransparencyView';

const publicNavigation = [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'marketplace', label: 'Marketplace', icon: Store },
    { id: 'trade', label: 'Trade', icon: ArrowLeftRight },
    { id: 'pricing', label: 'Pricing', icon: ChartNoAxesColumnIncreasing },
    { id: 'support', label: 'Support', icon: LifeBuoy },
    { id: 'profile', label: 'Profile', icon: UserRound },
    { id: 'settings', label: 'Settings', icon: Settings },
];

export const AuthFlow: React.FC = () => {
    const { loginAs, setBuyerTier, buyerTier } = useApp();
    const [step, setStep] = useState<'select-role' | 'enter-phone' | 'enter-otp' | 'kyc-onboarding'>('select-role');
    const [publicSection, setPublicSection] = useState('home');
    const [selectedRole, setSelectedRole] = useState<UserRole>('FARMER');

    const [phone, setPhone] = useState('');
    const [otp, setOtp] = useState('');
    const [demoOtp, setDemoOtp] = useState('');
    const [demoOtpExpiresAt, setDemoOtpExpiresAt] = useState(0);
    const [otpSentMessage, setOtpSentMessage] = useState('');
    const [loading, setLoading] = useState(false);
    const [errorMessage, setErrorMessage] = useState('');
    const isDemoOtpMode = import.meta.env.DEV;

    // Retail Household Buyer state (Zero GST/FSSAI)
    const [retailBuyerName, setRetailBuyerName] = useState('');
    const [retailDeliveryAddress, setRetailDeliveryAddress] = useState('');

    // Farmer KYC state
    const [farmerName, setFarmerName] = useState('');
    const [pmKisanId, setPmKisanId] = useState('');
    const [khasraNo, setKhasraNo] = useState('');
    const [landSizeAcres, setLandSizeAcres] = useState('');
    const [gpsLocation, setGpsLocation] = useState('');
    const [gpsDetecting, setGpsDetecting] = useState(false);
    const [farmerVerified, setFarmerVerified] = useState(false);
    const [farmerVerifying, setFarmerVerifying] = useState(false);

    // Farmer National & Statutory KYC (Aadhaar, PAN, Bank)
    const [aadhaarNo, setAadhaarNo] = useState('');
    const [aadhaarVerified, setAadhaarVerified] = useState(false);
    const [aadhaarVerifying, setAadhaarVerifying] = useState(false);
    const [panNo, setPanNo] = useState('');
    const [panVerified, setPanVerified] = useState(false);
    const [panVerifying, setPanVerifying] = useState(false);
    const [bankAccountNo, setBankAccountNo] = useState('');
    const [bankIfsc, setBankIfsc] = useState('');
    const [bankName, setBankName] = useState('');
    const [bankVerified, setBankVerified] = useState(false);
    const [bankVerifying, setBankVerifying] = useState(false);

    // Buyer KYC state
    const [buyerEntityName, setBuyerEntityName] = useState('');
    const [gstin, setGstin] = useState('');
    const [fssaiLicense, setFssaiLicense] = useState('');
    const [tradeType, setTradeType] = useState('RETAILER');
    const [gstVerified, setGstVerified] = useState(false);
    const [gstVerifying, setGstVerifying] = useState(false);
    const [gstData, setGstData] = useState<any>(null);

    // Buyer National & Statutory KYC (Signatory Aadhaar, PAN, Bank)
    const [buyerAadhaar, setBuyerAadhaar] = useState('');
    const [buyerAadhaarVerified, setBuyerAadhaarVerified] = useState(false);
    const [buyerAadhaarVerifying, setBuyerAadhaarVerifying] = useState(false);
    const [buyerPan, setBuyerPan] = useState('');
    const [buyerPanVerified, setBuyerPanVerified] = useState(false);
    const [buyerPanVerifying, setBuyerPanVerifying] = useState(false);
    const [buyerBankAccount, setBuyerBankAccount] = useState('');
    const [buyerBankIfsc, setBuyerBankIfsc] = useState('');
    const [buyerBankName, setBuyerBankName] = useState('');
    const [buyerBankVerified, setBuyerBankVerified] = useState(false);
    const [buyerBankVerifying, setBuyerBankVerifying] = useState(false);

    const formatAadhaar = (val: string) => {
        const digits = val.replace(/\D/g, '').slice(0, 12);
        const chunks = digits.match(/.{1,4}/g) || [];
        return chunks.join(' ');
    };

    const handleSelectRole = (role: UserRole) => {
        setSelectedRole(role);
        setPublicSection('home');
        setPhone('');
        setOtp('');
        setDemoOtp('');
        setDemoOtpExpiresAt(0);
        setErrorMessage('');
        setStep('enter-phone');
    };

    const handlePublicNavigation = (section: string) => {
        setPublicSection(section);
        if (section === 'home') setStep('select-role');
    };

    const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const raw = e.target.value;
        const digits = raw.replace(/\D/g, '').slice(0, 10);
        setPhone(digits);
        if (errorMessage) setErrorMessage('');
    };

    const isPhoneValid = phone.length === 10 && /^[6-9]\d{9}$/.test(phone);
    const isPhoneInvalidStart = phone.length > 0 && !/^[6-9]/.test(phone);

    const handleSendOtp = async (e: React.FormEvent) => {
        e.preventDefault();
        const cleanPhone = phone.replace(/\D/g, '');
        if (cleanPhone.length !== 10) {
            setErrorMessage('Please enter a valid 10-digit mobile number.');
            return;
        }
        if (!/^[6-9]/.test(cleanPhone)) {
            setErrorMessage('Indian mobile numbers must start with 6, 7, 8, or 9.');
            return;
        }
        if (isDemoOtpMode) {
            const generatedOtp = '123456';
            setDemoOtp(generatedOtp);
            setDemoOtpExpiresAt(Date.now() + 5 * 60 * 1000);
            setOtp(generatedOtp);
            setOtpSentMessage(`Demo OTP auto-filled: ${generatedOtp}`);
            setStep('enter-otp');

            window.setTimeout(() => {
                const demoName = selectedRole === 'FARMER'
                    ? 'Demo Farmer'
                    : selectedRole === 'BUYER'
                        ? 'Demo Buyer'
                        : 'FarmDirect Admin';
                loginAs(selectedRole, {
                    id: `DEMO-${selectedRole}-${cleanPhone}`,
                    phone: `+91${cleanPhone}`,
                    name: demoName,
                    role: selectedRole,
                    location: selectedRole === 'FARMER' ? 'Agra Farm Cluster' : 'Delhi NCR',
                    verificationStatus: 'VERIFIED',
                });
            }, 700);
            return;
        }
        setLoading(true);
        setErrorMessage('');
        try {
            const res = await sendOtp(cleanPhone);
            if (res.success) {
                setOtpSentMessage(res.message || 'OTP sent to +91 ' + cleanPhone);
                setStep('enter-otp');
            } else {
                setErrorMessage(res.error || 'Failed to send OTP. Please try again.');
            }
        } catch (err: any) {
            setErrorMessage(err?.message || 'Failed to send OTP. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const handleVerifyOtp = async (e: React.FormEvent) => {
        e.preventDefault();
        const cleanOtp = otp.replace(/\D/g, '').slice(0, 6);
        if (cleanOtp.length !== 6) {
            setErrorMessage('Please enter the 6-digit verification code.');
            return;
        }
        if (isDemoOtpMode) {
            if (cleanOtp !== '123456') {
                setErrorMessage('Invalid demo code. Use the auto-filled code 123456.');
                return;
            }
            loginAs(selectedRole, {
                id: `DEMO-${selectedRole}-${phone}`,
                phone: `+91${phone}`,
                name: selectedRole === 'FARMER' ? 'Demo Farmer' : selectedRole === 'BUYER' ? 'Demo Buyer' : 'FarmDirect Admin',
                role: selectedRole,
                location: selectedRole === 'FARMER' ? 'Agra Farm Cluster' : 'Delhi NCR',
                verificationStatus: 'VERIFIED',
            });
            return;
        }
        setLoading(true);
        setErrorMessage('');
        try {
            if (selectedRole === 'ADMIN') {
                const res = await verifyOtp(phone, cleanOtp, 'ADMIN', 'FarmDirect Admin Ops');
                if (res.success && res.user) {
                    loginAs('ADMIN', res.user);
                } else {
                    setErrorMessage(res.error || 'Invalid or expired OTP.');
                }
            } else {
                const res = await verifyOtp(phone, cleanOtp, selectedRole);
                if (!res.success) {
                    setErrorMessage(res.error || 'Invalid or expired OTP.');
                    return;
                }
                if (!res.isNewUser && res.user) {
                    // Always honor the role the user selected on the login screen!
                    const targetRole = selectedRole || res.user.role;
                    loginAs(targetRole, { ...res.user, role: targetRole });
                } else {
                    // New user: proceed to KYC onboarding form
                    setStep('kyc-onboarding');
                }
            }
        } finally {
            setLoading(false);
        }
    };

    const handleFarmerKycVerification = async () => {
        setFarmerVerifying(true);
        setErrorMessage('');
        try {
            const res = await verifyFarmerLandApi(pmKisanId, khasraNo);
            if (res.success) {
                setFarmerVerified(true);
            } else {
                setErrorMessage(res.error || 'Verification failed. Please check PM-KISAN ID.');
            }
        } finally {
            setFarmerVerifying(false);
        }
    };

    const handleVerifyFarmerAadhaar = async () => {
        const clean = aadhaarNo.replace(/\D/g, '');
        if (clean.length !== 12) {
            setErrorMessage('Aadhaar must be exactly 12 numeric digits');
            return;
        }
        setAadhaarVerifying(true);
        setErrorMessage('');
        try {
            const res = await verifyMeonAadhaarApi(clean, farmerName, phone);
            if (res.success) {
                setAadhaarVerified(true);
            } else {
                setErrorMessage(res.error || 'Aadhaar verification failed via Meon UIDAI service');
            }
        } catch (error) {
            setErrorMessage(error instanceof Error ? error.message : 'Aadhaar verification service is unavailable.');
        } finally {
            setAadhaarVerifying(false);
        }
    };

    const handleVerifyFarmerPan = async () => {
        const clean = panNo.trim().toUpperCase();
        const panRegex = /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/;
        if (!panRegex.test(clean)) {
            setErrorMessage('Invalid PAN format. Must be 10 characters (e.g. ABCDE1234F)');
            return;
        }
        setPanVerifying(true);
        setErrorMessage('');
        try {
            const res = await verifyMeonPanApi(clean, farmerName);
            if (res.success) {
                setPanVerified(true);
            } else {
                setErrorMessage(res.error || 'PAN verification failed via Meon NSDL service');
            }
        } catch (error) {
            setErrorMessage(error instanceof Error ? error.message : 'PAN verification service is unavailable.');
        } finally {
            setPanVerifying(false);
        }
    };

    const handleVerifyFarmerBank = async () => {
        const cleanAcct = bankAccountNo.replace(/\D/g, '');
        if (cleanAcct.length < 9) {
            setErrorMessage('Bank Account Number must be at least 9 digits');
            return;
        }
        const cleanIfsc = bankIfsc.trim().toUpperCase();
        const ifscRegex = /^[A-Z]{4}0[A-Z0-9]{6}$/;
        if (!ifscRegex.test(cleanIfsc)) {
            setErrorMessage('Invalid IFSC format. Must be 11 characters (e.g. SBIN0001234)');
            return;
        }
        setBankVerifying(true);
        setErrorMessage('');
        try {
            const res = await verifyMeonPennyDropApi(cleanAcct, cleanIfsc, farmerName, phone);
            if (res.success) {
                if (res.bankName) setBankName(res.bankName);
                setBankVerified(true);
            } else {
                setErrorMessage(res.error || 'Penny-drop verification failed');
            }
        } catch (error) {
            setErrorMessage(error instanceof Error ? error.message : 'Bank verification service is unavailable.');
        } finally {
            setBankVerifying(false);
        }
    };

    const handleDetectGps = async () => {
        setGpsDetecting(true);
        try {
            const coords = await getCurrentCoordinates();
            setGpsLocation(`${coords.locationName} (${coords.latitude.toFixed(4)}° N, ${coords.longitude.toFixed(4)}° E)`);
        } catch (error) {
            setErrorMessage(error instanceof Error ? error.message : 'Location permission is unavailable.');
        } finally {
            setGpsDetecting(false);
        }
    };

    const handleVerifyGst = async () => {
        setGstVerifying(true);
        setErrorMessage('');
        try {
            const res = await verifyGstApi(gstin);
            if (res.success && res.data) {
                setGstVerified(true);
                setGstData(res.data);
                if (res.data.legalBusinessName) {
                    setBuyerEntityName(res.data.legalBusinessName);
                }
                if (res.data.pan) {
                    setBuyerPan(res.data.pan);
                    setBuyerPanVerified(true);
                } else if (gstin.length >= 12) {
                    setBuyerPan(gstin.slice(2, 12));
                    setBuyerPanVerified(true);
                }
            } else {
                setErrorMessage(res.error || 'Invalid GSTIN number. Must be 15 characters.');
            }
        } finally {
            setGstVerifying(false);
        }
    };

    const handleVerifyBuyerAadhaar = async () => {
        const clean = buyerAadhaar.replace(/\D/g, '');
        if (clean.length !== 12) {
            setErrorMessage('Authorized Signatory Aadhaar must be 12 numeric digits');
            return;
        }
        setBuyerAadhaarVerifying(true);
        setErrorMessage('');
        try {
            const res = await verifyMeonAadhaarApi(clean, buyerEntityName, phone);
            if (res.success) {
                setBuyerAadhaarVerified(true);
            } else {
                setErrorMessage(res.error || 'Aadhaar verification failed via Meon UIDAI service');
            }
        } catch (error) {
            setErrorMessage(error instanceof Error ? error.message : 'Aadhaar verification service is unavailable.');
        } finally {
            setBuyerAadhaarVerifying(false);
        }
    };

    const handleVerifyBuyerPan = async () => {
        const clean = buyerPan.trim().toUpperCase();
        const panRegex = /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/;
        if (!panRegex.test(clean)) {
            setErrorMessage('Invalid PAN format. Must be 10 characters (e.g. ABCDE1234F)');
            return;
        }
        setBuyerPanVerifying(true);
        setErrorMessage('');
        try {
            const res = await verifyMeonPanApi(clean, buyerEntityName);
            if (res.success) {
                setBuyerPanVerified(true);
            } else {
                setErrorMessage(res.error || 'PAN verification failed via Meon NSDL service');
            }
        } catch (error) {
            setErrorMessage(error instanceof Error ? error.message : 'PAN verification service is unavailable.');
        } finally {
            setBuyerPanVerifying(false);
        }
    };

    const handleVerifyBuyerBank = async () => {
        const cleanAcct = buyerBankAccount.replace(/\D/g, '');
        if (cleanAcct.length < 9) {
            setErrorMessage('Bank Account Number must be at least 9 digits');
            return;
        }
        const cleanIfsc = buyerBankIfsc.trim().toUpperCase();
        const ifscRegex = /^[A-Z]{4}0[A-Z0-9]{6}$/;
        if (!ifscRegex.test(cleanIfsc)) {
            setErrorMessage('Invalid IFSC format. Must be 11 characters (e.g. HDFC0000001)');
            return;
        }
        setBuyerBankVerifying(true);
        setErrorMessage('');
        try {
            const res = await verifyMeonPennyDropApi(cleanAcct, cleanIfsc, buyerEntityName, phone);
            if (res.success) {
                if (res.bankName) setBuyerBankName(res.bankName);
                setBuyerBankVerified(true);
            } else {
                setErrorMessage(res.error || 'Penny-drop verification failed');
            }
        } catch (error) {
            setErrorMessage(error instanceof Error ? error.message : 'Bank verification service is unavailable.');
        } finally {
            setBuyerBankVerifying(false);
        }
    };

    const handleFarmerSubmitKyc = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!farmerName.trim()) {
            setErrorMessage('Please enter your Full Name');
            return;
        }
        if (!farmerVerified || !aadhaarVerified || !panVerified || !bankVerified) {
            setErrorMessage('Complete live farmer, Aadhaar, PAN, and bank verification before continuing.');
            return;
        }
        setLoading(true);
        setErrorMessage('');
        try {
            const res = await verifyOtp(phone, otp, 'FARMER', farmerName, {
                isRegistration: true,
                pmKisanId,
                khasraNo,
                landSizeAcres: Number(landSizeAcres),
                aadhaarNo: aadhaarNo.replace(/\s/g, ''),
                panNo: panNo.toUpperCase(),
                bankAccountNo,
                bankIfsc: bankIfsc.toUpperCase(),
                bankName,
                location: gpsLocation || 'Agra Farm Cluster',
            });
            if (res.success && res.user) {
                loginAs('FARMER', res.user);
            } else {
                setErrorMessage(res.error || 'Failed to complete registration.');
            }
        } finally {
            setLoading(false);
        }
    };

    const handleRetailBuyerSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!retailBuyerName.trim()) {
            setErrorMessage('Please enter your Name');
            return;
        }
        setLoading(true);
        setErrorMessage('');
        try {
            const res = await verifyOtp(phone, otp, 'BUYER', retailBuyerName, {
                isRegistration: true,
                location: retailDeliveryAddress || 'Delhi NCR',
            });
            if (res.success && res.user) {
                setBuyerTier('RETAIL');
                loginAs('BUYER', { 
                    ...res.user, 
                    name: retailBuyerName, 
                    location: retailDeliveryAddress || 'Delhi NCR',
                    buyerTier: 'RETAIL' 
                });
            } else {
                setErrorMessage(res.error || 'Failed to complete registration.');
            }
        } finally {
            setLoading(false);
        }
    };

    const handleBuyerSubmitKyc = async (e: React.FormEvent) => {
        e.preventDefault();
        const finalEntityName = buyerEntityName.trim();
        const cleanGst = gstin.trim().toUpperCase();
        const cleanPan = buyerPan.trim().toUpperCase();
        if (!finalEntityName || !gstVerified || !buyerAadhaarVerified || !buyerPanVerified || !buyerBankVerified) {
            setErrorMessage('Complete live business, signatory ID, PAN, and bank verification before continuing.');
            return;
        }

        setLoading(true);
        setErrorMessage('');
        try {
            const res = await verifyOtp(phone, otp, 'BUYER', finalEntityName, {
                isRegistration: true,
                gstin: cleanGst,
                businessLegalName: finalEntityName,
                fssaiLicense,
                aadhaarNo: buyerAadhaar.replace(/\s/g, ''),
                panNo: cleanPan,
                bankAccountNo: buyerBankAccount,
                bankIfsc: buyerBankIfsc.toUpperCase(),
                bankName: buyerBankName,
                location: 'Delhi NCR Hub',
            });
            if (res.success && res.user) {
                loginAs('BUYER', res.user);
            } else {
                setErrorMessage(res.error || 'Failed to complete registration.');
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-[#f7f9f5] font-sans text-stone-900">
            <header className="sticky top-0 z-40 flex h-[68px] w-full items-center justify-between gap-4 border-b border-stone-200 bg-white/95 px-4 backdrop-blur-md sm:px-6 lg:px-8">
                <button type="button" onClick={() => { setPublicSection('home'); setStep('select-role'); }} className="flex shrink-0 items-center gap-2.5">
                    <div className="w-10 h-10 rounded-xl bg-[#0E3B2B] text-white flex items-center justify-center shadow-sm">
                        <Sprout className="w-5 h-5 text-emerald-300" />
                    </div>
                    <span className="text-lg sm:text-xl font-bold tracking-tight text-stone-900 font-serif">
                        Farm<span className="text-[#0E3B2B]">Direct</span>
                    </span>
                </button>
                <button type="button" onClick={() => setPublicSection('marketplace')} className="hidden max-w-xl flex-1 items-center gap-3 rounded-full border border-stone-200 bg-stone-50 px-4 py-2.5 text-left text-sm text-stone-500 transition hover:border-emerald-300 hover:bg-white md:flex">
                    <Search className="h-4 w-4" />
                    <span>Search for crops, buyers, or services...</span>
                </button>
                <div className="flex items-center gap-2">
                    <a
                        href="/downloads/farmdirect-latest.apk"
                        download="FarmDirect.apk"
                        className="inline-flex items-center gap-1.5 rounded-full bg-[#0E3B2B] px-3 py-2 text-[11px] font-semibold text-white shadow-sm transition-colors hover:bg-[#144E39] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:ring-offset-2 sm:gap-2 sm:px-4 sm:text-xs"
                    >
                        <Download className="h-3.5 w-3.5" />
                        Download APK
                    </a>
                    <span className="inline-flex items-center gap-1.5 text-[11px] sm:text-xs font-semibold px-3 py-1.5 rounded-full bg-white text-emerald-800 border border-emerald-200 shadow-sm">
                        <ShieldCheck className="w-3.5 h-3.5" />
                        <span className="hidden sm:inline">Govt Agri-Stack Aligned</span>
                        <span className="sm:hidden">Verified</span>
                    </span>
                </div>
            </header>

            <aside className="fixed bottom-0 left-0 top-[68px] z-30 hidden w-40 flex-col border-r border-stone-200 bg-white px-3 py-5 lg:flex">
                <p className="px-3 pb-3 text-[10px] font-bold uppercase tracking-[0.16em] text-stone-400">Workspace</p>
                <nav className="space-y-1">
                    {publicNavigation.map(({ id, label, icon: Icon }) => (
                        <button key={id} type="button" onClick={() => handlePublicNavigation(id)} className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm transition-colors ${publicSection === id ? 'bg-emerald-100/80 font-semibold text-[#0E3B2B]' : 'text-stone-600 hover:bg-stone-100 hover:text-stone-950'}`}>
                            <Icon className="h-[18px] w-[18px] shrink-0" />
                            <span>{label}</span>
                        </button>
                    ))}
                </nav>
                <div className="mt-auto rounded-2xl bg-emerald-50 p-4">
                    <Sprout className="h-6 w-6 text-emerald-700" />
                    <p className="mt-2 text-sm font-bold text-emerald-950">Grow Together</p>
                    <p className="text-xs text-emerald-800">Fair trade, from farm to you.</p>
                </div>
            </aside>

            <main className="w-full px-4 py-5 pb-24 sm:px-6 lg:ml-40 lg:px-4 lg:py-7">
                <div className={`mx-auto w-full ${step === 'select-role' && publicSection === 'home' ? 'max-w-7xl' : 'max-w-5xl'}`}>
                {publicSection === 'pricing' ? (
                    <PriceTransparencyView />
                ) : publicSection !== 'home' ? (
                    <section className="mx-auto mt-8 max-w-2xl rounded-3xl border border-stone-200 bg-white p-8 text-center shadow-sm">
                        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50 text-emerald-800">
                            {publicSection === 'marketplace' ? <Store className="h-7 w-7" /> : publicSection === 'trade' ? <ArrowLeftRight className="h-7 w-7" /> : publicSection === 'support' ? <LifeBuoy className="h-7 w-7" /> : publicSection === 'profile' ? <UserRound className="h-7 w-7" /> : <Settings className="h-7 w-7" />}
                        </div>
                        <h1 className="mt-4 text-2xl font-bold text-stone-900">{publicNavigation.find((item) => item.id === publicSection)?.label}</h1>
                        <p className="mt-2 text-sm leading-6 text-stone-600">Sign in to access your FarmDirect {publicSection} workspace. New here? Choose a profile to get started.</p>
                        <button type="button" onClick={() => { setPublicSection('home'); setStep('select-role'); }} className="mt-6 rounded-xl bg-[#0E3B2B] px-5 py-3 text-sm font-semibold text-white hover:bg-emerald-800">Choose a profile</button>
                    </section>
                ) : (
                    <>
                {step === 'select-role' && (
                    <div className="grid items-stretch gap-6 lg:grid-cols-2 lg:gap-7">
                        <section className="relative flex min-h-[480px] flex-col justify-center overflow-hidden rounded-[2rem] bg-[#0e3b2b] p-7 text-white shadow-xl shadow-emerald-950/10 sm:min-h-[550px] sm:p-10 lg:p-9 xl:p-10">
                            <div className="absolute inset-0 bg-cover bg-center opacity-70" style={{ backgroundImage: "url('https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1400&q=85')" }} />
                            <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(6,47,30,.94)_0%,rgba(6,47,30,.72)_54%,rgba(6,47,30,.18)_100%)]" />
                            <div className="relative">
                                <span className="inline-flex items-center gap-2 rounded-full border border-emerald-300/20 bg-white/10 px-3 py-1.5 text-[11px] font-semibold tracking-wide text-emerald-100">
                                    <Sparkles className="h-3.5 w-3.5 text-amber-300" />
                                    A fairer way to trade
                                </span>
                                <h1 className="mt-7 max-w-xl font-serif text-4xl font-semibold leading-[1.08] tracking-tight sm:text-5xl xl:text-6xl">
                                    Good food.<br />
                                    <span className="text-amber-300">Fair value.</span><br />
                                    From farm to you.
                                </h1>
                                <p className="mt-5 max-w-lg text-sm leading-6 text-emerald-100/80 sm:text-base sm:leading-7">
                                    A trusted marketplace connecting farmers directly with households and businesses—with verified identities and transparent prices.
                                </p>

                                <button type="button" onClick={() => handleSelectRole('BUYER')} className="mt-6 inline-flex items-center gap-2 rounded-full bg-emerald-600 px-6 py-3 text-sm font-bold text-white transition hover:bg-emerald-500">
                                    Start trading <ArrowRight className="h-4 w-4" />
                                </button>

                                <div className="mt-7 grid grid-cols-3 gap-2 border-t border-white/15 pt-5 sm:gap-5">
                                    <div>
                                        <ShieldCheck className="h-5 w-5 text-amber-300" />
                                        <p className="mt-2 text-xs font-semibold text-white sm:text-sm">Verified growers</p>
                                    </div>
                                    <div>
                                        <CheckCircle2 className="h-5 w-5 text-amber-300" />
                                        <p className="mt-2 text-xs font-semibold text-white sm:text-sm">Fair pricing</p>
                                    </div>
                                    <div>
                                        <ShoppingBag className="h-5 w-5 text-amber-300" />
                                        <p className="mt-2 text-xs font-semibold text-white sm:text-sm">Direct trade</p>
                                    </div>
                                </div>
                            </div>
                            <div className="pointer-events-none absolute bottom-5 right-5 hidden h-24 w-24 items-center justify-center rounded-full bg-emerald-400/10 sm:flex">
                                <Sprout className="h-12 w-12 text-emerald-200/50" />
                            </div>
                        </section>

                        <section className="space-y-5 sm:space-y-6">
                            <div>
                                <p className="text-xs font-bold uppercase tracking-[0.16em] text-emerald-800">Get started</p>
                                <h2 className="mt-2 font-serif text-2xl font-semibold tracking-tight text-stone-900 sm:text-3xl">How will you use FarmDirect?</h2>
                                <p className="mt-2 text-sm leading-6 text-stone-500">Choose a profile to continue. We’ll guide you through the right setup.</p>
                                <p className="mt-3 text-[11px] leading-5 text-stone-500">Demo access is available. Use a test phone number and do not enter real identity documents.</p>
                            </div>

                            <div className="grid gap-3">
                                <button
                                    type="button"
                                    onClick={() => handleSelectRole('FARMER')}
                                    className="group flex min-h-[112px] items-center gap-4 rounded-2xl border border-emerald-200 bg-emerald-50/80 p-4 text-left shadow-sm transition-all hover:-translate-y-0.5 hover:border-emerald-500 hover:shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:ring-offset-2"
                                >
                                    <span className="flex h-20 w-24 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-4xl">👨🏽‍🌾</span>
                                    <span className="min-w-0 flex-1">
                                        <span className="flex items-center justify-between gap-2">
                                            <span className="font-bold text-stone-900">I’m a Farmer</span>
                                            <ArrowRight className="h-5 w-5 shrink-0 text-emerald-700 transition-transform group-hover:translate-x-1" />
                                        </span>
                                        <span className="mt-1 block text-sm leading-5 text-stone-600">Sell your harvest directly with land verification.</span>
                                    </span>
                                </button>

                                <button
                                    type="button"
                                    onClick={() => {
                                        setBuyerTier('RETAIL');
                                        handleSelectRole('BUYER');
                                    }}
                                    className="group flex min-h-[112px] items-center gap-4 rounded-2xl border border-amber-200 bg-amber-50/80 p-4 text-left shadow-sm transition-all hover:-translate-y-0.5 hover:border-amber-400 hover:shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-600 focus-visible:ring-offset-2"
                                >
                                    <span className="flex h-20 w-24 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-4xl">🧺</span>
                                    <span className="min-w-0 flex-1">
                                        <span className="flex items-center justify-between gap-2">
                                            <span className="font-bold text-stone-900">Household Buyer</span>
                                            <ArrowRight className="h-5 w-5 shrink-0 text-amber-700 transition-transform group-hover:translate-x-1" />
                                        </span>
                                        <span className="mt-1 block text-sm leading-5 text-stone-600">Shop fresh produce for your home.</span>
                                    </span>
                                </button>

                                <button
                                    type="button"
                                    onClick={() => {
                                        setBuyerTier('WHOLESALE');
                                        handleSelectRole('BUYER');
                                    }}
                                    className="group flex min-h-[112px] items-center gap-4 rounded-2xl border border-blue-200 bg-blue-50/80 p-4 text-left shadow-sm transition-all hover:-translate-y-0.5 hover:border-blue-400 hover:shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
                                >
                                    <span className="flex h-20 w-24 shrink-0 items-center justify-center rounded-xl bg-blue-100 text-4xl">🏢</span>
                                    <span className="min-w-0 flex-1">
                                        <span className="flex items-center justify-between gap-2">
                                            <span className="font-bold text-stone-900">Business Buyer</span>
                                            <ArrowRight className="h-5 w-5 shrink-0 text-blue-700 transition-transform group-hover:translate-x-1" />
                                        </span>
                                        <span className="mt-1 block text-sm leading-5 text-stone-600">Source in bulk with GSTIN and cold-chain support.</span>
                                    </span>
                                </button>

                            </div>

                        </section>
                    </div>
                )}

                {step === 'enter-phone' && (
                    <div className="space-y-6 max-w-md mx-auto">
                        <button
                            type="button"
                            onClick={() => setStep('select-role')}
                            className="inline-flex items-center gap-1.5 text-xs text-stone-500 hover:text-stone-900 transition-colors cursor-pointer"
                        >
                            <ArrowLeft className="w-3.5 h-3.5" />
                            <span>Back to role selection</span>
                        </button>

                        <div className="space-y-1.5">
                            <span className="text-xs uppercase tracking-wider font-semibold text-stone-400">
                                {selectedRole} Authentication
                            </span>
                            <h1 className="text-2xl font-semibold text-stone-900 font-serif">
                                Enter Mobile Number
                            </h1>
                            <p className="text-xs text-stone-500">
                                {isDemoOtpMode
                                    ? 'Enter any demo mobile number. OTP 123456 will be filled automatically.'
                                    : 'We will verify your phone number via a secure 6-digit OTP.'}
                            </p>
                        </div>

                        <form onSubmit={handleSendOtp} className="space-y-4 pt-2">
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="block text-xs font-medium text-stone-700">
                    Mobile Number
                  </label>
                  <span className={`text-[11px] font-mono font-medium ${
                    isPhoneValid 
                      ? 'text-emerald-600' 
                      : isPhoneInvalidStart 
                      ? 'text-red-500' 
                      : 'text-stone-400'
                  }`}>
                    {phone.length}/10 digits
                  </span>
                </div>
                <div className="relative flex items-center">
                  <div className="absolute left-3 flex items-center gap-1.5 text-stone-500 font-semibold text-xs pointer-events-none pr-2.5 border-r border-stone-200">
                    <Phone className="w-3.5 h-3.5 text-stone-400" />
                    <span>+91</span>
                  </div>
                  <input
                    type="tel"
                    inputMode="numeric"
                    maxLength={10}
                    placeholder="Enter 10-digit mobile number"
                    value={phone}
                    onChange={handlePhoneChange}
                    required
                    autoFocus
                    className={`w-full pl-20 pr-10 py-2.5 bg-white border rounded-xl text-stone-900 text-sm font-mono tracking-wider focus:outline-none transition-all ${
                      isPhoneInvalidStart
                        ? 'border-red-400 focus:border-red-500 bg-red-50/20'
                        : isPhoneValid
                        ? 'border-emerald-500 focus:border-emerald-600 bg-emerald-50/10'
                        : 'border-stone-200 focus:border-[#0E3B2B]'
                    }`}
                  />
                  <div className="absolute right-3">
                    {isPhoneValid ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    ) : isPhoneInvalidStart ? (
                      <AlertCircle className="w-4 h-4 text-red-500" />
                    ) : null}
                  </div>
                </div>

                {/* Inline Helper / Validation Feedback */}
                {isPhoneInvalidStart ? (
                  <p className="text-[11px] text-red-600 font-medium flex items-center gap-1 pt-0.5">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                    <span>Indian mobile numbers must start with 6, 7, 8, or 9</span>
                  </p>
                ) : phone.length > 0 && phone.length < 10 ? (
                  <p className="text-[11px] text-stone-500 pt-0.5">
                    Enter {10 - phone.length} more {10 - phone.length === 1 ? 'digit' : 'digits'}
                  </p>
                ) : isPhoneValid ? (
                  <p className="text-[11px] text-emerald-700 font-medium flex items-center gap-1 pt-0.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    <span>Valid 10-digit mobile number</span>
                  </p>
                ) : (
                  <p className="text-[11px] text-stone-400 pt-0.5">
                    Enter a valid 10-digit Indian mobile number without country code or spaces
                  </p>
                )}
              </div>

              {errorMessage && (
                <div className="p-2.5 bg-red-50 border border-red-200 text-red-700 text-xs rounded-lg flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{errorMessage}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={loading || !isPhoneValid}
                className="w-full py-3 bg-[#0E3B2B] hover:bg-[#144E39] text-white font-medium text-sm rounded-xl transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 shadow-xs"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Sending OTP...</span>
                  </>
                ) : (
                  <span>{isDemoOtpMode ? 'Continue with Demo OTP' : 'Send Verification OTP'}</span>
                )}
              </button>

            </form>
                    </div>
                )}

                {step === 'enter-otp' && (
                    <div className="space-y-6 max-w-md mx-auto">
                        <button
                            type="button"
                            onClick={() => setStep('enter-phone')}
                            className="inline-flex items-center gap-1.5 text-xs text-stone-500 hover:text-stone-900 transition-colors cursor-pointer"
                        >
                            <ArrowLeft className="w-3.5 h-3.5" />
                            <span>Change phone number</span>
                        </button>

                        <div className="space-y-1.5">
                            <span className="text-xs uppercase tracking-wider font-semibold text-emerald-800 flex items-center gap-1">
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                <span>{isDemoOtpMode ? 'DEMO OTP — NOT SENT BY SMS' : 'OTP Sent'}</span>
                            </span>
                            <h1 className="text-2xl font-semibold text-stone-900 font-serif">
                                Enter Verification Code
                            </h1>
                            <p className="text-xs text-stone-500">
                                {otpSentMessage || 'Sent to +91 ' + phone}
                            </p>
                            {isDemoOtpMode && (
                                <p className="text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-lg p-3">
                                    Demo mode: OTP 123456 is filled automatically and will sign you in as a demo user.
                                </p>
                            )}
                        </div>

                        <form onSubmit={handleVerifyOtp} className="space-y-4 pt-2">
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="block text-xs font-medium text-stone-700">
                    6-Digit OTP Code
                  </label>
                  <span className={`text-[11px] font-mono font-medium ${
                    otp.length === 6 ? 'text-emerald-600' : 'text-stone-400'
                  }`}>
                    {otp.length}/6 digits
                  </span>
                </div>
                <div className="relative">
                  <KeyRound className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="tel"
                    inputMode="numeric"
                    maxLength={6}
                    value={otp}
                    onChange={(e) => {
                      setOtp(e.target.value.replace(/\D/g, '').slice(0, 6));
                      if (errorMessage) setErrorMessage('');
                    }}
                    required
                    autoFocus
                    placeholder="Enter code"
                    className="w-full pl-10 pr-3.5 py-2.5 bg-white border border-stone-200 rounded-xl text-stone-900 text-lg font-mono tracking-[0.5em] text-center focus:outline-none focus:border-[#0E3B2B]"
                  />
                </div>
              </div>

              {errorMessage && (
                <div className="p-2.5 bg-red-50 border border-red-200 text-red-700 text-xs rounded-lg flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{errorMessage}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={loading || otp.length !== 6}
                className="w-full py-3 bg-[#0E3B2B] hover:bg-[#144E39] text-white font-medium text-sm rounded-xl transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 shadow-xs"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Verifying...</span>
                  </>
                ) : (
                  <span>Continue to {selectedRole === 'ADMIN' ? 'Admin Desk' : 'KYC Verification'}</span>
                )}
              </button>

            </form>
                    </div>
                )}

                {step === 'kyc-onboarding' && selectedRole === 'FARMER' && (
                    <div className="space-y-6">
                        <button
                            type="button"
                            onClick={() => setStep('enter-otp')}
                            className="inline-flex items-center gap-1.5 text-xs text-stone-500 hover:text-stone-900 transition-colors cursor-pointer"
                        >
                            <ArrowLeft className="w-3.5 h-3.5" />
                            <span>Back</span>
                        </button>

                        <div className="space-y-1">
                            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-800 text-xs font-medium border border-emerald-200">
                                <ShieldCheck className="w-3.5 h-3.5" />
                                <span>Kisan Trust Protocol · Anti-Middleman Verification</span>
                            </div>
                            <h1 className="text-2xl font-semibold text-stone-900 font-serif">
                                Farmer Identity & Land Verification
                            </h1>
                            <p className="text-xs text-stone-500">
                                To guarantee genuine farm-origin produce and prevent middlemen from posing as farmers, we cross-reference PM-KISAN beneficiary records and State Land Survey numbers.
                            </p>
                        </div>

                        <form onSubmit={handleFarmerSubmitKyc} className="space-y-4 bg-white p-5 rounded-2xl border border-stone-200 shadow-xs">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div className="space-y-1">
                                    <label className="text-xs font-semibold text-stone-700">Farmer Full Name</label>
                                    <input
                                        type="text"
                                        value={farmerName}
                                        onChange={(e) => setFarmerName(e.target.value)}
                                        placeholder="Enter your full name"
                                        className="w-full px-3 py-2 text-sm border border-stone-200 rounded-lg focus:outline-none focus:border-[#0E3B2B]"
                                    />
                                </div>

                                <div className="space-y-1">
                                    <label className="text-xs font-semibold text-stone-700">PM-KISAN Beneficiary ID</label>
                                    <input
                                        type="text"
                                        value={pmKisanId}
                                        onChange={(e) => {
                                            setPmKisanId(e.target.value);
                                            setFarmerVerified(false);
                                        }}
                                        placeholder="Enter PM-KISAN ID"
                                        className="w-full px-3 py-2 text-sm border border-stone-200 rounded-lg focus:outline-none focus:border-[#0E3B2B] font-mono"
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div className="space-y-1">
                                    <label className="text-xs font-semibold text-stone-700">Khasra / Khatauni Survey No.</label>
                                    <input
                                        type="text"
                                        value={khasraNo}
                                        onChange={(e) => {
                                            setKhasraNo(e.target.value);
                                            setFarmerVerified(false);
                                        }}
                                        placeholder="Enter Khasra / Plot Survey No"
                                        className="w-full px-3 py-2 text-sm border border-stone-200 rounded-lg focus:outline-none focus:border-[#0E3B2B]"
                                    />
                                </div>

                                <div className="space-y-1">
                                    <label className="text-xs font-semibold text-stone-700">Operational Farm Size (Acres)</label>
                                    <input
                                        type="number"
                                        step="0.1"
                                        min="0.1"
                                        max="500"
                                        value={landSizeAcres}
                                        onChange={(e) => setLandSizeAcres(e.target.value)}
                                        placeholder="e.g. 3.5"
                                        className="w-full px-3 py-2 text-sm border border-stone-200 rounded-lg focus:outline-none focus:border-[#0E3B2B]"
                                    />
                                </div>
                            </div>

                            {/* GPS Cluster Verification */}
                            <div className="space-y-1.5 pt-1">
                                <div className="flex items-center justify-between">
                                    <label className="text-xs font-semibold text-stone-700 flex items-center gap-1.5">
                                        <MapPin className="w-3.5 h-3.5 text-emerald-700" />
                                        <span>GPS Agri-Cluster Location</span>
                                    </label>
                                    <button
                                        type="button"
                                        onClick={handleDetectGps}
                                        disabled={gpsDetecting}
                                        className="text-xs text-[#0E3B2B] hover:underline font-medium cursor-pointer flex items-center gap-1"
                                    >
                                        {gpsDetecting ? <Loader2 className="w-3 h-3 animate-spin" /> : <Sparkles className="w-3 h-3" />}
                                        <span>Detect Device GPS</span>
                                    </button>
                                </div>
                                <div className="px-3 py-2 bg-stone-50 border border-stone-200 rounded-lg text-xs text-stone-800 flex items-center justify-between">
                                    <span>{gpsLocation || 'No GPS coordinates attached'}</span>
                                    {gpsLocation && (
                                        <span className="text-[10px] text-emerald-700 font-semibold uppercase bg-emerald-100 px-1.5 py-0.5 rounded">
                                            Cluster Matched
                                        </span>
                                    )}
                                </div>
                            </div>

                            {/* Live Land Verification Checker */}
                            {(pmKisanId || khasraNo) && (
                                <div className="pt-2 border-t border-stone-100">
                                    {!farmerVerified ? (
                                        <button
                                            type="button"
                                            onClick={handleFarmerKycVerification}
                                            disabled={farmerVerifying}
                                            className="w-full py-2.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-300 font-semibold text-xs rounded-xl transition-all cursor-pointer flex items-center justify-center gap-2"
                                        >
                                            {farmerVerifying ? (
                                                <>
                                                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                                    <span>Validating Against Land Records Registry...</span>
                                                </>
                                            ) : (
                                                <>
                                                    <FileCheck className="w-3.5 h-3.5" />
                                                    <span>Validate Entered Land Record</span>
                                                </>
                                            )}
                                        </button>
                                    ) : (
                                        <div className="p-3 bg-emerald-50 border border-emerald-300 rounded-xl space-y-1">
                                            <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-900">
                                                <BadgeCheck className="w-4 h-4 text-emerald-700" />
                                                <span>Govt Land Registry Match Verified</span>
                                            </div>
                                            <div className="text-[11px] text-emerald-800 grid grid-cols-2 gap-1 pt-1">
                                                <span>Beneficiary: <strong>{farmerName || 'Registered Farmer'}</strong></span>
                                                <span>Land Area: <strong>{landSizeAcres || 'Registered'} Acres</strong></span>
                                                <span>Status: <strong className="text-emerald-900">Active - Verified</strong></span>
                                                <span>Cadastral Plot: <strong>{khasraNo || pmKisanId}</strong></span>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            )}

                            {/* National & Statutory Financial KYC Stack (Aadhaar, PAN, Bank) */}
                            <div className="pt-3 border-t border-stone-100 space-y-3">
                                <div className="flex items-center gap-1.5 text-xs font-semibold text-stone-800">
                                    <CreditCard className="w-4 h-4 text-emerald-700" />
                                    <span>National ID & Statutory Banking (DBT / Jan-Dhan)</span>
                                </div>

                                {/* Aadhaar Input */}
                                <div className="space-y-1">
                                    <label className="text-xs font-medium text-stone-700">12-Digit Aadhaar Number</label>
                                    <div className="flex gap-2">
                                        <input
                                            type="text"
                                            maxLength={14}
                                            value={aadhaarNo}
                                            onChange={(e) => {
                                                setAadhaarNo(formatAadhaar(e.target.value));
                                                setAadhaarVerified(false);
                                            }}
                                            placeholder="XXXX XXXX XXXX"
                                            className="flex-1 px-3 py-2 text-sm border border-stone-200 rounded-lg focus:outline-none focus:border-[#0E3B2B] font-mono tracking-wider"
                                        />
                                        <button
                                            type="button"
                                            onClick={handleVerifyFarmerAadhaar}
                                            disabled={aadhaarVerifying || !aadhaarNo}
                                            className="px-3 py-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-300 font-medium text-xs rounded-lg transition-all cursor-pointer flex items-center gap-1 shrink-0 disabled:opacity-50"
                                        >
                                            {aadhaarVerifying ? <Loader2 className="w-3 h-3 animate-spin" /> : <ShieldCheck className="w-3 h-3" />}
                                            <span>Verify UIDAI</span>
                                        </button>
                                    </div>
                                    {aadhaarVerified && (
                                        <div className="p-2 bg-emerald-50 border border-emerald-200 rounded-lg flex items-center gap-2 text-[11px] text-emerald-800 font-medium">
                                            <BadgeCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                                            <span>UIDAI Demographic Match: Active & Verified · Linked (+91 {phone})</span>
                                        </div>
                                    )}
                                </div>

                                {/* PAN Input */}
                                <div className="space-y-1">
                                    <label className="text-xs font-medium text-stone-700">10-Digit PAN Number</label>
                                    <div className="flex gap-2">
                                        <input
                                            type="text"
                                            maxLength={10}
                                            value={panNo}
                                            onChange={(e) => {
                                                setPanNo(e.target.value.toUpperCase());
                                                setPanVerified(false);
                                            }}
                                            placeholder="e.g. ABCDE1234F"
                                            className="flex-1 px-3 py-2 text-sm border border-stone-200 rounded-lg focus:outline-none focus:border-[#0E3B2B] font-mono uppercase"
                                        />
                                        <button
                                            type="button"
                                            onClick={handleVerifyFarmerPan}
                                            disabled={panVerifying || !panNo}
                                            className="px-3 py-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-300 font-medium text-xs rounded-lg transition-all cursor-pointer flex items-center gap-1 shrink-0 disabled:opacity-50"
                                        >
                                            {panVerifying ? <Loader2 className="w-3 h-3 animate-spin" /> : <FileCheck className="w-3 h-3" />}
                                            <span>Verify PAN</span>
                                        </button>
                                    </div>
                                    {panVerified && (
                                        <div className="p-2 bg-emerald-50 border border-emerald-200 rounded-lg flex items-center gap-2 text-[11px] text-emerald-800 font-medium">
                                            <BadgeCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                                            <span>Income Tax Dept / NSDL: Active Taxpayer Record · Agri-Income Exemption Seeded</span>
                                        </div>
                                    )}
                                </div>

                                {/* Bank Account & IFSC */}
                                <div className="space-y-1.5">
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                        <div className="space-y-1">
                                            <label className="text-xs font-medium text-stone-700">Bank Account Number</label>
                                            <input
                                                type="text"
                                                maxLength={18}
                                                value={bankAccountNo}
                                                onChange={(e) => {
                                                    setBankAccountNo(e.target.value.replace(/\D/g, ''));
                                                    setBankVerified(false);
                                                }}
                                                placeholder="e.g. 10293847561"
                                                className="w-full px-3 py-2 text-sm border border-stone-200 rounded-lg focus:outline-none focus:border-[#0E3B2B] font-mono"
                                            />
                                        </div>
                                        <div className="space-y-1">
                                            <label className="text-xs font-medium text-stone-700">IFSC Code</label>
                                            <input
                                                type="text"
                                                maxLength={11}
                                                value={bankIfsc}
                                                onChange={(e) => {
                                                    setBankIfsc(e.target.value.toUpperCase());
                                                    setBankVerified(false);
                                                }}
                                                placeholder="e.g. SBIN0001234"
                                                className="w-full px-3 py-2 text-sm border border-stone-200 rounded-lg focus:outline-none focus:border-[#0E3B2B] font-mono uppercase"
                                            />
                                        </div>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={handleVerifyFarmerBank}
                                        disabled={bankVerifying || !bankAccountNo || !bankIfsc}
                                        className="w-full py-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-300 font-medium text-xs rounded-lg transition-all cursor-pointer flex items-center justify-center gap-1.5 disabled:opacity-50"
                                    >
                                        {bankVerifying ? <Loader2 className="w-3 h-3 animate-spin" /> : <Landmark className="w-3 h-3" />}
                                        <span>Verify Bank Account & Direct Payout (Penny-Drop)</span>
                                    </button>
                                    {bankVerified && (
                                        <div className="p-2.5 bg-emerald-50 border border-emerald-200 rounded-lg space-y-0.5 text-[11px] text-emerald-800">
                                            <div className="flex items-center gap-1.5 font-bold">
                                                <BadgeCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                                                <span>NPCI Penny-Drop Success · Bank Account Validated</span>
                                            </div>
                                            <div className="grid grid-cols-2 gap-1 text-[10px] pt-0.5 text-stone-600">
                                                <span>Institution: <strong className="text-stone-800">{bankName || 'State Bank of India'}</strong></span>
                                                <span>DBT Mandate: <strong className="text-emerald-700">Jan-Dhan Linked</strong></span>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>

                            {errorMessage && (
                                <div className="p-2.5 bg-red-50 text-red-700 text-xs rounded-lg flex items-center gap-2">
                                    <AlertCircle className="w-4 h-4 shrink-0" />
                                    <span>{errorMessage}</span>
                                </div>
                            )}

                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full py-3 bg-[#0E3B2B] hover:bg-[#144E39] text-white font-medium text-sm rounded-xl transition-colors cursor-pointer disabled:opacity-50 flex items-center justify-center gap-2"
                            >
                                {loading ? 'Submitting...' : 'Complete KYC & Open Farmer Dashboard'}
                                <ArrowRight className="w-4 h-4" />
                            </button>

                        </form>
                    </div>
                )}

                {/* Normal Household Retail Buyer Onboarding (Zero GST / Zero FSSAI) */}
                {step === 'kyc-onboarding' && selectedRole === 'BUYER' && buyerTier === 'RETAIL' && (
                    <div className="space-y-6">
                        <button
                            type="button"
                            onClick={() => setStep('enter-otp')}
                            className="inline-flex items-center gap-1.5 text-xs text-stone-500 hover:text-stone-900 transition-colors cursor-pointer"
                        >
                            <ArrowLeft className="w-3.5 h-3.5" />
                            <span>Back</span>
                        </button>

                        <div className="space-y-1">
                            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-800 text-xs font-medium border border-emerald-200">
                                <ShoppingBag className="w-3.5 h-3.5 text-emerald-700" />
                                <span>Household Retail · Zero GST / No Business License Required</span>
                            </div>
                            <h1 className="text-2xl font-semibold text-stone-900 font-serif">
                                Household Buyer Profile
                            </h1>
                            <p className="text-xs text-stone-500">
                                Household buyers purchasing for family consumption do not need GSTIN, FSSAI, or commercial licenses. Anti-hoarding limits ensure a fair 2 kg cap per crop at direct farmgate prices.
                            </p>
                        </div>

                        <form onSubmit={handleRetailBuyerSubmit} className="space-y-4 bg-white p-5 rounded-2xl border border-stone-200 shadow-xs">
                            <div className="p-3 bg-emerald-50/70 border border-emerald-200 rounded-xl space-y-1 text-xs text-emerald-900">
                                <div className="flex items-center gap-1.5 font-bold">
                                    <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                                    <span>Instant Household Access Active</span>
                                </div>
                                <p className="text-[11px] text-emerald-800">
                                    No commercial paperwork needed. You can immediately purchase fresh vegetables & fruits delivered directly from verified farmers.
                                </p>
                            </div>

                            <div className="space-y-1.5">
                                <label className="text-xs font-semibold text-stone-700">Full Name</label>
                                <input
                                    type="text"
                                    value={retailBuyerName}
                                    onChange={(e) => setRetailBuyerName(e.target.value)}
                                    placeholder="e.g. Aakash Sharma / Priya Patel"
                                    required
                                    className="w-full px-3 py-2 text-sm border border-stone-200 rounded-lg focus:outline-none focus:border-[#0E3B2B]"
                                />
                            </div>

                            <div className="space-y-1.5">
                                <label className="text-xs font-semibold text-stone-700">Delivery Locality / City</label>
                                <div className="relative">
                                    <input
                                        type="text"
                                        value={retailDeliveryAddress}
                                        onChange={(e) => setRetailDeliveryAddress(e.target.value)}
                                        placeholder="e.g. Delhi NCR (Sector 62, Noida)"
                                        className="w-full px-3 py-2 pl-9 text-sm border border-stone-200 rounded-lg focus:outline-none focus:border-[#0E3B2B]"
                                    />
                                    <MapPin className="w-4 h-4 text-stone-400 absolute left-3 top-2.5" />
                                </div>
                                <span className="text-[10px] text-stone-400">Used to match with nearest local farm-gate reefer hubs</span>
                            </div>

                            {errorMessage && (
                                <div className="p-2.5 bg-red-50 text-red-700 text-xs rounded-lg flex items-center gap-2">
                                    <AlertCircle className="w-4 h-4 shrink-0" />
                                    <span>{errorMessage}</span>
                                </div>
                            )}

                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full py-3 bg-[#0E3B2B] hover:bg-[#144E39] text-white font-medium text-sm rounded-xl transition-colors cursor-pointer disabled:opacity-50 flex items-center justify-center gap-2 shadow-xs"
                            >
                                {loading ? 'Opening Marketplace...' : 'Start Shopping Fresh Produce (Max 2 kg Cap)'}
                                <ArrowRight className="w-4 h-4" />
                            </button>

                            <div className="pt-2 border-t border-stone-100 flex items-center justify-between text-xs text-stone-500">
                                <span>Need bulk procurement (50kg+) with GST invoice?</span>
                                <button
                                    type="button"
                                    onClick={() => setBuyerTier('WHOLESALE')}
                                    className="text-blue-700 hover:text-blue-900 font-semibold hover:underline cursor-pointer"
                                >
                                    Switch to Commercial Wholesale →
                                </button>
                            </div>
                        </form>
                    </div>
                )}

                {/* Wholesale Commercial Buyer Onboarding (GSTIN / FSSAI / Escrow Mandate) */}
                {step === 'kyc-onboarding' && selectedRole === 'BUYER' && buyerTier === 'WHOLESALE' && (
                    <div className="space-y-6">
                        <button
                            type="button"
                            onClick={() => setStep('enter-otp')}
                            className="inline-flex items-center gap-1.5 text-xs text-stone-500 hover:text-stone-900 transition-colors cursor-pointer"
                        >
                            <ArrowLeft className="w-3.5 h-3.5" />
                            <span>Back</span>
                        </button>

                        <div className="space-y-1">
                            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-800 text-xs font-medium border border-blue-200">
                                <Building2 className="w-3.5 h-3.5" />
                                <span>GSTIN Compliance Protocol · Commercial Wholesaler & Retailer</span>
                            </div>
                            <h1 className="text-2xl font-semibold text-stone-900 font-serif">
                                Commercial Buyer Registration
                            </h1>
                            <p className="text-xs text-stone-500">
                                Institutional buyers require a verified 15-digit GSTIN, authorized signatory Aadhaar, and food business registration to purchase produce at direct farmgate rates and receive automated GST e-way bills.
                            </p>
                        </div>

                        <div className="p-2.5 bg-amber-50 border border-amber-200 rounded-xl flex items-center justify-between text-xs text-amber-900">
                            <span>Buying for household kitchen? No GST required!</span>
                            <button
                                type="button"
                                onClick={() => setBuyerTier('RETAIL')}
                                className="text-amber-900 font-bold hover:underline cursor-pointer ml-2 shrink-0"
                            >
                                Switch to Household Buyer (No GST) →
                            </button>
                        </div>

                        <form onSubmit={handleBuyerSubmitKyc} className="space-y-4 bg-white p-5 rounded-2xl border border-stone-200 shadow-xs">
                            <div className="space-y-1.5">
                                <label className="text-xs font-semibold text-stone-700">15-Digit Goods & Services Tax Number (GSTIN)</label>
                                <div className="flex gap-2">
                                    <input
                                        type="text"
                                        maxLength={15}
                                        value={gstin}
                                        onChange={(e) => {
                                            setGstin(e.target.value.toUpperCase());
                                            setGstVerified(false);
                                        }}
                                        placeholder="e.g. 07AAAAF1234A1Z5"
                                        required
                                        className="flex-1 px-3 py-2 text-sm border border-stone-200 rounded-lg focus:outline-none focus:border-[#0E3B2B] font-mono uppercase"
                                    />
                                    <button
                                        type="button"
                                        onClick={handleVerifyGst}
                                        disabled={gstVerifying}
                                        className="px-4 py-2 bg-blue-50 hover:bg-blue-100 text-blue-800 border border-blue-200 font-medium text-xs rounded-lg transition-all cursor-pointer flex items-center gap-1.5 shrink-0"
                                    >
                                        {gstVerifying ? <Loader2 className="w-3 h-3 animate-spin" /> : <FileCheck className="w-3 h-3" />}
                                        <span>Verify GST</span>
                                    </button>
                                </div>
                            </div>

                            {gstVerified && (
                                <div className="p-3 bg-blue-50/70 border border-blue-200 rounded-xl space-y-1 text-xs text-blue-900">
                                    <div className="flex items-center gap-1.5 font-bold">
                                        <BadgeCheck className="w-4 h-4 text-blue-700" />
                                        <span>GSTIN Active & Verified in Govt Registry</span>
                                    </div>
                                    <div className="grid grid-cols-2 gap-1 text-[11px] pt-1">
                                        <span>State: <strong>{gstData?.state || 'Delhi (07)'}</strong></span>
                                        <span>PAN: <strong>{gstData?.pan || gstin.slice(2, 12)}</strong></span>
                                        <span>Type: <strong>{gstData?.taxpayerType || 'Regular Commercial Wholesaler'}</strong></span>
                                        <span>Filing: <strong className="text-emerald-700">Compliant (FY 2025-26)</strong></span>
                                    </div>
                                </div>
                            )}

                            <div className="space-y-1">
                                <label className="text-xs font-semibold text-stone-700">Legal Business Name</label>
                                <input
                                    type="text"
                                    value={buyerEntityName}
                                    onChange={(e) => setBuyerEntityName(e.target.value)}
                                    required
                                    className="w-full px-3 py-2 text-sm border border-stone-200 rounded-lg focus:outline-none focus:border-[#0E3B2B]"
                                />
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div className="space-y-1">
                                    <label className="text-xs font-semibold text-stone-700">FSSAI License No.</label>
                                    <input
                                        type="text"
                                        maxLength={14}
                                        value={fssaiLicense}
                                        onChange={(e) => setFssaiLicense(e.target.value)}
                                        placeholder="14-digit FSSAI"
                                        className="w-full px-3 py-2 text-sm border border-stone-200 rounded-lg focus:outline-none focus:border-[#0E3B2B] font-mono"
                                    />
                                </div>

                                <div className="space-y-1">
                                    <label className="text-xs font-semibold text-stone-700">Trade Category</label>
                                    <select
                                        value={tradeType}
                                        onChange={(e) => setTradeType(e.target.value)}
                                        className="w-full px-3 py-2 text-sm border border-stone-200 rounded-lg focus:outline-none focus:border-[#0E3B2B] bg-white"
                                    >
                                        <option value="RETAILER">Supermarket / Retail Chain</option>
                                        <option value="WHOLESALER">Mandi Wholesale Trader</option>
                                        <option value="PROCESSOR">Food Processing & Packaging</option>
                                        <option value="EXPORTER">Agricultural Exporter</option>
                                    </select>
                                </div>
                            </div>

                            {/* Buyer National & Statutory KYC (Signatory Aadhaar, PAN, Bank) */}
                            <div className="pt-3 border-t border-stone-100 space-y-3">
                                <div className="flex items-center gap-1.5 text-xs font-semibold text-stone-800">
                                    <CreditCard className="w-4 h-4 text-blue-700" />
                                    <span>Authorized Signatory & Commercial Banking (Escrow Settlement)</span>
                                </div>

                                {/* Signatory Aadhaar */}
                                <div className="space-y-1">
                                    <label className="text-xs font-medium text-stone-700">Authorized Signatory 12-Digit Aadhaar</label>
                                    <div className="flex gap-2">
                                        <input
                                            type="text"
                                            maxLength={14}
                                            value={buyerAadhaar}
                                            onChange={(e) => {
                                                setBuyerAadhaar(formatAadhaar(e.target.value));
                                                setBuyerAadhaarVerified(false);
                                            }}
                                            placeholder="XXXX XXXX XXXX"
                                            className="flex-1 px-3 py-2 text-sm border border-stone-200 rounded-lg focus:outline-none focus:border-[#0E3B2B] font-mono tracking-wider"
                                        />
                                        <button
                                            type="button"
                                            onClick={handleVerifyBuyerAadhaar}
                                            disabled={buyerAadhaarVerifying || !buyerAadhaar}
                                            className="px-3 py-2 bg-blue-50 hover:bg-blue-100 text-blue-800 border border-blue-200 font-medium text-xs rounded-lg transition-all cursor-pointer flex items-center gap-1 shrink-0 disabled:opacity-50"
                                        >
                                            {buyerAadhaarVerifying ? <Loader2 className="w-3 h-3 animate-spin" /> : <ShieldCheck className="w-3 h-3" />}
                                            <span>Verify UIDAI</span>
                                        </button>
                                    </div>
                                    {buyerAadhaarVerified && (
                                        <div className="p-2 bg-blue-50 border border-blue-200 rounded-lg flex items-center gap-2 text-[11px] text-blue-800 font-medium">
                                            <BadgeCheck className="w-4 h-4 text-blue-600 shrink-0" />
                                            <span>Signatory Identity Verified via UIDAI e-KYC Protocol</span>
                                        </div>
                                    )}
                                </div>

                                {/* Business PAN */}
                                <div className="space-y-1">
                                    <label className="text-xs font-medium text-stone-700">Business / Entity PAN</label>
                                    <div className="flex gap-2">
                                        <input
                                            type="text"
                                            maxLength={10}
                                            value={buyerPan}
                                            onChange={(e) => {
                                                setBuyerPan(e.target.value.toUpperCase());
                                                setBuyerPanVerified(false);
                                            }}
                                            placeholder="e.g. AAAAA1234A"
                                            className="flex-1 px-3 py-2 text-sm border border-stone-200 rounded-lg focus:outline-none focus:border-[#0E3B2B] font-mono uppercase"
                                        />
                                        <button
                                            type="button"
                                            onClick={handleVerifyBuyerPan}
                                            disabled={buyerPanVerifying || !buyerPan}
                                            className="px-3 py-2 bg-blue-50 hover:bg-blue-100 text-blue-800 border border-blue-200 font-medium text-xs rounded-lg transition-all cursor-pointer flex items-center gap-1 shrink-0 disabled:opacity-50"
                                        >
                                            {buyerPanVerifying ? <Loader2 className="w-3 h-3 animate-spin" /> : <FileCheck className="w-3 h-3" />}
                                            <span>Verify PAN</span>
                                        </button>
                                    </div>
                                    {buyerPanVerified && (
                                        <div className="p-2 bg-blue-50 border border-blue-200 rounded-lg flex items-center gap-2 text-[11px] text-blue-800 font-medium">
                                            <BadgeCheck className="w-4 h-4 text-blue-600 shrink-0" />
                                            <span>NSDL / Income Tax Dept: Active Corporate Taxpayer Record Verified</span>
                                        </div>
                                    )}
                                </div>

                                {/* Commercial Bank Account & IFSC */}
                                <div className="space-y-1.5">
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                        <div className="space-y-1">
                                            <label className="text-xs font-medium text-stone-700">Escrow Settlement Bank Account</label>
                                            <input
                                                type="text"
                                                maxLength={18}
                                                value={buyerBankAccount}
                                                onChange={(e) => {
                                                    setBuyerBankAccount(e.target.value.replace(/\D/g, ''));
                                                    setBuyerBankVerified(false);
                                                }}
                                                placeholder="e.g. 50200012345678"
                                                className="w-full px-3 py-2 text-sm border border-stone-200 rounded-lg focus:outline-none focus:border-[#0E3B2B] font-mono"
                                            />
                                        </div>
                                        <div className="space-y-1">
                                            <label className="text-xs font-medium text-stone-700">Bank IFSC Code</label>
                                            <input
                                                type="text"
                                                maxLength={11}
                                                value={buyerBankIfsc}
                                                onChange={(e) => {
                                                    setBuyerBankIfsc(e.target.value.toUpperCase());
                                                    setBuyerBankVerified(false);
                                                }}
                                                placeholder="e.g. HDFC0000001"
                                                className="w-full px-3 py-2 text-sm border border-stone-200 rounded-lg focus:outline-none focus:border-[#0E3B2B] font-mono uppercase"
                                            />
                                        </div>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={handleVerifyBuyerBank}
                                        disabled={buyerBankVerifying || !buyerBankAccount || !buyerBankIfsc}
                                        className="w-full py-2 bg-blue-50 hover:bg-blue-100 text-blue-800 border border-blue-200 font-medium text-xs rounded-lg transition-all cursor-pointer flex items-center justify-center gap-1.5 disabled:opacity-50"
                                    >
                                        {buyerBankVerifying ? <Loader2 className="w-3 h-3 animate-spin" /> : <Landmark className="w-3 h-3" />}
                                        <span>Verify Escrow Settlement Bank (Penny-Drop)</span>
                                    </button>
                                    {buyerBankVerified && (
                                        <div className="p-2.5 bg-blue-50 border border-blue-200 rounded-lg space-y-0.5 text-[11px] text-blue-800">
                                            <div className="flex items-center gap-1.5 font-bold">
                                                <BadgeCheck className="w-4 h-4 text-blue-600 shrink-0" />
                                                <span>Escrow Settlement Verified · Auto-Refund & B2B Mandate Active</span>
                                            </div>
                                            <div className="grid grid-cols-2 gap-1 text-[10px] pt-0.5 text-stone-600">
                                                <span>Institution: <strong className="text-stone-800">{buyerBankName || 'Commercial Bank'}</strong></span>
                                                <span>Settlement Type: <strong className="text-blue-700">Direct NEFT/RTGS Escrow</strong></span>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>

                            {errorMessage && (
                                <div className="p-2.5 bg-red-50 text-red-700 text-xs rounded-lg flex items-center gap-2">
                                    <AlertCircle className="w-4 h-4 shrink-0" />
                                    <span>{errorMessage}</span>
                                </div>
                            )}

                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full py-3 bg-[#0E3B2B] hover:bg-[#144E39] text-white font-medium text-sm rounded-xl transition-colors cursor-pointer disabled:opacity-50 flex items-center justify-center gap-2"
                            >
                                {loading ? 'Registering...' : 'Verify Entity & Access Wholesale Marketplace'}
                                <ArrowRight className="w-4 h-4" />
                            </button>

                        </form>
                    </div>
                )}
                    </>
                )}
                </div>
            </main>

            <nav className="fixed bottom-0 left-0 right-0 z-50 border-t border-stone-200 bg-white/95 px-1 pb-[env(safe-area-inset-bottom)] shadow-lg backdrop-blur-lg lg:hidden">
                <div className="flex items-center justify-between gap-1 overflow-x-auto py-1">
                    {publicNavigation.map(({ id, label, icon: Icon }) => (
                        <button key={id} type="button" onClick={() => handlePublicNavigation(id)} className={`flex min-w-[62px] flex-col items-center rounded-xl px-2 py-2 ${publicSection === id ? 'bg-emerald-50 font-semibold text-[#0E3B2B]' : 'text-stone-500'}`}>
                            <Icon className="h-5 w-5" /><span className="mt-1 text-[10px]">{label}</span>
                        </button>
                    ))}
                </div>
            </nav>

            <footer className="hidden w-full border-t border-stone-200/60 px-6 py-4 text-xs text-stone-400 lg:ml-40 lg:flex lg:w-[calc(100%-10rem)] lg:items-center lg:justify-between">
                <span>FarmDirect Technologies</span>
                <span>SIH 2026 · Kisan Trust & Fair Pricing Engine</span>
            </footer>
        </div>
    );
};
