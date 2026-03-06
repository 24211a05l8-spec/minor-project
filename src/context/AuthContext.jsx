import { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [token, setToken] = useState(localStorage.getItem('token') || null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // If we have a token but no user, we might want to fetch user details
        // For this frontend-only demo, we'll try to parse role from token or use stored user data
        const storedUser = localStorage.getItem('user');
        if (storedUser) {
            setUser(JSON.parse(storedUser));
        }
        setLoading(false);
    }, []);

    const login = async (email, password, role) => {
        try {
            // In a real app, you'd send this to your backend
            // const res = await axios.post('/api/auth/login', { email, password, role });
            // const { token, user } = res.data;

            // MOCK LOGIN FOR DEMO PURPOSES
            const mockToken = 'mock-jwt-token-12345';
            const mockUser = {
                id: Math.random().toString(36).substr(2, 9),
                name: email.split('@')[0],
                email,
                role
            };

            setToken(mockToken);
            setUser(mockUser);
            localStorage.setItem('token', mockToken);
            localStorage.setItem('user', JSON.stringify(mockUser));

            return { success: true, role: mockUser.role };
        } catch (error) {
            console.error("Login failed", error);
            return { success: false, message: error.response?.data?.message || 'Login failed' };
        }
    };

    const register = async (name, email, password, role) => {
        try {
            // Real implementation:
            // await axios.post('/api/auth/register', { name, email, password, role });
            return { success: true };
        } catch (error) {
            console.error("Registration failed", error);
            return { success: false, message: error.response?.data?.message || 'Registration failed' };
        }
    };

    const logout = () => {
        setToken(null);
        setUser(null);
        localStorage.removeItem('token');
        localStorage.removeItem('user');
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
