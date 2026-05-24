import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { EmergencyProvider } from './context/EmergencyContext';
import { ProtectedRoute } from './components/ProtectedRoute';
import { DashboardLayout } from './layouts/DashboardLayout';

import { Login } from './pages/Login';
import { Register } from './pages/Register';
import { AmbulanceDashboard } from './pages/AmbulanceDashboard';
import { TrafficDashboard } from './pages/TrafficDashboard';
import { HospitalDashboard } from './pages/HospitalDashboard';
import { Analytics } from './pages/Analytics';
import DriverRegistration from './pages/driver/DriverRegistration';
import AdminPortal from './pages/admin/AdminPortal';

function App() {
  return (
    <AuthProvider>
      <EmergencyProvider>
        <Router>
          <Routes>
            {/* Public Routes */}
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<DriverRegistration />} />
            <Route path="/driver/status" element={<DriverRegistration />} />

            {/* Direct root to appropriate dashboard or login */}
            <Route path="/" element={<ProtectedRoute><DashboardLayout /></ProtectedRoute>} />

            {/* Protected Role-Based Routes wrapped in Layout */}
            <Route element={<ProtectedRoute><DashboardLayout /></ProtectedRoute>}>

              {/* Ambulance Routes */}
              <Route path="/ambulance" element={
                <ProtectedRoute allowedRoles={['ambulance']}>
                  <AmbulanceDashboard />
                </ProtectedRoute>
              } />

              {/* Traffic Police Routes */}
              <Route path="/traffic" element={
                <ProtectedRoute allowedRoles={['traffic']}>
                  <TrafficDashboard />
                </ProtectedRoute>
              } />

              {/* Hospital Routes */}
              <Route path="/hospital" element={
                <ProtectedRoute allowedRoles={['hospital']}>
                  <HospitalDashboard />
                </ProtectedRoute>
              } />

              {/* Shared Analytics Route */}
              <Route path="/analytics" element={
                <ProtectedRoute allowedRoles={['ambulance', 'traffic', 'hospital']}>
                  <Analytics />
                </ProtectedRoute>
              } />

            </Route>

            <Route path="/admin" element={
              <ProtectedRoute allowedRoles={['admin']}>
                <AdminPortal />
              </ProtectedRoute>
            } />

            {/* Global Catch-all */}
            <Route path="*" element={<Navigate to="/login" replace />} />
          </Routes>
        </Router>
      </EmergencyProvider>
    </AuthProvider>
  );
}

export default App;
