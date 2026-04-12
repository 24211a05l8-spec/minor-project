import React from 'react';
import { motion } from 'framer-motion';
import { Ambulance, Bell, User, LogOut } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/useAuthStore';

interface LayoutProps {
  children: React.ReactNode;
  roleTitle: string;
  userName: string;
  badge?: string;
}

const DashboardLayout: React.FC<LayoutProps> = ({ children, roleTitle, userName, badge }) => {
  const navigate = useNavigate();
  const { user, logout } = useAuthStore();
  const displayUserName = user?.name || userName;

  return (
    <div className="min-h-screen bg-slate-50 font-sans">
      <header className="bg-white border-b border-slate-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-blue-600 p-1.5 rounded-lg"><Ambulance className="w-6 h-6 text-white" /></div>
            <span className="font-bold text-xl tracking-tight">Go Green</span>
            <div className="h-4 w-px bg-slate-200 mx-2"></div>
            <span className="text-slate-500 font-medium text-sm">{roleTitle}</span>
          </div>
          <div className="flex items-center gap-4">
            <div className="hidden md:flex items-center gap-3 text-right">
              <div><p className="text-sm font-bold text-slate-900 leading-none">{displayUserName}</p><p className="text-xs text-slate-500 font-medium mt-1">{badge || 'On Duty'}</p></div>
              <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 font-bold border-2 border-white">{displayUserName.split(' ').map(n => n[0]).join('')}</div>
            </div>
            <button onClick={logout} className="p-2 text-slate-400 hover:text-red-500" title="Logout"><LogOut className="w-5 h-5" /></button>
          </div>
        </div>
      </header>
      <main className="max-w-7xl mx-auto p-4 md:p-6 pb-24 md:pb-6">{children}</main>
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 h-16 flex items-center justify-around px-2 z-50">
        <div className="flex flex-col items-center gap-1 text-blue-600"><Ambulance className="w-6 h-6" /><span className="text-[10px] font-bold uppercase">Dashboard</span></div>
        <div className="flex flex-col items-center gap-1 text-slate-400"><Bell className="w-6 h-6" /><span className="text-[10px] font-bold uppercase">Alerts</span></div>
        <div className="flex flex-col items-center gap-1 text-slate-400" onClick={() => navigate('/')}><User className="w-6 h-6" /><span className="text-[10px] font-bold uppercase">Account</span></div>
      </nav>
    </div>
  );
};

export default DashboardLayout;
