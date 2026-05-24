import DriverRegistration from '../models/DriverRegistration.js';

// @desc    Register a driver (Application submission)
// @route   POST /api/drivers/register
// @access  Public
export const registerDriverApplication = async (req, res) => {
    try {
        if (!req.files) {
            return res.status(400).json({ message: 'No files uploaded or invalid request format' });
        }
        const {
            fullName, age, gender, phone, email, address,
            licenseNumber, licenseExpiry, vehicleNumber,
            ambulanceType, yearOfManufacture, chassisNumber
        } = req.body;

        // Check if phone already has a registration
        const existingReg = await DriverRegistration.findOne({ phone });
        if (existingReg) {
            return res.status(400).json({ message: 'A registration application already exists for this phone number' });
        }

        // Map files to paths
        const profilePhoto = req.files['profilePhoto'] ? req.files['profilePhoto'][0].path : null;
        const licenseDoc = req.files['licenseDoc'] ? req.files['licenseDoc'][0].path : null;
        const ambulanceRC = req.files['ambulanceRC'] ? req.files['ambulanceRC'][0].path : null;
        const govtId = req.files['govtId'] ? req.files['govtId'][0].path : null;
        const ambulancePhoto = req.files['ambulancePhoto'] ? req.files['ambulancePhoto'][0].path : null;

        const registration = await DriverRegistration.create({
            fullName,
            age: Number(age),
            gender,
            phone,
            phoneVerified: true, // Assuming client-side verified via OTP before submission
            email,
            address,
            profilePhoto,
            licenseNumber,
            licenseExpiry: new Date(licenseExpiry),
            licenseDoc,
            ambulanceRC,
            govtId,
            vehicleNumber,
            ambulanceType,
            yearOfManufacture,
            chassisNumber,
            ambulancePhoto,
            status: 'pending'
        });

        res.status(201).json({
            message: 'Application Submitted Successfully',
            registration
        });
    } catch (error) {
        console.error('❌ Driver Registration Error:', error);
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get registration status by phone
// @route   GET /api/drivers/status/:phone
// @access  Public
export const getRegistrationStatus = async (req, res) => {
    try {
        const registration = await DriverRegistration.findOne({ phone: req.params.phone });
        if (!registration) {
            return res.status(404).json({ message: 'Registration not found' });
        }
        res.status(200).json(registration);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
