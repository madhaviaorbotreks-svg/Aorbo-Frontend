import { useAuth } from "@/contexts/AuthContext";
import { Navigate } from "react-router-dom";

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
        return <Navigate to="/login" replace={true} />;
    }

    if (role && user.role !== role) {
        return <Navigate to="/" replace={true} />;
    }

    return <>{children}</>;
};

export default Protected;
