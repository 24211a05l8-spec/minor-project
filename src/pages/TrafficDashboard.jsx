import { useState, useEffect } from 'react';
import { useEmergency } from '../context/EmergencyContext';
import { MapComponent } from '../components/MapComponent';
import { EmergencyCard } from '../components/EmergencyCard';
import { Timeline } from '../components/Timeline';
import { ShieldCheck, AlertTriangle, RadioTower, Zap, CheckCircle2 } from 'lucide-react';

export const TrafficDashboard = () => {
    const { activeEmergencies } = useEmergency();
    const [clearedCorridors, setClearedCorridors] = useState({});

    // Simulate some timeline states per emergency based on ID 
    // In real app, the backend would manage and broadcast junction clearance events.
    const getDummyTimelineItems = (emId) => {
        const isCleared = clearedCorridors[emId];
        return [
            { title: 'Emergency Verified', description: 'Ambulance Dispatched', completed: true },
            { title: 'Pre-Routing Active', description: 'System tracking path', completed: true },
            { title: 'Junction 1 Clearance', description: 'Traffic Lights overridden', completed: isCleared },
            { title: 'Junction 2 Clearance', description: 'Awaiting police confirmation', completed: false },
            { title: 'Final Corridors', description: 'Pending approach', completed: false },
        ];
    };

    const handleClearCorridor = (id) => {
        setClearedCorridors(prev => ({ ...prev, [id]: true }));
    };

    const mapCenter = { lat: 20.5937, lng: 78.9629 };
    const hasActive = activeEmergencies.length > 0;
    const topEmergency = activeEmergencies[0] || null;

    return (
        <div className="flex flex-col h-full space-y-6">
            <div className="flex justify-between items-center z-10 pt-2">
                <div>
                    <h2 className="text-2xl font-bold text-gray-800">Traffic Command</h2>
                    <p className="text-gray-500">City-wide Green Corridor Management</p>
                </div>
                <div className={`flex items-center gap-2 px-4 py-2 rounded-lg shadow-sm border ${hasActive ? 'bg-orange-50 text-orange-700 border-orange-200' : 'bg-white text-gray-700 border-gray-100'}`}>
                    {hasActive ? (
                        <>
                            <Zap className="w-5 h-5 animate-pulse text-orange-500" />
                            <span className="font-semibold">{activeEmergencies.length} Active Corridors</span>
                        </>
                    ) : (
                        <>
                            <ShieldCheck className="text-green-500 w-5 h-5" />
                            <span className="font-semibold">All Systems Nominal</span>
                        </>
                    )}
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 flex-1 min-h-[600px]">

                {/* Left Panel: Active Corridors */}
                <div className="lg:col-span-1 flex flex-col space-y-4">
                    <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-200 flex flex-col flex-1 overflow-hidden">
                        <h3 className="text-md font-semibold mb-4 border-b pb-2 text-gray-800 flex items-center">
                            <RadioTower className="w-4 h-4 text-brand-blue mr-2" />
                            Active Overrides
                        </h3>

                        <div className="flex-1 overflow-y-auto space-y-4 pr-2 custom-scrollbar">
                            {!hasActive ? (
                                <div className="text-center text-gray-400 py-10 flex flex-col items-center">
                                    <ShieldCheck className="w-10 h-10 mb-2 opacity-50" />
                                    No active overrides at the moment.
                                </div>
                            ) : (
                                activeEmergencies.map((em) => (
                                    <div key={em.id} className="relative">
                                        {!clearedCorridors[em.id] && (
                                            <div className="absolute -top-2 -right-2 w-4 h-4 bg-red-500 rounded-full animate-ping z-10"></div>
                                        )}
                                        <EmergencyCard
                                            emergency={em}
                                            actionLabel={clearedCorridors[em.id] ? "Corridor Cleared" : "Clear Corridor"}
                                            onAction={() => handleClearCorridor(em.id)}
                                        />
                                        {clearedCorridors[em.id] && (
                                            <div className="mt-2 text-xs font-semibold text-green-600 bg-green-50 p-2 rounded border border-green-100 flex items-center justify-center">
                                                <CheckCircle2 className="w-3 h-3 mr-1" /> Green Corridor Maintained
                                            </div>
                                        )}
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                </div>

                {/* Middle Map View */}
                <div className="lg:col-span-2 flex flex-col">
                    <div className="bg-white p-2 rounded-xl shadow-sm border border-gray-200 flex-1 relative overflow-hidden">
                        <MapComponent
                            origin={topEmergency ? topEmergency.location : mapCenter}
                            destination={topEmergency ? topEmergency.destination : null}
                            showDirections={!!topEmergency}
                            markers={[]}
                        />
                    </div>
                </div>

                {/* Right Panel: Progress & Alerts */}
                <div className="lg:col-span-1 flex flex-col space-y-4">
                    <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-200 flex-1 max-h-[50%] overflow-y-auto custom-scrollbar">
                        <h3 className="text-md font-semibold border-b pb-2 text-gray-800 mb-4">
                            Route Progress {topEmergency && `(${topEmergency.id})`}
                        </h3>
                        {!hasActive ? (
                            <p className="text-gray-400 text-sm italic py-4">Waiting for mission start...</p>
                        ) : (
                            <Timeline items={getDummyTimelineItems(topEmergency.id)} />
                        )}
                    </div>

                    <div className="bg-gray-900 p-5 rounded-xl shadow-sm border border-gray-800 flex-1 flex flex-col max-h-[50%] overflow-hidden">
                        <div className="flex items-center justify-between border-b border-gray-700 pb-2 mb-3">
                            <h3 className="text-md font-semibold text-white flex items-center">
                                <AlertTriangle className="w-4 h-4 text-yellow-400 mr-2" />
                                Dispatch Alerts
                            </h3>
                        </div>
                        <div className="flex-1 overflow-y-auto space-y-3 pr-2 custom-scrollbar">
                            {activeEmergencies.map((em) => (
                                !clearedCorridors[em.id] && (
                                    <div key={`alert-${em.id}`} className="bg-gray-800 p-3 rounded-lg border-l-4 border-orange-500 animate-fade-in-up">
                                        <p className="text-sm text-gray-100 font-semibold flex items-center">
                                            Clearance Required <span className="ml-2 w-2 h-2 bg-orange-500 rounded-full animate-bounce"></span>
                                        </p>
                                        <p className="text-xs text-gray-400 mt-1">
                                            Ambulance ({em.id}) approaching Junction 1. Target: {em.hospitalId}.
                                        </p>
                                    </div>
                                )
                            ))}
                            {hasActive && clearedCorridors[topEmergency?.id] && (
                                <div className="bg-green-900/30 p-3 rounded-lg border-l-4 border-green-500 animate-fade-in-up">
                                    <p className="text-sm text-green-100 font-semibold">Corridor Active</p>
                                    <p className="text-xs text-green-200/70 mt-1">Traffic re-routed. Waiting for updates.</p>
                                </div>
                            )}
                            {!hasActive && (
                                <p className="text-gray-500 text-sm italic">No active alerts...</p>
                            )}
                        </div>
                    </div>
                </div>

            </div>
        </div>
    );
};
