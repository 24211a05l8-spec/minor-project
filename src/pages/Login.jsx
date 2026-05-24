import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { AlertMessage } from '../components/AlertMessage';
import { Mail, Lock, LogIn, Activity, Ambulance, TrafficCone, Hospital, ShieldCheck } from 'lucide-react';

/* ── ECG heartbeat SVG animation ───────────────── */
const ECGLine = () => (
    <svg
        viewBox="0 0 800 60"
        className="w-full h-12"
        preserveAspectRatio="none"
        aria-hidden="true"
    >
        <defs>
            <filter id="ecgGlow">
                <feGaussianBlur stdDeviation="2" result="blur" />
                <feMerge>
                    <feMergeNode in="blur" />
                    <feMergeNode in="SourceGraphic" />
                </feMerge>
            </filter>
        </defs>
        {/* background faint line */}
        <polyline
            points="0,30 80,30 120,30 140,5 155,55 170,18 185,42 200,30 280,30 320,30 340,5 355,55 370,18 385,42 400,30 480,30 520,30 540,5 555,55 570,18 585,42 600,30 680,30 720,30 740,5 755,55 770,18 785,42 800,30"
            fill="none"
            stroke="rgba(0,255,179,0.12)"
            strokeWidth="1.5"
        />
        {/* animated neon line */}
        <polyline
            points="0,30 80,30 120,30 140,5 155,55 170,18 185,42 200,30 280,30 320,30 340,5 355,55 370,18 385,42 400,30 480,30 520,30 540,5 555,55 570,18 585,42 600,30 680,30 720,30 740,5 755,55 770,18 785,42 800,30"
            fill="none"
            stroke="#00ffb3"
            strokeWidth="1.8"
            strokeDasharray="800"
            strokeDashoffset="800"
            filter="url(#ecgGlow)"
            style={{
                animation: 'ecg-draw 2.2s ease-out forwards, ecg-repeat 2.2s 2.2s ease-in-out infinite'
            }}
        />
    </svg>
);

/* ── Role tab config ────────────────────────────── */
const ROLES = [
    { id: 'ambulance', label: 'Ambulance', Icon: Ambulance },
    { id: 'traffic',   label: 'Traffic',   Icon: TrafficCone },
    { id: 'hospital',  label: 'Hospital',  Icon: Hospital },
    { id: 'admin',     label: 'Admin',     Icon: ShieldCheck },
];

