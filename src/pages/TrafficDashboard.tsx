import React from 'react';
import { motion } from 'framer-motion';
import { MapPin, Activity, Shield, Clock, AlertCircle } from 'lucide-react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import DashboardLayout from '../components/DashboardLayout';
import { useMissionStore } from '../store/useMissionStore';

const TrafficDashboard: React.FC = () => {
  const { activeMission } = useMissionStore();

  const metrics = [
    { label: 'Active Missions', val: activeMission ? '1' : '0', icon: Activity, color: 'text-blue-600', bg: 'bg-blue-50' },
    { label: 'Signals Synced', val: activeMission?.corridorActive ? '12' : '0', icon: Shield, color: 'text-emerald-600', bg: 'bg-emerald-50' },
    { label: 'Avg Clear Time', val: '4.2m', icon: Clock, color: 'text-amber-600', bg: 'bg-amber-50' },
  ];

  return (
    <DashboardLayout roleTitle="Traffic Control" userName="Inspector Verma" badge="Zone 4 • Command Center">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 space-y-6">
          <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100 h-[500px] overflow-hidden relative">
            <h3 className="text-sm font-black text-slate-400 uppercase tracking-widest mb-4 absolute top-6 left-6 z-[1000] bg-white/80 backdrop-blur px-3 py-1 rounded-lg">City-Wide Ops</h3>
            <MapContainer center={[12.9716, 77.5946]} zoom={12} scrollWheelZoom={false} className="h-full w-full z-0">
              <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
              {activeMission && (
                <Marker position={activeMission.currentLocation || [12.9716, 77.5946]}><Popup>Ambulance in Transit</Popup></Marker>
              )}
            </MapContainer>
          </div>
        </div>

        <div className="lg:col-span-4 space-y-6">
          <div className="grid grid-cols-1 gap-4">
            {metrics.map((m, i) => (
              <div key={i} className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm flex items-center gap-4">
                <div className={`p-3 rounded-2xl ${m.bg} ${m.color}`}><m.icon className="w-6 h-6" /></div>
                <div><p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{m.label}</p><p className="text-2xl font-black text-slate-900">{m.val}</p></div>
              </div>
            ))}
          </div>

          <div className="bg-slate-900 rounded-3xl p-8 shadow-xl text-white">
            <h3 className="text-sm font-black text-slate-500 uppercase tracking-widest mb-6">Active Corridor Status</h3>
            {activeMission?.corridorActive ? (
              <div className="space-y-4">
                <div className="flex items-center gap-3 p-4 bg-emerald-500/10 border border-emerald-500/30 rounded-2xl">
                  <div className="w-3 h-3 bg-emerald-500 rounded-full animate-ping" />
                  <p className="font-bold text-emerald-400">Green Wave Active</p>
                </div>
                <div className="grid grid-cols-2 gap-3 text-center">
                  <div className="p-3 bg-white/5 rounded-xl"><p className="text-[10px] text-slate-500 uppercase">Junctions</p><p className="text-xl font-bold">12/12</p></div>
                  <div className="p-3 bg-white/5 rounded-xl"><p className="text-[10px] text-slate-500 uppercase">Delay Reduction</p><p className="text-xl font-bold">~65%</p></div>
                </div>
              </div>
            ) : (
              <div className="text-center py-6 opacity-40"><AlertCircle className="w-12 h-12 text-slate-500 mx-auto mb-3" /><p className="font-bold text-slate-500">No Active Corridor</p></div>
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default TrafficDashboard;
