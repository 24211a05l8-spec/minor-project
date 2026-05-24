import React, { useState, useEffect } from 'react';
import { 
    LayoutDashboard, Users, Activity, Settings, 
    CheckCircle2, XCircle, Clock, ChevronRight, 
    Search, Filter, ExternalLink, AlertCircle,
    User, Phone, Mail, FileText, MapPin, Truck,
    ShieldCheck, LogOut
} from 'lucide-react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const AdminPortal = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    
    // UI State
    const [activeTab, setActiveTab] = useState('Registrations');
    const [status, setStatus] = useState('pending');
    const [registrations, setRegistrations] = useState([]);
    const [stats, setStats] = useState({
        pendingCount: 0, approvedCount: 0, rejectedCount: 0, activeToday: 0
    });
    const [loading, setLoading] = useState(true);
    const [selectedDriver, setSelectedDriver] = useState(null);
    const [rejectionReason, setRejectionReason] = useState('');
    const [showDetail, setShowDetail] = useState(false);
    const [toast, setToast] = useState(null);

    useEffect(() => {
        fetchRegistrations();
        fetchStats();
    }, [status]);

    const showToast = (message, type = 'success') => {
        setToast({ message, type });
        setTimeout(() => setToast(null), 3000);
    };

    const fetchRegistrations = async () => {
        setLoading(true);
        try {
            const res = await axios.get(`http://localhost:5000/api/admin/drivers?status=${status}`, {
                headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
            });
            setRegistrations(res.data);
        } catch (err) {
            console.error('Failed to fetch registrations', err);
            showToast('Failed to fetch registrations', 'error');
        } finally {
            setLoading(false);
        }
    };

    const fetchStats = async () => {
        try {
            const res = await axios.get('http://localhost:5000/api/admin/stats', {
                headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
            });
            setStats(res.data);
        } catch (err) {
            console.error('Failed to fetch stats', err);
        }
    };

    const handleApprove = async (id) => {
        try {
            await axios.patch(`http://localhost:5000/api/admin/drivers/${id}/approve`, {}, {
                headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
            });
            showToast('Driver approved successfully');
            fetchRegistrations();
            fetchStats();
            setShowDetail(false);
        } catch (err) {
            showToast('Approval failed', 'error');
        }
    };

    const handleReject = async (id) => {
        if (!rejectionReason) {
            showToast('Please provide a reason for rejection', 'error');
            return;
        }
        try {
            await axios.patch(`http://localhost:5000/api/admin/drivers/${id}/reject`, { reason: rejectionReason }, {
                headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
            });
            showToast('Driver rejected');
            fetchRegistrations();
            fetchStats();
            setShowDetail(false);
            setRejectionReason('');
        } catch (err) {
            showToast('Rejection failed', 'error');
        }
    };

    const getTimeSince = (date) => {
        const d = new Date(date);
        const now = new Date();
        const diff = Math.floor((now - d) / (1000 * 60)); // minutes
        if (diff < 60) return `${diff}m ago`;
        const hours = Math.floor(diff / 60);
        if (hours < 24) return `${hours}h ago`;
        return d.toLocaleDateString();
    };

    return (
        <div className="flex h-screen bg-[#080c10] text-gray-100 font-['Inter'] relative overflow-hidden">
            
            {/* ── Background Overlays (AntiGravity Aesthetics) ── */}
            <div className="absolute inset-0 ag-grid-bg opacity-40 pointer-events-none" />
            <div className="absolute inset-0 ag-radial-glow opacity-30 pointer-events-none" />

            {/* ── SIDEBAR (Standalone Admin Layout) ── */}
            <aside className="w-[220px] bg-[#0a0f1a] border-r border-white/5 flex flex-col shrink-0 z-30">
                <div className="p-6">
                    <div className="flex items-center gap-2 mb-1">
                        <Activity className="w-6 h-6 text-[#00ffb3] neon-flicker" />
                        <h1 className="font-['Space_Grotesk'] font-bold text-lg text-white tracking-tight">Go Green</h1>
                    </div>
                    <p className="text-[9px] text-gray-500 font-bold tracking-widest uppercase ml-1">Admin Interface</p>
                </div>

                <nav className="flex-1 px-3 py-6 space-y-2">
                    {[
                        { label: 'Registrations', icon: User },
                        { label: 'Active Trips', icon: Activity },
                        { label: 'Manage Users', icon: Users },
                        { label: 'Analytics', icon: Clock },
                    ].map((item) => (
                        <button 
                            key={item.label}
                            onClick={() => setActiveTab(item.label)}
                            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-bold transition-all duration-300
                                ${activeTab === item.label 
                                    ? 'bg-[#00ffb312] text-[#00ffb3] border border-[#00ffb325] shadow-[0_0_15px_#00ffb305]' 
                                    : 'text-gray-500 hover:bg-white/5 hover:text-gray-300'}`}
                        >
                            <item.icon className={`w-4 h-4 transition-colors ${activeTab === item.label ? 'text-[#00ffb3]' : 'text-gray-600'}`} />
                            {item.label}
                        </button>
                    ))}
                </nav>

                <div className="p-4 mt-auto border-t border-white/5 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-[#00ffb320] border border-[#00ffb340] text-[#00ffb3] flex items-center justify-center font-bold text-xs">
                            {user?.name?.charAt(0) || 'A'}
                        </div>
                        <div className="overflow-hidden">
                            <p className="text-[11px] font-bold text-gray-200 truncate">{user?.name || 'Anish Reddy'}</p>
                            <p className="text-[9px] text-gray-600 uppercase font-black tracking-wider">Administrator</p>
                        </div>
                    </div>
                    <button onClick={logout} className="p-2 text-gray-600 hover:text-red-400 transition-colors">
                        <LogOut className="w-4 h-4" />
                    </button>
                </div>
            </aside>

            {/* ── MAIN CONTENT ── */}
            <main className="flex-1 overflow-y-auto px-10 py-10 relative z-10">
                
                {activeTab === 'Registrations' ? (
                    <>
                        <div className="flex justify-between items-end mb-12">
                            <div>
                                <h2 className="text-2xl font-black text-white tracking-tight font-['Space_Grotesk'] underline decoration-[#00ffb340] decoration-4 underline-offset-8">
                                    Administrative Overview
                                </h2>
                                <p className="text-[9px] text-gray-500 font-bold tracking-[0.3em] uppercase mt-4">Command Center &amp; Registry</p>
                            </div>
                            <div className="flex items-center gap-2 text-[10px] font-bold text-[#00ffb3] uppercase tracking-widest px-4 py-2 rounded-lg bg-[#00ffb310] border border-[#00ffb320]">
                                <span className="w-1.5 h-1.5 rounded-full bg-[#00ffb3] glow-mint animate-pulse" /> Live System
                            </div>
                        </div>

                        {/* Metrics Row */}
                        <div className="grid grid-cols-4 gap-6 mb-12">
                            {[
                                { label: 'Pending Review', value: stats.pendingCount, color: 'text-amber-400', icon: Clock, bg: 'bg-amber-400/5', border: 'border-amber-400/20' },
                                { label: 'Approved Drivers', value: stats.approvedCount, color: 'text-[#00ffb3]', icon: ShieldCheck, bg: 'bg-[#00ffb310]', border: 'border-[#00ffb320]' },
                                { label: 'Rejected', value: stats.rejectedCount, color: 'text-red-400', icon: XCircle, bg: 'bg-red-400/5', border: 'border-red-400/20' },
                                { label: 'Active Today', value: stats.activeToday, color: 'text-blue-400', icon: Activity, bg: 'bg-blue-400/5', border: 'border-blue-400/20' }
                            ].map((m, i) => (
                                <div key={i} className={`glass-card p-6 flex items-center justify-between border-slate-800 ${m.border} levitate`} style={{ animationDelay: `${i * 0.2}s` }}>
                                    <div>
                                        <p className="ag-label !mb-1">{m.label}</p>
                                        <p className={`text-3xl font-black ${m.color} tracking-tight`}>{m.value}</p>
                                    </div>
                                    <div className={`p-4 rounded-xl ${m.bg}`}>
                                        <m.icon className={`w-6 h-6 ${m.color}`} />
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Filter Tabs */}
                        <div className="flex items-center gap-2 mb-8 border-b border-white/5 pb-0">
                            {['pending', 'approved', 'rejected'].map((s) => (
                                <button 
                                    key={s} 
                                    onClick={() => setStatus(s)} 
                                    className={`px-8 py-5 text-[10px] font-black uppercase tracking-[0.2em] transition-all relative
                                        ${status === s ? 'text-[#00ffb3]' : 'text-gray-500 hover:text-gray-300'}`}
                                >
                                    {s}
                                    {status === s && (
                                        <motion.div 
                                            layoutId="activeTabUnderline" 
                                            className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#00ffb3] glow-mint" 
                                        />
                                    )}
                                </button>
                            ))}
                        </div>

                        {/* Driver List */}
                        <div className="space-y-4">
                            {loading ? (
                                <div className="text-center py-20 flex flex-col items-center">
                                    <div className="w-10 h-10 border-2 border-[#00ffb3] border-t-transparent rounded-full animate-spin mb-6" />
                                    <p className="text-[10px] font-black text-gray-500 uppercase tracking-[0.3em]">Querying Database...</p>
                                </div>
                            ) : registrations.length === 0 ? (
                                <div className="text-center py-24 glass-card border-dashed opacity-60">
                                    <p className="text-xs font-bold text-gray-600 uppercase tracking-widest italic">No active records for this quadrant.</p>
                                </div>
                            ) : (
                                registrations.map((reg, idx) => (
                                    <motion.div 
                                        initial={{ opacity: 0, y: 20 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ delay: idx * 0.05 }}
                                        key={reg._id} 
                                        className="glass-card p-4 flex items-center gap-6 hover:bg-white/[0.06] transition-all group border-white/5"
                                    >
                                        <div className={`w-12 h-12 rounded-xl flex items-center justify-center font-black text-void text-sm relative overflow-hidden
                                            ${status === 'pending' ? 'bg-amber-400' : status === 'approved' ? 'bg-[#00ffb3]' : 'bg-red-400'}`}>
                                            <div className="absolute inset-0 bg-gradient-to-br from-white/20 to-transparent" />
                                            {reg.fullName.charAt(0).toUpperCase()}
                                        </div>

                                        <div className="flex-1">
                                            <h4 className="font-bold text-sm text-gray-100 tracking-tight">{reg.fullName}</h4>
                                            <div className="flex items-center gap-4 mt-1.5">
                                                <p className="ag-label !inline-flex items-center gap-1.5 !mb-0 !text-gray-600">
                                                    <Truck className="w-3 h-3 text-[#00ffb340]" /> {reg.ambulanceType}
                                                </p>
                                                <p className="mono-value !text-[10px] bg-[#00ffb308] px-2 py-0.5 rounded border border-[#00ffb315]">
                                                    {reg.vehicleNumber}
                                                </p>
                                                <p className="text-[9px] text-gray-700 font-bold flex items-center gap-1.5 ml-auto uppercase tracking-wider">
                                                    <Clock className="w-3 h-3 opacity-40" /> Submitted {getTimeSince(reg.submittedAt)}
                                                </p>
                                            </div>
                                        </div>

                                        <div>
                                            <span className={`px-4 py-1.5 rounded-lg text-[8px] font-black uppercase tracking-widest border
                                                ${reg.status === 'pending' ? 'bg-amber-400/5 text-amber-400 border-amber-400/20' : 
                                                  reg.status === 'approved' ? 'bg-[#00ffb310] text-[#00ffb3] border-[#00ffb320]' : 
                                                  'bg-red-400/5 text-red-500 border-red-400/20'}`}>
                                                {reg.status}
                                            </span>
                                        </div>

                                        <div className="flex items-center gap-2 pl-4 border-l border-white/5">
                                            <button 
                                                onClick={() => { setSelectedDriver(reg); setShowDetail(true); }} 
                                                className="px-4 py-2 bg-white/5 hover:bg-[#00ffb312] border border-white/5 hover:border-[#00ffb330] rounded-xl text-[9px] font-black text-gray-500 hover:text-[#00ffb3] transition-all uppercase tracking-widest flex items-center gap-2"
                                            >
                                                <FileText className="w-3.5 h-3.5" /> Inspect
                                            </button>
                                            
                                            {reg.status === 'pending' && (
                                                <div className="flex gap-2">
                                                    <button onClick={() => handleApprove(reg._id)} className="p-2 bg-[#00ffb308] hover:bg-[#00ffb315] text-[#00ffb3] rounded-xl border border-[#00ffb320] transition-all group-hover:scale-105">
                                                        <CheckCircle2 className="w-5 h-5" />
                                                    </button>
                                                    <button onClick={() => { setSelectedDriver(reg); setShowDetail(true); }} className="p-2 bg-red-400/5 hover:bg-red-400/10 text-red-400 rounded-xl border border-red-400/20 transition-all">
                                                        <XCircle className="w-5 h-5" />
                                                    </button>
                                                </div>
                                            )}
                                        </div>
                                    </motion.div>
                                ))
                            )}
                        </div>
                    </>
                ) : (
                    <div className="h-full flex items-center justify-center italic text-gray-700 font-bold uppercase tracking-[0.5em] text-xs">
                        {activeTab} Logic pending deployment...
                    </div>
                )}

                {/* Toast Notification (AntiGravity Theme) */}
                <AnimatePresence>
                    {toast && (
                        <motion.div 
                            initial={{ opacity: 0, x: 50 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            className={`fixed bottom-10 right-10 px-8 py-5 rounded-2xl shadow-[0_20px_60px_rgba(0,0,0,0.6)] z-[100] flex items-center gap-4 font-black text-xs uppercase tracking-[0.15em] border
                                ${toast.type === 'success' ? 'bg-[#00ffb3] text-void border-white/40' : 'bg-red-500 text-white border-white/20'}`}
                        >
                            {toast.type === 'success' ? <ShieldCheck className="w-5 h-5" /> : <AlertCircle className="w-5 h-5" />}
                            {toast.message}
                        </motion.div>
                    )}
                </AnimatePresence>

                {/* ── Document Viewer Panel (AntiGravity Theme) ── */}
                <AnimatePresence>
                    {showDetail && selectedDriver && (
                        <>
                            <motion.div 
                                initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                                onClick={() => setShowDetail(false)}
                                className="fixed inset-0 bg-[#080c10]/80 backdrop-blur-md z-40" 
                            />
                            <motion.div 
                                initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }}
                                transition={{ type: 'spring', damping: 28, stiffness: 220 }}
                                className="fixed right-0 top-0 h-full w-[640px] bg-[#0a0f1a] z-50 border-l border-white/5 flex flex-col shadow-[-40px_0_100px_rgba(0,0,0,0.8)]"
                            >
                                <div className="p-8 border-b border-white/5 flex justify-between items-center bg-[#0d1525]">
                                    <div className="flex items-center gap-5">
                                        <div className="w-14 h-14 rounded-2xl bg-[#00ffb308] border border-[#00ffb330] flex items-center justify-center font-black text-[#00ffb3] text-xl glow-text">
                                            {selectedDriver.fullName.charAt(0).toUpperCase()}
                                        </div>
                                        <div>
                                            <h3 className="text-2xl font-black text-white tracking-tight leading-tight">{selectedDriver.fullName}</h3>
                                            <div className="flex items-center gap-2 mt-2">
                                                <span className="text-[10px] font-black text-gray-500 uppercase tracking-widest">REGISTRY KEY:</span>
                                                <span className="mono-value text-[10px]">{selectedDriver._id}</span>
                                            </div>
                                        </div>
                                    </div>
                                    <button onClick={() => setShowDetail(false)} className="p-3 bg-white/5 hover:bg-white/10 rounded-2xl transition-all border border-white/5">
                                        <ChevronRight className="w-7 h-7" />
                                    </button>
                                </div>

                                <div className="flex-1 overflow-y-auto p-10 space-y-12 custom-scrollbar">
                                    <div className="grid grid-cols-2 gap-10">
                                        {/* Left Side: Personal Info */}
                                        <div className="space-y-8">
                                            <h5 className="ag-section-header">Operator Intelligence</h5>
                                            <div className="space-y-5">
                                                {[
                                                    { label: 'Verified Phone', value: selectedDriver.phone, status: selectedDriver.phoneVerified },
                                                    { label: 'Driver License', value: selectedDriver.licenseNumber },
                                                    { label: 'Emergency Class', value: selectedDriver.ambulanceType, isValue: true },
                                                    { label: 'Vehicle ID', value: selectedDriver.vehicleNumber, isMono: true },
                                                ].map((row, i) => (
                                                    <div key={i} className="flex flex-col gap-1.5">
                                                        <span className="text-[9px] font-black text-gray-600 uppercase tracking-widest">{row.label}</span>
                                                        <span className={`text-sm font-bold flex items-center gap-2 ${row.isMono ? 'mono-value !text-sm' : row.isValue ? 'text-[#00ffb3]' : 'text-gray-200'}`}>
                                                            {row.value} {row.status && <CheckCircle2 className="w-3.5 h-3.5 text-[#00ffb3]" />}
                                                        </span>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>

                                        {/* Right Side: Documents */}
                                        <div className="space-y-8">
                                            <h5 className="ag-section-header">Credential Audit</h5>
                                            <div className="space-y-3">
                                                {[
                                                    { label: 'Driving License', key: 'licenseDoc' },
                                                    { label: 'Ambulance RC', key: 'ambulanceRC' },
                                                    { label: 'National Aadhaar', key: 'govtId' }
                                                ].map((doc) => (
                                                    <a key={doc.key} href={`http://localhost:5000/${selectedDriver[doc.key]}`} target="_blank" rel="noreferrer" 
                                                       className="flex items-center gap-4 p-4 glass-card hover:border-[#00ffb340] hover:bg-white/[0.04] transition-all group border-white/5 shadow-none">
                                                        <div className="w-10 h-10 bg-[#00ffb308] border border-[#00ffb320] rounded-xl flex items-center justify-center text-[#00ffb3]">
                                                            <FileText className="w-5 h-5" />
                                                        </div>
                                                        <div className="overflow-hidden">
                                                            <p className="text-[10px] font-black text-gray-300 truncate uppercase tracking-widest">{doc.label}</p>
                                                            <p className="text-[8px] font-bold text-gray-600 flex items-center gap-1 uppercase mt-1">Audit Link <ExternalLink className="w-2.5 h-2.5" /></p>
                                                        </div>
                                                    </a>
                                                ))}
                                            </div>
                                        </div>
                                    </div>

                                    {/* Action Footnotes */}
                                    <div className="pt-10 border-t border-white/5 space-y-8">
                                        <div>
                                            <label className="ag-label !mb-4">Discrepancy Report (Official Log)</label>
                                            <textarea 
                                                value={rejectionReason} onChange={(e) => setRejectionReason(e.target.value)}
                                                className="w-full bg-[#080c10] border border-white/5 rounded-2xl p-5 text-sm font-bold text-gray-200 h-36 resize-none focus:outline-none focus:border-[#00ffb340] focus:ring-1 focus:ring-[#00ffb310] transition-all placeholder:text-gray-700" 
                                                placeholder="Document lack of clarity, expiration, or data mismatch..."
                                            />
                                        </div>
                                        
                                        <div className="flex gap-4">
                                            <button 
                                                onClick={() => handleReject(selectedDriver._id)} 
                                                className="flex-1 py-5 bg-red-500/5 border border-red-500/20 text-red-500 rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] hover:bg-red-500/10 transition-all flex items-center justify-center gap-2"
                                            >
                                                <XCircle className="w-4 h-4" /> Reject Registry
                                            </button>
                                            <button 
                                                onClick={() => handleApprove(selectedDriver._id)} 
                                                className="flex-1 py-5 btn-neon flex items-center justify-center gap-2 active:scale-95"
                                            >
                                                <ShieldCheck className="w-4 h-4" /> Confirm Approval
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </motion.div>
                        </>
                    )}
                </AnimatePresence>
            </main>
        </div>
    );
};

export default AdminPortal;
