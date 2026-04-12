import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';

dotenv.config();

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, enum: ['driver', 'police', 'hospital'], required: true },
}, { timestamps: true });

const User = mongoose.model('User', userSchema);

const seedUsers = async () => {
  try {
    const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/gogreen';
    await mongoose.connect(MONGO_URI);
    console.log('Connected to MongoDB for seeding');

    await User.deleteMany({});
    const hashedPassword = await bcrypt.hash('demo123', 10);

    const users = [
      { name: 'Rahul Singh', email: 'driver@gogreen.com', password: hashedPassword, role: 'driver' },
      { name: 'Inspector Verma', email: 'police@gogreen.com', password: hashedPassword, role: 'police' },
      { name: 'Dr. Ananya', email: 'hospital@gogreen.com', password: hashedPassword, role: 'hospital' },
    ];

    await User.insertMany(users);
    console.log('✅ Demo users seeded successfully');
    await mongoose.connection.close();
  } catch (error) {
    console.error('Error seeding users:', error);
  }
};

seedUsers();