export const Login = () => {
    const [email, setEmail]       = useState('');
    const [password, setPassword] = useState('');
    const [role, setRole]         = useState('ambulance');
    const [error, setError]       = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const navigate = useNavigate();
    const { login } = useAuth();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setIsLoading(true);
        const res = await login(email, password, role);
        if (res.success) {
            if (res.role === 'ambulance') navigate('/ambulance');
            else if (res.role === 'traffic')   navigate('/traffic');
            else if (res.role === 'hospital')  navigate('/hospital');
            else if (res.role === 'admin')     navigate('/admin');
        } else {
            setError(res.message);
        }
        setIsLoading(false);
    };

    return (
        <div
            className="min-h-screen flex items-center justify-center px-4 py-12 relative overflow-hidden"
            style={{ background: 'var(--ag-bg-void)' }}
        >
            {/* ── Background grid dots ── */}
            <div className="absolute inset-0 ag-grid-bg opacity-100 pointer-events-none" />
            <div className="absolute inset-0 ag-radial-glow pointer-events-none" />

            {/* ── Ambient glow circles ── */}
            <div
                className="absolute top-[-200px] left-[-200px] w-[600px] h-[600px] rounded-full pointer-events-none"
                style={{ background: 'radial-gradient(circle, rgba(0,255,179,0.07) 0%, transparent 70%)' }}
            />
            <div
                className="absolute bottom-[-200px] right-[-200px] w-[500px] h-[500px] rounded-full pointer-events-none"
                style={{ background: 'radial-gradient(circle, rgba(0,204,255,0.05) 0%, transparent 70%)' }}
            />

            {/* ══ GLASS CARD ══ */}
            <div
                className="relative w-full max-w-[420px] z-10 levitate"
                style={{ animation: 'levitate 4s ease-in-out infinite alternate' }}
            >
                <div
                    className="rounded-2xl overflow-hidden"
                    style={{
                        background: 'rgba(255,255,255,0.04)',
                        backdropFilter: 'blur(24px)',
                        WebkitBackdropFilter: 'blur(24px)',
                        border: '1px solid rgba(0,255,179,0.18)',
                        boxShadow: '0 8px 48px rgba(0,0,0,0.7), 0 0 1px rgba(0,255,179,0.4), inset 0 1px 0 rgba(255,255,255,0.06)',
                    }}
                >
                    {/* ── ECG top strip ── */}
                    <div style={{ borderBottom: '1px solid rgba(0,255,179,0.08)' }} className="px-6 pt-4 pb-2">
                        <ECGLine />
                    </div>

                    {/* ── Card body ── */}
                    <div className="px-8 py-8">
                        {/* Brand + title */}
                        <div className="text-center mb-8">
                            <div className="flex items-center justify-center gap-2 mb-3">
                                <div
                                    className="w-10 h-10 rounded-xl flex items-center justify-center"
                                    style={{ background: 'rgba(0,255,179,0.12)', border: '1px solid rgba(0,255,179,0.3)' }}
                                >
                                    <Activity className="w-5 h-5" style={{ color: '#00ffb3' }} />
                                </div>
                                <h1
                                    className="text-2xl font-bold neon-flicker"
                                    style={{
                                        fontFamily: '"Space Grotesk", sans-serif',
                                        color: '#00ffb3',
                                        textShadow: '0 0 12px rgba(0,255,179,0.5)',
                                        letterSpacing: '-0.02em',
                                    }}
                                >
                                    GreenCorridor
                                </h1>
                            </div>
                            <p
                                className="text-sm"
                                style={{ color: 'rgba(255,255,255,0.4)', fontFamily: '"Inter", sans-serif' }}
                            >
                                Emergency Response Terminal
                            </p>
                        </div>

                        {/* Role selector — pill tabs */}
                        <div
                            className="flex rounded-xl p-1 mb-7 gap-1"
                            style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}
                        >
                            {ROLES.map(({ id, label, Icon }) => (
                                <button
                                    key={id}
                                    type="button"
                                    onClick={() => setRole(id)}
                                    className="flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-lg text-xs font-bold transition-all duration-200"
                                    style={{
                                        fontFamily: '"Space Grotesk", sans-serif',
                                        letterSpacing: '0.05em',
                                        ...(role === id ? {
                                            background:  'rgba(0,255,179,0.12)',
                                            color:       '#00ffb3',
                                            border:      '1px solid rgba(0,255,179,0.35)',
                                            boxShadow:   '0 0 12px rgba(0,255,179,0.15)',
                                        } : {
                                            color: 'rgba(255,255,255,0.4)',
                                            border: '1px solid transparent',
                                        }),
                                    }}
                                >
                                    <Icon className="w-3.5 h-3.5" />
                                    {label}
                                </button>
                            ))}
                        </div>

                        {/* Error message */}
                        {error && (
                            <div
                                className="mb-5 px-4 py-3 rounded-xl text-sm font-semibold animate-fade-in-up"
                                style={{
                                    background: 'rgba(255,59,107,0.1)',
                                    border: '1px solid rgba(255,59,107,0.3)',
                                    color: '#ff6b8a',
                                    fontFamily: '"Inter", sans-serif',
                                }}
                            >
                                {error}
                            </div>
                        )}

                        {/* Form */}
                        <form onSubmit={handleSubmit} className="space-y-4">
                            {/* Email */}
                            <div className="relative">
                                <label className="ag-label">Email Address</label>
                                <div className="relative">
                                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none" style={{ color: 'rgba(0,255,179,0.5)' }}>
                                        <Mail className="w-4 h-4" />
                                    </div>
                                    <input
                                        id="login-email"
                                        type="email"
                                        required
                                        placeholder="operator@greencorridor.in"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        className="ag-input"
                                    />
                                </div>
                            </div>

                            {/* Password */}
                            <div className="relative">
                                <label className="ag-label">Access Code</label>
                                <div className="relative">
                                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none" style={{ color: 'rgba(0,255,179,0.5)' }}>
                                        <Lock className="w-4 h-4" />
                                    </div>
                                    <input
                                        id="login-password"
                                        type="password"
                                        required
                                        placeholder="••••••••"
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        className="ag-input"
                                    />
                                </div>
                            </div>

                            {/* Submit */}
                            <div className="pt-2">
                                <button
                                    id="login-submit"
                                    type="submit"
                                    disabled={isLoading}
                                    className="w-full flex items-center justify-center gap-2 py-4 rounded-xl font-bold text-sm transition-all duration-200 disabled:opacity-60 disabled:cursor-not-allowed"
                                    style={{
                                        fontFamily: '"Space Grotesk", sans-serif',
                                        letterSpacing: '0.08em',
                                        textTransform: 'uppercase',
                                        background: isLoading ? 'rgba(0,255,179,0.6)' : '#00ffb3',
                                        color: '#080c10',
                                        boxShadow: '0 0 20px rgba(0,255,179,0.3), 0 4px 12px rgba(0,0,0,0.4)',
                                        animation: isLoading ? 'none' : 'btn-pulse 3s ease-in-out infinite',
                                    }}
                                >
                                    {isLoading ? (
                                        <Activity className="w-5 h-5 animate-spin" />
                                    ) : (
                                        <>
                                            Authenticate
                                            <LogIn className="w-4 h-4" />
                                        </>
                                    )}
                                </button>
                            </div>
                        </form>

                        {/* Register link */}
                        <p className="text-center mt-6 text-xs" style={{ color: 'rgba(255,255,255,0.3)', fontFamily: '"Inter", sans-serif' }}>
                            First deployment?{' '}
                            <Link
                                to="/register"
                                className="font-bold transition-colors hover:underline"
                                style={{ color: '#00ffb3' }}
                            >
                                Register Terminal
                            </Link>
                        </p>
                    </div>
                </div>

                {/* Bottom status strip */}
                <div className="mt-4 flex items-center justify-center gap-2">
                    <span className="status-online text-xs" style={{ color: 'rgba(255,255,255,0.4)', fontFamily: '"DM Mono", monospace' }}>
                        System Online
                    </span>
                    <span style={{ color: 'rgba(255,255,255,0.15)', fontFamily: '"DM Mono", monospace', fontSize: '0.625rem' }}>
                        • v3.1.0
                    </span>
                </div>
            </div>
        </div>
    );
};
