import mongoose from 'mongoose';

const trafficNotificationSchema = new mongoose.Schema(
    {
        junctionName: {
            type: String,
            required: true,
        },
        location: {
            latitude: { type: Number, required: true },
            longitude: { type: Number, required: true },
        },
        emergency: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'EmergencyRequest',
            required: true,
        },
        message: {
            type: String,
            required: true,
        },
        status: {
            type: String,
            enum: ['pending', 'cleared', 'manual_intervention_required'],
            default: 'pending',
        },
    },
    { timestamps: true }
);

const TrafficNotification = mongoose.model('TrafficNotification', trafficNotificationSchema);
export default TrafficNotification;
