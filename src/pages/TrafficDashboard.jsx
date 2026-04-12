import { useState, useEffect } from 'react';
import { useEmergency } from '../context/EmergencyContext';
import { MapComponent } from '../components/MapComponent';
import { EmergencyCard } from '../components/EmergencyCard';
import { Timeline } from '../components/Timeline';
import { ShieldCheck, AlertTriangle, RadioTower, Zap, CheckCircle2, Activity, Wifi } from 'lucide-react';

/* ─── Shared panel style ─── */
const panelStyle = {
    background: 'rgba(255,255,255,0.04)',
    backdropFilter: 'blur(16px)',
    WebkitBackdropFilter: 'blur(16px)',
    border: '1px solid rgba(0,255,179,0.12)',
    borderRadius: '1.25rem',
    boxShadow: '0 8px 32px rgba(0,0,0,0.5), 0 0 1px rgba(0,255,179,0.2)',
};

/* ─── Junction dot (simulated) ─── */
const JunctionDot = ({ status, label }) => {
    const colorMap = {
        active:    { bg: '#00ffb3', glow: 'rgba(0,255,179,0.5)',  pulse: true  },
        congested: { bg: '#ffaa00', glow: 'rgba(255,170,0,0.4)',  pulse: false },
        normal:    { bg: 'rgba(255,255,255,0.15)', glow: 'none', pulse: false },
    };
    const cfg = colorMap[status] || colorMap.normal;

    return (
        <div className="flex items-center gap-2.5">
            <div className="relative w-3 h-3 flex-shrink-0">
                {cfg.pulse && (
                    <div
                        className="absolute inset-0 rounded-full"
                        style={{
                            background: cfg.bg,
                            opacity: 0.3,
                            animation: 'junction-pulse 1.5s ease-out infinite',
                        }}
                    />
                )}
                <div
                    className="relative w-3 h-3 rounded-full"
                    style={{
                        background: cfg.bg,
                        boxShadow: cfg.pulse ? `0 0 8px ${cfg.glow}` : 'none',
                    }}
                />
            </div>
            <span
                style={{
                    fontFamily: '"DM Mono", monospace',
                    fontSize: '0.7rem',
                    color: cfg.pulse ? '#00ffb3' : status === 'congested' ? '#ffaa00' : 'rgba(255,255,255,0.35)',
                }}
            >
                {label}
            </span>
        </div>
    );
};

/* ─── Big stat number ─── */
const BigStat = ({ value, label, color = '#00ffb3' }) => (
    <div className="flex flex-col gap-0.5">
        <span
            style={{
                fontFamily: '"Orbitron", "DM Mono", monospace',
                fontSize: '2rem',
                fontWeight: 700,
                color,
                lineHeight: 1,
                textShadow: `0 0 20px ${color}50`,
            }}
        >
            {value}
        </span>
        <span
            style={{
                fontFamily: '"Space Grotesk"',
                fontSize: '0.6rem',
                fontWeight: 700,
                letterSpacing: '0.2em',
                textTransform: 'uppercase',
                color: 'rgba(255,255,255,0.3)',
            }}
        >
            {label}
        </span>
    </div>
);

