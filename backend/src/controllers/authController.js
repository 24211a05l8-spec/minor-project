import mongoose from 'mongoose';
import User from '../models/User.js';
import Ambulance from '../models/Ambulance.js';
import OTP from '../models/OTP.js';
import generateToken from '../utils/generateToken.js';

// @desc    Register a new user
// @route   POST /api/auth/register
// @access  Public
export const registerUser = async (req, res) => {
    const { name, email, password, role, vehicleNumber } = req.body;

    if (mongoose.connection.readyState !== 1) {
        return res.status(503).json({ message: 'Database connection is not ready. Please check backend logs or MongoDB Atlas whitelist.' });
    }

    try {
        const userExists = await User.findOne({ email });

        if (userExists) {
            return res.status(400).json({ message: 'User already exists' });
        }

        const user = await User.create({
            name,
            email,
            password,
            role,
        });

        if (user) {
            // If role is ambulance, also register the ambulance profile
            if (role === 'ambulance' && vehicleNumber) {
                await Ambulance.create({
                    driver: user._id,
                    vehicleNumber,
                });
            }

            res.status(201).json({
                _id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                token: generateToken(user._id),
            });
        } else {
            res.status(400).json({ message: 'Invalid user data' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Auth user & get token
// @route   POST /api/auth/login
// @access  Public
export const loginUser = async (req, res) => {
    const { email, password } = req.body;

    if (mongoose.connection.readyState !== 1) {
        return res.status(503).json({ message: 'Database connection is not ready. Please check backend logs or MongoDB Atlas whitelist.' });
    }

    try {
        const user = await User.findOne({ email });

        if (user && (await user.matchPassword(password))) {
            res.json({
                _id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                token: generateToken(user._id),
            });
        } else {
            res.status(401).json({ message: 'Invalid email or password' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get user profile
// @route   GET /api/auth/profile
// @access  Private
export const getUserProfile = async (req, res) => {
    try {
        const user = await User.findById(req.user._id);

        if (user) {
            res.json({
                _id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
            });
        } else {
            res.status(404).json({ message: 'User not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Send OTP to phone
// @route   POST /api/auth/send-otp
// @access  Public
export const sendOTP = async (req, res) => {
    const { phone } = req.body;

    if (!phone) {
        return res.status(400).json({ message: 'Phone number is required' });
    }

    try {
        // Generate 6-digit OTP
        const otp = Math.floor(100000 + Math.random() * 900000).toString();

        // Save OTP to DB
        await OTP.findOneAndUpdate(
            { phone },
            { otp, createdAt: Date.now() },
            { upsert: true, new: true }
        );

        // Mock send OTP
        console.log(`[OTP] Send ${otp} to ${phone}`);

        res.status(200).json({ message: 'OTP sent successfully (Check server logs)' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Verify OTP
// @route   POST /api/auth/verify-otp
// @access  Public
export const verifyOTP = async (req, res) => {
    const { phone, otp } = req.body;

    if (!phone || !otp) {
        return res.status(400).json({ message: 'Phone and OTP are required' });
    }

    try {
        const otpRecord = await OTP.findOne({ phone, otp });

        if (otpRecord) {
            // Delete OTP after verification
            await OTP.deleteOne({ _id: otpRecord._id });
            res.status(200).json({ verified: true });
        } else {
            res.status(400).json({ verified: false, message: 'Invalid or expired OTP' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

