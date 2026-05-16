import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext.jsx';

export function ProtectedRoute({ children }) {
    const { isAuthenticated, isBootstrapping } = useAuth();
    const location = useLocation();

    if (isBootstrapping) {
        return <div className="screen-center">Checking session...</div>;
    }

    if (!isAuthenticated) {
        return <Navigate to="/login" state={{ from: location }} replace />;
    }

    return children;
}
