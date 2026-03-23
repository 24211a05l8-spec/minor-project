import { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [token, setToken] = useState(localStorage.getItem('token') || null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const verifyUser = async () => {
            if (token) {
                try {
                    const res = await api.get('/auth/profile');
                    setUser(res.data);
                } catch (error) {
                    console.error('Failed to fetch user profile', error);
                    logout();
                }
            }
            setLoading(false);
        };
        verifyUser();
    }, [token]);

    const login = async (email, password, role) => {
        try {
            const res = await api.post('/auth/login', { email, password });

            // Backend shouldn't normally block if role doesn't match login exactly (if multiple roles allowed),
            // but for safety, we can strictly match or just accept what the backend says
            const loggedUser = res.data;
            if (role && loggedUser.role !== role) {
                return { success: false, message: `Account exists, but role is '${loggedUser.role}', not '${role}'` };
            }

            setToken(loggedUser.token);
            setUser({ id: loggedUser._id, name: loggedUser.name, email: loggedUser.email, role: loggedUser.role });
            localStorage.setItem('token', loggedUser.token);

            return { success: true, role: loggedUser.role };
        } catch (error) {
            console.error("Login failed", error);
            if (!error.response) {
                return { success: false, message: 'Unable to connect to server. Please ensure backend is running.' };
            }
            return { success: false, message: error.response?.data?.message || 'Login failed' };
        }
    };

    const register = async (name, email, password, role, vehicleNumber = undefined) => {
        try {
            const res = await api.post('/auth/register', { name, email, password, role, vehicleNumber });
            const loggedUser = res.data;

            setToken(loggedUser.token);
            setUser({ id: loggedUser._id, name: loggedUser.name, email: loggedUser.email, role: loggedUser.role });
            localStorage.setItem('token', loggedUser.token);

            return { success: true, role: loggedUser.role };
        } catch (error) {
            console.error("Registration failed", error);
            if (!error.response) {
                return { success: false, message: 'Unable to connect to server. Please ensure backend is running.' };
            }
            return { success: false, message: error.response?.data?.message || 'Registration failed' };
        }
    };

    const logout = () => {
        setToken(null);
        setUser(null);
        localStorage.removeItem('token');
    };

    const value = {
        user,
        token,
        loading,
        isAuthenticated: !!token,
        login,
        register,
        logout
    };

    return (
        <AuthContext.Provider value={value}>
            {!loading && children}
        </AuthContext.Provider>
    );
};
