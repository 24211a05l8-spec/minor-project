import DriverRegistration from '../models/DriverRegistration.js';
import User from '../models/User.js';
import Ambulance from '../models/Ambulance.js';

// @desc    Get all registrations with optional filtering by status
// @route   GET /api/admin/drivers
// @access  Private/Admin
export const getDriversRegistrations = async (req, res) => {
    try {
        const { status } = req.query;
        const query = status ? { status } : {};
        const registrations = await DriverRegistration.find(query).sort({ submittedAt: -1 });
        res.status(200).json(registrations);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get stats for admin dashboard
// @route   GET /api/admin/stats
// @access  Private/Admin
export const getAdminStats = async (req, res) => {
    try {
        const pending = await DriverRegistration.countDocuments({ status: 'pending' });
        const approved = await DriverRegistration.countDocuments({ status: 'approved' });
        const rejected = await DriverRegistration.countDocuments({ status: 'rejected' });
        const recent = await DriverRegistration.countDocuments({
            submittedAt: { $gte: new Date(new Date().setHours(0, 0, 0, 0)) }
        });

        res.status(200).json({
            pendingCount: pending,
            approvedCount: approved,
            rejectedCount: rejected,
            activeToday: recent
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Approve driver registration
// @route   PATCH /api/admin/drivers/:id/approve
// @access  Private/Admin
export const approveDriver = async (req, res) => {
    try {
        const registration = await DriverRegistration.findById(req.params.id);

        if (!registration) {
            return res.status(404).json({ message: 'Registration not found' });
        }

        if (registration.status === 'approved') {
            return res.status(400).json({ message: 'Driver is already approved' });
        }

        // 1. Mark registration as approved
        registration.status = 'approved';
        registration.reviewedAt = Date.now();
        await registration.save();

        // 2. Automated Account Deployment
        let user = await User.findOne({ email: registration.email });
        const defaultPassword = 'Ambulance@123';

        if (!user) {
            user = await User.create({
                name: registration.fullName,
                email: registration.email,
                password: defaultPassword,
                role: 'ambulance'
            });
            console.log(`✅ User account created for: ${registration.email}`);
        }

        // 3. Create/Update Ambulance Record
        let ambulance = await Ambulance.findOne({ vehicleNumber: registration.vehicleNumber });
        if (!ambulance) {
            ambulance = await Ambulance.create({
                driver: user._id,
                vehicleNumber: registration.vehicleNumber,
                status: 'available'
            });
            console.log(`✅ Ambulance record created: ${registration.vehicleNumber}`);
        } else {
            ambulance.driver = user._id; // Ensure link is correct
            await ambulance.save();
        }

        // 4. Mock SMS Notification
        console.log('\n' + '='.repeat(60));
        console.log('🚀 [SIMULATED SMS GATEWAY] OUTGOING MESSAGE');
        console.log(`TO: ${registration.phone}`);
        console.log(`MESSAGE: Welcome to GreenCorridor, ${registration.fullName}! Your application is APPROVED.`);
        console.log(`LOGIN AT: http://localhost:5173/login`);
        console.log(`USER: ${registration.email}`);
        console.log(`PASS: ${defaultPassword}`);
        console.log('='.repeat(60) + '\n');

        res.status(200).json({ 
            message: 'Driver approved and account deployed successfully', 
            credentials: { email: registration.email, password: defaultPassword } 
        });
    } catch (error) {
        console.error('Approval Error:', error);
        res.status(500).json({ message: error.message });
    }
};

// @desc    Reject driver registration
// @route   PATCH /api/admin/drivers/:id/reject
// @access  Private/Admin
export const rejectDriver = async (req, res) => {
    try {
        const { reason } = req.body;
        if (!reason) {
            return res.status(400).json({ message: 'Rejection reason is required' });
        }

        const registration = await DriverRegistration.findById(req.params.id);

        if (!registration) {
            return res.status(404).json({ message: 'Registration not found' });
        }

        registration.status = 'rejected';
        registration.reviewedAt = Date.now();
        registration.rejectionReason = reason;
        await registration.save();

        // Mock SMS log
        console.log(`[Notification] To ${registration.phone}: Your registration was rejected. Reason: ${reason}`);

        res.status(200).json({ message: 'Driver rejected', registration });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
