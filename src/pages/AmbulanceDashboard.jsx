import { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { MapComponent } from '../components/MapComponent';
import { useEmergency } from '../context/EmergencyContext';
import { Timeline } from '../components/Timeline';
import { CountdownTimer } from '../components/CountdownTimer';
import { Activity, Gauge, MapPin, User, AlertTriangle, Play, Square, FastForward, Radio } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

// Real-world Hyderabad Fallbacks
const FALLBACK_HOSPITALS = [
    { id: 'HOSP-HYD-001', name: 'Apollo Hospitals, Jubilee Hills',      location: { lat: 17.4168, lng: 78.4111 } },
    { id: 'HOSP-HYD-002', name: 'Yashoda Hospitals, Somajiguda',        location: { lat: 17.4244, lng: 78.4552 } },
    { id: 'HOSP-HYD-003', name: 'NIMS (Government General Hospital)',   location: { lat: 17.4216, lng: 78.4526 } },
    { id: 'HOSP-HYD-004', name: 'Care Hospitals, Banjara Hills',        location: { lat: 17.4144, lng: 78.4418 } },
    { id: 'HOSP-HYD-005', name: 'Continental Hospitals, Gachibowli',   location: { lat: 17.4150, lng: 78.3360 } },
    { id: 'HOSP-HYD-006', name: 'KIMS Hospitals, Secunderabad',         location: { lat: 17.4420, lng: 78.4830 } },
];

const OVERPASS_MIRRORS = [
    'https://overpass-api.de/api/interpreter',
    'https://overpass.kumi.systems/api/interpreter',
    'https://maps.mail.ru/osm/tools/overpass/api/interpreter',
];

const calculateDistance = (lat1, lon1, lat2, lon2) => {
    const R = 6371;
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a =
        Math.sin(dLat/2) * Math.sin(dLat/2) +
        Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
        Math.sin(dLon/2) * Math.sin(dLon/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return (R * c).toFixed(1);
};

const EMERGENCY_TYPES = [
    { id: 'Trauma',       label: 'Trauma',       priority: 'HIGH',   color: '#ff3b6b' },
    { id: 'Heart Attack', label: 'Heart Attack',  priority: 'HIGH',   color: '#ff3b6b' },
    { id: 'Stroke',       label: 'Stroke',        priority: 'HIGH',   color: '#ffaa00' },
    { id: 'Accident',     label: 'Accident',      priority: 'MEDIUM', color: '#ffaa00' },
];

/* ── Shared panel style ─── */
const panelStyle = {
    background: 'rgba(255,255,255,0.04)',
    backdropFilter: 'blur(16px)',
    WebkitBackdropFilter: 'blur(16px)',
    border: '1px solid rgba(0,255,179,0.12)',
    borderRadius: '1.25rem',
    boxShadow: '0 8px 32px rgba(0,0,0,0.5), 0 0 1px rgba(0,255,179,0.2)',
};

const labelStyle = {
    fontSize: '0.6rem',
    fontFamily: '"Space Grotesk", sans-serif',
    fontWeight: 700,
    letterSpacing: '0.2em',
    textTransform: 'uppercase',
    color: 'rgba(255,255,255,0.3)',
    display: 'block',
    marginBottom: '0.375rem',
};

const selectStyle = {
    background: '#0d1525',
    border: '1px solid rgba(0,255,179,0.18)',
    color: 'rgba(255,255,255,0.85)',
    borderRadius: '0.75rem',
    padding: '0.625rem 0.875rem',
    width: '100%',
    fontSize: '0.8rem',
    fontFamily: '"DM Mono", monospace',
    outline: 'none',
    colorScheme: 'dark',
    cursor: 'pointer',
};

/* ── Stat row item ─── */
const StatRow = ({ icon: Icon, iconColor, label, value, unit }) => (
    <div className="flex items-center gap-3">
        <div
            className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"
            style={{ background: `${iconColor}15`, border: `1px solid ${iconColor}30` }}
        >
            <Icon className="w-4 h-4" style={{ color: iconColor }} />
        </div>
        <div className="flex flex-col min-w-0">
            <span style={{ fontSize: '0.55rem', fontFamily: '"Space Grotesk"', letterSpacing: '0.2em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.3)' }}>
                {label}
            </span>
            <span style={{ fontFamily: '"DM Mono", monospace', color: '#00ffb3', fontSize: '0.875rem', fontWeight: 500 }}>
                {value}{unit && <span style={{ fontSize: '0.625rem', color: 'rgba(255,255,255,0.3)', marginLeft: 3 }}>{unit}</span>}
            </span>
        </div>
    </div>
);

export const AmbulanceDashboard = () => {
    const { currentEmergency, startEmergency, completeEmergency, updateLocation } = useEmergency();
    const { user } = useAuth();

    const [hospitals, setHospitals]               = useState([]);
    const [selectedHospital, setSelectedHospital] = useState('');
    const [selectedType, setSelectedType]         = useState(EMERGENCY_TYPES[0].id);
    const [selectedCondition, setSelectedCondition] = useState('Critical');
    const [hospitalFetchStatus, setHospitalFetchStatus] = useState('searching');

    const [currentLocation, setCurrentLocation] = useState({ lat: 17.3850, lng: 78.4867 });
    const [routeDetails, setRouteDetails]        = useState(null);
    const [calculatedPath, setCalculatedPath]    = useState([]);

    const [speed, setSpeed]           = useState(0);
    const [etaMinutes, setEtaMinutes] = useState(15);
    const [notifications, setNotifications] = useState([]);
    const [pathIndex, setPathIndex]   = useState(0);

    const [timelineItems, setTimelineItems] = useState([
        { title: 'Emergency Started',       description: 'Patient En-Route',   completed: false },
        { title: 'Junctions Cleared',       description: 'Navigating Traffic', completed: false },
        { title: 'Approaching Destination', description: 'Under 2km',          completed: false },
        { title: 'Hospital Arrival',        description: 'ER Handover',        completed: false },
    ]);

    const addNotification = (msg) => {
        setNotifications(prev =>
            [{ id: Date.now(), time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }), text: msg }, ...prev].slice(0, 5)
        );
    };

    const hospitalCache = useRef(new Map());

    /* ── Hospital fetch logic (preserved) ─── */
    useEffect(() => {
        const fetchHospitalsRecursive = async (lat, lng, radius = 30000) => {
            const cacheKey = `${lat.toFixed(3)},${lng.toFixed(3)}-${radius}`;
            if (hospitalCache.current.has(cacheKey)) {
                const cached = hospitalCache.current.get(cacheKey);
                setHospitals(cached);
                setSelectedHospital(cached[0]?.id || '');
                setHospitalFetchStatus('done');
                return;
            }

            setHospitalFetchStatus('searching');
            const overpassQuery = `[out:json][timeout:20];(node["amenity"~"hospital|clinic|doctors"](around:${radius},${lat},${lng});way["amenity"~"hospital|clinic"](around:${radius},${lat},${lng});node["healthcare"~"hospital|clinic"](around:${radius},${lat},${lng}););out center;`;

            const fetchWithProxy = async (url) => {
                const proxyUrl = `https://api.allorigins.win/get?url=${encodeURIComponent(url)}`;
                const response = await axios.get(proxyUrl, { params: { _: Date.now() } });
                const data = JSON.parse(response.data.contents);
                return data?.elements || [];
            };

            const fetchFromNominatim = async (lat, lng) => {
                const nomUrl = `https://nominatim.openstreetmap.org/search?format=json&q=hospital+near+${lat},${lng}&limit=30`;
                const res = await axios.get(nomUrl);
                return res.data.map((h, i) => ({
                    id: `nom-${i}`,
                    name: h.display_name.split(',')[0],
                    location: { lat: parseFloat(h.lat), lng: parseFloat(h.lon) },
                    distance: calculateDistance(lat, lng, parseFloat(h.lat), parseFloat(h.lon))
                }));
            };

            try {
                let elements = [];
                try {
                    elements = await Promise.any(OVERPASS_MIRRORS.slice(0, 2).map(m => fetchWithProxy(m)));
                } catch (e) {
                    const nomResults = await fetchFromNominatim(lat, lng);
                    if (nomResults.length > 0) {
                        setHospitals(nomResults);
                        setSelectedHospital(nomResults[0].id);
                        setHospitalFetchStatus('done');
                        hospitalCache.current.set(cacheKey, nomResults);
                        return;
                    }
                    throw e;
                }

                const fetchedHospitals = elements.map((el, i) => ({
                    id: `osm-${el.id || i}`,
                    name: el.tags?.name || (el.tags?.amenity === 'clinic' ? 'Local Clinic' : 'Medical Center'),
                    location: { lat: el.lat || el.center?.lat, lng: el.lon || el.center?.lon },
                    distance: calculateDistance(lat, lng, el.lat || el.center?.lat, el.lon || el.center?.lon)
                })).filter(h => h.location.lat && h.location.lng);

                if (fetchedHospitals.length > 0) {
                    const sorted = fetchedHospitals.sort((a, b) => parseFloat(a.distance) - parseFloat(b.distance));
                    setHospitals(sorted);
                    setSelectedHospital(sorted[0].id);
                    setHospitalFetchStatus('done');
                    hospitalCache.current.set(cacheKey, sorted);
                } else if (radius < 80000) {
                    fetchHospitalsRecursive(lat, lng, radius + 20000);
                } else {
                    throw new Error('No facilities');
                }
            } catch (err) {
                const enrichedFallbacks = FALLBACK_HOSPITALS.map(h => ({
                    ...h, distance: calculateDistance(lat, lng, h.location.lat, h.location.lng)
                })).sort((a, b) => parseFloat(a.distance) - parseFloat(b.distance));
                setHospitals(enrichedFallbacks);
                setSelectedHospital(enrichedFallbacks[0].id);
                setHospitalFetchStatus('fallback');
            }
        };

        const detectLocation = async () => {
            if (navigator.geolocation) {
                navigator.geolocation.getCurrentPosition(
                    (position) => {
                        const loc = { lat: position.coords.latitude, lng: position.coords.longitude };
                        setCurrentLocation(loc);
                        fetchHospitalsRecursive(loc.lat, loc.lng);
                    },
                    async () => {
                        try {
                            const res = await axios.get('https://ipapi.co/json/');
                            const loc = { lat: res.data.latitude, lng: res.data.longitude };
                            setCurrentLocation(loc);
                            fetchHospitalsRecursive(loc.lat, loc.lng);
                        } catch {
                            const dummyLoc = { lat: 20.6000, lng: 78.9600 };
                            setCurrentLocation(dummyLoc);
                            fetchHospitalsRecursive(dummyLoc.lat, dummyLoc.lng);
                        }
                    },
                    { enableHighAccuracy: true, timeout: 12000, maximumAge: 0 }
                );
            }
        };

        if (currentEmergency?.location) {
            setCurrentLocation(currentEmergency.location);
            fetchHospitalsRecursive(currentEmergency.location.lat, currentEmergency.location.lng);
        } else {
            detectLocation();
        }
    }, [currentEmergency?.id]);

    /* ── Vehicle movement along path (preserved) ─── */
    useEffect(() => {
        let interval;
        if (currentEmergency && calculatedPath.length > 0 && pathIndex < calculatedPath.length) {
            if (pathIndex === 0) {
                setTimelineItems(items => items.map((it, i) => i === 0 ? { ...it, completed: true } : it));
            }
            interval = setInterval(() => {
                if (!calculatedPath || pathIndex >= calculatedPath.length) { clearInterval(interval); return; }
                const nextPoint = calculatedPath[pathIndex];
                if (!nextPoint || nextPoint.length < 2) return;

                const newLoc = { lat: nextPoint[0], lng: nextPoint[1] };
                setCurrentLocation(newLoc);
                updateLocation(currentEmergency.id, newLoc).catch(console.error);

                const step = Math.max(1, Math.ceil(calculatedPath.length / 40));
                const nextIndex = pathIndex + step;
                setPathIndex(nextIndex);
                setSpeed(Math.floor(70 + Math.random() * 20));

                const progress = pathIndex / calculatedPath.length;
                if (progress > 0.3 && progress < 0.4) {
                    setTimelineItems(items => items.map((it, i) => i === 1 ? { ...it, completed: true } : it));
                }
                if (progress > 0.7 && progress < 0.8) {
                    setTimelineItems(items => items.map((it, i) => i === 2 ? { ...it, completed: true } : it));
                }
                if (progress >= 1 || nextIndex >= calculatedPath.length) {
                    setTimelineItems(items => items.map((it, i) => i === 3 ? { ...it, completed: true } : it));
                    setSpeed(0);
                    handleComplete();
                }
            }, 1000);
        } else if (!currentEmergency) {
            setSpeed(0);
        }
        return () => clearInterval(interval);
    }, [currentEmergency, calculatedPath, pathIndex, updateLocation]);

    const handleStart = () => {
        if (currentLocation) {
            const selectedTypeObj = EMERGENCY_TYPES.find(t => t.id === selectedType);
            const destinationLoc  = selectedHospitalData?.location || FALLBACK_HOSPITALS[0].location;
            const hospitalName    = selectedHospitalData?.name || 'Unknown Hospital';

            startEmergency(
                selectedHospital, currentLocation, destinationLoc,
                selectedTypeObj.label, selectedTypeObj.priority,
                selectedCondition, 15, hospitalName, calculatedPath
            );

            if (routeDetails?.duration) {
                const mins = parseInt(routeDetails.duration.replace(/\D/g, '')) || 15;
                setEtaMinutes(Math.floor(mins / 5));
            } else {
                setEtaMinutes(3);
            }

            addNotification(`Mission started → ${hospitals.find(h => h.id === selectedHospital)?.name || 'Hospital'}`);
            addNotification('Vehicle routing along optimal path.');
        }
    };

    const handleComplete = () => {
        if (currentEmergency) {
            completeEmergency(currentEmergency.id);
            setRouteDetails(null);
            setCalculatedPath([]);
            setPathIndex(0);
            setTimelineItems(items => items.map((it, i) => i === 0 ? it : { ...it, completed: false }));
            addNotification('Mission ended. Arrived at hospital.');
        }
    };

    const selectedHospitalData = hospitals.find(h => h.id === selectedHospital);
    const typeObj = EMERGENCY_TYPES.find(t => t.id === selectedType);

    return (
        <div className="flex flex-col h-full gap-5">

            {/* ── Page header ── */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                <div>
                    <h2
                        className="font-bold tracking-tight"
                        style={{ fontFamily: '"Space Grotesk", sans-serif', fontSize: '1.5rem', color: 'rgba(255,255,255,0.92)' }}
                    >
                        Ambulance Terminal
                    </h2>
                    <p style={{ fontFamily: '"DM Mono", monospace', fontSize: '0.7rem', color: 'rgba(255,255,255,0.35)', marginTop: 2 }}>
                        REAL-TIME DISPATCH &amp; ROUTING CONTROL
                    </p>
                </div>

                {currentEmergency && (
                    <div
                        className="flex items-center gap-2 px-4 py-2 rounded-xl animate-pulse"
                        style={{
                            background: 'rgba(255,59,107,0.1)',
                            border: '1px solid rgba(255,59,107,0.35)',
                            boxShadow: '0 0 15px rgba(255,59,107,0.15)',
                        }}
                    >
                        <div className="relative w-2 h-2">
                            <div className="absolute inset-0 rounded-full animate-ping" style={{ background: 'rgba(255,59,107,0.5)' }} />
                            <div className="w-2 h-2 rounded-full" style={{ background: '#ff3b6b' }} />
                        </div>
                        <span style={{ fontFamily: '"Space Grotesk"', fontSize: '0.7rem', fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase', color: '#ff3b6b' }}>
                            Emergency Active
                        </span>
                    </div>
                )}
            </div>

            {/* ── Main grid ── */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 flex-1 min-h-0">

                {/* ── Left: Controls ── */}
                <div className="flex flex-col gap-4">

                    {/* Mission setup panel */}
                    <div className="p-5 flex flex-col gap-4" style={panelStyle}>
                        <div className="flex items-center justify-between" style={{ borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '0.625rem' }}>
                            <span style={{ fontSize: '0.6rem', fontFamily: '"Space Grotesk"', fontWeight: 700, letterSpacing: '0.25em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.3)' }}>
                                Mission Setup
                            </span>
                            <button
                                onClick={() => window.location.reload()}
                                className="flex items-center gap-1 transition-colors"
                                style={{ fontSize: '0.6rem', fontFamily: '"Space Grotesk"', fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: '#00ffb3' }}
                            >
                                <FastForward className="w-3 h-3 rotate-90" /> Reset
                            </button>
                        </div>

                        {!currentEmergency && (
                            <div className="flex items-center gap-2" style={{ borderBottom: '1px solid rgba(255,255,255,0.04)', paddingBottom: '0.5rem' }}>
                                <MapPin className="w-3 h-3" style={{ color: '#00ffb3' }} />
                                <span style={{ fontSize: '0.6rem', fontFamily: '"DM Mono"', color: 'rgba(255,255,255,0.3)', letterSpacing: '0.05em' }}>
                                    AUTO DETECTION ACTIVE
                                </span>
                            </div>
                        )}

                        {/* Target Hospital */}
                        <div>
                            <label style={labelStyle}>Target Hospital</label>
                            <select
                                style={selectStyle}
                                value={selectedHospital}
                                onChange={(e) => setSelectedHospital(e.target.value)}
                                disabled={currentEmergency !== null || hospitals.length === 0}
                            >
                                {hospitals.length === 0
                                    ? <option>Searching nearby hospitals...</option>
                                    : hospitals.map(h => (
                                        <option key={h.id} value={h.id}>{h.name} ({h.distance} km)</option>
                                    ))
                                }
                            </select>
                            {hospitalFetchStatus === 'searching' && hospitals.length === 0 && (
                                <p className="mt-1 flex items-center gap-1.5" style={{ fontSize: '0.6rem', fontFamily: '"DM Mono"', color: '#ffaa00' }}>
                                    <span className="inline-block w-1.5 h-1.5 rounded-full animate-pulse" style={{ background: '#ffaa00' }} />
                                    Scanning via OpenStreetMap...
                                </p>
                            )}
                            {hospitalFetchStatus === 'fallback' && (
                                <p style={{ fontSize: '0.6rem', fontFamily: '"DM Mono"', color: '#ffaa00', marginTop: 3 }}>⚠ Using backup network</p>
                            )}
                            {hospitalFetchStatus === 'done' && hospitals.length > 0 && (
                                <p style={{ fontSize: '0.6rem', fontFamily: '"DM Mono"', color: '#00ffb3', marginTop: 3 }}>✓ {hospitals.length} found</p>
                            )}
                        </div>

                        {/* Emergency Type */}
                        <div>
                            <label style={labelStyle}>Emergency Type</label>
                            <div className="flex gap-2">
                                <select
                                    style={{ ...selectStyle, flex: 1 }}
                                    value={selectedType}
                                    onChange={(e) => setSelectedType(e.target.value)}
                                    disabled={currentEmergency !== null}
                                >
                                    {EMERGENCY_TYPES.map(t => <option key={t.id} value={t.id}>{t.label}</option>)}
                                </select>
                                <div
                                    className="flex items-center justify-center px-2.5 rounded-xl text-xs font-bold flex-shrink-0"
                                    style={{
                                        fontFamily: '"Space Grotesk"',
                                        fontSize: '0.55rem',
                                        letterSpacing: '0.1em',
                                        textTransform: 'uppercase',
                                        background: `${typeObj?.color}20`,
                                        border: `1px solid ${typeObj?.color}50`,
                                        color: typeObj?.color,
                                        minWidth: '3.5rem',
                                        textAlign: 'center',
                                    }}
                                >
                                    {typeObj?.priority}
                                </div>
                            </div>
                        </div>

                        {/* Patient Condition */}
                        <div>
                            <label style={labelStyle}>Patient Condition</label>
                            <select
                                style={selectStyle}
                                value={selectedCondition}
                                onChange={(e) => setSelectedCondition(e.target.value)}
                                disabled={currentEmergency !== null}
                            >
                                <option value="Critical">Critical</option>
                                <option value="Stable">Stable</option>
                                <option value="Unstable">Unstable</option>
                            </select>
                        </div>

                        {/* Action button */}
                        {!currentEmergency ? (
                            <button
                                id="dispatch-execute-btn"
                                onClick={handleStart}
                                disabled={!currentLocation || !selectedHospital}
                                className="w-full flex items-center justify-center gap-2 py-4 rounded-xl font-bold disabled:opacity-40 disabled:cursor-not-allowed transition-all duration-200"
                                style={{
                                    fontFamily: '"Space Grotesk", sans-serif',
                                    fontSize: '0.8rem',
                                    letterSpacing: '0.1em',
                                    textTransform: 'uppercase',
                                    background: '#00ffb3',
                                    color: '#080c10',
                                    boxShadow: '0 0 20px rgba(0,255,179,0.3), 0 4px 12px rgba(0,0,0,0.4)',
                                    animation: 'btn-pulse 3s ease-in-out infinite',
                                    border: '1px solid rgba(0,255,179,0.5)',
                                }}
                            >
                                <Play className="w-4 h-4 fill-current" />
                                Dispatch &amp; Execute
                            </button>
                        ) : (
                            <button
                                onClick={handleComplete}
                                className="w-full flex items-center justify-center gap-2 py-4 rounded-xl font-bold transition-all duration-200"
                                style={{
                                    fontFamily: '"Space Grotesk", sans-serif',
                                    fontSize: '0.8rem',
                                    letterSpacing: '0.1em',
                                    textTransform: 'uppercase',
                                    background: 'rgba(255,59,107,0.12)',
                                    color: '#ff3b6b',
                                    border: '1px solid rgba(255,59,107,0.3)',
                                }}
                            >
                                <Square className="w-4 h-4 fill-current" />
                                End Mission
                            </button>
                        )}
                    </div>

                    {/* Unit status panel */}
                    <div className="p-5 flex flex-col gap-4 flex-1" style={panelStyle}>
                        <span style={{ fontSize: '0.6rem', fontFamily: '"Space Grotesk"', fontWeight: 700, letterSpacing: '0.25em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.3)', borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '0.625rem' }}>
                            Unit Status
                        </span>
                        <div className="flex flex-col gap-4">
                            <StatRow icon={User}     iconColor="#00ffb3"  label="Driver"    value={user?.name || 'Local User'} />
                            <StatRow icon={Activity}  iconColor="#ff3b6b"  label="Condition" value={selectedCondition} />
                            <StatRow icon={Gauge}     iconColor="#00ffb3"  label="Speed"     value={speed} unit="KM/H" />
                            <StatRow icon={MapPin}    iconColor="#ffaa00"  label="Journey"
                                value={routeDetails ? `${routeDetails.distance} · ${routeDetails.duration}` : '---'}
                            />
                        </div>
                    </div>
                </div>

                {/* ── Center: Map + ETA ── */}
                <div className="md:col-span-2 flex flex-col gap-4">
                    {currentEmergency && (
                        <CountdownTimer
                            initialMinutes={etaMinutes}
                            onFinish={() => addNotification('ETA Countdown Reached 0.')}
                        />
                    )}

                    <div
                        className="flex-1 relative overflow-hidden"
                        style={{ ...panelStyle, padding: '4px', minHeight: '280px' }}
                    >
                        <div
                            className="h-full w-full overflow-hidden"
                            style={{ borderRadius: '1.1rem' }}
                        >
                            <MapComponent
                                origin={currentLocation}
                                destination={currentEmergency ? selectedHospitalData?.location : null}
                                showDirections={true}
                                setRouteDetails={setRouteDetails}
                                onRouteCalculated={setCalculatedPath}
                                markers={
                                    hospitals.slice(0, 30)
                                        .filter(h => h.id !== selectedHospital)
                                        .map(h => ({ id: h.id, position: h.location, title: h.name }))
                                }
                            />
                        </div>
                    </div>
                </div>

                {/* ── Right: Timeline + Alerts ── */}
                <div className="flex flex-col gap-4">
                    {/* Route progress */}
                    <div className="p-5 flex-1 overflow-y-auto custom-scrollbar" style={{ ...panelStyle, maxHeight: '50%' }}>
                        <span style={{ fontSize: '0.6rem', fontFamily: '"Space Grotesk"', fontWeight: 700, letterSpacing: '0.25em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.3)', borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '0.625rem', display: 'block', marginBottom: '1rem' }}>
                            Route Progress
                        </span>
                        <Timeline items={timelineItems} />
                    </div>

                    {/* System alerts */}
                    <div className="p-5 flex-1 flex flex-col overflow-hidden" style={{ ...panelStyle, maxHeight: '50%' }}>
                        <div className="flex items-center gap-2 mb-3" style={{ borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '0.625rem' }}>
                            <Radio className="w-3.5 h-3.5" style={{ color: '#ffaa00' }} />
                            <span style={{ fontSize: '0.6rem', fontFamily: '"Space Grotesk"', fontWeight: 700, letterSpacing: '0.25em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.3)' }}>
                                System Alerts
                            </span>
                        </div>
                        <div className="flex-1 overflow-y-auto space-y-2.5 custom-scrollbar">
                            {notifications.length === 0 && (
                                <p style={{ fontFamily: '"DM Mono"', fontSize: '0.7rem', color: 'rgba(255,255,255,0.2)', fontStyle: 'italic' }}>
                                    No active alerts...
                                </p>
                            )}
                            {notifications.map((note) => (
                                <div
                                    key={note.id}
                                    className="p-3 rounded-xl animate-fade-in-up"
                                    style={{
                                        background: 'rgba(255,255,255,0.03)',
                                        borderLeft: '3px solid rgba(0,255,179,0.4)',
                                        border: '1px solid rgba(255,255,255,0.06)',
                                        borderLeftColor: 'rgba(0,255,179,0.4)',
                                    }}
                                >
                                    <span style={{ fontFamily: '"DM Mono"', fontSize: '0.6rem', color: 'rgba(0,255,179,0.5)', display: 'block', marginBottom: 3 }}>
                                        {note.time}
                                    </span>
                                    <p style={{ fontFamily: '"DM Mono"', fontSize: '0.72rem', color: 'rgba(255,255,255,0.7)' }}>
                                        {note.text}
                                    </p>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};
