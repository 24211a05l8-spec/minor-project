import EmergencyRequest from '../models/EmergencyRequest.js';
import TrafficNotification from '../models/TrafficNotification.js';

// @desc    Simulate an emergency route and notifications
// @route   POST /api/routing/simulate
// @access  Private (Admin / Traffic Authority)
export const simulateEmergency = async (req, res) => {
    const { emergencyId } = req.body;

    try {
        const emergency = await EmergencyRequest.findById(emergencyId).populate('ambulance');
        if (!emergency) return res.status(404).json({ message: 'Emergency not found' });

        // In a real app, you would pass start/end coords to OSRM or Google Maps.
        // Here we simulate generating a traffic notification along the path.
        const mockJunctions = [
            { name: 'Main St & 1st Ave', latitude: 40.7128, longitude: -74.006 },
            { name: 'Broadway & 5th', latitude: 40.7130, longitude: -74.008 }
        ];

        let createdNotifs = [];

        for (let junction of mockJunctions) {
            const notif = await TrafficNotification.create({
                junctionName: junction.name,
                location: { latitude: junction.latitude, longitude: junction.longitude },
                emergency: emergency._id,
                message: `Ambulance ${emergency.ambulance.vehicleNumber} approaching. Please clear path.`,
                status: 'pending'
            });
            createdNotifs.push(notif);

            // Emit to socket
            if (req.io) {
                req.io.to('traffic_authorities').emit('newTrafficNotification', notif);
            }
        }

        res.json({ message: 'Simulation triggered: Traffic lights alerted along the path.', notifications: createdNotifs });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
