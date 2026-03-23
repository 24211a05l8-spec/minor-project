import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { socketService } from '../services/socket';
import { useAuth } from './AuthContext';
import api from '../services/api';

const EmergencyContext = createContext();

export const useEmergency = () => useContext(EmergencyContext);

export const EmergencyProvider = ({ children }) => {
    const { user, isAuthenticated } = useAuth();
    const [activeEmergencies, setActiveEmergencies] = useState([]);
    const [currentEmergency, setCurrentEmergency] = useState(null);
    const [hospitalAlerts, setHospitalAlerts] = useState([]); // For Hospital
    const [trafficNotifications, setTrafficNotifications] = useState([]); // For Traffic Auth

    useEffect(() => {
        if (!isAuthenticated) return;

        const socket = socketService.connect();

        // Join the room based on role
        if (user?.role === 'hospital') {
            socket.emit('joinRoom', `hospital_${user.id}`);
            socket.emit('joinRoom', 'hospitals');
        } else if (user?.role === 'traffic') {
            socket.emit('joinRoom', 'traffic_authorities');
        } else if (user?.role === 'ambulance') {
            socket.emit('joinRoom', `ambulance_${user.id}`);
        }

        // --- Socket Listeners ---
        socket.on('newEmergencyAlert', (alert) => {
            setHospitalAlerts((prev) => [...prev, alert]);
        });

        socket.on('ambulanceLocationUpdate', (data) => {
            // Update active location
            setActiveEmergencies((prev) =>
                prev.map(emp => (emp.ambulance?._id || emp.ambulance) === data.ambulanceId ? { ...emp, location: { lat: data.latitude, lng: data.longitude } } : emp)
            );
            if (currentEmergency?.ambulance === data.ambulanceId) {
                setCurrentEmergency(prev => ({ ...prev, location: { lat: data.latitude, lng: data.longitude } }));
            }
            // Update hospital alert location if matched
            setHospitalAlerts((prev) =>
                prev.map(alert => (alert.ambulance?._id || alert.ambulance) === data.ambulanceId ? { ...alert, location: { lat: data.latitude, lng: data.longitude } } : alert)
            );
        });

        socket.on('newTrafficNotification', (notif) => {
            setTrafficNotifications(prev => [...prev, notif]);
        });

        socket.on('hospitalStatusUpdate', (data) => {
            setHospitalAlerts((prev) => prev.map(a => a._id === data.alertId ? { ...a, status: data.status } : a));
        });

        socket.on('ambulanceArrived', (data) => {
            setHospitalAlerts((prev) => prev.map(a => a._id === data.alertId ? { ...a, status: 'arrived' } : a));
        });

        return () => {
            socket.off('newEmergencyAlert');
            socket.off('ambulanceLocationUpdate');
            socket.off('newTrafficNotification');
            socket.off('hospitalStatusUpdate');
            socket.off('ambulanceArrived');
            socketService.disconnect();
        };
    }, [isAuthenticated, user]);

    // Role-specific APIs
    const fetchHospitalAlerts = async () => {
        try {
            const res = await api.get('/hospital/alerts');
            setHospitalAlerts(res.data);
        } catch (e) {
            console.error('Failed to fetch hospital alerts', e);
        }
    };

    const fetchTrafficNotifications = async () => {
        try {
            const res = await api.get('/traffic/notifications');
            setTrafficNotifications(res.data);
        } catch (e) {
            console.error('Failed to fetch traffic notifications', e);
        }
    };

    // Ambulance Actions
    const startEmergency = async (hospitalId, location, destination, type = 'General', priority = 'Medium', patientCondition = 'Stable', eta = 15) => {
        try {
            const res = await api.post('/ambulance/emergency', {
                type,
                patientName: 'Unknown',
                patientCondition,
                originLat: location.lat,
                originLng: location.lng,
                targetHospitalId: hospitalId,
                eta
            });
            const newEmergency = res.data;
            setCurrentEmergency({ ...newEmergency, location });
            setActiveEmergencies(prev => [...prev, { ...newEmergency, location }]);
            return newEmergency;
        } catch (error) {
            console.error('Failed to start emergency', error);
            throw error;
        }
    };

    const completeEmergency = async (id) => {
        try {
            await api.put(`/ambulance/emergency/${id}/end`);
            setCurrentEmergency(null);
            // Optionally fetch updated lists if needed
        } catch (error) {
            console.error('Failed to end emergency', error);
        }
    };

    const updateLocation = useCallback(async (id, location) => {
        if (!id) return;
        try {
            await api.put('/ambulance/location', {
                latitude: location.lat,
                longitude: location.lng
            });
        } catch (error) {
            console.error('Failed to update location', error);
        }
    }, []);

    // Hospital Actions
    const updateHospitalStatus = async (alertId, status) => {
        try {
            await api.put(`/hospital/alerts/${alertId}`, { status });
            setHospitalAlerts(prev => prev.map(a => a._id === alertId ? { ...a, status } : a));
        } catch (error) {
            console.error('Failed to update hospital status', error);
        }
    };

    // Traffic Actions
    const updateTrafficStatus = async (notificationId, status) => {
        try {
            await api.put(`/traffic/notifications/${notificationId}`, { status });
            setTrafficNotifications(prev => prev.map(n => n._id === notificationId ? { ...n, status } : n));
        } catch (error) {
            console.error('Failed to clear traffic signal', error);
        }
    };

    const value = {
        activeEmergencies,
        currentEmergency,
        hospitalAlerts,
        trafficNotifications,
        startEmergency,
        completeEmergency,
        updateLocation,
        fetchHospitalAlerts,
        fetchTrafficNotifications,
        updateHospitalStatus,
        updateTrafficStatus
    };

    return (
        <EmergencyContext.Provider value={value}>
            {children}
        </EmergencyContext.Provider>
    );
};
