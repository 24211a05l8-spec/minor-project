import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Hospital as HospitalIcon, Heart, Thermometer, Droplets, CheckSquare, Clock, History, AlertTriangle } from 'lucide-react';
import DashboardLayout from '../components/DashboardLayout';
import { useMissionStore } from '../store/useMissionStore';

const HospitalDashboard: React.FC = () => {
  const { activeMission } = useMissionStore();
  const [checklist, setChecklist] = useState([
    { id: 1, label: 'Emergency Bay Ready', checked: true },
    { id: 2, label: 'Trauma Team Alerted', checked: true },
    { id: 3, label: 'Blood Bank Notified', checked: false },
    { id: 4, label: 'ICU Bed Reserved', checked: false },
  ]);

  const toggleCheck = (id: number) => {
    setChecklist(prev => prev.map(item => item.id === id ? { ...item, checked: !item.checked } : item));
  };

  const history = [
    { date: '11 Apr 2026', patient: 'Samir Khan', condition: 'Accident', outcome: 'Stable' },
    { date: '10 Apr 2026', patient: 'Elena Rose', condition: 'Stroke', outcome: 'Critical' },
    { date: '10 Apr 2026', patient: 'Vikram Singh', condition: 'Cardiac', outcome: 'Stable' },
  ];

  return (
    <DashboardLayout roleTitle="Hospital Staff" userName="Dr. Ananya" badge="ER Dept • Apollo">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 space-y-6">
          <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100 min-h-[450px]">
            <div className="flex justify-between items-center mb-8">
              <h3 className="text-xl font-black text-slate-900 flex items-center gap-2">
                <HospitalIcon className="w-6 h-6 text-emerald-600" />
                Incoming Emergency Bay
              </h3>
              <div className="flex items-center gap-2 px-4 py-2 bg-slate-50 rounded-2xl border border-slate-100">
                <Clock className="w-4 h-4 text-slate-400" />
                <span className="text-sm font-bold text-slate-600">Sync Active</span>
              </div>
            </div>

            {activeMission ? (
              <div className="space-y-8">
                <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="bg-emerald-600 rounded-[2.5rem] p-8 text-white relative overflow-hidden shadow-2xl">
                  <div className="relative z-10 flex flex-col md:flex-row justify-between items-center gap-6 text-center md:text-left">
                    <div>
                      <p className="text-emerald-100 text-xs font-black uppercase tracking-[0.2em] mb-2">Approaching Fast</p>
                      <h4 className="text-4xl font-black">{activeMission.patient.name}</h4>
                      <div className="flex items-center justify-center md:justify-start gap-3 mt-4">
                        <span className="bg-white/20 px-4 py-1 rounded-full text-sm font-black backdrop-blur-md">{activeMission.patient.condition}</span>
                        <span className="bg-red-500/80 px-4 py-1 rounded-full text-sm font-black border border-red-400/50">CRITICAL</span>
                      </div>
                    </div>
                    <div className="bg-white rounded-[2rem] p-6 text-emerald-600 shadow-xl min-w-[140px] text-center border-4 border-emerald-500">
                      <p className="text-[10px] font-black uppercase tracking-widest leading-none mb-1">Estimated ETA</p>
                      <p className="text-4xl font-black italic">6<span className="text-xl">min</span></p>
                    </div>
                  </div>
                  <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2 blur-3xl"></div>
                </motion.div>

                <div>
                   <h4 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-4 ml-2">Live Patient Vitals</h4>
                   <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      {[
                        { label: 'HEART RATE', val: activeMission.vitals.heartRate, unit: 'BPM', icon: Heart, color: 'text-red-500', bg: 'bg-red-50' },
                        { label: 'BLOOD PRESS.', val: activeMission.vitals.bp, unit: 'SYS/DIA', icon: Thermometer, color: 'text-blue-500', bg: 'bg-blue-50' },
                        { label: 'SPO2 LEVELS', val: activeMission.vitals.spo2, unit: '%', icon: Droplets, color: 'text-emerald-500', bg: 'bg-emerald-50' },
                      ].map((v, i) => (
                        <div key={i} className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
                           <div className="flex items-center gap-3 mb-4">
                              <div className={`p-2 rounded-xl ${v.bg} ${v.color}`}><v.icon className="w-5 h-5" /></div>
                              <span className="text-[10px] font-black text-slate-400 tracking-widest uppercase">{v.label}</span>
                           </div>
                           <p className="text-3xl font-black text-slate-900">{v.val}<span className="text-sm font-bold text-slate-400 ml-1">{v.unit}</span></p>
                        </div>
                      ))}
                   </div>
                </div>
              </div>
            ) : (
              <div className="h-full flex flex-col items-center justify-center py-20 opacity-30">
                 <div className="bg-slate-100 p-8 rounded-[2rem] border-4 border-dashed border-slate-200"><AlertTriangle className="w-20 h-20 text-slate-300" /></div>
                 <h4 className="mt-6 text-xl font-black text-slate-400 uppercase tracking-widest">No Incoming Transit</h4>
              </div>
            )}
          </div>
        </div>
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-slate-900 rounded-3xl p-8 shadow-xl text-white">
            <h3 className="text-sm font-black text-slate-500 uppercase tracking-widest mb-8 flex items-center gap-2"><CheckSquare className="w-4 h-4" /> Prep Checklist</h3>
            <div className="space-y-6">
              {checklist.map(item => (
                <div key={item.id} className="flex items-center gap-4 cursor-pointer group" onClick={() => toggleCheck(item.id)}>
                  <div className={`w-6 h-6 rounded-lg border-2 flex items-center justify-center transition-all ${item.checked ? 'bg-emerald-500 border-emerald-500' : 'border-slate-700 group-hover:border-slate-500'}`}>
                    {item.checked && <CheckSquare className="w-4 h-4 text-white" />}
                  </div>
                  <span className={`font-bold transition-all ${item.checked ? 'text-white' : 'text-slate-500'}`}>{item.label}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100">
            <h3 className="text-sm font-bold text-slate-900 uppercase tracking-widest mb-6 flex items-center gap-2"><History className="w-4 h-4 text-blue-600" /> Past Cases</h3>
            <div className="space-y-4">
              {history.map((h, i) => (
                <div key={i} className="p-4 rounded-2xl bg-slate-50/50 border border-slate-100 flex justify-between items-center group hover:shadow-md transition-all">
                   <div>
                     <p className="font-bold text-slate-800 text-sm group-hover:text-blue-600">{h.patient}</p>
                     <p className="text-[10px] font-bold text-slate-400 uppercase">{h.condition} • {h.date}</p>
                   </div>
                   <span className={`text-[10px] font-black px-2 py-0.5 rounded-full ${h.outcome === 'Stable' ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'}`}>{h.outcome.toUpperCase()}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default HospitalDashboard;
