import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Loader } from './Loader';

export const ProtectedRoute = ({ children, allowedRoles }) => {
    const { isAuthenticated, user, loading } = useAuth();

    if (loading) {
        return (
            <div className="h-screen w-screen flex items-center justify-center bg-gray-50">
                <Loader />
            </div>
        );
    }

    if (!isAuthenticated) {
        return <Navigate to="/login" replace />;
    }

    if (allowedRoles && user && !allowedRoles.includes(user.role)) {
        // Redirect to their default dashboard based on their role
        switch (user.role) {
            case 'ambulance':
                return <Navigate to="/ambulance" replace />;
            case 'traffic':
                return <Navigate to="/traffic" replace />;
            case 'hospital':
                return <Navigate to="/hospital" replace />;
            default:
                return <Navigate to="/login" replace />;
        }
    }

    return children;
};
