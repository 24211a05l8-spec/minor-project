import React, { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import { motion, AnimatePresence } from 'framer-motion';
import { Activity, Navigation, CheckCircle2, Hospital as HospitalIcon } from 'lucide-react';
import DashboardLayout from '../components/DashboardLayout';
import { useMissionStore } from '../store/useMissionStore';
import type { Hospital, Patient } from '../types';

const mockHospitals: Hospital[] = [
  { id: '1', name: 'Apollo City Hospital', distance: '1.2 km', beds: 8, specialty: 'Cardiology', coord: [12.9716, 77.5946] },
  { id: '2', name: 'Nims Medical Centre', distance: '2.7 km', beds: 3, specialty: 'Trauma Care', coord: [12.9816, 77.6046] },
  { id: '3', name: 'Fortis Health Care', distance: '4.5 km', beds: 12, specialty: 'General Emergency', coord: [12.9616, 77.5846] },
];

const AmbulanceDashboard: React.FC = () => {
  const { activeMission, startMission, activateCorridor, completeMission, updateLocation } = useMissionStore();
  const [selectedHospital, setSelectedHospital] = useState<Hospital | null>(null);
  const [formData, setFormData] = useState<Partial<Patient>>({ gender: 'Male', condition: 'Heart Attack' });

  useEffect(() => {
    if (activeMission?.status === 'ACTIVE') {
      const interval = setInterval(() => {
        const current = activeMission.currentLocation || [12.9716, 77.5946];
        const dest = activeMission.destination.coord;
        const nextLoc: [number, number] = [
          current[0] + (dest[0] - current[0]) * 0.05,
          current[1] + (dest[1] - current[1]) * 0.05,
        ];
        updateLocation(nextLoc);
      }, 3000);
      return () => clearInterval(interval);
    }
  }, [activeMission?.status]);

  const handleStartMission = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedHospital) return;
    startMission({
      patient: formData as Patient,
      destination: selectedHospital,
      currentLocation: [12.9716, 77.5946],
      vitals: { heartRate: 98, bp: '130/85', spo2: 94 }
    });
  };

  return (
    <DashboardLayout roleTitle="Ambulance Driver" userName="Rahul Singh">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-4 space-y-6">
          <AnimatePresence mode="wait">
            {!activeMission ? (
              <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100">
                <h2 className="text-xl font-bold text-slate-900 mb-6 flex items-center gap-2"><Activity className="w-5 h-5 text-blue-600" /> New Patient</h2>
                <form onSubmit={handleStartMission} className="space-y-4">
                  <input type="text" placeholder="Patient Name" required className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 outline-none" onChange={(e) => setFormData({ ...formData, name: e.target.value })} />
                  <div className="grid grid-cols-2 gap-4">
                    <input type="number" placeholder="Age" required className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 outline-none" onChange={(e) => setFormData({ ...formData, age: Number(e.target.value) })} />
                    <select className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 outline-none" onChange={(e) => setFormData({ ...formData, gender: e.target.value as any })}>
                      <option>Male</option><option>Female</option>
                    </select>
                  </div>
                  <button type="submit" disabled={!selectedHospital} className={`w-full py-4 rounded-2xl font-bold flex items-center justify-center gap-2 ${selectedHospital ? 'bg-blue-600 text-white shadow-lg' : 'bg-slate-100 text-slate-400'}`}>
                    <Navigation className="w-5 h-5" /> Start Mission
                  </button>
                </form>
              </motion.div>
            ) : (
              <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="bg-blue-600 rounded-3xl p-6 shadow-xl text-white">
                <h3 className="text-2xl font-bold mb-4">{activeMission.patient.name}</h3>
                <div className="bg-white/10 rounded-2xl p-4 mb-6 border border-white/10 flex items-center gap-3">
                  <HospitalIcon className="w-4 h-4 text-blue-200" /> <span className="font-bold">{activeMission.destination.name}</span>
                </div>
                {activeMission.corridorActive ? (
                  <div className="bg-emerald-500/20 border border-emerald-400/30 rounded-2xl p-4 mb-6 flex items-center gap-3 animate-pulse">
                    <CheckCircle2 className="w-6 h-6 text-emerald-400" /> <div><p className="font-bold">Corridor Active</p></div>
                  </div>
                ) : (
                  <button onClick={activateCorridor} className="w-full bg-white text-blue-600 py-4 rounded-2xl font-bold mb-4 shadow-lg">ACTIVATE CORRIDOR</button>
                )}
                <button onClick={completeMission} className="w-full bg-blue-700/50 text-white/80 py-3 rounded-2xl text-sm font-bold border border-white/10">MARK AS ARRIVED</button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
        <div className="lg:col-span-8 space-y-6">
          <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100 h-[400px] overflow-hidden relative">
            <MapContainer center={[12.9716, 77.5946]} zoom={13} scrollWheelZoom={false} className="z-0 h-full w-full">
              <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
              {activeMission && (
                <>
                  <Marker position={activeMission.currentLocation || [12.9716, 77.5946]}><Popup>Ambulance</Popup></Marker>
                  <Marker position={activeMission.destination.coord}><Popup>{activeMission.destination.name}</Popup></Marker>
                </>
              )}
            </MapContainer>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {mockHospitals.map(h => (
              <div key={h.id} onClick={() => !activeMission && setSelectedHospital(h)} className={`p-5 rounded-3xl border-2 transition-all cursor-pointer ${selectedHospital?.id === h.id ? 'border-blue-600 bg-blue-50/50 shadow-lg' : 'border-slate-100 bg-white hover:border-slate-200'} ${activeMission ? 'opacity-50 cursor-not-allowed' : ''}`}>
                <div className="flex justify-between items-start mb-3">
                  <div className={`p-2 rounded-xl ${selectedHospital?.id === h.id ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-500'}`}><HospitalIcon className="w-5 h-5" /></div>
                  <span className="text-xs font-bold text-blue-600">{h.distance}</span>
                </div>
                <h4 className="font-bold text-slate-900">{h.name}</h4>
                <p className="text-xs text-slate-500 mt-2 font-medium">{h.beds} beds avl. • {h.specialty}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default AmbulanceDashboard;
