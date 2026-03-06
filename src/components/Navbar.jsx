import { useAuth } from '../context/AuthContext';
import { LogOut, User } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export const Navbar = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <header className="bg-dark-header text-white shadow-md py-4 px-6 flex justify-between items-center z-20 relative">
            <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-brand-red flex items-center justify-center font-bold text-white text-lg">
                    +
                </div>
                <h1 className="text-xl font-bold tracking-wide">
                    GreenCorridor <span className="text-brand-blue font-light">System</span>
                </h1>
            </div>

            {user && (
                <div className="flex items-center gap-6">
                    <div className="flex items-center gap-2 text-gray-300">
                        <User className="w-5 h-5" />
                        <span className="font-medium">{user.name}</span>
                        <span className="text-xs bg-gray-700 px-2 py-1 rounded-full uppercase ml-2 border border-gray-600">
                            {user.role}
                        </span>
                    </div>
                    <button
                        onClick={handleLogout}
                        className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors cursor-pointer bg-transparent border-none p-0"
                    >
                        <LogOut className="w-5 h-5" />
                        <span className="text-sm font-medium">Logout</span>
                    </button>
                </div>
            )}
        </header>
    );
};
