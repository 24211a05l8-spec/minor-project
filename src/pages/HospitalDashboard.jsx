import { useState, useEffect } from 'react';
import { useEmergency } from '../context/EmergencyContext';
import { MapComponent } from '../components/MapComponent';
import { CountdownTimer } from '../components/CountdownTimer';
import { Activity, CheckCircle2, Circle, AlertTriangle, ShieldAlert, HeartPulse } from 'lucide-react';

const HOSPITALS = [
    { id: 'HOSP-001', name: 'City General Hospital', location: { lat: 20.6000, lng: 78.9600 } },
    { id: 'HOSP-002', name: 'Downtown Medical Center', location: { lat: 20.5800, lng: 78.9700 } },
];

export const HospitalDashboard = () => {
    const { activeEmergencies } = useEmergency();
    const incomingEmergencies = activeEmergencies;

    // For demo purposes, we will track preparation per emergency, but for simplicity
    // we just use a global checklist if there's any active incoming.
    const [prepItems, setPrepItems] = useState([
        { id: 'icu', label: 'ICU / Trauma Bay Ready', completed: false },
        { id: 'doc', label: 'Surgeon / Specialist Assigned', completed: false },
        { id: 'blood', label: 'Blood Bank Notified', completed: false },
        { id: 'sec', label: 'Security Cleared Entrance', completed: false },
    ]);

    const togglePrep = (id) => {
        setPrepItems(items => items.map(item => item.id === id ? { ...item, completed: !item.completed } : item));
    };

    const mapCenter = HOSPITALS[0].location;
    const hasIncoming = incomingEmergencies.length > 0;
    const topEmergency = incomingEmergencies[0];

    return (
        <div className="flex flex-col h-full space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h2 className="text-2xl font-bold text-gray-800">Hospital ER Dashboard</h2>
                    <p className="text-gray-500">Incoming Patient & Resource Tracking</p>
                </div>
                <div className={`flex items-center gap-2 px-4 py-2 rounded-lg shadow-sm border ${hasIncoming ? 'bg-brand-red text-white border-red-500 animate-pulse' : 'bg-gray-50 text-gray-600 border-gray-200'}`}>
                    <Activity className="w-5 h-5" />
                    <span className="font-semibold text-sm tracking-wide">
                        {hasIncoming ? `${incomingEmergencies.length} INCOMING CODE RED` : 'STANDBY'}
                    </span>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 flex-1 min-h-[600px]">

                {/* Left Panel: Incoming Details & ETA */}
                <div className="lg:col-span-1 flex flex-col space-y-4">
                    {hasIncoming ? (
                        <>
                            <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-200">
                                <h3 className="text-md font-semibold border-b pb-2 text-gray-800 mb-4 flex items-center">
                                    <ShieldAlert className="w-4 h-4 text-brand-red mr-2" /> Active Emergency
                                </h3>

                                <div className="space-y-4">
                                    <div className="bg-red-50 p-3 rounded-lg border border-red-100">
                                        <p className="text-xs text-red-500 font-bold uppercase mb-1">Type / Priority</p>
                                        <p className="font-bold text-red-700 flex items-center">
                                            {topEmergency.type || 'General'}
                                            <span className="ml-2 px-2 py-0.5 bg-red-600 text-white rounded text-xs">
                                                {topEmergency.priority || 'High'}
                                            </span>
                                        </p>
                                    </div>

                                    <div className="bg-gray-50 p-3 rounded-lg border border-gray-100">
                                        <p className="text-xs text-gray-500 font-bold uppercase mb-1">Patient Condition</p>
                                        <p className="font-bold text-gray-800 flex items-center">
                                            <HeartPulse className="w-4 h-4 text-orange-500 mr-2" />
                                            {topEmergency.patientCondition || 'Critical'}
                                        </p>
                                    </div>

                                    <div className="bg-gray-50 p-3 rounded-lg border border-gray-100">
                                        <p className="text-xs text-gray-500 font-bold uppercase mb-1">Ambulance Unit</p>
                                        <p className="font-semibold text-gray-800">Driver: {topEmergency.driverName || 'Unknown'}</p>
                                        <p className="text-xs text-gray-500 mt-1">ID: {topEmergency.id.toUpperCase()}</p>
                                    </div>
                                </div>
                            </div>

                            {/* Estimated Arrival Countdown */}
                            <CountdownTimer initialMinutes={12} />
                        </>
                    ) : (
                        <div className="bg-white p-8 rounded-xl shadow-sm border border-gray-200 flex-1 flex flex-col items-center justify-center text-center">
                            <Activity className="w-16 h-16 text-gray-200 mb-4" />
                            <h3 className="text-lg font-bold text-gray-400">ER is Clear</h3>
                            <p className="text-sm text-gray-400 mt-2">Waiting for incoming dispatch signals.</p>
                        </div>
                    )}
                </div>

                {/* Main Middle Map */}
                <div className="lg:col-span-2 flex flex-col">
                    <div className="bg-white p-2 rounded-xl shadow-sm border border-gray-200 flex-1 relative overflow-hidden">
                        <MapComponent
                            origin={topEmergency ? topEmergency.location : mapCenter}
                            destination={topEmergency ? topEmergency.destination : null}
                            showDirections={!!topEmergency}
                            markers={!hasIncoming ? [] : []}
                        />
                    </div>
                </div>

                {/* Right Panel: Preparation Checklist & Notifications */}
                <div className="lg:col-span-1 flex flex-col space-y-4">
                    <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-200 flex-1 max-h-[50%]">
                        <h3 className="text-md font-semibold border-b pb-2 text-gray-800 mb-4">Preparation Checklist</h3>

                        <div className="space-y-3 pt-2">
                            {prepItems.map(item => (
                                <button
                                    key={item.id}
                                    onClick={() => togglePrep(item.id)}
                                    className={`w-full text-left flex items-start p-3 rounded-lg transition-colors border ${item.completed
                                        ? 'bg-green-50 border-green-200'
                                        : 'bg-gray-50 border-gray-200 hover:bg-gray-100'
                                        }`}
                                >
                                    {item.completed ? (
                                        <CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" />
                                    ) : (
                                        <Circle className="w-5 h-5 text-gray-400 flex-shrink-0 mt-0.5" />
                                    )}
                                    <span className={`ml-3 text-sm font-medium ${item.completed ? 'text-green-800 line-through opacity-70' : 'text-gray-700'}`}>
                                        {item.label}
                                    </span>
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="bg-gray-900 p-5 rounded-xl shadow-sm border border-gray-800 flex-1 flex flex-col max-h-[50%] overflow-hidden">
                        <div className="flex items-center justify-between border-b border-gray-700 pb-2 mb-3">
                            <h3 className="text-md font-semibold text-white flex items-center">
                                <AlertTriangle className="w-4 h-4 text-yellow-400 mr-2" />
                                ER Alerts
                            </h3>
                        </div>
                        <div className="flex-1 overflow-y-auto space-y-3 pr-2 custom-scrollbar">
                            {!hasIncoming ? (
                                <p className="text-gray-500 text-sm italic">No active alerts...</p>
                            ) : (
                                <>
                                    <div className="bg-red-900/40 p-3 rounded-lg border-l-4 border-brand-red animate-fade-in-up">
                                        <p className="text-sm text-red-100 font-semibold">Priority 1 Trauma Inbound</p>
                                        <p className="text-xs text-red-200/70 mt-1">Est. arrival in ~12 mins.</p>
                                    </div>
                                    <div className="bg-gray-800 p-3 rounded-lg border-l-4 border-yellow-500 animate-fade-in-up">
                                        <p className="text-sm text-gray-100">Ambulance passed Junction 1</p>
                                        <p className="text-xs text-gray-400 mt-1">Moving at 55km/h</p>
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
