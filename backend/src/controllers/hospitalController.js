import HospitalAlert from '../models/HospitalAlert.js';

// @desc    Get alerts for the logged-in hospital
// @route   GET /api/hospital/alerts
// @access  Private (Hospital)
export const getHospitalAlerts = async (req, res) => {
    try {
        const alerts = await HospitalAlert.find({ hospital: req.user._id, status: { $ne: 'arrived' } })
            .populate({
                path: 'emergency',
                populate: { path: 'ambulance' }
            });
        res.json(alerts);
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
