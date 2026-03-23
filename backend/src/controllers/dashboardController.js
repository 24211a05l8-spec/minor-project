import EmergencyRequest from '../models/EmergencyRequest.js';
import Ambulance from '../models/Ambulance.js';
import HospitalAlert from '../models/HospitalAlert.js';
import TrafficNotification from '../models/TrafficNotification.js';

// @desc    Get central dashboard summary
// @route   GET /api/dashboard/summary
// @access  Private (Traffic Authority / Admin)
export const getDashboardSummary = async (req, res) => {
    try {
        const activeEmergencies = await EmergencyRequest.countDocuments({ status: 'in_progress' });
        const availableAmbulances = await Ambulance.countDocuments({ status: 'available' });
        const totalHospitals = await HospitalAlert.distinct('hospital'); // Simplify to get hospitals involved

        const emergencies = await EmergencyRequest.find({ status: 'in_progress' })
            .populate('ambulance')
            .populate('targetHospital', 'name location');

        res.json({
            metrics: {
                activeEmergencies,
                availableAmbulances,
                activeHospitals: totalHospitals.length
            },
            emergencies
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
