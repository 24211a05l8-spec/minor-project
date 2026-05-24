import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import jwt from 'jsonwebtoken';
import dns from 'dns';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Import Modular Routes
import authRoutes from './src/routes/authRoutes.js';
import ambulanceRoutes from './src/routes/ambulanceRoutes.js';
import hospitalRoutes from './src/routes/hospitalRoutes.js';
import trafficRoutes from './src/routes/trafficRoutes.js';
import dashboardRoutes from './src/routes/dashboardRoutes.js';
import routingRoutes from './src/routes/routingRoutes.js';
import driverRoutes from './src/routes/driverRoutes.js';
import adminRoutes from './src/routes/adminRoutes.js';
import { initSocket } from './src/services/socketService.js';


dotenv.config();

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: ["http://localhost:5173", "http://127.0.0.1:5173", "http://localhost:3000"],
    methods: ["GET", "POST"],
    credentials: true
  },
});


app.use(cors());
app.use(express.json());

// Serve static files from the uploads directory
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// MongoDB Connection
const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/gogreen';

// DNS Fix for Atlas connectivity in restricted networks
dns.setServers(['8.8.8.8', '1.1.1.1']);
const customLookup = (hostname, options, callback) => {
    if (hostname.includes('mongodb.net')) {
        dns.resolve4(hostname, (err, addresses) => {
            if (err || !addresses || addresses.length === 0) {
                return dns.lookup(hostname, options, callback);
            }
            callback(null, addresses[0], 4);
        });
    } else {
        return dns.lookup(hostname, options, callback);
    }
};

mongoose.connect(MONGO_URI, { 
    serverSelectionTimeoutMS: 30000,
    socketTimeoutMS: 45000,
    family: 4,
    lookup: customLookup
})
  .then(() => console.log('✅ MongoDB Connected'))
  .catch(err => {
    console.error('❌ MongoDB Connection Error:', err.message);
    if (err.message.includes('timeout')) {
        console.error('Connection timed out. Trying a longer timeout or checking network speed might help.');
    }
    console.error('Verify your IP whitelist in MongoDB Atlas and the MONGO_URI in .env');
  });

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/ambulance', ambulanceRoutes);
app.use('/api/hospital', hospitalRoutes);
app.use('/api/traffic', trafficRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/routing', routingRoutes);
app.use('/api/drivers', driverRoutes);
app.use('/api/admin', adminRoutes);

// Global Error Handler
app.use((err, req, res, next) => {
    console.error('❌ Global Error Handler:', err.stack);
    res.status(500).json({
        message: err.message || 'Internal Server Error',
        error: process.env.NODE_ENV === 'development' ? err : {}
    });
});

// Process-level crash protection
process.on('uncaughtException', (err) => {
    console.error('🔥 UNCAUGHT EXCEPTION! Shutting down...', err.name, err.message);
    console.error(err.stack);
    // Ideally, perform graceful shutdown here
    process.exit(1);
});

process.on('unhandledRejection', (err) => {
    console.error('💥 UNHANDLED REJECTION! Shutting down...', err.name, err.message);
    console.error(err.stack);
    // Ideally, perform graceful shutdown here
    process.exit(1);
});

// --- Socket.io Logic ---
initSocket(io);


const PORT = 5000;
httpServer.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});
