import React, { useState } from "react";
import { Link, useNavigate, useLocation, Outlet } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import {
    Home,
    Map,
    Users,
    Calendar,
    Star,
    MessageSquare,
    BarChart3,
    Settings,
    Menu,
    X,
    LogOut,
    MapPin,
    Mountain,
} from "lucide-react";

const VendorLayout = () => {
    const { user, logout } = useAuth();
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const navigate = useNavigate();
    const location = useLocation();

    const handleLogout = () => {
        logout();
        navigate("/login");
    };

    const isActive = (path) => {
        return (
            location.pathname === path ||
            location.pathname.startsWith(`${path}/`)
        );
    };

    return (
        <div className="flex min-h-screen">
            <div
                className="fixed inset-0 z-20 bg-black/50 lg:hidden"
                onClick={() => setSidebarOpen(false)}
                style={{
                    display: sidebarOpen ? "block" : "none",
                }}
            />
            <aside
                className={`fixed inset-y-0 left-0 z-30 w-64 transform bg-aorbo-teal text-white transition-transform duration-300 lg:translate-x-0 lg:static lg:inset-auto ${
                    sidebarOpen ? "translate-x-0" : "-translate-x-full"
                }`}
            >
                <div className="flex h-16 items-center justify-center px-4 bg-aorbo-teal">
                    <Link to="/vendor" className="flex items-center gap-2">
                        <div className="w-10 h-10 rounded-full bg-aorbo-yellow flex items-center justify-center">
                            <span className="text-black font-bold text-lg">
                                A
                            </span>
                        </div>
                        <span className="text-xl font-bold">Aorbo Treks</span>
                    </Link>
                </div>
                <nav className="mt-5 px-2">
                    <Link
                        to="/vendor"
                        className={`group flex items-center px-4 py-3 rounded-md transition-all ${
                            isActive("/vendor") &&
                            !isActive("/vendor/treks") &&
                            !isActive("/vendor/bookings") &&
                            !isActive("/vendor/customers") &&
                            !isActive("/vendor/payments") &&
                            !isActive("/vendor/reviews") &&
                            !isActive("/vendor/messages") &&
                            !isActive("/vendor/reports") &&
                            !isActive("/vendor/settings") &&
                            !isActive("/vendor/locations") &&
                            !isActive("/vendor/destinations") &&
                            !isActive("/vendor/withdrawals") &&
                            !isActive("/vendor/coupons")
                                ? "bg-white bg-opacity-20 text-white"
                                : "text-white hover:bg-white hover:bg-opacity-10"
                        }`}
                    >
                        <Home className="mr-3 h-5 w-5" />
                        <span>Dashboard</span>
                    </Link>
                    <Link
                        to="/vendor/treks"
                        className={`group flex items-center px-4 py-3 rounded-md transition-all ${
                            isActive("/vendor/treks")
                                ? "bg-white bg-opacity-20 text-white"
                                : "text-white hover:bg-white hover:bg-opacity-10"
                        }`}
                    >
                        <Map className="mr-3 h-5 w-5" />
                        <span>Trek Management</span>
                    </Link>
                    <Link
                        to="/vendor/bookings"
                        className={`group flex items-center px-4 py-3 rounded-md transition-all ${
                            isActive("/vendor/bookings")
                                ? "bg-white bg-opacity-20 text-white"
                                : "text-white hover:bg-white hover:bg-opacity-10"
                        }`}
                    >
                        <Calendar className="mr-3 h-5 w-5" />
                        <span>Bookings</span>
                    </Link>
                    <Link
                        to="/vendor/customers"
                        className={`group flex items-center px-4 py-3 rounded-md transition-all ${
                            isActive("/vendor/customers")
                                ? "bg-white bg-opacity-20 text-white"
                                : "text-white hover:bg-white hover:bg-opacity-10"
                        }`}
                    >
                        <Users className="mr-3 h-5 w-5" />
                        <span>Customers</span>
                    </Link>
                    <Link
                        to="/vendor/payments"
                        className={`group flex items-center px-4 py-3 rounded-md transition-all ${
                            isActive("/vendor/payments")
                                ? "bg-white bg-opacity-20 text-white"
                                : "text-white hover:bg-white hover:bg-opacity-10"
                        }`}
                    >
                        <BarChart3 className="mr-3 h-5 w-5" />
                        <span>Payments</span>
                    </Link>
                    <Link
                        to="/vendor/reviews"
                        className={`group flex items-center px-4 py-3 rounded-md transition-all ${
                            isActive("/vendor/reviews")
                                ? "bg-white bg-opacity-20 text-white"
                                : "text-white hover:bg-white hover:bg-opacity-10"
                        }`}
                    >
                        <Star className="mr-3 h-5 w-5" />
                        <span>Reviews</span>
                    </Link>
                    <Link
                        to="/vendor/messages"
                        className={`group flex items-center px-4 py-3 rounded-md transition-all ${
                            isActive("/vendor/messages")
                                ? "bg-white bg-opacity-20 text-white"
                                : "text-white hover:bg-white hover:bg-opacity-10"
                        }`}
                    >
                        <MessageSquare className="mr-3 h-5 w-5" />
                        <span>Messages</span>
                    </Link>
                    <Link
                        to="/vendor/reports"
                        className={`group flex items-center px-4 py-3 rounded-md transition-all ${
                            isActive("/vendor/reports")
                                ? "bg-white bg-opacity-20 text-white"
                                : "text-white hover:bg-white hover:bg-opacity-10"
                        }`}
                    >
                        <BarChart3 className="mr-3 h-5 w-5" />
                        <span>Reports</span>
                    </Link>
                    <Link
                        to="/vendor/manage-locations"
                        className={`group flex items-center px-4 py-3 rounded-md transition-all ${
                            isActive("/vendor/manage-locations")
                                ? "bg-white bg-opacity-20 text-white"
                                : "text-white hover:bg-white hover:bg-opacity-10"
                        }`}
                    >
                        <MapPin className="mr-3 h-5 w-5" />
                        <span>Manage Locations</span>
                    </Link>
                    <Link
                        to="/vendor/destinations"
                        className={`group flex items-center px-4 py-3 rounded-md transition-all ${
                            isActive("/vendor/destinations")
                                ? "bg-white bg-opacity-20 text-white"
                                : "text-white hover:bg-white hover:bg-opacity-10"
                        }`}
                    >
                        <Mountain className="mr-3 h-5 w-5" />
                        <span>Destinations</span>
                    </Link>
                    <Link
                        to="/vendor/withdrawals"
                        className={`group flex items-center px-4 py-3 rounded-md transition-all ${
                            isActive("/vendor/withdrawals")
                                ? "bg-white bg-opacity-20 text-white"
                                : "text-white hover:bg-white hover:bg-opacity-10"
                        }`}
                    >
                        <BarChart3 className="mr-3 h-5 w-5" />
                        <span>Withdrawals</span>
                    </Link>
                    <Link
                        to="/vendor/coupons"
                        className={`group flex items-center px-4 py-3 rounded-md transition-all ${
                            isActive("/vendor/coupons")
                                ? "bg-white bg-opacity-20 text-white"
                                : "text-white hover:bg-white hover:bg-opacity-10"
                        }`}
                    >
                        <BarChart3 className="mr-3 h-5 w-5" />
                        <span>Coupons</span>
                    </Link>
                    <Link
                        to="/vendor/settings"
                        className={`group flex items-center px-4 py-3 rounded-md transition-all ${
                            isActive("/vendor/settings")
                                ? "bg-white bg-opacity-20 text-white"
                                : "text-white hover:bg-white hover:bg-opacity-10"
                        }`}
                    >
                        <Settings className="mr-3 h-5 w-5" />
                        <span>Settings</span>
                    </Link>
                </nav>
                <div className="absolute bottom-0 left-0 right-0 p-4">
                    <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center">
                            <div className="w-8 h-8 rounded-full bg-aorbo-yellow flex items-center justify-center">
                                <span className="text-black font-bold text-sm">
                                    {user?.name?.charAt(0) || "V"}
                                </span>
                            </div>
                            <div className="ml-3">
                                <p className="text-sm font-medium text-white">
                                    {user?.name || "Vendor"}
                                </p>
                                <p className="text-xs text-white opacity-75">
                                    {user?.email}
                                </p>
                            </div>
                        </div>
                    </div>
                    <button
                        onClick={handleLogout}
                        className="w-full flex items-center px-4 py-2 text-white hover:bg-white hover:bg-opacity-10 rounded-md transition-all"
                    >
                        <LogOut className="mr-3 h-4 w-4" />
                        <span>Logout</span>
                    </button>
                </div>
            </aside>
            <div className="flex-1 flex flex-col">
                <header className="bg-white shadow-sm border-b">
                    <div className="flex items-center justify-between px-4 py-3">
                        <button
                            onClick={() => setSidebarOpen(true)}
                            className="lg:hidden p-2 rounded-md text-gray-600 hover:bg-gray-100"
                        >
                            <Menu className="h-5 w-5" />
                        </button>
                        <div className="flex-1" />
                        <div className="flex items-center space-x-4">
                            <div className="hidden md:flex items-center">
                                <div className="w-8 h-8 rounded-full bg-aorbo-teal flex items-center justify-center">
                                    <span className="text-white font-bold text-sm">
                                        {user?.name?.charAt(0) || "V"}
                                    </span>
                                </div>
                                <div className="ml-3">
                                    <p className="text-sm font-medium text-gray-900">
                                        {user?.name || "Vendor"}
                                    </p>
                                    <p className="text-xs text-gray-500">
                                        {user?.email}
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                </header>
                <main className="flex-1 p-6">
                    <Outlet />
                </main>
            </div>
        </div>
    );
};

export default VendorLayout;
