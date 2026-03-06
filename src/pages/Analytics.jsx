import { Activity, Clock, ShieldCheck, MapPin, Zap, Users, TrendingUp } from 'lucide-react';

export const Analytics = () => {
    const defaultStats = [
        { label: 'Total Emergencies Today', value: '142', icon: <Activity className="w-8 h-8 text-red-500" />, trend: '+12%', color: 'from-red-50 to-white', border: 'border-red-100' },
        { label: 'Average Response Time', value: '8m 42s', icon: <Clock className="w-8 h-8 text-blue-500" />, trend: '-1.5m', color: 'from-blue-50 to-white', border: 'border-blue-100' },
        { label: 'Active Ambulances', value: '24', icon: <MapPin className="w-8 h-8 text-orange-500" />, trend: 'Peak Time', color: 'from-orange-50 to-white', border: 'border-orange-100' },
        { label: 'Connected Hospitals', value: '18', icon: <ShieldCheck className="w-8 h-8 text-green-500" />, trend: '100% Online', color: 'from-green-50 to-white', border: 'border-green-100' },
    ];

    return (
        <div className="flex flex-col h-full space-y-6">
            <div className="flex justify-between items-center z-10 pt-2">
                <div>
                    <h2 className="text-2xl font-bold text-gray-800">System Analytics</h2>
                    <p className="text-gray-500">Real-time Green Corridor KPI metrics</p>
                </div>
                <div className="flex items-center gap-2 px-4 py-2 bg-brand-blue/10 text-brand-blue rounded-lg shadow-sm border border-blue-200">
                    <TrendingUp className="w-5 h-5" />
                    <span className="font-semibold">Live Data Sync Active</span>
                </div>
            </div>

            {/* KPI Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {defaultStats.map((stat, i) => (
                    <div key={i} className={`bg-gradient-to-br ${stat.color} p-6 rounded-2xl shadow-sm border ${stat.border} flex flex-col relative overflow-hidden transition-transform hover:-translate-y-1`}>
                        <div className="flex justify-between items-start mb-4">
                            <div className="p-3 bg-white rounded-xl shadow-sm border border-gray-100">
                                {stat.icon}
                            </div>
                            <span className="text-xs font-bold text-gray-500 bg-white px-2 py-1 rounded-full shadow-sm">
                                {stat.trend}
                            </span>
                        </div>
                        <h3 className="text-3xl font-black text-gray-800 tracking-tight mb-1">{stat.value}</h3>
                        <p className="text-sm font-semibold text-gray-500 uppercase tracking-wider">{stat.label}</p>
                    </div>
                ))}
            </div>

            {/* Placeholder Charts Section */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 flex-1 min-h-[400px]">

                {/* Main Graph Area */}
                <div className="lg:col-span-2 bg-white p-6 rounded-2xl shadow-sm border border-gray-200 flex flex-col">
                    <h3 className="text-lg font-bold text-gray-800 mb-6 flex items-center">
                        <Zap className="w-5 h-5 text-yellow-500 mr-2" /> Daily Response Metrics
                    </h3>
                    <div className="flex-1 flex items-center justify-center bg-gray-50 rounded-xl border border-gray-100 border-dashed relative">
                        {/* Fake Bar Chart Representation */}
                        <div className="flex items-end justify-between w-full h-48 px-8 space-x-2">
                            {[40, 60, 45, 80, 50, 65, 90, 75, 55, 100, 85, 60].map((h, idx) => (
                                <div key={idx} className="w-full flex justify-center group relative">
                                    <div
                                        className="w-full max-w-[40px] bg-brand-blue rounded-t-md hover:bg-blue-600 transition-colors"
                                        style={{ height: `${h}%` }}
                                    ></div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Secondary Info Area */}
                <div className="lg:col-span-1 flex flex-col space-y-6">
                    <div className="bg-gradient-to-br from-gray-900 to-gray-800 p-6 rounded-2xl shadow-lg border border-gray-700 flex-1 flex flex-col justify-center text-white relative overflow-hidden">
                        <div className="absolute top-0 right-0 -mr-8 -mt-8 opacity-10">
                            <Users className="w-48 h-48" />
                        </div>
                        <h3 className="text-lg font-bold mb-2">Total System Load</h3>
                        <p className="text-4xl font-black mb-1">84%</p>
                        <p className="text-sm text-gray-400">Peak hour capacity reached across 4 sectors.</p>
                        <div className="w-full bg-gray-700 h-2 rounded-full mt-6">
                            <div className="bg-brand-red h-full rounded-full" style={{ width: '84%' }}></div>
                        </div>
                    </div>

                    <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-200 flex-1">
                        <h3 className="text-md font-bold text-gray-800 mb-4">Top Incident Zones</h3>
                        <div className="space-y-4">
                            {['Downtown Metro', 'North Highway', 'Industrial Park'].map((zone, idx) => (
                                <div key={idx} className="flex justify-between items-center text-sm">
                                    <span className="font-semibold text-gray-600">{zone}</span>
                                    <span className="font-bold text-gray-900 bg-gray-100 px-2 py-1 rounded">{70 - idx * 15} Incidents</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

            </div>
        </div>
    );
};
