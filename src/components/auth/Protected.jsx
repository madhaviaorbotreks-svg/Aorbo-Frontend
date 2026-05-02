import { useAuth } from "@/contexts/AuthContext";
import { Navigate } from "react-router-dom";
import PropTypes from 'prop-types';

const Protected = ({ children, role }) => {
    const { user, isLoading } = useAuth();

    if (isLoading) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                Loading...
            </div>
        );
    }

    if (!user) {
        // Prevent aggressive redirects before storage is checked
        const storedToken = localStorage.getItem("aorboToken");
        if (storedToken) {
            return (
                <div className="flex items-center justify-center min-h-screen">
                    Loading Access...
                </div>
            );
        }
        
        if (role === "admin") return <Navigate to="/admin/login" replace={true} />;
        if (role === "vendor") return <Navigate to="/vendor/login" replace={true} />;
        return <Navigate to="/login" replace={true} />;
    }

    if (role && user.role !== role) {
        console.warn(`Role mismatch: expected ${role}, got ${user.role}`);
        return <Navigate to="/" replace={true} />;
    }

    return <>{children}</>;
};

Protected.propTypes = {
    children: PropTypes.node.isRequired,
    role: PropTypes.string
};

export default Protected;
