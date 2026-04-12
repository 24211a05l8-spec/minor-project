import Ambulance from '../models/Ambulance.js';
import EmergencyRequest from '../models/EmergencyRequest.js';
import HospitalAlert from '../models/HospitalAlert.js';
import TrafficNotification from '../models/TrafficNotification.js';
import User from '../models/User.js';

// @desc    Start an emergency mission
// @route   POST /api/ambulance/emergency
// @access  Private (Ambulance only)
export const startEmergency = async (req, res) => {
    const { type, patientName, patientCondition, originLat, originLng, targetHospitalId, targetHospitalName, targetLat, targetLng, eta, routePath } = req.body;

    try {
        const ambulance = await Ambulance.findOne({ driver: req.user._id });
        if (!ambulance) return res.status(404).json({ message: 'Ambulance profile not found' });

        const emergency = await EmergencyRequest.create({
            ambulance: ambulance._id,
            type,
            patientDetails: { name: patientName, condition: patientCondition },
            originLocation: { latitude: originLat, longitude: originLng },
            targetHospital: targetHospitalId,
            targetHospitalName: targetHospitalName || 'Unknown Hospital',
            targetLocation: { latitude: targetLat, longitude: targetLng },
            routeGeometry: JSON.stringify(routePath || []),
            estimatedTimeOfArrival: eta,
            status: 'in_progress'
        });

        // ... existing ambulance status updates ...
        ambulance.status = 'on_mission';
        ambulance.activeEmergency = emergency._id;
        await ambulance.save();

        const alert = await HospitalAlert.create({
            hospital: targetHospitalId,
            emergency: emergency._id,
            ambulance: ambulance._id,
            estimatedTimeOfArrival: eta,
        });

        const trafficNotif = await TrafficNotification.create({
            junctionName: 'En-Route Junction 1',
            location: { latitude: originLat, longitude: originLng },
            emergency: emergency._id,
            message: `Ambulance dispatched for ${type}. Condition: ${patientCondition}. Clearance required.`,
            status: 'pending',
        });

        const driver = await User.findById(req.user._id).select('name');

        const enrichedEmergency = {
            ...emergency.toObject(),
            id: emergency._id,
            ambulance: ambulance.toObject(),
            driverName: driver?.name || 'Unknown Driver',
            hospitalId: targetHospitalName || String(targetHospitalId),
            status: 'active',
            startedAt: emergency.createdAt,
            routePath: routePath || [], // Include the path in the broadcast
        };

        // Emit Socket event to hospital
        if (req.io) {
            req.io.to(`hospital_${targetHospitalId}`).emit('newEmergencyAlert', {
                ...alert.toObject(),
                emergency: enrichedEmergency,
            });
            
            // Broadcast enriched emergency to traffic dashboard
            req.io.to('traffic_authorities').emit('newEmergency', enrichedEmergency);
            // Broadcast enriched emergency to all hospitals for map tracking
            req.io.to('hospitals').emit('newEmergency', enrichedEmergency);
            // Also emit the traffic notification so traffic gets dedicated alert data
            req.io.to('traffic_authorities').emit('newTrafficNotification', {
                ...trafficNotif.toObject(),
                emergency: enrichedEmergency,
            });
        }

        res.status(201).json(emergency);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get all active emergencies
// @route   GET /api/ambulance/active
// @access  Private
export const getActiveEmergencies = async (req, res) => {
    try {
        const emergencies = await EmergencyRequest.find({
            status: { $in: ['pending', 'in_progress'] },
        }).populate({
            path: 'ambulance',
            populate: { path: 'driver', select: 'name' }
        });

        // Enrich with flat fields the frontend mapper expects
        const enriched = emergencies.map(em => ({
            ...em.toObject(),
            driverName: em.ambulance?.driver?.name || 'Unknown Driver',
            hospitalId: em.targetHospital?.name || String(em.targetHospital),
        }));

        res.json(enriched);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Update live GPS location
// @route   PUT /api/ambulance/location
// @access  Private (Ambulance only)
export const updateLocation = async (req, res) => {
    const { latitude, longitude } = req.body;

    try {
        const ambulance = await Ambulance.findOne({ driver: req.user._id });
        if (!ambulance) return res.status(404).json({ message: 'Ambulance profile not found' });

        ambulance.currentLocation = { latitude, longitude };
        await ambulance.save();

        if (req.io) {
            req.io.emit('ambulanceLocationUpdate', {
                ambulanceId: String(ambulance._id),
                latitude,
                longitude
            });
        }

        res.json({ message: 'Location updated', currentLocation: ambulance.currentLocation });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    End emergency mission
// @route   PUT /api/ambulance/emergency/:id/end
// @access  Private (Ambulance only)
export const endEmergency = async (req, res) => {
    try {
        const emergency = await EmergencyRequest.findById(req.params.id);
        if (!emergency) return res.status(404).json({ message: 'Emergency not found' });

        emergency.status = 'completed';
        await emergency.save();

        const ambulance = await Ambulance.findById(emergency.ambulance);
        if (ambulance) {
            ambulance.status = 'available';
            ambulance.activeEmergency = null;
            await ambulance.save();
        }

        // Update Hospital Alert
        const alert = await HospitalAlert.findOne({ emergency: emergency._id });
        if (alert) {
            alert.status = 'arrived';
            await alert.save();
            if (req.io) {
                req.io.to(`hospital_${alert.hospital}`).emit('ambulanceArrived', { alertId: alert._id });
            }
        }

        res.json({ message: 'Emergency ended', emergency });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
