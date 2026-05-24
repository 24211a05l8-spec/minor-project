import { NavLink } from 'react-router-dom';
import { Activity, Map, LayoutDashboard, Settings, PieChart, X, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const Sidebar = ({ isOpen, onClose }) => {
    const { user } = useAuth();
    if (!user) return null;

    const roleConfigs = {
        ambulance: [
            { name: 'Dashboard', path: '/ambulance', icon: <LayoutDashboard className="w-4 h-4" /> },
            { name: 'Analytics', path: '/analytics',  icon: <PieChart className="w-4 h-4" /> },
        ],
        traffic: [
            { name: 'Overview',  path: '/traffic',   icon: <Map className="w-4 h-4" /> },
            { name: 'Analytics', path: '/analytics',  icon: <PieChart className="w-4 h-4" /> },
        ],
        hospital: [
            { name: 'Incoming ER', path: '/hospital',  icon: <Activity className="w-4 h-4" /> },
            { name: 'Analytics',   path: '/analytics', icon: <PieChart className="w-4 h-4" /> },
        ],
        admin: [
            { name: 'System Admin', path: '/admin', icon: <ShieldCheck className="w-4 h-4" /> },
            { name: 'Analytics', path: '/analytics', icon: <PieChart className="w-4 h-4" /> },
        ],
    };

    const links = roleConfigs[user.role] || [];

    return (
        <>
            {/* Mobile backdrop */}
            {isOpen && (
                <div
                    className="fixed inset-0 z-40 md:hidden"
                    style={{ background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(4px)' }}
                    onClick={onClose}
                />
            )}

            <aside
                className={`
                    fixed md:static inset-y-0 left-0 z-50
                    w-60 h-full flex flex-col
                    transition-transform duration-300 ease-in-out
                    ${isOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
                `}
                style={{
                    background: 'rgba(10,15,26,0.95)',
                    backdropFilter: 'blur(20px)',
                    WebkitBackdropFilter: 'blur(20px)',
                    borderRight: '1px solid rgba(0,255,179,0.1)',
                    boxShadow: '4px 0 24px rgba(0,0,0,0.4)',
                }}
            >
                {/* Header */}
                <div className="px-5 pt-6 pb-4 flex items-center justify-between" style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                    <span
                        style={{
                            fontSize: '0.6rem',
                            fontFamily: '"Space Grotesk", sans-serif',
                            fontWeight: 700,
                            letterSpacing: '0.25em',
                            textTransform: 'uppercase',
                            color: 'rgba(255,255,255,0.25)',
                        }}
                    >
                        Navigation
                    </span>
                    <button
                        onClick={onClose}
                        className="md:hidden p-1 rounded-lg transition-colors"
                        style={{ color: 'rgba(255,255,255,0.4)' }}
                    >
                        <X className="w-4 h-4" />
                    </button>
                </div>

                {/* Nav links */}
                <nav className="flex-1 px-3 pt-4 space-y-1">
                    {links.map((link) => (
                        <NavLink
                            key={link.path}
                            to={link.path}
                            onClick={() => { if (window.innerWidth < 768) onClose(); }}
                            className={({ isActive }) =>
                                `flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-all duration-200 ${isActive ? 'nav-link-active' : ''}`
                            }
                            style={({ isActive }) => ({
                                fontFamily: '"Space Grotesk", sans-serif',
                                fontSize: '0.8125rem',
                                color: isActive ? '#00ffb3' : 'rgba(255,255,255,0.5)',
                                ...(isActive ? {} : {}),
                            })}
                            onMouseEnter={e => {
                                if (!e.currentTarget.classList.contains('nav-link-active')) {
                                    e.currentTarget.style.color = 'rgba(255,255,255,0.85)';
                                    e.currentTarget.style.background = 'rgba(255,255,255,0.04)';
                                }
                            }}
                            onMouseLeave={e => {
                                if (!e.currentTarget.classList.contains('nav-link-active')) {
                                    e.currentTarget.style.color = 'rgba(255,255,255,0.5)';
                                    e.currentTarget.style.background = 'transparent';
                                }
                            }}
                        >
                            <span style={{ color: 'inherit' }}>{link.icon}</span>
                            <span>{link.name}</span>
                        </NavLink>
                    ))}
                </nav>

                {/* Bottom section */}
                <div className="px-3 pb-4" style={{ borderTop: '1px solid rgba(255,255,255,0.04)' }}>
                    <NavLink
                        to="/settings"
                        onClick={() => { if (window.innerWidth < 768) onClose(); }}
                        className="flex items-center gap-3 px-4 py-3 rounded-xl transition-all mt-2"
                        style={{ fontFamily: '"Space Grotesk", sans-serif', fontSize: '0.8125rem', color: 'rgba(255,255,255,0.35)' }}
                    >
                        <Settings className="w-4 h-4" />
                        Settings
                    </NavLink>

                    {/* System status */}
                    <div
                        className="mt-2 px-4 py-3 rounded-xl"
                        style={{ background: 'rgba(0,255,179,0.05)', border: '1px solid rgba(0,255,179,0.12)' }}
                    >
                        <p
                            style={{
                                fontSize: '0.6rem',
                                fontFamily: '"Space Grotesk", sans-serif',
                                fontWeight: 700,
                                letterSpacing: '0.2em',
                                textTransform: 'uppercase',
                                color: 'rgba(255,255,255,0.25)',
                                marginBottom: '0.5rem',
                            }}
                        >
                            System Status
                        </p>
                        <div className="status-online text-xs" style={{ fontFamily: '"DM Mono", monospace', color: '#00ffb3', fontSize: '0.7rem' }}>
                            Connected & Secure
                        </div>
                    </div>
                </div>
            </aside>
        </>
    );
};
