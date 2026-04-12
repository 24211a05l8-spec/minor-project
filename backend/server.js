import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import jwt from 'jsonwebtoken';
import dns from 'dns';

// Import Modular Routes
import authRoutes from './src/routes/authRoutes.js';
import ambulanceRoutes from './src/routes/ambulanceRoutes.js';
import hospitalRoutes from './src/routes/hospitalRoutes.js';
import trafficRoutes from './src/routes/trafficRoutes.js';
import dashboardRoutes from './src/routes/dashboardRoutes.js';
import routingRoutes from './src/routes/routingRoutes.js';

dotenv.config();

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST'],
  },
});

app.use(cors());
app.use(express.json());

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
    serverSelectionTimeoutMS: 15000,
    family: 4,
    lookup: customLookup
})
  .then(() => console.log('✅ MongoDB Connected'))
  .catch(err => {
    console.error('❌ MongoDB Connection Error:', err.message);
    console.error('Check your IP whitelist in MongoDB Atlas and the MONGO_URI in .env');
  });

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/ambulance', ambulanceRoutes);
app.use('/api/hospital', hospitalRoutes);
app.use('/api/traffic', trafficRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/routing', routingRoutes);

app.get('/', (req, res) => {
  res.send('GoGreen API is running...');
});

// --- Socket.io Logic ---
const activeMissions = new Map();

io.on('connection', (socket) => {
  console.log('🔌 New Client Connected:', socket.id);

  socket.on('JOIN_CHANNEL', (role) => {
    socket.join(role);
    console.log(`👤 Socket ${socket.id} joined ${role} channel`);
  });

  socket.on('START_MISSION', (missionData) => {
    const missionId = `MISS-${Date.now()}`;
    const mission = { ...missionData, id: missionId, status: 'ACTIVE', startTime: new Date() };
    activeMissions.set(missionId, mission);
    
    // Broadcast to police and hospitals
    io.emit('MISSION_UPDATED', mission);
    console.log('🚑 Mission Started:', missionId);
  });

  socket.on('ACTIVATE_CORRIDOR', (missionId) => {
    if (activeMissions.has(missionId)) {
      const mission = activeMissions.get(missionId);
      mission.corridorActive = true;
      activeMissions.set(missionId, mission);
      io.emit('MISSION_UPDATED', mission);
      console.log('🟢 Green Corridor Activated for:', missionId);
    }
  });

  socket.on('UPDATE_LOCATION', ({ missionId, location }) => {
    if (activeMissions.has(missionId)) {
      const mission = activeMissions.get(missionId);
      mission.currentLocation = location;
      activeMissions.set(missionId, mission);
      io.to('traffic').to('hospital').emit('LOCATION_SYNC', { missionId, location });
    }
  });

  socket.on('UPDATE_VITALS', ({ missionId, vitals }) => {
    if (activeMissions.has(missionId)) {
      const mission = activeMissions.get(missionId);
      mission.vitals = vitals;
      activeMissions.set(missionId, mission);
      io.to('hospital').emit('VITALS_UPDATE', { missionId, vitals });
    }
  });

  socket.on('COMPLETE_MISSION', (missionId) => {
    if (activeMissions.has(missionId)) {
      const mission = activeMissions.get(missionId);
      mission.status = 'COMPLETED';
      mission.endTime = new Date();
      io.emit('MISSION_UPDATED', mission);
      activeMissions.delete(missionId);
      console.log('🏁 Mission Completed:', missionId);
    }
  });

  socket.on('disconnect', () => {
    console.log('🔌 Client Disconnected:', socket.id);
  });
});

const PORT = 5000;
httpServer.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});
