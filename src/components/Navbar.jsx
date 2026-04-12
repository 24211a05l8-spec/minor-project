import { useAuth } from '../context/AuthContext';
import { LogOut, User, Menu, Activity } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export const Navbar = ({ onToggleSidebar }) => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <header
            className="relative z-40 flex justify-between items-center py-3 px-4 md:px-6"
            style={{
                background: 'rgba(8,12,16,0.85)',
                backdropFilter: 'blur(20px)',
                WebkitBackdropFilter: 'blur(20px)',
                borderBottom: '1px solid rgba(0,255,179,0.1)',
                boxShadow: '0 4px 24px rgba(0,0,0,0.4)',
            }}
        >
            {/* ── Left: Brand + menu toggle ── */}
            <div className="flex items-center gap-3">
                {user && (
                    <button
                        onClick={onToggleSidebar}
                        className="md:hidden p-2 -ml-1 rounded-lg transition-colors"
                        style={{ color: 'rgba(255,255,255,0.5)' }}
                    >
                        <Menu className="w-5 h-5" />
                    </button>
                )}

                <div className="flex items-center gap-2.5">
                    {/* Logo icon */}
                    <div
                        className="w-9 h-9 rounded-xl flex items-center justify-center"
                        style={{
                            background: 'rgba(0,255,179,0.12)',
                            border: '1px solid rgba(0,255,179,0.3)',
                            boxShadow: '0 0 12px rgba(0,255,179,0.15)',
                        }}
                    >
                        <Activity className="w-4 h-4" style={{ color: '#00ffb3' }} />
                    </div>

                    {/* Brand name */}
                    <h1
                        className="text-lg font-bold hidden sm:block"
                        style={{
                            fontFamily: '"Space Grotesk", sans-serif',
                            letterSpacing: '-0.02em',
                            color: '#00ffb3',
                            textShadow: '0 0 10px rgba(0,255,179,0.4)',
                        }}
                    >
                        GreenCorridor
                    </h1>
                </div>
            </div>

            {/* ── Right: User info + logout ── */}
            {user && (
                <div className="flex items-center gap-3 md:gap-5">
                    {/* User pill */}
                    <div
                        className="hidden sm:flex items-center gap-3 px-3 py-2 rounded-xl"
                        style={{
                            background: 'rgba(255,255,255,0.04)',
                            border: '1px solid rgba(255,255,255,0.08)',
                        }}
                    >
                        {/* Online dot */}
                        <div className="relative">
                            <div
                                className="w-7 h-7 rounded-full flex items-center justify-center"
                                style={{ background: 'rgba(0,255,179,0.1)', border: '1px solid rgba(0,255,179,0.25)' }}
                            >
                                <User className="w-3.5 h-3.5" style={{ color: '#00ffb3' }} />
                            </div>
                            <span
                                className="absolute -bottom-0.5 -right-0.5 w-2 h-2 rounded-full"
                                style={{ background: '#00ffb3', boxShadow: '0 0 6px #00ffb3' }}
                            />
                        </div>

                        <div className="flex flex-col leading-none">
                            <span className="text-xs font-bold" style={{ color: 'rgba(255,255,255,0.85)', fontFamily: '"Space Grotesk", sans-serif' }}>
                                {user.name}
                            </span>
                            <span
                                className="mt-0.5"
                                style={{
                                    fontSize: '0.6rem',
                                    fontFamily: '"DM Mono", monospace',
                                    letterSpacing: '0.15em',
                                    textTransform: 'uppercase',
                                    color: '#00ffb3',
                                }}
                            >
                                {user.role}
                            </span>
                        </div>
                    </div>

                    {/* Logout */}
                    <button
                        id="navbar-logout"
                        onClick={handleLogout}
                        className="flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-medium transition-all duration-200"
                        style={{
                            fontFamily: '"Space Grotesk", sans-serif',
                            color: 'rgba(255,255,255,0.5)',
                            background: 'rgba(255,255,255,0.03)',
                            border: '1px solid rgba(255,255,255,0.06)',
                        }}
                        onMouseEnter={e => {
                            e.currentTarget.style.color = '#ff3b6b';
                            e.currentTarget.style.borderColor = 'rgba(255,59,107,0.25)';
                            e.currentTarget.style.background = 'rgba(255,59,107,0.06)';
                        }}
                        onMouseLeave={e => {
                            e.currentTarget.style.color = 'rgba(255,255,255,0.5)';
                            e.currentTarget.style.borderColor = 'rgba(255,255,255,0.06)';
                            e.currentTarget.style.background = 'rgba(255,255,255,0.03)';
                        }}
                    >
                        <LogOut className="w-4 h-4" />
                        <span className="hidden md:inline">Logout</span>
                    </button>
                </div>
            )}
        </header>
    );
};
