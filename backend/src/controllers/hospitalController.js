import HospitalAlert from '../models/HospitalAlert.js';

// @desc    Get alerts for the logged-in hospital
// @route   GET /api/hospital/alerts
// @access  Private (Hospital)
export const getHospitalAlerts = async (req, res) => {
    try {
        const alerts = await HospitalAlert.find({ hospital: req.user._id, status: { $ne: 'arrived' } })
            .populate({
                path: 'emergency',
                populate: { path: 'ambulance', populate: { path: 'driver', select: 'name' } }
            });

        // Enrich with flat fields for frontend
        const enriched = alerts.map(alert => {
            const em = alert.emergency;
            return {
                ...alert.toObject(),
                emergency: em ? {
                    ...em.toObject(),
                    driverName: em.ambulance?.driver?.name || 'Unknown Driver',
                    type: em.type,
                    patientCondition: em.patientDetails?.condition || 'Unknown',
                    priority: em.patientDetails?.condition === 'Critical' ? 'High' : 'Medium',
                    location: em.ambulance?.currentLocation
                        ? { lat: em.ambulance.currentLocation.latitude, lng: em.ambulance.currentLocation.longitude }
                        : { lat: em.originLocation?.latitude, lng: em.originLocation?.longitude },
                    destination: { lat: em.targetLocation?.latitude, lng: em.targetLocation?.longitude },
                } : null,
            };
        });

        res.json(enriched);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Update hospital readiness status
// @route   PUT /api/hospital/alerts/:id
// @access  Private (Hospital)
export const updateAlertStatus = async (req, res) => {
    const { status } = req.body; // 'ready', 'preparing'
    try {
        const alert = await HospitalAlert.findOne({ _id: req.params.id, hospital: req.user._id });
        if (!alert) return res.status(404).json({ message: 'Alert not found' });

        alert.status = status;
        await alert.save();

        // Inform the ambulance or central dashboard that hospital is ready
        if (req.io) {
            req.io.emit('hospitalStatusUpdate', { alertId: alert._id, status });
        }

        res.json({ message: 'Status updated', alert });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
