import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
    User, FileText, Activity, ShieldCheck, 
    Send, CheckCircle2, AlertCircle, ArrowRight, 
    ArrowLeft, Camera, Upload, Trash2, Clock,
    Phone, Mail, MapPin, UserPlus, CreditCard,
    ChevronRight, XCircle, LogIn, ExternalLink
} from 'lucide-react';
import axios from 'axios';
import OTPInput from '../../components/OTPInput';
import FileUploadZone from '../../components/FileUploadZone';
import { Link } from 'react-router-dom';

/* ── ECG heartbeat SVG animation (matches login) ───────────────── */
const ECGLine = () => (
    <svg viewBox="0 0 800 60" className="w-full h-12" preserveAspectRatio="none" aria-hidden="true">
        <defs>
            <filter id="ecgGlow">
                <feGaussianBlur stdDeviation="2" result="blur" />
                <feMerge>
                    <feMergeNode in="blur" />
                    <feMergeNode in="SourceGraphic" />
                </feMerge>
            </filter>
        </defs>
        <polyline
            points="0,30 80,30 120,30 140,5 155,55 170,18 185,42 200,30 280,30 320,30 340,5 355,55 370,18 385,42 400,30 480,30 520,30 540,5 555,55 570,18 585,42 600,30 680,30 720,30 740,5 755,55 770,18 785,42 800,30"
            fill="none"
            stroke="rgba(0,255,179,0.12)"
            strokeWidth="1.5"
        />
        <polyline
            points="0,30 80,30 120,30 140,5 155,55 170,18 185,42 200,30 280,30 320,30 340,5 355,55 370,18 385,42 400,30 480,30 520,30 540,5 555,55 570,18 585,42 600,30 680,30 720,30 740,5 755,55 770,18 785,42 800,30"
            fill="none"
            stroke="#00ffb3"
            strokeWidth="1.8"
            strokeDasharray="800"
            strokeDashoffset="800"
            filter="url(#ecgGlow)"
            style={{ animation: 'ecg-draw 2.2s ease-out forwards, ecg-repeat 2.2s 2.2s ease-in-out infinite' }}
        />
    </svg>
);

