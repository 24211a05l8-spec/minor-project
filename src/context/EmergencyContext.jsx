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
            socket.emit('joinRoom', `hospital_${user.id || user._id}`);
            socket.emit('joinRoom', 'hospitals');
        } else if (user?.role === 'traffic') {
            socket.emit('joinRoom', 'traffic_authorities');
            socket.emit('joinRoom', 'traffic'); // Added for broader compatibility
        } else if (user?.role === 'ambulance') {
            socket.emit('joinRoom', `ambulance_${user.id || user._id}`);
        }


        // --- Bootstrap Initial State ---
        const fetchInitialState = async () => {
            try {
                const res = await api.get('/ambulance/active');
                const mapped = res.data.map(em => ({
                    ...em,
                    id: em._id,
                    status: em.status === 'in_progress' ? 'active' : em.status,
                    driverName: em.ambulance?.driver?.name || em.driverName || 'Unknown Driver',
                    hospitalId: em.targetHospital?.name || String(em.targetHospital),
                    startedAt: em.createdAt,
                    priority: em.patientDetails?.condition === 'Critical' ? 'High' : 'Medium',
                    patientCondition: em.patientDetails?.condition || 'Unknown',
                    location: em.ambulance?.currentLocation ? { 
                        lat: em.ambulance.currentLocation.latitude, 
                        lng: em.ambulance.currentLocation.longitude 
                    } : { 
                        lat: em.originLocation.latitude, 
                        lng: em.originLocation.longitude 
                    },
                    destination: { 
                        lat: em.targetLocation?.latitude, 
                        lng: em.targetLocation?.longitude 
                    },
                    routePath: em.routeGeometry ? JSON.parse(em.routeGeometry) : []
                }));
                setActiveEmergencies(mapped);

                // If user is ambulance, find if they have an active one
                if (user?.role === 'ambulance') {
                    const myActive = mapped.find(em => 
                        String(em.ambulance?._id || em.ambulance) === String(user.ambulanceId || user._id) ||
                        String(em.ambulance?.driver?._id || em.ambulance?.driver) === String(user._id)
                    );
                    if (myActive) {
                        setCurrentEmergency(myActive);
                    }
                }
            } catch (err) {
                console.error("Failed to sync initial state", err);
            }

            // Fetch role-specific data on login
            if (user?.role === 'hospital') {
                try {
                    const alertsRes = await api.get('/hospital/alerts');
                    setHospitalAlerts(alertsRes.data);
                } catch (e) {
                    console.error('Failed to fetch hospital alerts', e);
                }
            } else if (user?.role === 'traffic') {
                try {
                    const notifRes = await api.get('/traffic/notifications');
                    setTrafficNotifications(notifRes.data);
                } catch (e) {
                    console.error('Failed to fetch traffic notifications', e);
                }
            }
        };
        fetchInitialState();

        // --- Socket Listeners ---
        socket.on('newEmergency', (em) => {
            console.log('📡 Global new emergency sync:', em);
            // The backend now sends an enriched object with id, driverName, hospitalId, etc.
            // We just need to ensure the id field is set correctly.
            const mapped = {
                ...em,
                id: em.id || em._id,
                status: em.status || 'active',
                startedAt: em.startedAt || em.createdAt,
                location: em.location || { lat: em.originLocation?.latitude, lng: em.originLocation?.longitude },
                destination: em.destination || { lat: em.targetLocation?.latitude, lng: em.targetLocation?.longitude },
                routePath: em.routePath || (em.routeGeometry ? JSON.parse(em.routeGeometry) : [])
            };
            setActiveEmergencies(prev => {
                if (prev.find(p => p.id === mapped.id)) return prev;
                return [...prev, mapped];
            });
        });
        socket.on('newEmergencyAlert', (alert) => {
            setHospitalAlerts((prev) => [...prev, alert]);
        });

        socket.on('ambulanceLocationUpdate', (data) => {
            console.log('📍 Received location update:', data);
            
            const targetId = String(data.ambulanceId);

            // Update active location
            setActiveEmergencies((prev) =>
                prev.map(emp => {
                    const empAmbId = String(emp.ambulance?._id || emp.ambulance);
                    if (empAmbId === targetId) {
                        return { ...emp, location: { lat: data.latitude, lng: data.longitude } };
                    }
                    return emp;
                })
            );
            
            if (currentEmergency) {
                const currAmbId = String(currentEmergency.ambulance?._id || currentEmergency.ambulance);
                if (currAmbId === targetId) {
                    setCurrentEmergency(prev => ({ ...prev, location: { lat: data.latitude, lng: data.longitude } }));
                }
            }

            // Update hospital alert location if matched
            setHospitalAlerts((prev) =>
                prev.map(alert => {
                    const alertAmbId = String(alert.ambulance?._id || alert.ambulance);
                    if (alertAmbId === targetId) {
                        return { ...alert, location: { lat: data.latitude, lng: data.longitude } };
                    }
                    return alert;
                })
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
            socket.off('newEmergency');
            socket.off('newEmergencyAlert');
            socket.off('ambulanceLocationUpdate');
            socket.off('newTrafficNotification');
            socket.off('hospitalStatusUpdate');
            socket.off('ambulanceArrived');
            socketService.disconnect();
        };
    }, [isAuthenticated, user?.id, user?._id, user?.role]);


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
    const startEmergency = async (hospitalId, location, destination, type = 'General', priority = 'Medium', patientCondition = 'Stable', eta = 15, hospitalName = '', routePath = []) => {
        try {
            const res = await api.post('/ambulance/emergency', {
                type,
                patientName: 'Unknown',
                patientCondition,
                originLat: location.lat,
                originLng: location.lng,
                targetHospitalId: hospitalId,
                targetHospitalName: hospitalName,
                targetLat: destination.lat,
                targetLng: destination.lng,
                routePath,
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
