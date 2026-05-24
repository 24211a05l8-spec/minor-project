import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { AlertMessage } from '../components/AlertMessage';
import { Mail, Lock, User, UserCheck, Truck, ArrowRight, Activity } from 'lucide-react';
import doctorIllustration from '../assets/doctor-illustration.png';

export const Register = () => {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [role, setRole] = useState('ambulance');
    const [vehicleNumber, setVehicleNumber] = useState('');
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const navigate = useNavigate();
    const { register } = useAuth();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setIsLoading(true);

        const res = await register(name, email, password, role, vehicleNumber);

        if (res.success) {
            navigate('/login');
        } else {
            setError(res.message);
        }

        setIsLoading(false);
    };

    return (
        <div className="min-h-screen bg-white flex flex-col items-center justify-start py-8 px-6 font-['Outfit']">
            {/* Header Section */}
            <div className="w-full max-w-md text-center mb-6">
                <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">
                    Create <span className="text-brand-blue">Account</span>
                </h1>
                <p className="text-slate-400 text-sm mt-2 max-w-[250px] mx-auto leading-relaxed">
                    Welcome to the digital emergency response network for you and your family.
                </p>
            </div>

            {/* Illustration Section */}
            <div className="relative w-full max-w-[280px] mb-8 animate-fade-in">
                <img 
                    src={doctorIllustration} 
                    alt="Medical Doctor" 
                    className="w-full h-auto drop-shadow-2xl"
                />
                {/* Visual indicator dots like in the photo */}
                <div className="flex justify-center gap-1.5 mt-4">
                    <div className="w-1.5 h-1.5 rounded-full bg-slate-200" />
                    <div className="w-4 h-1.5 rounded-full bg-brand-blue" />
                    <div className="w-1.5 h-1.5 rounded-full bg-slate-200" />
                </div>
            </div>

            {/* Register Form */}
            <form className="w-full max-w-md space-y-4" onSubmit={handleSubmit}>
                {error && <AlertMessage type="error" message={error} />}

                <div className="relative group">
                    <div className="absolute inset-y-0 left-0 pl-5 flex items-center pointer-events-none text-slate-400 group-focus-within:text-brand-blue transition-colors">
                        <User className="w-5 h-5" />
                    </div>
                    <input
                        type="text"
                        required
                        className="block w-full pl-12 pr-5 py-4 bg-slate-50 border border-slate-100 text-slate-900 rounded-full focus:outline-none focus:ring-4 focus:ring-brand-blue/5 focus:border-brand-blue/30 focus:bg-white transition-all text-sm font-medium placeholder:text-slate-300"
                        placeholder="Full Name"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                    />
                </div>

                <div className="relative group">
                    <div className="absolute inset-y-0 left-0 pl-5 flex items-center pointer-events-none text-slate-400 group-focus-within:text-brand-blue transition-colors">
                        <Mail className="w-5 h-5" />
                    </div>
                    <input
                        type="email"
                        required
                        className="block w-full pl-12 pr-5 py-4 bg-slate-50 border border-slate-100 text-slate-900 rounded-full focus:outline-none focus:ring-4 focus:ring-brand-blue/5 focus:border-brand-blue/30 focus:bg-white transition-all text-sm font-medium placeholder:text-slate-300"
                        placeholder="Email Address"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                    />
                </div>

                <div className="relative group">
                    <div className="absolute inset-y-0 left-0 pl-5 flex items-center pointer-events-none text-slate-400 group-focus-within:text-brand-blue transition-colors">
                        <Lock className="w-5 h-5" />
                    </div>
                    <input
                        type="password"
                        required
                        className="block w-full pl-12 pr-5 py-4 bg-slate-50 border border-slate-100 text-slate-900 rounded-full focus:outline-none focus:ring-4 focus:ring-brand-blue/5 focus:border-brand-blue/30 focus:bg-white transition-all text-sm font-medium placeholder:text-slate-300"
                        placeholder="Password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                    />
                </div>

                <div className="grid grid-cols-2 gap-3">
                    <div className="relative group">
                        <div className="absolute inset-y-0 left-0 pl-5 flex items-center pointer-events-none text-slate-400 group-focus-within:text-brand-blue transition-colors">
                            <UserCheck className="w-5 h-5" />
                        </div>
                        <select
                            className="appearance-none block w-full pl-12 pr-5 py-4 bg-slate-50 border border-slate-100 text-slate-900 rounded-full focus:outline-none focus:ring-4 focus:ring-brand-blue/5 focus:border-brand-blue/30 focus:bg-white transition-all text-sm font-bold cursor-pointer"
                            value={role}
                            onChange={(e) => setRole(e.target.value)}
                        >
                            <option value="ambulance">Driver</option>
                            <option value="traffic">Traffic</option>
                            <option value="hospital">Hospital</option>
                            <option value="admin">System Admin</option>
                        </select>
                    </div>

                    {role === 'ambulance' ? (
                        <div className="relative group">
                            <div className="absolute inset-y-0 left-0 pl-5 flex items-center pointer-events-none text-slate-400 group-focus-within:text-brand-blue transition-colors">
                                <Truck className="w-5 h-5" />
                            </div>
                            <input
                                type="text"
                                required
                                className="block w-full pl-12 pr-5 py-4 bg-slate-50 border border-slate-100 text-slate-900 rounded-full focus:outline-none focus:ring-4 focus:ring-brand-blue/5 focus:border-brand-blue/30 focus:bg-white transition-all text-sm font-bold placeholder:text-slate-300"
                                placeholder="ID Number"
                                value={vehicleNumber}
                                onChange={(e) => setVehicleNumber(e.target.value)}
                            />
                        </div>
                    ) : (
                        <div className="flex items-center justify-center p-4 bg-slate-50 rounded-full border border-slate-100">
                             <span className="text-[10px] uppercase font-bold text-slate-400">System Ready</span>
                        </div>
                    )}
                </div>

                {/* Main Action Button */}
                <div className="pt-4">
                    <button
                        type="submit"
                        disabled={isLoading}
                        className={`w-full flex justify-center items-center py-5 px-6 rounded-full text-white bg-brand-blue hover:bg-brand-blue-dark shadow-2xl shadow-brand-blue/30 transform active:scale-[0.98] transition-all text-base font-extrabold ${isLoading ? 'opacity-70 cursor-not-allowed grayscale' : ''}`}
                    >
                        {isLoading ? (
                            <Activity className="w-6 h-6 animate-spin" />
                        ) : (
                            <>
                                Get Started
                                <ArrowRight className="w-5 h-5 ml-2" />
                            </>
                        )}
                    </button>
                </div>

                <div className="text-center pt-4">
                    <p className="text-sm text-slate-400 font-medium tracking-tight">
                        Already part of the network?{' '}
                        <Link to="/login" className="text-brand-blue font-bold hover:text-brand-blue-dark">
                            Sign in
                        </Link>
                    </p>
                </div>
            </form>
        </div>
    );
};
