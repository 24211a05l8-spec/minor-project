import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Ambulance, Shield, Hospital as HospitalIcon, ChevronRight } from 'lucide-react';
import { useMissionStore } from '../store/useMissionStore';
import type { Role } from '../types';

const LandingPage: React.FC = () => {
  const navigate = useNavigate();
  const { setRole } = useMissionStore();

  const handleRoleSelect = (role: Role) => {
    setRole(role);
    navigate('/login');
  };

  const roles = [
    { title: 'Ambulance Driver', role: 'driver' as Role, icon: Ambulance, color: 'bg-blue-600', desc: 'Real-time mission tracking and vital updates' },
    { title: 'Traffic Police', role: 'police' as Role, icon: Shield, color: 'bg-slate-900', desc: 'Real-time corridor monitoring and signal control' },
    { title: 'Hospital Staff', role: 'hospital' as Role, icon: HospitalIcon, color: 'bg-emerald-600', desc: 'Incoming patient vitals and bay preparation' },
  ];

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-6 relative overflow-hidden">
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-blue-100/50 rounded-full -translate-y-1/2 translate-x-1/2 blur-3xl opacity-50" />
      <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-emerald-100/50 rounded-full translate-y-1/2 -translate-x-1/2 blur-3xl opacity-50" />

      <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-16 z-10">
        <div className="bg-blue-600 w-24 h-24 rounded-[2rem] flex items-center justify-center mx-auto mb-8 shadow-2xl shadow-blue-200 relative">
          <Ambulance className="text-white w-12 h-12" />
          <div className="absolute inset-0 bg-white rounded-[2rem] animate-ping opacity-20 scale-125" />
        </div>
        <h1 className="text-6xl font-black text-slate-900 tracking-tight mb-4">Go<span className="text-blue-600 italic">Green</span></h1>
        <p className="text-xl font-bold text-slate-400 uppercase tracking-[0.3em]">Emergency Response. Zero Delay.</p>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl w-full z-10 px-4">
        {roles.map((r, i) => (
          <motion.div key={r.role} initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }} onClick={() => handleRoleSelect(r.role)} className="bg-white rounded-[3rem] p-10 shadow-xl hover:shadow-2xl transition-all cursor-pointer group border border-slate-100 hover:border-blue-100 flex flex-col h-full">
            <div className={`${r.color} w-20 h-20 rounded-[1.5rem] flex items-center justify-center mb-10 shadow-xl group-hover:scale-110 transition-transform`}>
              <r.icon className="text-white w-10 h-10" />
            </div>
            <h3 className="text-3xl font-black text-slate-900 mb-4 tracking-tight leading-none">{r.title}</h3>
            <p className="text-slate-500 font-medium leading-relaxed mb-10 flex-grow">{r.desc}</p>
            <div className="flex items-center gap-2 text-blue-600 font-black text-sm uppercase tracking-widest mt-auto">
              Enter Dashboard <ChevronRight className="w-5 h-5 group-hover:translate-x-2 transition-transform" />
            </div>
          </motion.div>
        ))}
      </div>

      <div className="mt-20 text-slate-400 font-bold uppercase tracking-[0.2em] text-xs z-10">
        Powered by Urban-Link Traffic Systems &copy; 2026
      </div>
    </div>
  );
};

export default LandingPage;
