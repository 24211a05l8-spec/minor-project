import { useState } from 'react';
import { useEmergency } from '../context/EmergencyContext';
import { useAuth } from '../context/AuthContext';
import { MapComponent } from '../components/MapComponent';
import { CountdownTimer } from '../components/CountdownTimer';
import {
    Activity, CheckCircle2, Circle, AlertTriangle,
    ShieldAlert, HeartPulse, Stethoscope, User, Hash
} from 'lucide-react';

/* ─── Shared panel style (same as Ambulance / Traffic) ─── */
const panelStyle = {
    background: 'rgba(255,255,255,0.04)',
    backdropFilter: 'blur(16px)',
    WebkitBackdropFilter: 'blur(16px)',
    border: '1px solid rgba(0,255,179,0.12)',
    borderRadius: '1.25rem',
    boxShadow: '0 8px 32px rgba(0,0,0,0.5), 0 0 1px rgba(0,255,179,0.2)',
};

/* ─── Section header text style ─── */
const sectionHeaderStyle = {
    fontSize: '0.6rem',
    fontFamily: '"Space Grotesk", sans-serif',
    fontWeight: 700,
    letterSpacing: '0.25em',
    textTransform: 'uppercase',
    color: 'rgba(255,255,255,0.3)',
    borderBottom: '1px solid rgba(255,255,255,0.05)',
    paddingBottom: '0.625rem',
    marginBottom: '1.1rem',
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
};

const HOSPITALS = [
    { id: 'HOSP-001', name: 'City General Hospital',   location: { lat: 20.6000, lng: 78.9600 } },
    { id: 'HOSP-002', name: 'Downtown Medical Center', location: { lat: 20.5800, lng: 78.9700 } },
];

