import { NavLink } from 'react-router-dom';
import { Activity, Map, LayoutDashboard, Settings, PieChart } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const Sidebar = () => {
    const { user } = useAuth();

    if (!user) return null;

    const roleConfigs = {
        ambulance: [
            { name: 'Terminal Dashboard', path: '/ambulance', icon: <LayoutDashboard className="w-5 h-5" /> },
            { name: 'Analytics', path: '/analytics', icon: <PieChart className="w-5 h-5" /> },
        ],
        traffic: [
            { name: 'City Overview', path: '/traffic', icon: <Map className="w-5 h-5" /> },
            { name: 'Analytics', path: '/analytics', icon: <PieChart className="w-5 h-5" /> },
        ],
        hospital: [
            { name: 'Incoming ER', path: '/hospital', icon: <Activity className="w-5 h-5" /> },
            { name: 'Analytics', path: '/analytics', icon: <PieChart className="w-5 h-5" /> },
        ]
    };

    const links = roleConfigs[user.role] || [];

    return (
        <aside className="bg-white border-r border-gray-200 w-64 h-full flex flex-col pt-6 shadow-sm">
            <div className="px-6 pb-4 text-xs font-semibold text-gray-400 uppercase tracking-wider">
                Navigation
            </div>
            <nav className="flex-1 px-4 space-y-1">
                {links.map((link) => (
                    <NavLink
                        key={link.path}
                        to={link.path}
                        className={({ isActive }) =>
                            `flex items-center gap-3 px-3 py-3 rounded-lg font-medium transition-colors ${isActive
                                ? 'bg-brand-blue/10 text-brand-blue'
                                : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                            }`
                        }
                    >
                        {link.icon}
                        {link.name}
                    </NavLink>
                ))}
            </nav>

            <div className="p-4 border-t border-gray-100">
                <NavLink
                    to="/settings"
                    className="flex items-center gap-3 px-3 py-3 rounded-lg font-medium text-gray-600 hover:bg-gray-50 hover:text-gray-900 transition-colors"
                >
                    <Settings className="w-5 h-5" />
                    Settings
                </NavLink>
            </div>
        </aside>
    );
};
