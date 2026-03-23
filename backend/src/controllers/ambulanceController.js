import Ambulance from '../models/Ambulance.js';
import EmergencyRequest from '../models/EmergencyRequest.js';
import HospitalAlert from '../models/HospitalAlert.js';

// @desc    Start an emergency mission
// @route   POST /api/ambulance/emergency
// @access  Private (Ambulance only)
export const startEmergency = async (req, res) => {
    const { type, patientName, patientCondition, originLat, originLng, targetHospitalId, eta } = req.body;

    try {
        const ambulance = await Ambulance.findOne({ driver: req.user._id });
        if (!ambulance) return res.status(404).json({ message: 'Ambulance profile not found' });

        const emergency = await EmergencyRequest.create({
            ambulance: ambulance._id,
            type,
            patientDetails: { name: patientName, condition: patientCondition },
            originLocation: { latitude: originLat, longitude: originLng },
            targetHospital: targetHospitalId,
            estimatedTimeOfArrival: eta,
            status: 'in_progress'
        });

        ambulance.status = 'on_mission';
        ambulance.activeEmergency = emergency._id;
        await ambulance.save();

        // Create Hospital Alert
        const alert = await HospitalAlert.create({
            hospital: targetHospitalId,
            emergency: emergency._id,
            ambulance: ambulance._id,
            estimatedTimeOfArrival: eta,
        });

        // Emit Socket event to hospital
        if (req.io) {
            req.io.to(`hospital_${targetHospitalId}`).emit('newEmergencyAlert', alert);
        }

        res.status(201).json(emergency);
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
                ambulanceId: ambulance._id,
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
