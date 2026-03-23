import mongoose from 'mongoose';

const ambulanceSchema = new mongoose.Schema(
    {
        driver: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true,
        },
        vehicleNumber: {
            type: String,
            required: true,
            unique: true,
        },
        currentLocation: {
            latitude: { type: Number, default: 0 },
            longitude: { type: Number, default: 0 },
        },
        status: {
            type: String,
            enum: ['available', 'on_mission', 'maintenance'],
            default: 'available',
        },
        activeEmergency: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'EmergencyRequest',
            default: null,
        },
    },
    { timestamps: true }
);

const Ambulance = mongoose.model('Ambulance', ambulanceSchema);
export default Ambulance;