const SuccessScreen = () => (
    <div className="min-h-screen flex items-center justify-center p-4 relative" style={{ background: '#0a0f0f' }}>
        <div className="absolute inset-0 ag-grid-bg opacity-100 pointer-events-none" />
        <div className="absolute inset-0 ag-radial-glow opacity-60 pointer-events-none" />
        
        <div className="max-w-[440px] w-full relative z-10 glass-card p-10 text-center animate-fade-in-up bg-black/40 border border-[#00FFB2]/20 shadow-[0_0_50px_rgba(0,255,178,0.1)] rounded-2xl">
            <div className="w-20 h-20 bg-[#00FFB2]/10 rounded-full flex items-center justify-center mx-auto mb-8 border border-[#00FFB2]/30 shadow-[0_0_40px_rgba(0,255,178,0.2)]">
                <CheckCircle2 className="w-10 h-10 text-[#00FFB2] animate-[bounce_1s_infinite]" />
            </div>
            
            <h2 className="font-display text-2xl font-black mb-2 tracking-tighter text-[#00FFB2] uppercase">Registration Submitted</h2>
            <p className="text-[#4a7a6a] text-xs font-mono uppercase tracking-widest mb-10 leading-relaxed px-4">Your documents are under review. SMS notification will be sent on approval.</p>
            
            <div className="space-y-10 relative px-6">
                <div className="absolute left-[54px] top-2 h-[80%] w-[1px] bg-white/5 z-0" />
                {[
                    { l: 'SUBMITTED', t: 'SUCCESSFUL', s: 'completed' },
                    { l: 'UNDER REVIEW', t: 'SYSTEM QUEUED', s: 'current' },
                    { l: 'APPROVED', t: 'STAGED', s: 'upcoming' }
                ].map((item, i) => (
                    <div key={i} className="flex items-start gap-6 relative z-10">
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center border transition-all duration-700
                            ${item.s === 'completed' ? 'bg-[#00FFB2] border-[#00FFB2] shadow-[0_0_10px_#00FFB2]' : item.s === 'current' ? 'bg-black border-[#00FFB2] animate-pulse' : 'bg-black border-white/10'}`}>
                            {item.s === 'completed' ? <CheckCircle2 className="w-5 h-5 text-[#0a1a14]" /> : <Clock className={`w-4 h-4 ${item.s === 'current' ? 'text-[#00FFB2]' : 'text-white/10'}`} />}
                        </div>
                        <div className="text-left py-0.5">
                            <p className={`text-[11px] font-mono font-black tracking-[0.2em] leading-none mb-1.5 ${item.s === 'upcoming' ? 'text-white/10' : 'text-white'}`}>{item.l}</p>
                            <p className="text-[9px] text-[#4a7a6a] font-mono tracking-widest uppercase">{item.t}</p>
                        </div>
                    </div>
                ))}
            </div>

            <button onClick={() => window.location.href = '/login'} className="w-full mt-12 py-4 border border-[#00FFB2]/20 text-[#00FFB2] font-black text-xs tracking-[0.2em] uppercase hover:bg-[#00FFB2]/10 transition-all rounded-xl">
                Return to Login Terminal
            </button>
        </div>
    </div>
);

const DriverRegistration = () => {
    const [step, setStep] = useState(1);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [success, setSuccess] = useState(false);
    
    // OTP State
    const [phone, setPhone] = useState('');
    const [otpSent, setOtpSent] = useState(false);
    const [otpVerified, setOtpVerified] = useState(false);
    const [otpError, setOtpError] = useState('');

    // Form Data
    const [formData, setFormData] = useState({
        fullName: '', age: '', gender: '',
        email: '', address: '',
        licenseNumber: '', licenseExpiry: '',
        vehicleNumber: '', ambulanceType: '',
        yearOfManufacture: '', chassisNumber: ''
    });

    // File Data
    const [files, setFiles] = useState({
        profilePhoto: null,
        licenseDoc: null,
        ambulanceRC: null,
        govtId: null,
        ambulancePhoto: null
    });

    // --- OTP Handlers ---
    const sendOTP = async () => {
        if (!phone || phone.length < 10) {
            setOtpError('Invalid phone number');
            return;
        }
        setLoading(true);
        try {
            await axios.post('http://localhost:5000/api/auth/send-otp', { phone });
            setOtpSent(true);
            setOtpError('');
        } catch (err) {
            setOtpError(err.response?.data?.message || 'Send failed');
        } finally {
            setLoading(false);
        }
    };

    const verifyOTP = async (otp) => {
        try {
            const res = await axios.post('http://localhost:5000/api/auth/verify-otp', { phone, otp });
            if (res.data.verified) {
                setOtpVerified(true);
                setOtpError('');
            }
        } catch (err) {
            setOtpError('Invalid OTP');
        }
    };

    // --- Form Handlers ---
    const handleNext = () => setStep(s => s + 1);
    const handleBack = () => setStep(s => s - 1);

    const handleSubmit = async () => {
        setLoading(true);
        setError(null);
        
        const data = new FormData();
        Object.keys(formData).forEach(key => data.append(key, formData[key]));
        data.append('phone', phone);
        
        Object.keys(files).forEach(key => {
            if (files[key]) data.append(key, files[key]);
        });

        try {
            const res = await axios.post('http://localhost:5000/api/drivers/register', data, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            setSuccess(true);
        } catch (err) {
            console.error('[REGISTRATION_ERROR]', err);
            const msg = err.response?.data?.message || err.message || 'Submission failed';
            setError(msg);
        } finally {
            setLoading(false);
        }
    };

    if (success) return <SuccessScreen />;

    return (
        <div className="min-h-screen flex flex-col items-center justify-center py-12 px-4 relative overflow-hidden" style={{ background: '#0a0f0f' }}>
            {/* Background grid dots (matches login) */}
            <div className="absolute inset-0 ag-grid-bg opacity-100 pointer-events-none" />
            <div className="absolute inset-0 ag-radial-glow opacity-60 pointer-events-none" />

            <div className="relative w-full max-w-[560px] z-10 transition-all duration-500">
                
                {/* ══ GLASS CARD ══ */}
                <div className="rounded-2xl overflow-hidden shadow-[0_8px_48px_rgba(0,0,0,0.7),0_0_1px_rgba(0,255,179,0.4)]"
                    style={{ background: 'rgba(255,255,255,0.04)', backdropFilter: 'blur(24px)', border: '1px solid rgba(0,255,180,0.15)' }}>
                    
                    {/* ECG Top Strip */}
                    <div style={{ borderBottom: '1px solid rgba(0,255,179,0.08)' }} className="px-6 pt-4 pb-2">
                        <ECGLine />
                    </div>

                    <div className="px-8 py-8">
                        {/* Header Section */}
                        <div className="flex flex-col items-center text-center mb-10">
                            <div className="flex items-center gap-3 mb-2">
                                <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-[#00FFB2]/12 border border-[#00FFB2]/30">
                                    <Activity className="w-5 h-5 text-[#00FFB2]" />
                                </div>
                                <h1 className="text-2xl font-bold font-display text-[#00FFB2] tracking-tighter neon-text">GreenCorridor</h1>
                            </div>
                            <p className="text-[11px] font-bold tracking-[0.2em] text-[#4a7a6a] uppercase font-mono">Driver Registration Terminal</p>

                            {/* Stepper Dot Progress */}
                            <div className="mt-8 w-full max-w-sm px-4">
                                <div className="flex justify-between items-center relative">
                                    <div className="absolute h-[1px] bg-white/10 w-full top-1/2 -translate-y-1/2" />
                                    <div className="absolute h-[1px] bg-[#00FFB2] w-full top-1/2 -translate-y-1/2 origin-left transition-all duration-500" style={{ transform: `scaleX(${(step - 1) / 3})` }} />
                                    {[1, 2, 3, 4].map(n => (
                                        <div key={n} className={`w-3 h-3 rounded-full z-10 transition-all duration-500 relative
                                            ${step >= n ? 'bg-[#00FFB2] shadow-[0_0_10px_#00FFB2]' : 'bg-[#081816] border border-[#00FFB2]/20'}`}>
                                            {step === n && <div className="absolute -inset-1.5 rounded-full border border-[#00FFB2]/40 animate-pulse" />}
                                        </div>
                                    ))}
                                </div>
                                <div className="flex justify-between mt-3">
                                    {['Personal', 'Documents', 'Ambulance', 'Review'].map((label, i) => (
                                        <span key={i} className={`text-[9px] font-mono tracking-widest uppercase font-black transition-colors duration-500
                                            ${step >= (i + 1) ? 'text-[#00FFB2]' : 'text-[#4a7a6a]'}`}>{label}</span>
                                    ))}
                                </div>
                            </div>
                        </div>

                        {/* Steps Container */}
                        <AnimatePresence mode="wait">
                            {step === 1 && (
                                <motion.div key="step1" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="space-y-5">
                                    <div className="relative">
                                        <label className="ag-label !text-[#4a8a7a]">Full Name</label>
                                        <div className="relative">
                                            <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#00FFB2]" />
                                            <input type="text" className="ag-input !bg-[rgba(220,255,245,0.07)] !border-[rgba(0,255,180,0.12)] !text-[#e0fff5] !rounded-[10px]" value={formData.fullName} onChange={e => setFormData({...formData, fullName: e.target.value})} placeholder="ENTERING DRIVER NAME" />
                                        </div>
                                    </div>

                                    <div className="relative">
                                        <label className="ag-label !text-[#4a8a7a]">Phone Number</label>
                                        <div className="relative group">
                                            <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#00FFB2]" />
                                            <input type="text" disabled={otpVerified} className="ag-input !bg-[rgba(220,255,245,0.07)] !border-[rgba(0,255,180,0.12)] !text-[#e0fff5] !rounded-[10px]" value={phone} onChange={e => setPhone(e.target.value)} placeholder="+91 XXXXX XXXXX" />
                                            {!otpVerified && (
                                                <button onClick={sendOTP} className="absolute right-2 top-1/2 -translate-y-1/2 bg-[#00FFB2] text-[#0a1a14] text-[9px] px-3 py-1.5 rounded-full font-black uppercase tracking-widest hover:brightness-110 active:scale-95 transition-all">
                                                    {otpSent ? 'Resend →' : 'Send OTP →'}
                                                </button>
                                            )}
                                            {otpVerified && <CheckCircle2 className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#00FFB2] animate-bounce" />}
                                        </div>
                                    </div>

                                    {otpSent && !otpVerified && (
                                        <div className="p-5 bg-[#00FFB2]/5 border border-[#00FFB2]/10 rounded-xl space-y-4">
                                            <p className="ag-label text-center !text-[#00FFB2]/60">Verification Code Required</p>
                                            <OTPInput onComplete={verifyOTP} />
                                            {otpError && <p className="text-[10px] text-red-400 text-center font-bold uppercase">{otpError}</p>}
                                        </div>
                                    )}

                                    <div className="relative">
                                        <label className="ag-label !text-[#4a8a7a]">Email Address</label>
                                        <div className="relative">
                                            <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#00FFB2]" />
                                            <input type="email" className="ag-input !bg-[rgba(220,255,245,0.07)] !border-[rgba(0,255,180,0.12)] !text-[#e0fff5] !rounded-[10px]" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} placeholder="OPERATOR@SYSTEM.REG" />
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="relative">
                                            <label className="ag-label !text-[#4a8a7a]">Age</label>
                                            <input type="number" className="ag-input !pl-4 !bg-[rgba(220,255,245,0.07)] !border-[rgba(0,255,180,0.12)] !text-[#e0fff5] !rounded-[10px]" value={formData.age} onChange={e => setFormData({...formData, age: e.target.value})} placeholder="32" />
                                        </div>
                                        <div className="relative">
                                            <label className="ag-label !text-[#4a8a7a]">Gender</label>
                                            <select className="ag-input !pl-4 !bg-[rgba(220,255,245,0.07)] !border-[rgba(0,255,180,0.12)] !text-[#e0fff5] !rounded-[10px]" value={formData.gender} onChange={e => setFormData({...formData, gender: e.target.value})}>
                                                <option value="">SELECT</option>
                                                <option value="Male">MALE</option>
                                                <option value="Female">FEMALE</option>
                                                <option value="Other">OTHER</option>
                                            </select>
                                        </div>
                                    </div>

                                    <div className="relative">
                                        <label className="ag-label !text-[#4a8a7a]">Residential Address</label>
                                        <textarea className="ag-input !pl-4 !pt-3 !bg-[rgba(220,255,245,0.07)] !border-[rgba(0,255,180,0.12)] !text-[#e0fff5] !rounded-[10px] resize-none h-24" value={formData.address} onChange={e => setFormData({...formData, address: e.target.value})} placeholder="FULL LOCATION DETAILS..." />
                                    </div>

                                    <div className="relative">
                                        <label className="ag-label !text-[#4a8a7a]">Profile Photo Authorization</label>
                                        <div className={`p-4 rounded-xl border-2 border-dashed transition-all 
                                            ${files.profilePhoto ? 'border-[#00FFB2]/40 bg-[#00FFB2]/5' : 'border-[#00FFB2]/10 bg-white/2'}`}>
                                            <div className="flex items-center gap-5">
                                                <div className="w-16 h-16 rounded-full border-2 border-[#00FFB2]/30 flex items-center justify-center overflow-hidden bg-black/40">
                                                    {files.profilePhoto ? <img src={URL.createObjectURL(files.profilePhoto)} className="w-full h-full object-cover" /> : <Camera className="w-6 h-6 text-[#00FFB2]/40" />}
                                                </div>
                                                <div className="flex-1">
                                                    <p className="text-[10px] font-mono tracking-widest text-[#00FFB2] font-black uppercase mb-1">Upload Profile Photo</p>
                                                    <p className="text-[8px] text-[#4a7a6a] font-mono uppercase">System face recognition verification</p>
                                                    <label className="inline-block mt-2 text-[10px] text-[#00FFB2] font-black hover:underline cursor-pointer uppercase tracking-widest">
                                                        Browse System...
                                                        <input type="file" className="hidden" onChange={e => setFiles({...files, profilePhoto: e.target.files[0]})} accept="image/*" />
                                                    </label>
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    <button 
                                        onClick={handleNext} 
                                        disabled={!otpVerified || !formData.fullName || !formData.age || !formData.address || !files.profilePhoto} 
                                        className="w-full btn-neon !py-4 !rounded-[10px] !bg-[#00FFB2] !text-[#0a1a14] !font-bold !tracking-[0.1em] !uppercase shadow-[0_0_20px_rgba(0,255,178,0.2)] disabled:opacity-40"
                                    >
                                        Continue Terminal Registration
                                    </button>
                                </motion.div>
                            )}

                            {step === 2 && (
                                <motion.div key="step2" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-6">
                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <label className="ag-label !text-[#4a8a7a]">License Number</label>
                                            <input type="text" className="ag-input !pl-4 !bg-[rgba(220,255,245,0.07)] !border-[rgba(0,255,180,0.12)] !text-[#e0fff5] !rounded-[10px]" value={formData.licenseNumber} onChange={e => setFormData({...formData, licenseNumber: e.target.value})} placeholder="DL-REG-XXXXXX" />
                                        </div>
                                        <div>
                                            <label className="ag-label !text-[#4a8a7a]">Expiration Date</label>
                                            <input type="date" className="ag-input !pl-4 !pr-4 !bg-[rgba(220,255,245,0.07)] !border-[rgba(0,255,180,0.12)] !text-[#e0fff5] !rounded-[10px] [appearance:initial]" value={formData.licenseExpiry} onChange={e => setFormData({...formData, licenseExpiry: e.target.value})} />
                                        </div>
                                    </div>

                                    <div className="space-y-4">
                                        <FileUploadZone label="Driving License — Front Side" onFileSelect={f => setFiles({...files, licenseDoc: f})} />
                                        <FileUploadZone label="Ambulance RC — Registration Certificate" onFileSelect={f => setFiles({...files, ambulanceRC: f})} />
                                        <FileUploadZone label="Government ID — Aadhaar or PAN" onFileSelect={f => setFiles({...files, govtId: f})} />
                                    </div>

                                    <div className="flex gap-4">
                                        <button onClick={handleBack} className="flex-1 py-4 bg-white/5 border border-white/10 rounded-[10px] text-[#4a7a6a] font-bold text-xs uppercase tracking-widest hover:bg-white/10 transition-all">Back</button>
                                        <button 
                                            onClick={handleNext} 
                                            disabled={!files.licenseDoc || !files.ambulanceRC || !formData.licenseNumber || !formData.licenseExpiry} 
                                            className="flex-1 btn-neon !py-4 !rounded-[10px] !bg-[#00FFB2] !text-[#0a1a14] !font-bold shadow-[0_0_20px_rgba(0,255,178,0.2)]"
                                        >
                                            Continue Phase 02
                                        </button>
                                    </div>
                                </motion.div>
                            )}

                            {step === 3 && (
                                <motion.div key="step3" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-6">
                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <label className="ag-label !text-[#4a8a7a]">Vehicle Reg. Number</label>
                                            <input type="text" className="ag-input !pl-4 !bg-[rgba(220,255,245,0.07)] !border-[rgba(0,255,180,0.12)] !text-[#e0fff5] !rounded-[10px]" value={formData.vehicleNumber} onChange={e => setFormData({...formData, vehicleNumber: e.target.value})} placeholder="SYSTEM-VEHICLE-ID" />
                                        </div>
                                        <div>
                                            <label className="ag-label !text-[#4a8a7a]">Ambulance Type</label>
                                            <select className="ag-input !pl-4 !bg-[rgba(220,255,245,0.07)] !border-[rgba(0,255,180,0.12)] !text-[#e0fff5] !rounded-[10px]" value={formData.ambulanceType} onChange={e => setFormData({...formData, ambulanceType: e.target.value})}>
                                                <option value="">SELECT TYPE</option>
                                                <option value="Basic Life Support (BLS)">BLS — BASIC LIFE</option>
                                                <option value="Advanced Life Support (ALS)">ALS — ADVANCED LIFE</option>
                                                <option value="Patient Transport Vehicle (PTV)">PTV — TRANSPORT</option>
                                            </select>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <label className="ag-label !text-[#4a8a7a]">Year of Manufacture</label>
                                            <input type="number" className="ag-input !pl-4 !bg-[rgba(220,255,245,0.07)] !border-[rgba(0,255,180,0.12)] !text-[#e0fff5] !rounded-[10px]" value={formData.yearOfManufacture} onChange={e => setFormData({...formData, yearOfManufacture: e.target.value})} placeholder="2024" />
                                        </div>
                                        <div>
                                            <label className="ag-label !text-[#4a8a7a]">Chassis Number</label>
                                            <input type="text" className="ag-input !pl-4 !bg-[rgba(220,255,245,0.07)] !border-[rgba(0,255,180,0.12)] !text-[#e0fff5] !rounded-[10px]" value={formData.chassisNumber} onChange={e => setFormData({...formData, chassisNumber: e.target.value})} placeholder="CH00-XXXX-REG" />
                                        </div>
                                    </div>

                                    <FileUploadZone label="Official Ambulance Photo (Exterior)" onFileSelect={f => setFiles({...files, ambulancePhoto: f})} />

                                    <div className="flex gap-4">
                                        <button onClick={handleBack} className="flex-1 py-4 bg-white/5 border border-white/10 rounded-[10px] text-[#4a7a6a] font-bold text-xs uppercase tracking-widest hover:bg-white/10">Back</button>
                                        <button 
                                            onClick={handleNext} 
                                            disabled={!formData.vehicleNumber || !files.ambulancePhoto || !formData.ambulanceType || !formData.yearOfManufacture || !formData.chassisNumber} 
                                            className="flex-1 btn-neon !py-4 !rounded-[10px] !bg-[#00FFB2] !text-[#0a1a14] !font-bold shadow-[0_0_20px_rgba(0,255,178,0.2)]"
                                        >
                                            Final Review Phase
                                        </button>
                                    </div>
                                </motion.div>
                            )}

                            {step === 4 && (
                                <motion.div key="step4" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-4">
                                    <div className="grid grid-cols-1 gap-4">
                                        {[
                                            { h: 'PERSONAL DATA', details: [ {l: 'NAME', v: formData.fullName}, {l: 'AGE', v: formData.age}, {l: 'PHONE', v: phone}, {l: 'EMAIL', v: formData.email} ] },
                                            { h: 'AMBULANCE DATA', details: [ {l: 'VEHICLE', v: formData.vehicleNumber}, {l: 'TYPE', v: formData.ambulanceType}, {l: 'CHASSIS', v: formData.chassisNumber}, {l: 'YEAR', v: formData.yearOfManufacture} ] },
                                            { h: 'DOCUMENTATION', details: [ {l: 'LICENSE #', v: formData.licenseNumber}, {l: 'EXPIRY', v: formData.licenseExpiry}, {l: 'FILES', v: `${files.licenseDoc?.name}, ${files.ambulanceRC?.name}`, icon: true} ] }
                                        ].map((sec, i) => (
                                            <div key={i} className="p-4 bg-black/40 border border-[#00FFB2]/10 rounded-xl">
                                                <h4 className="text-[9px] font-mono font-black text-[#00FFB2] uppercase tracking-[0.2em] mb-4 border-b border-[#00FFB2]/10 pb-2">{sec.h}</h4>
                                                <div className="space-y-2.5">
                                                    {sec.details.map((d, j) => (
                                                        <div key={j} className="flex justify-between items-center text-[10px]">
                                                            <span className="text-[#4a7a6a] font-mono tracking-widest uppercase">{d.l} ·</span>
                                                            <span className="text-[#e0fff5] font-bold flex items-center gap-1.5 truncate max-w-[200px]">
                                                                {d.icon && <FileText className="w-3 h-3 text-[#00FFB2]" />}
                                                                {d.v || 'PENDING'}
                                                            </span>
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>
                                        ))}
                                    </div>

                                    {error && (
                                        <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-[10px] font-mono font-black uppercase tracking-widest flex items-center gap-3">
                                            <AlertCircle className="w-4 h-4" /> System: {error}
                                        </div>
                                    )}

                                    <div className="flex gap-4 pt-4">
                                        <button onClick={handleBack} disabled={loading} className="flex-1 py-4 bg-white/5 border border-white/10 rounded-[10px] text-[#4a7a6a] font-bold text-xs uppercase tracking-widest hover:bg-white/10">Back</button>
                                        <button onClick={handleSubmit} disabled={loading} className="flex-1 btn-neon !py-4 !rounded-[10px] !bg-[#00FFB2] !text-[#0a1a14] !font-bold shadow-[0_0_20px_rgba(0,255,178,0.2)]">
                                            {loading ? <div className="w-5 h-5 border-2 border-[#0a1a14] border-t-transparent rounded-full animate-spin mx-auto" /> : 'Submit for Verification'}
                                        </button>
                                    </div>
                                </motion.div>
                            )}
                        </AnimatePresence>

                        {/* Register link (matches login) */}
                        <p className="text-center mt-8 text-xs font-mono" style={{ color: 'rgba(255,255,255,0.2)' }}>
                            Already registered?{' '}
                            <Link to="/login" className="font-bold transition-colors hover:underline text-[#00FFB2]">
                                Operator Authentication
                            </Link>
                        </p>
                    </div>
                </div>

                {/* Bottom status strip */}
                <div className="mt-8 flex items-center justify-center gap-2">
                    <span className="status-online text-[10px] uppercase font-mono tracking-widest" style={{ color: '#4a7a6a' }}>
                        • System Online
                    </span>
                    <span className="font-mono text-[10px]" style={{ color: 'rgba(255,255,255,0.1)' }}>
                         · v3.1.0
                    </span>
                </div>
            </div>
        </div>
    );
};

export default DriverRegistration;
