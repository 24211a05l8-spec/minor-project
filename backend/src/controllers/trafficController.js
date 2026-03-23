import TrafficNotification from '../models/TrafficNotification.js';

// @desc    Get active traffic notifications
// @route   GET /api/traffic/notifications
// @access  Private (Traffic Authority)
export const getActiveNotifications = async (req, res) => {
    try {
        const notifications = await TrafficNotification.find({ status: { $ne: 'cleared' } })
            .populate({
                path: 'emergency',
                populate: { path: 'ambulance' }
            });
        res.json(notifications);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Update notification status (clear signal)
// @route   PUT /api/traffic/notifications/:id
// @access  Private (Traffic Authority)
export const updateNotificationStatus = async (req, res) => {
    const { status } = req.body; // 'cleared' or 'manual_intervention_required'
    try {
        const notification = await TrafficNotification.findById(req.params.id);
        if (!notification) return res.status(404).json({ message: 'Notification not found' });

        notification.status = status;
        await notification.save();

        // Emit event if needed for analytics/dashboard
        if (req.io) {
            req.io.emit('trafficSignalUpdate', { notificationId: notification._id, status });
        }

        res.json({ message: 'Notification status updated', notification });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
