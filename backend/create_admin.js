import mongoose from 'mongoose';
import User from './src/models/User.js';
import dotenv from 'dotenv';

dotenv.config();

const createAdmin = async () => {
    try {
        const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/gogreen';
        await mongoose.connect(MONGO_URI);
        console.log('✅ Connected to MongoDB');

        const email = 'hyderabadanishreddy@gmail.com';
        const password = 'Anish@1234';
        const name = 'Anish Reddy (Admin)';
        const role = 'admin';

        const existingUser = await User.findOne({ email });

        if (existingUser) {
            console.log(`⚠️ User with email ${email} already exists.`);
            existingUser.role = 'admin';
            existingUser.password = password; // Will be hashed by pre-save hook
            await existingUser.save();
            console.log('✅ Updated existing user to Admin role.');
        } else {
            const admin = new User({
                name,
                email,
                password,
                role
            });
            await admin.save();
            console.log(`✅ Admin user created: ${email}`);
        }

        await mongoose.connection.close();
        process.exit(0);
    } catch (error) {
        console.error('❌ Error creating admin:', error.message);
        process.exit(1);
    }
};

createAdmin();