export const HospitalDashboard = () => {
    const { user }  = useAuth();
    const { activeEmergencies, hospitalAlerts } = useEmergency();

    const incomingEmergencies = hospitalAlerts.length > 0
        ? hospitalAlerts.map(alert => ({
            id: alert._id,
            type: alert.emergency?.type || 'General',
            priority: alert.emergency?.priority || 'High',
            patientCondition: alert.emergency?.patientCondition || alert.emergency?.patientDetails?.condition || 'Critical',
            driverName: alert.emergency?.driverName || 'Unit',
            status: 'active',
            startedAt: alert.createdAt,
            location: alert.emergency?.location || null,
            destination: alert.emergency?.destination || null,
        }))
        : activeEmergencies;

    const [prepItems, setPrepItems] = useState([
        { id: 'icu',   label: 'ICU / Trauma Bay Ready',     completed: false },
        { id: 'doc',   label: 'Surgeon / Specialist Assigned', completed: false },
        { id: 'blood', label: 'Blood Bank Notified',         completed: false },
        { id: 'sec',   label: 'Security Cleared Entrance',   completed: false },
    ]);

    const togglePrep = (id) => {
        setPrepItems(items =>
            items.map(item => item.id === id ? { ...item, completed: !item.completed } : item)
        );
    };

    const hasIncoming  = incomingEmergencies.length > 0;
    const topEmergency = incomingEmergencies[0];
    const mapCenter    = { lat: 17.3850, lng: 78.4867 };

    const inboundMarkers = incomingEmergencies
        .filter(em => em.id !== topEmergency?.id)
        .map(em => ({
            id: `ambulance-${em.id}`,
            position: em.location,
            title: `Incoming Ambulance: ${em.type}`,
        }));

    /* Condition → color mapping */
    const conditionColor = {
        Critical: '#ff3b6b',
        Unstable: '#ffaa00',
        Stable:   '#00ffb3',
    }[topEmergency?.patientCondition] || '#ffaa00';

    return (
        <div className="flex flex-col h-full gap-5">

            {/* ── Page header ── */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                <div>
                    <h2
                        className="font-bold tracking-tight"
                        style={{ fontFamily: '"Space Grotesk", sans-serif', fontSize: '1.5rem', color: 'rgba(255,255,255,0.92)' }}
                    >
                        Hospital ER Dashboard
                    </h2>
                    <p style={{ fontFamily: '"DM Mono", monospace', fontSize: '0.7rem', color: 'rgba(255,255,255,0.35)', marginTop: 2 }}>
                        INCOMING PATIENT &amp; RESOURCE TRACKING
                    </p>
                </div>

                {/* Status badge */}
                <div
                    className={`flex items-center gap-2.5 px-4 py-2.5 rounded-xl transition-all ${hasIncoming ? 'animate-pulse' : ''}`}
                    style={hasIncoming ? {
                        background: 'rgba(255,59,107,0.1)',
                        border: '1px solid rgba(255,59,107,0.35)',
                        boxShadow: '0 0 15px rgba(255,59,107,0.15)',
                    } : {
                        background: 'rgba(0,255,179,0.06)',
                        border: '1px solid rgba(0,255,179,0.2)',
                    }}
                >
                    {hasIncoming && (
                        <div className="relative w-2 h-2">
                            <div className="absolute inset-0 rounded-full animate-ping" style={{ background: 'rgba(255,59,107,0.5)' }} />
                            <div className="w-2 h-2 rounded-full" style={{ background: '#ff3b6b' }} />
                        </div>
                    )}
                    <Activity className="w-4 h-4" style={{ color: hasIncoming ? '#ff3b6b' : '#00ffb3' }} />
                    <span style={{
                        fontFamily: '"Space Grotesk"', fontSize: '0.75rem', fontWeight: 700,
                        letterSpacing: '0.08em', textTransform: 'uppercase',
                        color: hasIncoming ? '#ff3b6b' : '#00ffb3',
                    }}>
                        {hasIncoming ? `${incomingEmergencies.length} Incoming Code Red` : 'System Standby'}
                    </span>
                </div>
            </div>

            {/* ── Main grid ── */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 flex-1 min-h-0">

                {/* ── Left: Incoming Details ── */}
                <div className="flex flex-col gap-4">
                    {hasIncoming ? (
                        <>
                            {/* Active case card */}
                            <div className="p-5" style={panelStyle}>
                                <div style={sectionHeaderStyle}>
                                    <ShieldAlert className="w-3.5 h-3.5" style={{ color: '#ff3b6b' }} />
                                    Active Case
                                </div>

                                <div className="flex flex-col gap-3">
                                    {/* Type / Priority */}
                                    <div
                                        className="p-3.5 rounded-xl"
                                        style={{ background: 'rgba(255,59,107,0.06)', border: '1px solid rgba(255,59,107,0.15)' }}
                                    >
                                        <p style={{ fontSize: '0.55rem', fontFamily: '"Space Grotesk"', fontWeight: 700, letterSpacing: '0.2em', textTransform: 'uppercase', color: '#ff3b6b', marginBottom: 6 }}>
                                            Type / Priority
                                        </p>
                                        <div className="flex items-center justify-between">
                                            <span style={{ fontFamily: '"Space Grotesk"', fontWeight: 700, fontSize: '1.1rem', color: 'rgba(255,255,255,0.9)' }}>
                                                {topEmergency.type || 'General'}
                                            </span>
                                            <span
                                                className="px-2.5 py-1 rounded-lg"
                                                style={{
                                                    fontFamily: '"Space Grotesk"',
                                                    fontSize: '0.6rem',
                                                    fontWeight: 700,
                                                    letterSpacing: '0.1em',
                                                    textTransform: 'uppercase',
                                                    background: 'rgba(255,59,107,0.2)',
                                                    color: '#ff3b6b',
                                                    border: '1px solid rgba(255,59,107,0.35)',
                                                }}
                                            >
                                                {topEmergency.priority || 'Critical'}
                                            </span>
                                        </div>
                                    </div>

                                    {/* Condition */}
                                    <div
                                        className="p-3.5 rounded-xl"
                                        style={{ background: `${conditionColor}0d`, border: `1px solid ${conditionColor}25` }}
                                    >
                                        <p style={{ fontSize: '0.55rem', fontFamily: '"Space Grotesk"', fontWeight: 700, letterSpacing: '0.2em', textTransform: 'uppercase', color: conditionColor, marginBottom: 6 }}>
                                            Condition
                                        </p>
                                        <p className="flex items-center gap-2" style={{ fontFamily: '"DM Mono", monospace', fontWeight: 500, fontSize: '0.875rem', color: conditionColor }}>
                                            <HeartPulse className="w-4 h-4" />
                                            {topEmergency.patientCondition || 'In-Transit'}
                                        </p>
                                    </div>

                                    {/* Ambulance unit */}
                                    <div
                                        className="p-3.5 rounded-xl"
                                        style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)' }}
                                    >
                                        <p style={{ fontSize: '0.55rem', fontFamily: '"Space Grotesk"', fontWeight: 700, letterSpacing: '0.2em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.3)', marginBottom: 6 }}>
                                            Ambulance Unit
                                        </p>
                                        <p className="flex items-center gap-2" style={{ fontFamily: '"DM Mono", monospace', fontSize: '0.8rem', color: 'rgba(255,255,255,0.75)' }}>
                                            <User className="w-3.5 h-3.5" style={{ color: '#00ffb3' }} />
                                            Driver: {topEmergency.driverName || 'Unit-72'}
                                        </p>
                                        <p className="flex items-center gap-2 mt-1" style={{ fontFamily: '"DM Mono", monospace', fontSize: '0.65rem', color: 'rgba(255,255,255,0.25)' }}>
                                            <Hash className="w-3 h-3" />
                                            ID: {String(topEmergency.id || '').slice(-6).toUpperCase() || 'ACTIVE'}
                                        </p>
                                    </div>
                                </div>
                            </div>

                            {/* Countdown timer */}
                            <CountdownTimer initialMinutes={12} />
                        </>
                    ) : (
                        /* Standby empty state */
                        <div
                            className="p-8 flex-1 flex flex-col items-center justify-center text-center"
                            style={panelStyle}
                        >
                            <div
                                className="w-14 h-14 rounded-full flex items-center justify-center mb-4"
                                style={{ background: 'rgba(0,255,179,0.06)', border: '1px solid rgba(0,255,179,0.12)' }}
                            >
                                <Activity className="w-6 h-6" style={{ color: 'rgba(0,255,179,0.3)' }} />
                            </div>
                            <h3 style={{ fontFamily: '"Space Grotesk"', fontWeight: 700, fontSize: '1rem', color: 'rgba(255,255,255,0.4)' }}>
                                ER Is Clear
                            </h3>
                            <p style={{ fontFamily: '"DM Mono"', fontSize: '0.7rem', color: 'rgba(255,255,255,0.2)', marginTop: 8, maxWidth: 140, lineHeight: 1.6 }}>
                                Waiting for emergency dispatch signals.
                            </p>
                        </div>
                    )}
                </div>

                {/* ── Center: Map ── */}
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
                                markers={inboundMarkers}
                            />
                        </div>
                    </div>
                </div>

                {/* ── Right: Checklist + Alerts ── */}
                <div className="flex flex-col gap-4">

                    {/* ── Preparation Checklist ── */}
                    <div className="p-5 flex-1 overflow-y-auto custom-scrollbar" style={{ ...panelStyle, maxHeight: '50%' }}>
                        <div style={sectionHeaderStyle}>
                            <Stethoscope className="w-3.5 h-3.5" style={{ color: '#00ffb3' }} />
                            Unit Preparation
                        </div>

                        <div className="flex flex-col gap-2.5">
                            {prepItems.map(item => (
                                <button
                                    key={item.id}
                                    onClick={() => togglePrep(item.id)}
                                    className="w-full text-left flex items-center gap-3 rounded-xl transition-all duration-200"
                                    style={{
                                        padding: '0.75rem 1rem',
                                        background: item.completed
                                            ? 'rgba(0,255,179,0.08)'
                                            : 'rgba(255,255,255,0.04)',
                                        border: item.completed
                                            ? '1px solid rgba(0,255,179,0.25)'
                                            : '1px solid rgba(255,255,255,0.07)',
                                        boxShadow: item.completed
                                            ? '0 0 10px rgba(0,255,179,0.05)'
                                            : 'none',
                                        cursor: 'pointer',
                                    }}
                                    onMouseEnter={e => {
                                        if (!item.completed)
                                            e.currentTarget.style.background = 'rgba(255,255,255,0.07)';
                                    }}
                                    onMouseLeave={e => {
                                        if (!item.completed)
                                            e.currentTarget.style.background = 'rgba(255,255,255,0.04)';
                                    }}
                                >
                                    {item.completed ? (
                                        <CheckCircle2
                                            className="flex-shrink-0 w-4.5 h-4.5"
                                            style={{ color: '#00ffb3', width: 18, height: 18 }}
                                        />
                                    ) : (
                                        <Circle
                                            className="flex-shrink-0"
                                            style={{ color: 'rgba(255,255,255,0.2)', width: 18, height: 18 }}
                                        />
                                    )}
                                    <span
                                        style={{
                                            fontFamily: '"Space Grotesk", sans-serif',
                                            fontSize: '0.78rem',
                                            fontWeight: 600,
                                            color: item.completed
                                                ? 'rgba(0,255,179,0.6)'
                                                : 'rgba(255,255,255,0.7)',
                                            textDecoration: item.completed ? 'line-through' : 'none',
                                            textDecorationColor: 'rgba(0,255,179,0.4)',
                                        }}
                                    >
                                        {item.label}
                                    </span>
                                </button>
                            ))}
                        </div>

                        {/* Progress bar */}
                        {prepItems.some(i => i.completed) && (
                            <div className="mt-4">
                                <div className="flex justify-between mb-1.5">
                                    <span style={{ fontFamily: '"DM Mono"', fontSize: '0.6rem', color: 'rgba(255,255,255,0.3)' }}>
                                        PREP PROGRESS
                                    </span>
                                    <span style={{ fontFamily: '"DM Mono"', fontSize: '0.6rem', color: '#00ffb3' }}>
                                        {prepItems.filter(i => i.completed).length}/{prepItems.length}
                                    </span>
                                </div>
                                <div className="w-full rounded-full overflow-hidden" style={{ height: 3, background: 'rgba(255,255,255,0.06)' }}>
                                    <div
                                        className="h-full rounded-full transition-all duration-500"
                                        style={{
                                            width: `${(prepItems.filter(i => i.completed).length / prepItems.length) * 100}%`,
                                            background: 'linear-gradient(90deg, rgba(0,255,179,0.6), #00ffb3)',
                                            boxShadow: '0 0 8px rgba(0,255,179,0.4)',
                                        }}
                                    />
                                </div>
                            </div>
                        )}
                    </div>

                    {/* ── Critical Alerts ── */}
                    <div className="p-5 flex-1 flex flex-col overflow-hidden" style={{ ...panelStyle, maxHeight: '50%' }}>
                        <div style={sectionHeaderStyle}>
                            <AlertTriangle className="w-3.5 h-3.5" style={{ color: '#ffaa00' }} />
                            Critical Alerts
                        </div>

                        <div className="flex-1 overflow-y-auto space-y-3 custom-scrollbar">
                            {!hasIncoming ? (
                                <p style={{ fontFamily: '"DM Mono"', fontSize: '0.7rem', color: 'rgba(255,255,255,0.2)', fontStyle: 'italic' }}>
                                    No active ER alerts
                                </p>
                            ) : (
                                <>
                                    <div
                                        className="p-3 rounded-xl animate-fade-in-up"
                                        style={{
                                            background: 'rgba(255,59,107,0.07)',
                                            borderLeft: '3px solid #ff3b6b',
                                            border: '1px solid rgba(255,59,107,0.15)',
                                            borderLeftColor: '#ff3b6b',
                                        }}
                                    >
                                        <p style={{ fontFamily: '"Space Grotesk"', fontSize: '0.65rem', fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase', color: '#ff3b6b' }}>
                                            Priority 1 Trauma
                                        </p>
                                        <p style={{ fontFamily: '"DM Mono"', fontSize: '0.7rem', color: 'rgba(255,255,255,0.45)', marginTop: 5, lineHeight: 1.5 }}>
                                            Estimated arrival in{' '}
                                            <span style={{ color: '#fff', fontWeight: 600, textDecoration: 'underline', textDecorationColor: 'rgba(255,59,107,0.5)' }}>
                                                12 minutes
                                            </span>.
                                        </p>
                                    </div>

                                    <div
                                        className="p-3 rounded-xl animate-fade-in-up"
                                        style={{
                                            background: 'rgba(255,170,0,0.06)',
                                            borderLeft: '3px solid #ffaa00',
                                            border: '1px solid rgba(255,170,0,0.15)',
                                            borderLeftColor: '#ffaa00',
                                        }}
                                    >
                                        <p style={{ fontFamily: '"Space Grotesk"', fontSize: '0.65rem', fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase', color: '#ffaa00' }}>
                                            Unit Tracker
                                        </p>
                                        <p style={{ fontFamily: '"DM Mono"', fontSize: '0.7rem', color: 'rgba(255,255,255,0.4)', marginTop: 5 }}>
                                            Ambulance crossing{' '}
                                            <span style={{ color: 'rgba(255,255,255,0.75)', fontStyle: 'italic' }}>
                                                Sector 4
                                            </span>.
                                        </p>
                                    </div>
                                </>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};
