class LocalMockSocketService {
    constructor() {
        this.channel = new BroadcastChannel('green_corridor_sync');
        this.callbacks = {};

        this.channel.onmessage = (event) => {
            const { type, data } = event.data;
            this._triggerLocal(type, data);
        };
    }

    _triggerLocal(type, data) {
        if (this.callbacks[type]) {
            this.callbacks[type].forEach(cb => cb(data));
        }
    }

    connect() {
        return this;
    }

    disconnect() { }

    emit(event, data) {
        let broadcastType = event;

        // Mock backend transformations & state persistence
        if (event === 'startEmergency') {
            broadcastType = 'newEmergency';
            const existing = this.getInitialState();
            existing.push(data);
            localStorage.setItem('mock_active_emergencies', JSON.stringify(existing));
        } else if (event === 'locationUpdate') {
            const existing = this.getInitialState();
            const updated = existing.map(e => e.id === data.id ? { ...e, location: data.location } : e);
            localStorage.setItem('mock_active_emergencies', JSON.stringify(updated));
        } else if (event === 'emergencyCompleted') {
            const existing = this.getInitialState();
            const updated = existing.filter(e => e.id !== data.id);
            localStorage.setItem('mock_active_emergencies', JSON.stringify(updated));
        }

        // Broadcast to other tabs entirely
        this.channel.postMessage({ type: broadcastType, data });
        // Optionally trigger locally. The EmergencyContext currently expects newEmergency to be triggered.
        if (broadcastType !== event) {
            this._triggerLocal(broadcastType, data);
        }
    }

    on(event, callback) {
        if (!this.callbacks[event]) this.callbacks[event] = [];
        this.callbacks[event].push(callback);
    }

    off(event) {
        this.callbacks[event] = [];
    }

    getInitialState() {
        try {
            return JSON.parse(localStorage.getItem('mock_active_emergencies') || '[]');
        } catch (e) {
            return [];
        }
    }
}

export const socketService = new LocalMockSocketService();
