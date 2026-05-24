import mongoose from 'mongoose';

const driverRegistrationSchema = new mongoose.Schema({
    fullName: {
        type: String,
        required: true
    },
    age: {
        type: Number,
        required: true
    },
    gender: {
        type: String,
        enum: ['Male', 'Female', 'Other'],
        required: true
    },
    phone: {
        type: String,
        required: true,
        unique: true
    },
    phoneVerified: {
        type: Boolean,
        default: false
    },
    email: {
        type: String,
        required: true
    },
    address: {
        type: String,
        required: true
    },
    profilePhoto: {
        type: String // URL or path
    },
    licenseNumber: {
        type: String,
        required: true
    },
    licenseExpiry: {
        type: Date,
        required: true
    },
    licenseDoc: {
        type: String // URL or path
    },
    ambulanceRC: {
        type: String // URL or path
    },
    govtId: {
        type: String // URL or path
    },
    vehicleNumber: {
        type: String,
        required: true
    },
    ambulanceType: {
        type: String,
        enum: ['Basic Life Support (BLS)', 'Advanced Life Support (ALS)', 'Patient Transport Vehicle (PTV)'],
        required: true
    },
    yearOfManufacture: {
        type: String,
        required: true
    },
    chassisNumber: {
        type: String,
        required: true
    },
    ambulancePhoto: {
        type: String // URL or path
    },
    status: {
        type: String,
        enum: ['pending', 'approved', 'rejected'],
        default: 'pending'
    },
    submittedAt: {
        type: Date,
        default: Date.now
    },
    reviewedAt: {
        type: Date,
        default: null
    },
    rejectionReason: {
        type: String,
        default: null
    }
}, { timestamps: true });

const DriverRegistration = mongoose.model('DriverRegistration', driverRegistrationSchema);

export default DriverRegistration;
