import express from 'express';
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import cors from 'cors';
import http from 'http';
import { Server } from 'socket.io';

import authRoutes from './src/routes/authRoutes.js';
import ambulanceRoutes from './src/routes/ambulanceRoutes.js';
import trafficRoutes from './src/routes/trafficRoutes.js';
import hospitalRoutes from './src/routes/hospitalRoutes.js';
import dashboardRoutes from './src/routes/dashboardRoutes.js';
import routingRoutes from './src/routes/routingRoutes.js';
import { initSocket } from './src/services/socketService.js';

dotenv.config();

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
    cors: {
        origin: '*',
        methods: ['GET', 'POST', 'PUT', 'DELETE'],
    },
});

// Middleware
app.use(cors());
app.use(express.json());

// Socket.io injection middleware so controllers can use it
app.use((req, res, next) => {
    req.io = io;
    next();
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/ambulance', ambulanceRoutes);
app.use('/api/traffic', trafficRoutes);
app.use('/api/hospital', hospitalRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/routing', routingRoutes);

// Basic route
app.get('/', (req, res) => {
    res.send('GO - Green Operation API is running...');
});

// Database connection
const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI;

mongoose
    .connect(MONGO_URI, {
        serverSelectionTimeoutMS: 10000, // 10 second timeout
    })
    .then(() => {
        console.log('✅ Connected to MongoDB');
        // Start server after DB connection
        server.listen(PORT, () => {
            console.log(`🚀 Server running on port ${PORT}`);
        });
    })
    .catch((error) => {
        console.error('❌ MongoDB connection error:');
        console.error(error);
        console.error('\n⚠️  Please check if your IP is whitelisted in MongoDB Atlas.');
        console.error('⚠️  Current MONGO_URI from .env:', MONGO_URI.substring(0, 20) + '...');
        
        // Start the server anyway so it can respond with errors or at least stay alive for debugging
        // but note that DB dependent routes will fail.
        server.listen(PORT, () => {
            console.log(`⚠️  Server started on port ${PORT} WITHOUT database connection for debugging.`);
        });
    });

// Initialize Socket.IO event handling
initSocket(io);
