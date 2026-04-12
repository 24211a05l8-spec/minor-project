import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import AmbulanceDashboard from './pages/AmbulanceDashboard';
import TrafficDashboard from './pages/TrafficDashboard';
import HospitalDashboard from './pages/HospitalDashboard';
import ProtectedRoute from './components/ProtectedRoute';
import { useMissionStore } from './store/useMissionStore';
import { useAuthStore } from './store/useAuthStore';

const App: React.FC = () => {
  const { connectSocket } = useMissionStore();
  const { init } = useAuthStore();

  useEffect(() => {
    init();
    connectSocket();
  }, [init, connectSocket]);

  return (
    <Router>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/" element={<LandingPage />} />
        <Route path="/driver" element={<ProtectedRoute allowedRole="driver"><AmbulanceDashboard /></ProtectedRoute>} />
        <Route path="/police" element={<ProtectedRoute allowedRole="police"><TrafficDashboard /></ProtectedRoute>} />
        <Route path="/hospital" element={<ProtectedRoute allowedRole="hospital"><HospitalDashboard /></ProtectedRoute>} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
};

export default App;