export const TrafficDashboard = () => {
    const { activeEmergencies, trafficNotifications } = useEmergency();
    const [clearedCorridors, setClearedCorridors]     = useState({});
    const [junctionStates, setJunctionStates]         = useState([]);

    const getDummyTimelineItems = (emId) => {
        const isCleared = clearedCorridors[emId];
        return [
            { title: 'Emergency Verified',  description: 'Ambulance Dispatched',     completed: true },
            { title: 'Pre-Routing Active',   description: 'System tracking path',    completed: true },
            { title: 'Junction 1 Clearance', description: 'Traffic Lights overridden', completed: isCleared },
            { title: 'Junction 2 Clearance', description: 'Awaiting confirmation',   completed: false },
            { title: 'Final Corridors',      description: 'Pending approach',         completed: false },
        ];
    };

    const handleClearCorridor = (id) => {
        setClearedCorridors(prev => ({ ...prev, [id]: true }));
    };

    /* ─── Simulated junction state updates when emergencies exist ─── */
    useEffect(() => {
        const junctions = [
            'JN-001 · Jubilee Hills',
            'JN-002 · Banjara Hills',
            'JN-003 · Somajiguda',
            'JN-004 · Gachibowli',
            'JN-005 · Kukatpally',
        ];
        if (activeEmergencies.length > 0) {
            setJunctionStates(junctions.map((name, i) => ({
                name,
                status: i < 2 ? 'active' : i === 2 ? 'congested' : 'normal',
            })));
        } else {
            setJunctionStates(junctions.map(name => ({ name, status: 'normal' })));
        }
    }, [activeEmergencies.length]);

    const mapCenter     = { lat: 17.3850, lng: 78.4867 };
    const hasActive     = activeEmergencies.length > 0;
    const topEmergency  = activeEmergencies[0] || null;

    const otherMarkers = activeEmergencies
        .filter(em => em.location && typeof em.location.lat === 'number')
        .map(em => ({
            id: `ambulance-${em.id || em._id}`,
            position: em.location,
            title: `Ambulance - ${em.driverName || 'Unit'}`,
        }));

    return (
        <div className="flex flex-col h-full gap-5">

            {/* ── Page header ── */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                <div>
                    <h2
                        className="font-bold tracking-tight"
                        style={{ fontFamily: '"Space Grotesk", sans-serif', fontSize: '1.5rem', color: 'rgba(255,255,255,0.92)' }}
                    >
                        Traffic Command
                    </h2>
                    <p style={{ fontFamily: '"DM Mono", monospace', fontSize: '0.7rem', color: 'rgba(255,255,255,0.35)', marginTop: 2 }}>
                        CITY-WIDE GREEN CORRIDOR MANAGEMENT
                    </p>
                </div>

                {/* Status badge */}
                <div
                    className="flex items-center gap-2.5 px-4 py-2.5 rounded-xl transition-all"
                    style={hasActive ? {
                        background: 'rgba(255,170,0,0.08)',
                        border: '1px solid rgba(255,170,0,0.3)',
                        boxShadow: '0 0 15px rgba(255,170,0,0.1)',
                    } : {
                        background: 'rgba(0,255,179,0.06)',
                        border: '1px solid rgba(0,255,179,0.25)',
                        boxShadow: '0 0 12px rgba(0,255,179,0.1)',
                    }}
                >
                    {hasActive ? (
                        <>
                            <Zap className="w-4 h-4" style={{ color: '#ffaa00' }} />
                            <span style={{ fontFamily: '"Space Grotesk"', fontSize: '0.75rem', fontWeight: 700, letterSpacing: '0.08em', color: '#ffaa00' }}>
                                {activeEmergencies.length} Active Corridors
                            </span>
                        </>
                    ) : (
                        <>
                            <ShieldCheck className="w-4 h-4" style={{ color: '#00ffb3' }} />
                            <span
                                style={{
                                    fontFamily: '"Space Grotesk"', fontSize: '0.75rem', fontWeight: 700,
                                    letterSpacing: '0.08em', color: '#00ffb3',
                                    textShadow: '0 0 10px rgba(0,255,179,0.4)',
                                }}
                            >
                                All Systems Nominal
                            </span>
                        </>
                    )}
                </div>
            </div>

            {/* ── Stats row (only when active) ── */}
            {hasActive && (
                <div className="grid grid-cols-3 gap-4" style={{ animation: 'fadeInUp 0.4s ease-out' }}>
                    <div className="p-4 rounded-xl" style={panelStyle}>
                        <BigStat value={activeEmergencies.length} label="Active Units" />
                    </div>
                    <div className="p-4 rounded-xl" style={panelStyle}>
                        <BigStat
                            value={junctionStates.filter(j => j.status === 'active').length}
                            label="Junctions Cleared"
                        />
                    </div>
                    <div className="p-4 rounded-xl" style={panelStyle}>
                        <BigStat
                            value={junctionStates.filter(j => j.status === 'congested').length}
                            label="Congested"
                            color="#ffaa00"
                        />
                    </div>
                </div>
            )}

            {/* ── Main grid ── */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 flex-1 min-h-0">

                {/* ── Left: Active corridors + junctions ── */}
                <div className="flex flex-col gap-4">
                    {/* Active corridors panel */}
                    <div
                        className="p-5 flex flex-col flex-1 overflow-hidden"
                        style={{ ...panelStyle }}
                    >
                        <div className="flex items-center gap-2 mb-4" style={{ borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '0.625rem' }}>
                            <RadioTower className="w-3.5 h-3.5" style={{ color: '#00ffb3' }} />
                            <span style={{ fontSize: '0.6rem', fontFamily: '"Space Grotesk"', fontWeight: 700, letterSpacing: '0.25em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.3)' }}>
                                Active Overrides
                            </span>
                        </div>

                        <div className="flex-1 overflow-y-auto space-y-3 custom-scrollbar">
                            {!hasActive ? (
                                <div className="flex flex-col items-center py-8">
                                    <div
                                        className="w-12 h-12 rounded-full flex items-center justify-center mb-3"
                                        style={{ background: 'rgba(0,255,179,0.06)', border: '1px solid rgba(0,255,179,0.12)' }}
                                    >
                                        <ShieldCheck className="w-5 h-5" style={{ color: 'rgba(0,255,179,0.4)' }} />
                                    </div>
                                    <p style={{ fontFamily: '"DM Mono"', fontSize: '0.7rem', color: 'rgba(255,255,255,0.2)', fontStyle: 'italic', textAlign: 'center' }}>
                                        No active overrides
                                    </p>
                                </div>
                            ) : (
                                activeEmergencies.map((em) => (
                                    <div key={em.id} className="relative">
                                        {!clearedCorridors[em.id] && (
                                            <div className="absolute -top-1 -right-1 w-2.5 h-2.5 z-10">
                                                <div className="absolute inset-0 rounded-full animate-ping" style={{ background: 'rgba(255,59,107,0.5)' }} />
                                                <div className="w-2.5 h-2.5 rounded-full" style={{ background: '#ff3b6b' }} />
                                            </div>
                                        )}
                                        <EmergencyCard
                                            emergency={em}
                                            actionLabel={clearedCorridors[em.id] ? 'Cleared' : 'Clear Corridor'}
                                            onAction={() => handleClearCorridor(em.id)}
                                        />
                                        {clearedCorridors[em.id] && (
                                            <div
                                                className="mt-2 flex items-center justify-center gap-1.5 py-2 rounded-lg"
                                                style={{
                                                    background: 'rgba(0,255,179,0.06)',
                                                    border: '1px solid rgba(0,255,179,0.2)',
                                                    fontFamily: '"Space Grotesk"',
                                                    fontSize: '0.6rem',
                                                    fontWeight: 700,
                                                    letterSpacing: '0.12em',
                                                    textTransform: 'uppercase',
                                                    color: '#00ffb3',
                                                }}
                                            >
                                                <CheckCircle2 className="w-3 h-3" /> Corridor Maintained
                                            </div>
                                        )}
                                    </div>
                                ))
                            )}
                        </div>
                    </div>

                    {/* Junction status panel */}
                    <div className="p-5" style={panelStyle}>
                        <div className="flex items-center gap-2 mb-3" style={{ borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '0.625rem' }}>
                            <Wifi className="w-3.5 h-3.5" style={{ color: '#00ffb3' }} />
                            <span style={{ fontSize: '0.6rem', fontFamily: '"Space Grotesk"', fontWeight: 700, letterSpacing: '0.25em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.3)' }}>
                                Junction Grid
                            </span>
                        </div>
                        <div className="flex flex-col gap-2.5">
                            {junctionStates.map((jn) => (
                                <JunctionDot key={jn.name} status={jn.status} label={jn.name} />
                            ))}
                        </div>

                        {/* Corridor status */}
                        <div
                            className="mt-4 px-3 py-2.5 rounded-xl text-center"
                            style={{
                                background: 'rgba(0,255,179,0.05)',
                                border: '1px solid rgba(0,255,179,0.15)',
                            }}
                        >
                            <span
                                style={{
                                    fontFamily: '"Orbitron", sans-serif',
                                    fontSize: '0.85rem',
                                    fontWeight: 700,
                                    letterSpacing: '0.2em',
                                    color: '#00ffb3',
                                    textShadow: '0 0 12px rgba(0,255,179,0.5)',
                                }}
                            >
                                {hasActive ? 'CORRIDORS ACTIVE' : 'ALL GREEN'}
                            </span>
                        </div>
                    </div>
                </div>

                {/* ── Center: Dark map ── */}
                <div className="md:col-span-2 flex flex-col">
                    <div
                        className="flex-1 relative overflow-hidden"
                        style={{ ...panelStyle, padding: '4px', minHeight: '280px' }}
                    >
                        <div className="h-full w-full overflow-hidden" style={{ borderRadius: '1.1rem' }}>
                            <MapComponent
                                origin={topEmergency ? topEmergency.location : mapCenter}
                                routeOrigin={topEmergency ? (topEmergency.originLocation
                                    ? { lat: topEmergency.originLocation.latitude, lng: topEmergency.originLocation.longitude }
                                    : topEmergency.location) : null}
                                staticPath={topEmergency?.routePath}
                                destination={topEmergency ? topEmergency.destination : null}
                                showDirections={!!topEmergency}
                                markers={otherMarkers}
                            />
                        </div>
                    </div>
                </div>

                {/* ── Right: Timeline + Alerts ── */}
                <div className="flex flex-col gap-4">
                    {/* Route progress */}
                    <div className="p-5 flex-1 overflow-y-auto custom-scrollbar" style={{ ...panelStyle, maxHeight: '50%' }}>
                        <div className="flex items-center gap-2 mb-4" style={{ borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '0.625rem' }}>
                            <Activity className="w-3.5 h-3.5" style={{ color: '#ff3b6b' }} />
                            <span style={{ fontSize: '0.6rem', fontFamily: '"Space Grotesk"', fontWeight: 700, letterSpacing: '0.25em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.3)' }}>
                                Route Progress
                            </span>
                        </div>
                        {!hasActive ? (
                            <p style={{ fontFamily: '"DM Mono"', fontSize: '0.7rem', color: 'rgba(255,255,255,0.2)', fontStyle: 'italic' }}>
                                Waiting for mission start...
                            </p>
                        ) : (
                            <Timeline items={getDummyTimelineItems(topEmergency.id)} />
                        )}
                    </div>

                    {/* Dispatch alerts */}
                    <div className="p-5 flex-1 flex flex-col overflow-hidden" style={{ ...panelStyle, maxHeight: '50%' }}>
                        <div className="flex items-center gap-2 mb-3" style={{ borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '0.625rem' }}>
                            <AlertTriangle className="w-3.5 h-3.5" style={{ color: '#ffaa00' }} />
                            <span style={{ fontSize: '0.6rem', fontFamily: '"Space Grotesk"', fontWeight: 700, letterSpacing: '0.25em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.3)' }}>
                                Dispatch Alerts
                            </span>
                        </div>
                        <div className="flex-1 overflow-y-auto space-y-3 custom-scrollbar">
                            {activeEmergencies.map((em) =>
                                !clearedCorridors[em.id] && (
                                    <div
                                        key={`alert-${em.id}`}
                                        className="p-3 rounded-xl animate-fade-in-up"
                                        style={{
                                            background: 'rgba(255,255,255,0.03)',
                                            borderLeft: '3px solid #ff3b6b',
                                            border: '1px solid rgba(255,255,255,0.06)',
                                            borderLeftColor: '#ff3b6b',
                                        }}
                                    >
                                        <p className="flex items-center gap-1.5" style={{ fontFamily: '"Space Grotesk"', fontSize: '0.65rem', fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.7)' }}>
                                            Clearance Required
                                            <span className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ background: '#ff3b6b' }} />
                                        </p>
                                        <p style={{ fontFamily: '"DM Mono"', fontSize: '0.7rem', color: 'rgba(255,255,255,0.45)', marginTop: 4 }}>
                                            <span style={{ color: 'rgba(255,255,255,0.7)' }}>{em.type || 'Emergency'}</span>
                                            {em.patientCondition ? ` — ${em.patientCondition}` : ''}
                                        </p>
                                        {em.driverName && (
                                            <p style={{ fontFamily: '"DM Mono"', fontSize: '0.65rem', color: 'rgba(255,255,255,0.25)', marginTop: 2 }}>
                                                Driver: {em.driverName}
                                            </p>
                                        )}
                                        {trafficNotifications.find(n => String(n.emergency?._id || n.emergency) === String(em._id || em.id)) && (
                                            <p style={{ fontFamily: '"DM Mono"', fontSize: '0.65rem', color: '#ffaa00', marginTop: 2 }}>
                                                Junction: {trafficNotifications.find(n => String(n.emergency?._id || n.emergency) === String(em._id || em.id))?.junctionName}
                                            </p>
                                        )}
                                    </div>
                                )
                            )}
                            {hasActive && clearedCorridors[topEmergency?.id] && (
                                <div
                                    className="p-3 rounded-xl animate-fade-in-up"
                                    style={{
                                        background: 'rgba(0,255,179,0.05)',
                                        borderLeft: '3px solid rgba(0,255,179,0.5)',
                                        border: '1px solid rgba(0,255,179,0.12)',
                                        borderLeftColor: 'rgba(0,255,179,0.5)',
                                    }}
                                >
                                    <p style={{ fontFamily: '"Space Grotesk"', fontSize: '0.65rem', fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: '#00ffb3' }}>
                                        Corridor Active
                                    </p>
                                    <p style={{ fontFamily: '"DM Mono"', fontSize: '0.7rem', color: 'rgba(0,255,179,0.5)', marginTop: 3, fontStyle: 'italic' }}>
                                        Intersections synchronized.
                                    </p>
                                </div>
                            )}
                            {!hasActive && (
                                <p style={{ fontFamily: '"DM Mono"', fontSize: '0.7rem', color: 'rgba(255,255,255,0.2)', fontStyle: 'italic' }}>
                                    No system alerts
                                </p>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};
