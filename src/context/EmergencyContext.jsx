import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { socketService } from '../services/socket';
import { useAuth } from './AuthContext';

const EmergencyContext = createContext();

export const useEmergency = () => useContext(EmergencyContext);

export const EmergencyProvider = ({ children }) => {
    const { user, isAuthenticated } = useAuth();
    const [activeEmergencies, setActiveEmergencies] = useState([]);
    const [currentEmergency, setCurrentEmergency] = useState(null);

    useEffect(() => {
        if (!isAuthenticated) return;

        // Connect socket when user is authenticated
        const socket = socketService.connect();

        socket.emit('joinRoom', user?.role);

        socket.on('newEmergency', (data) => {
            setActiveEmergencies((prev) => [...prev, data]);
            // If we are a hospital and this is for us, or we are traffic police
        });

        socket.on('locationUpdate', (data) => {
            setActiveEmergencies((prev) =>
                prev.map(emp => emp.id === data.id ? { ...emp, location: data.location } : emp)
            );
            if (currentEmergency?.id === data.id) {
                setCurrentEmergency(prev => ({ ...prev, location: data.location }));
            }
        });

        socket.on('emergencyCompleted', (data) => {
            setActiveEmergencies((prev) => prev.filter(emp => emp.id !== data.id));
            if (currentEmergency?.id === data.id) {
                setCurrentEmergency(null);
            }
        });

        return () => {
            socket.off('newEmergency');
            socket.off('locationUpdate');
            socket.off('emergencyCompleted');
            socketService.disconnect();
        };
    }, [isAuthenticated, user?.role, currentEmergency?.id]);

    const startEmergency = async (hospitalId, location, destination, type = 'General', priority = 'Medium', patientCondition = 'Stable') => {
        // Mock backend call
        const newEmergency = {
            id: Math.random().toString(36).substr(2, 9),
            ambulanceId: user?.id,
            driverName: user?.name,
            hospitalId,
            location,
            destination,
            type,
            priority,
            patientCondition,
            status: 'active',
            startedAt: new Date().toISOString()
        };

        setCurrentEmergency(newEmergency);
        socketService.emit('startEmergency', newEmergency);
        return newEmergency;
    };

    const completeEmergency = async (id) => {
        socketService.emit('emergencyCompleted', { id });
        setCurrentEmergency(null);
    };

    const updateLocation = useCallback((id, location) => {
        socketService.emit('locationUpdate', { id, location });
    }, []);

    const value = {
        activeEmergencies,
        currentEmergency,
        startEmergency,
        completeEmergency,
        updateLocation
    };

    return (
        <EmergencyContext.Provider value={value}>
            {children}
        </EmergencyContext.Provider>
    );
};
