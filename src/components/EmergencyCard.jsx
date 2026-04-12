import { AlertTriangle, Clock, MapPin, CheckCircle, Activity, User } from 'lucide-react';

export const EmergencyCard = ({ emergency, onAction, actionLabel, role }) => {
    const { id, hospitalId, driverName, status, startedAt } = emergency;
    const isActive = status === 'active';

    return (
        <div
            className="relative overflow-hidden transition-all duration-300 group"
            style={{
                background: 'rgba(255,255,255,0.04)',
                backdropFilter: 'blur(12px)',
                WebkitBackdropFilter: 'blur(12px)',
                border: isActive
                    ? '1px solid rgba(255,59,107,0.3)'
                    : '1px solid rgba(0,255,179,0.15)',
                borderRadius: '1rem',
                boxShadow: isActive
                    ? '0 4px 24px rgba(0,0,0,0.5), 0 0 15px rgba(255,59,107,0.1)'
                    : '0 4px 24px rgba(0,0,0,0.4)',
            }}
            onMouseEnter={e => {
                e.currentTarget.style.transform = 'translateY(-2px)';
                e.currentTarget.style.boxShadow = isActive
                    ? '0 8px 32px rgba(0,0,0,0.6), 0 0 20px rgba(255,59,107,0.15)'
                    : '0 8px 32px rgba(0,0,0,0.6), 0 0 15px rgba(0,255,179,0.1)';
            }}
            onMouseLeave={e => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = isActive
                    ? '0 4px 24px rgba(0,0,0,0.5), 0 0 15px rgba(255,59,107,0.1)'
                    : '0 4px 24px rgba(0,0,0,0.4)';
            }}
        >
            {/* Active pulsing top-right dot */}
            {isActive && (
                <div className="absolute top-3 right-3">
                    <div className="relative w-2.5 h-2.5">
                        <div className="absolute inset-0 rounded-full animate-ping" style={{ background: 'rgba(255,59,107,0.4)' }} />
                        <div className="relative w-2.5 h-2.5 rounded-full" style={{ background: '#ff3b6b', boxShadow: '0 0 6px #ff3b6b' }} />
                    </div>
                </div>
            )}

            <div className="p-4 flex flex-col gap-3">
                {/* Header row */}
                <div className="flex items-center gap-2.5">
                    <div
                        className="p-2 rounded-lg flex items-center justify-center"
                        style={{
                            background: isActive ? 'rgba(255,59,107,0.1)' : 'rgba(0,255,179,0.08)',
                            border: isActive ? '1px solid rgba(255,59,107,0.2)' : '1px solid rgba(0,255,179,0.15)',
                        }}
                    >
                        {isActive
                            ? <AlertTriangle className="w-4 h-4" style={{ color: '#ff3b6b' }} />
                            : <CheckCircle className="w-4 h-4" style={{ color: '#00ffb3' }} />
                        }
                    </div>
                    <div>
                        <span
                            className="block font-bold"
                            style={{
                                fontSize: '0.6rem',
                                fontFamily: '"Space Grotesk", sans-serif',
                                letterSpacing: '0.15em',
                                textTransform: 'uppercase',
                                color: isActive ? '#ff3b6b' : '#00ffb3',
                            }}
                        >
                            {isActive ? 'Emergency Active' : 'Mission Complete'}
                        </span>
                        <span
                            className="block mt-0.5"
                            style={{
                                fontSize: '0.6rem',
                                fontFamily: '"DM Mono", monospace',
                                color: 'rgba(255,255,255,0.3)',
                                letterSpacing: '0.05em',
                            }}
                        >
                            {id?.toUpperCase?.()}
                        </span>
                    </div>
                </div>

                {/* Data rows */}
                <div className="grid grid-cols-2 gap-3" style={{ borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '0.75rem' }}>
                    <div className="flex items-center gap-2">
                        <div className="p-1.5 rounded-md" style={{ background: 'rgba(255,255,255,0.04)' }}>
                            <MapPin className="w-3 h-3" style={{ color: 'rgba(0,255,179,0.6)' }} />
                        </div>
                        <div>
                            <span className="block" style={{ fontSize: '0.55rem', fontFamily: '"Space Grotesk"', letterSpacing: '0.12em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.25)' }}>
                                Target
                            </span>
                            <span className="block font-bold truncate max-w-[80px]" style={{ fontSize: '0.7rem', fontFamily: '"DM Mono", monospace', color: 'rgba(255,255,255,0.75)' }}>
                                {hospitalId}
                            </span>
                        </div>
                    </div>
                    <div className="flex items-center gap-2">
                        <div className="p-1.5 rounded-md" style={{ background: 'rgba(255,255,255,0.04)' }}>
                            <User className="w-3 h-3" style={{ color: 'rgba(0,255,179,0.6)' }} />
                        </div>
                        <div>
                            <span className="block" style={{ fontSize: '0.55rem', fontFamily: '"Space Grotesk"', letterSpacing: '0.12em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.25)' }}>
                                Driver
                            </span>
                            <span className="block font-bold truncate max-w-[80px]" style={{ fontSize: '0.7rem', fontFamily: '"DM Mono", monospace', color: 'rgba(255,255,255,0.75)' }}>
                                {driverName}
                            </span>
                        </div>
                    </div>
                </div>

                {/* Footer: time + action */}
                <div className="flex items-center justify-between" style={{ borderTop: '1px solid rgba(255,255,255,0.04)', paddingTop: '0.625rem' }}>
                    <div className="flex items-center gap-1.5" style={{ color: 'rgba(255,255,255,0.3)' }}>
                        <Clock className="w-3 h-3" />
                        <span style={{ fontSize: '0.65rem', fontFamily: '"DM Mono", monospace' }}>
                            {new Date(startedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                    </div>

                    {actionLabel && isActive && (
                        <button
                            onClick={() => onAction(id)}
                            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all duration-200"
                            style={{
                                fontFamily: '"Space Grotesk", sans-serif',
                                letterSpacing: '0.06em',
                                background: 'rgba(255,59,107,0.15)',
                                color: '#ff3b6b',
                                border: '1px solid rgba(255,59,107,0.3)',
                            }}
                            onMouseEnter={e => {
                                e.currentTarget.style.background = '#ff3b6b';
                                e.currentTarget.style.color = '#fff';
                            }}
                            onMouseLeave={e => {
                                e.currentTarget.style.background = 'rgba(255,59,107,0.15)';
                                e.currentTarget.style.color = '#ff3b6b';
                            }}
                        >
                            <Activity className="w-3 h-3" />
                            {actionLabel}
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
};
