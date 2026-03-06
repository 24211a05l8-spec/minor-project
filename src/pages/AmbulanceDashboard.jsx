import { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { MapComponent } from '../components/MapComponent';
import { useEmergency } from '../context/EmergencyContext';
import { Timeline } from '../components/Timeline';
import { CountdownTimer } from '../components/CountdownTimer';
import { Activity, Gauge, MapPin, User, AlertTriangle, Play, Square, FastForward } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

// Fallback array if API fails, though we expect dynamic fetching now
const FALLBACK_HOSPITALS = [
    { id: 'HOSP-001', name: 'City General Hospital', location: { lat: 20.6000, lng: 78.9600 } },
    { id: 'HOSP-002', name: 'Downtown Medical Center', location: { lat: 20.5800, lng: 78.9700 } },
];

const EMERGENCY_TYPES = [
    { id: 'Trauma', label: 'Trauma', priority: 'High', color: 'bg-red-500' },
    { id: 'Heart Attack', label: 'Heart Attack', priority: 'High', color: 'bg-red-600' },
    { id: 'Stroke', label: 'Stroke', priority: 'High', color: 'bg-orange-500' },
    { id: 'Accident', label: 'Accident', priority: 'Medium', color: 'bg-yellow-500' },
];

export const AmbulanceDashboard = () => {
    const { currentEmergency, startEmergency, completeEmergency, updateLocation } = useEmergency();
    const { user } = useAuth();

    const [hospitals, setHospitals] = useState([]);
    const [selectedHospital, setSelectedHospital] = useState('');
    const [selectedType, setSelectedType] = useState(EMERGENCY_TYPES[0].id);
    const [selectedCondition, setSelectedCondition] = useState('Critical');

    const [currentLocation, setCurrentLocation] = useState(null);
    const [routeDetails, setRouteDetails] = useState(null);
    const [calculatedPath, setCalculatedPath] = useState([]); // Stores the full map coordinates for moving the car

    // UI State
    const [speed, setSpeed] = useState(0);
    const [etaMinutes, setEtaMinutes] = useState(15);
    const [notifications, setNotifications] = useState([]);
    const [pathIndex, setPathIndex] = useState(0);

    const [timelineItems, setTimelineItems] = useState([
        { title: 'Emergency Started', description: 'Patient En-Route', completed: false },
        { title: 'Junctions Cleared', description: 'Navigating Traffic', completed: false },
        { title: 'Approaching Destination', description: 'Under 2km', completed: false },
        { title: 'Hospital Arrival', description: 'ER Handover', completed: false },
    ]);

    const addNotification = (msg) => {
        setNotifications(prev => [{ id: Date.now(), time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }), text: msg }, ...prev].slice(0, 5));
    };

    // Initial GPS & Hospital Fetching
    useEffect(() => {
        const fetchHospitals = async (lat, lng) => {
            try {
                // Overpass QL query: recursively find nodes/ways/relations tagged with amenity=hospital within 2000m
                const query = `
                    [out:json];
                    (
                      node["amenity"="hospital"](around:2000,${lat},${lng});
                      way["amenity"="hospital"](around:2000,${lat},${lng});
                      relation["amenity"="hospital"](around:2000,${lat},${lng});
                    );
                    out center;
                `;
                const response = await axios.post('https://overpass-api.de/api/interpreter', query);

                if (response.data && response.data.elements.length > 0) {
                    const fetchedHospitals = response.data.elements.map((el, i) => ({
                        id: `osm-${el.id}`,
                        name: el.tags.name || `Local Hospital ${i + 1}`,
                        location: {
                            lat: el.lat || el.center.lat,
                            lng: el.lon || el.center.lon
                        }
                    }));
                    setHospitals(fetchedHospitals);
                    setSelectedHospital(fetchedHospitals[0].id);
                } else {
                    setHospitals(FALLBACK_HOSPITALS);
                    setSelectedHospital(FALLBACK_HOSPITALS[0].id);
                }
            } catch (err) {
                console.error("OSM Overpass Error", err);
                setHospitals(FALLBACK_HOSPITALS);
                setSelectedHospital(FALLBACK_HOSPITALS[0].id);
            }
        };

        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
                (position) => {
                    const loc = {
                        lat: position.coords.latitude,
                        lng: position.coords.longitude,
                    };
                    setCurrentLocation(loc);
                    fetchHospitals(loc.lat, loc.lng);
                },
                (error) => {
                    console.error("Error getting location", error);
                    const dummyLoc = { lat: 20.5937, lng: 78.9629 };
                    setCurrentLocation(dummyLoc);
                    fetchHospitals(dummyLoc.lat, dummyLoc.lng);
                },
                { enableHighAccuracy: true }
            );
        } else {
            const dummyLoc = { lat: 20.5937, lng: 78.9629 };
            setCurrentLocation(dummyLoc);
            fetchHospitals(dummyLoc.lat, dummyLoc.lng);
        }
    }, []);

    // Vehicle Movement Logic along Calculated Path
    useEffect(() => {
        let interval;
        if (currentEmergency && calculatedPath.length > 0 && pathIndex < calculatedPath.length) {
            // Start the first timeline step
            if (pathIndex === 0) {
                setTimelineItems(items => items.map((it, i) => i === 0 ? { ...it, completed: true } : it));
            }

            interval = setInterval(() => {
                // Leaflet gives us [lat, lng] array from the MapComponent path logic
                const nextPoint = calculatedPath[pathIndex];
                const newLoc = { lat: nextPoint[0], lng: nextPoint[1] };

                setCurrentLocation(newLoc);
                updateLocation(currentEmergency.id, newLoc);

                // Advance path to simulate movement (fast tracking roughly for demo)
                const nextIndex = pathIndex + Math.ceil(calculatedPath.length / 100);

                setPathIndex(nextIndex);
                setSpeed(Math.floor(40 + Math.random() * 30));

                // Dummy timeline triggers based on journey progress percentage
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

            }, 1000); // move every second
        } else if (!currentEmergency) {
            setSpeed(0);
        }
        return () => clearInterval(interval);
    }, [currentEmergency, calculatedPath, pathIndex, updateLocation]);

    const handleStart = () => {
        if (currentLocation) {
            const selectedTypeObj = EMERGENCY_TYPES.find(t => t.id === selectedType);
            const destinationLoc = selectedHospitalData?.location || HOSPITALS[0].location;

            startEmergency(
                selectedHospital,
                currentLocation,
                destinationLoc,
                selectedTypeObj.label,
                selectedTypeObj.priority,
                selectedCondition
            );

            // Extract ETA number if available, else default
            if (routeDetails && routeDetails.duration) {
                const mins = parseInt(routeDetails.duration.replace(/\D/g, '')) || 15;
                setEtaMinutes(Math.floor(mins / 5)); // Speed up timer for demo purposes
            } else {
                setEtaMinutes(3);
            }

            addNotification(`Emergency started. Target: ${hospitals.find(h => h.id === selectedHospital)?.name || 'Hospital'}`);
            addNotification("Vehicle routing along optimal path.");
        }
    };

    const handleComplete = () => {
        if (currentEmergency) {
            completeEmergency(currentEmergency.id);
            setRouteDetails(null);
            setCalculatedPath([]);
            setPathIndex(0);
            setTimelineItems(items => items.map((it, i) => i === 0 ? it : { ...it, completed: false }));
            addNotification("Emergency ended. Arrived at hospital.");
        }
    };

    const selectedHospitalData = hospitals.find(h => h.id === selectedHospital);
    const typeObj = EMERGENCY_TYPES.find(t => t.id === selectedType);

    return (
        <div className="flex flex-col h-full space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h2 className="text-2xl font-bold text-gray-800">Ambulance Terminal</h2>
                    <p className="text-gray-500">Dispatch & Routing Control</p>
                </div>
                {currentEmergency && (
                    <div className="flex gap-3 items-center">
                        <div className="bg-brand-red text-white px-4 py-1 rounded-full text-sm font-semibold animate-pulse flex items-center shadow-lg shadow-red-500/30">
                            <AlertTriangle className="w-4 h-4 mr-2" />
                            EMERGENCY ACTIVE
                        </div>
                    </div>
                )}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 flex-1 min-h-[600px]">
                {/* Controls & Setup Panel */}
                <div className="lg:col-span-1 flex flex-col space-y-4">
                    <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-200 flex flex-col space-y-4">
                        <h3 className="text-md font-semibold border-b pb-2 text-gray-800">Mission Setup</h3>

                        <div>
                            <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Target Hospital</label>
                            <select
                                className="w-full border-gray-300 rounded-lg shadow-sm p-2.5 bg-gray-50 text-sm focus:ring-brand-blue"
                                value={selectedHospital}
                                onChange={(e) => setSelectedHospital(e.target.value)}
                                disabled={currentEmergency !== null || hospitals.length === 0}
                            >
                                {hospitals.length === 0 ? (
                                    <option>Searching Map for Hospitals...</option>
                                ) : (
                                    hospitals.map(h => <option key={h.id} value={h.id}>{h.name}</option>)
                                )}
                            </select>
                        </div>

                        <div>
                            <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Emergency Type</label>
                            <div className="flex space-x-2">
                                <select
                                    className="flex-1 border-gray-300 rounded-lg shadow-sm p-2.5 bg-gray-50 text-sm focus:ring-brand-blue"
                                    value={selectedType}
                                    onChange={(e) => setSelectedType(e.target.value)}
                                    disabled={currentEmergency !== null}
                                >
                                    {EMERGENCY_TYPES.map(t => <option key={t.id} value={t.id}>{t.label}</option>)}
                                </select>
                                <div className={`flex items-center justify-center px-3 rounded-lg text-white text-xs font-bold ${typeObj?.color}`}>
                                    {typeObj?.priority}
                                </div>
                            </div>
                        </div>

                        <div>
                            <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Patient Condition</label>
                            <select
                                className="w-full border-gray-300 rounded-lg shadow-sm p-2.5 bg-gray-50 text-sm focus:ring-brand-blue"
                                value={selectedCondition}
                                onChange={(e) => setSelectedCondition(e.target.value)}
                                disabled={currentEmergency !== null}
                            >
                                <option value="Critical">Critical</option>
                                <option value="Stable">Stable</option>
                                <option value="Unstable">Unstable</option>
                            </select>
                        </div>

                        {!currentEmergency ? (
                            <div className="flex flex-col gap-2 mt-4">
                                <button
                                    onClick={handleStart}
                                    disabled={!currentLocation || !selectedHospital}
                                    className="w-full bg-brand-red hover:bg-red-600 text-white font-bold py-3 rounded-xl shadow-md transition-all flex items-center justify-center disabled:opacity-50"
                                >
                                    <Play className="w-4 h-4 mr-2" /> Dispatch & Execute Route
                                </button>
                            </div>
                        ) : (
                            <button
                                onClick={handleComplete}
                                className="w-full bg-green-500 hover:bg-green-600 text-white font-bold py-3 mt-4 rounded-xl shadow-md transition-all flex items-center justify-center"
                            >
                                <Square className="w-4 h-4 mr-2" /> End Mission
                            </button>
                        )}
                    </div>

                    {/* Ambulance Status Panel */}
                    <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-200 flex-1">
                        <h3 className="text-md font-semibold border-b pb-2 text-gray-800 mb-4">Unit Status</h3>
                        <div className="space-y-4">
                            <div className="flex items-center text-sm">
                                <div className="p-2 bg-blue-50 rounded-lg mr-3"><User className="w-5 h-5 text-brand-blue" /></div>
                                <div>
                                    <p className="text-xs text-gray-500 font-medium">Driver</p>
                                    <p className="font-semibold text-gray-800">{user?.name || 'Local User'}</p>
                                </div>
                            </div>
                            <div className="flex items-center text-sm">
                                <div className="p-2 bg-red-50 rounded-lg mr-3"><Activity className="w-5 h-5 text-red-500" /></div>
                                <div>
                                    <p className="text-xs text-gray-500 font-medium">Condition</p>
                                    <p className="font-semibold text-gray-800">{selectedCondition}</p>
                                </div>
                            </div>
                            <div className="flex items-center text-sm">
                                <div className="p-2 bg-green-50 rounded-lg mr-3"><Gauge className="w-5 h-5 text-green-500" /></div>
                                <div>
                                    <p className="text-xs text-gray-500 font-medium">Current Speed</p>
                                    <p className="font-semibold text-gray-800">{speed} km/h</p>
                                </div>
                            </div>
                            <div className="flex items-center text-sm">
                                <div className="p-2 bg-orange-50 rounded-lg mr-3"><MapPin className="w-5 h-5 text-orange-500" /></div>
                                <div>
                                    <p className="text-xs text-gray-500 font-medium">Distance & ETA</p>
                                    <p className="font-semibold text-gray-800">
                                        {routeDetails?.distance || 'Calc...'} • {routeDetails?.duration || 'Calc...'}
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Main Middle Map + ETA */}
                <div className="lg:col-span-2 flex flex-col space-y-4">
                    {currentEmergency && (
                        <CountdownTimer
                            initialMinutes={etaMinutes}
                            onFinish={() => addNotification("ETA Countdown Reached 0.")}
                        />
                    )}

                    <div className="bg-white p-2 rounded-xl shadow-sm border border-gray-200 flex-1 relative overflow-hidden">
                        <MapComponent
                            origin={currentLocation}
                            destination={currentEmergency ? selectedHospitalData?.location : null}
                            showDirections={true} // Compute the directions regardless, allowing OSRM to prep the best path visually
                            setRouteDetails={setRouteDetails}
                            onRouteCalculated={setCalculatedPath}
                            markers={[] /* Let MapComponent draw the main ambulance and hospital */}
                        />
                    </div>
                </div>

                {/* Right Panel: Timeline & Notifications */}
                <div className="lg:col-span-1 flex flex-col space-y-4">
                    <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-200 flex-1 max-h-[50%] overflow-y-auto">
                        <h3 className="text-md font-semibold border-b pb-2 text-gray-800 mb-4">Route Progress</h3>
                        <Timeline items={timelineItems} />
                    </div>

                    <div className="bg-gray-900 p-5 rounded-xl shadow-sm border border-gray-800 flex-1 flex flex-col max-h-[50%] overflow-hidden">
                        <div className="flex items-center justify-between border-b border-gray-700 pb-2 mb-3">
                            <h3 className="text-md font-semibold text-white flex items-center">
                                <AlertTriangle className="w-4 h-4 text-yellow-400 mr-2" />
                                System Alerts
                            </h3>
                        </div>
                        <div className="flex-1 overflow-y-auto space-y-3 pr-2 custom-scrollbar">
                            {notifications.length === 0 && (
                                <p className="text-gray-500 text-sm italic">No active alerts...</p>
                            )}
                            {notifications.map((note) => (
                                <div key={note.id} className="bg-gray-800 p-3 rounded-lg border-l-4 border-brand-red animate-fade-in-up">
                                    <span className="text-xs text-gray-400 block mb-1">{note.time}</span>
                                    <p className="text-sm text-gray-100">{note.text}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};
