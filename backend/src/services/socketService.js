export const initSocket = (io) => {
    io.on('connection', (socket) => {
        console.log(`🔌 New Client Connected: ${socket.id}`);

        // Join a specific room based on role or instance ID
        socket.on('joinRoom', (room) => {
            socket.join(room);
            console.log(`👤 Socket ${socket.id} joined room: ${room}`);
        });

        // Forward compatibility: also handle JOIN_CHANNEL if needed
        socket.on('JOIN_CHANNEL', (role) => {
            socket.join(role);
            console.log(`👤 Socket ${socket.id} joined channel: ${role}`);
        });

        // Mission events
        socket.on('startMission', (missionData) => {
            console.log('🚑 Mission Started:', missionData.id || 'new');
            io.emit('newEmergency', missionData);
            io.to('hospitals').emit('newEmergencyAlert', missionData);
        });

        socket.on('updateLocation', (data) => {
            console.log(`📍 Location Update from ${data.ambulanceId || socket.id}`);
            // Broadcast to traffic and hospital rooms
            io.to('traffic_authorities').to('hospitals').to('traffic').to('hospital').emit('ambulanceLocationUpdate', data);
        });

        socket.on('completeMission', (missionId) => {
            console.log('🏁 Mission Completed:', missionId);
            io.emit('missionCompleted', missionId);
        });

        socket.on('disconnect', () => {
            console.log(`🔌 Client Disconnected: ${socket.id}`);
        });
    });
};
