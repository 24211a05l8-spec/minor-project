export const initSocket = (io) => {
    io.on('connection', (socket) => {
        console.log(`User connected: ${socket.id}`);

        // Join a specific room based on role (e.g., 'hospital', 'traffic')
        // or specific ID like an ambulance vehicle number
        socket.on('joinRoom', (room) => {
            socket.join(room);
            console.log(`Socket ${socket.id} joined room ${room}`);
        });

        // Ambulance sends location update
        socket.on('updateLocation', (data) => {
            // Broadcast to traffic and hospital rooms, or specific emergency subscribers
            io.to('traffic_authorities').to('hospitals').emit('ambulanceLocationUpdate', data);
        });

        socket.on('disconnect', () => {
            console.log(`User disconnected: ${socket.id}`);
        });
    });
};
