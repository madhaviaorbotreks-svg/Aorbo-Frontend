import { useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { ArrowLeft } from "lucide-react";

const Login = () => {
    const navigate = useNavigate();
    const { user, isLoading } = useAuth();

    // Redirect if user is already authenticated
    useEffect(() => {
        if (!isLoading && user) {
            // Redirect based on user role
            if (user.role === "admin") {
                navigate("/admin", { replace: true });
            } else if (user.role === "vendor") {
                navigate("/vendor", { replace: true });
            } else {
                navigate("/", { replace: true });
            }
        }
    }, [user, isLoading, navigate]);

    // Show loading while checking authentication
    if (isLoading) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="text-center">
                    <div className="w-12 h-12 rounded-full bg-aorbo-yellow flex items-center justify-center mx-auto mb-4">
                        <span className="text-black font-bold text-xl">A</span>
                    </div>
                    <p className="text-gray-600">Loading...</p>
                </div>
            </div>
        );
    }

    // Don't render login form if user is authenticated
    if (user) {
        return null;
    }

    return (
        <div className="min-h-screen bg-gray-50 flex">
            <div className="flex-1 flex flex-col justify-center px-4 py-12 sm:px-6 lg:px-20 xl:px-24">
                <div className="mx-auto w-full max-w-sm">
                    <div className="mb-6">
                        <Link
                            to="/"
                            className="flex items-center text-sm text-gray-600 hover:text-gray-900"
                        >
                            <ArrowLeft className="mr-2 h-4 w-4" />
                            Back to home
                        </Link>
                    </div>
                    <div className="flex justify-center mb-6">
                        <div className="w-12 h-12 rounded-full bg-aorbo-yellow flex items-center justify-center">
                            <span className="text-black font-bold text-xl">
                                A
                            </span>
                        </div>
                    </div>
                    <h2 className="mt-6 text-3xl font-bold text-center text-gray-900">
                        Choose your login type
                    </h2>
                    <p className="mt-2 text-sm text-center text-gray-600">
                        Select your portal type or{" "}
                        <Link
                            to="/register"
                            className="font-medium text-aorbo-teal hover:text-aorbo-teal/90"
                        >
                            register a new account
                        </Link>
                    </p>
                </div>
                <div className="mt-8 mx-auto w-full max-w-sm">
                    <div className="bg-white py-8 px-4 shadow sm:rounded-lg sm:px-10">
                        <div className="space-y-6">
                            <div>
                                <Link
                                    to="/admin/login"
                                    className="w-full bg-red-600 hover:bg-red-700 text-white px-4 py-3 rounded-md font-medium flex items-center justify-center transition-colors"
                                >
                                    <div className="w-6 h-6 rounded-full bg-white flex items-center justify-center mr-3">
                                        <span className="text-red-600 font-bold text-sm">
                                            A
                                        </span>
                                    </div>
                                    Admin Login
                                </Link>
                            </div>
                            <div>
                                <Link
                                    to="/vendor/login"
                                    className="w-full bg-green-600 hover:bg-green-700 text-white px-4 py-3 rounded-md font-medium flex items-center justify-center transition-colors"
                                >
                                    <div className="w-6 h-6 rounded-full bg-white flex items-center justify-center mr-3">
                                        <span className="text-green-600 font-bold text-sm">
                                            V
                                        </span>
                                    </div>
                                    Vendor Login
                                </Link>
                            </div>
                            <div>
                                <Link
                                    to="/agent/login"
                                    className="w-full bg-blue-600 hover:bg-blue-700 text-white px-4 py-3 rounded-md font-medium flex items-center justify-center transition-colors"
                                >
                                    <div className="w-6 h-6 rounded-full bg-white flex items-center justify-center mr-3">
                                        <span className="text-blue-600 font-bold text-sm">A</span>
                                    </div>
                                    Agent
                                </Link>
                            </div>
                            <div>
                                <Link
                                    to="/account/login"
                                    className="w-full bg-yellow-600 hover:bg-yellow-700 text-white px-4 py-3 rounded-md font-medium flex items-center justify-center transition-colors"
                                >
                                    <div className="w-6 h-6 rounded-full bg-white flex items-center justify-center mr-3">
                                        <span className="text-yellow-600 font-bold text-sm">
                                            A
                                        </span>
                                    </div>
                                    Account Team
                                </Link>
                            </div>
                            <div>
                                <Link
                                    to="/technical/login"
                                    className="w-full bg-blue-600 hover:bg-blue-700 text-white px-4 py-3 rounded-md font-medium flex items-center justify-center transition-colors"
                                >
                                    <div className="w-6 h-6 rounded-full bg-white flex items-center justify-center mr-3">
                                        <span className="text-blue-600 font-bold text-sm">
                                            T
                                        </span>
                                    </div>
                                    Technical Team
                                </Link>
                            </div>
                        </div>
                        <div className="mt-6">
                            <div className="relative">
                                <div className="absolute inset-0 flex items-center">
                                    <div className="w-full border-t border-gray-300" />
                                </div>
                                <div className="relative flex justify-center text-sm">
                                    <span className="bg-white px-2 text-gray-500">
                                        Demo accounts
                                    </span>
                                </div>
                            </div>
                            <div className="mt-6 text-center">
                                <p className="text-sm text-gray-500">
                                    Choose your login type above to access the
                                    respective portal
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            <div className="hidden lg:block relative w-0 flex-1">
                <img
                    className="absolute inset-0 h-full w-full object-cover"
                    src="https://images.unsplash.com/photo-1513836279014-a89f7a76ae86?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=1588&q=80"
                    alt="Hiking in mountains"
                />
            </div>
        </div>
    );
};

export default Login;
