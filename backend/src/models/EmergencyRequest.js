import mongoose from 'mongoose';

const emergencyRequestSchema = new mongoose.Schema(
    {
        ambulance: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Ambulance',
            required: true,
        },
        type: {
            type: String,
            enum: ['Cardiac', 'Trauma', 'Organ Transport', 'General'],
            required: true,
        },
        patientDetails: {
            name: { type: String, default: 'Unknown' },
            condition: { type: String, default: 'Critical' },
        },
        originLocation: {
            latitude: { type: Number, required: true },
            longitude: { type: Number, required: true },
            address: { type: String },
        },
        targetHospital: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User', // Hospital role user
            required: true,
        },
        routeGeometry: {
            type: String, // Encoded polyline or coordinate array JSON string
            default: '',
        },
        estimatedTimeOfArrival: {
            type: Number, // In minutes
            default: 0,
        },
        status: {
            type: String,
            enum: ['pending', 'in_progress', 'completed', 'cancelled'],
            default: 'pending',
        },
    },
    { timestamps: true }
);

const EmergencyRequest = mongoose.model('EmergencyRequest', emergencyRequestSchema);
export default EmergencyRequest;
