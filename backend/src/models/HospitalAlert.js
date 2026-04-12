import mongoose from 'mongoose';

const hospitalAlertSchema = new mongoose.Schema(
    {
        hospital: {
            // Accepts either a MongoDB ObjectId (registered hospital user) or an OSM string ID
            type: mongoose.Schema.Types.Mixed,
            required: true,
        },
        emergency: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'EmergencyRequest',
            required: true,
        },
        ambulance: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Ambulance',
            required: true,
        },
        estimatedTimeOfArrival: {
            type: Number, // In minutes
            required: true,
        },
        status: {
            type: String,
            enum: ['pending_acknowledgement', 'ready', 'preparing', 'arrived'],
            default: 'pending_acknowledgement',
        },
    },
    { timestamps: true }
);

const HospitalAlert = mongoose.model('HospitalAlert', hospitalAlertSchema);
export default HospitalAlert;
