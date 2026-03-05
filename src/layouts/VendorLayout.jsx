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
    CreditCard,
    HelpCircle,
    User,
    Edit,
    Shield,
    Gift,
    TrendingUp,
    FileText,
} from "lucide-react";
import apiVendor from "../lib/api";
import { normalizeImagePath } from "../lib/mappers/operatorMapper";

const VendorLayout = () => {
    const { user, logout, vendorProfile } = useAuth();
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [settingsOpen, setSettingsOpen] = useState(false);
    const navigate = useNavigate();
    const location = useLocation();

    const handleLogout = async () => {
        try{
            if (user?.role === "vendor") {
                await apiVendor.insertionAccess({
                    action: "logout",
                    vendor_id: user.vendorId,
                    id: user.id
                });
            }
        }catch{
            console.log("error");
        }finally{
            localStorage.clear();
            sessionStorage.clear();
            logout();
            navigate("/vendor/login");
        }
    };

    const isActive = (path) => {
        return (
            location.pathname === path ||
            location.pathname.startsWith(`${path}/`)
        );
    };

    const isSettingsActive = () => {
        return (
            isActive("/vendor/settings") ||
            isActive("/vendor/profile") ||
            isActive("/vendor/edit-details") ||
            isActive("/vendor/kyc") ||
            isActive("/vendor/withdrawals")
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
                className={`fixed inset-y-0 left-0 z-30 w-64 flex-shrink-0 transform bg-aorbo-teal text-white transition-transform duration-300 lg:translate-x-0 lg:static lg:inset-auto ${
                    sidebarOpen ? "translate-x-0" : "-translate-x-full"
                }`}
                style={{ minWidth: '256px', maxWidth: '256px' }}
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
                <nav className="mt-5 px-2 space-y-1">
                    {user?.application_status !== "REVERIFY" && user?.application_status !== "KYC_UPDATE_PENDING" && <>
                    {/* Dashboard */}
                    <Link
                        to="/vendor"
                        className={`group flex items-center px-4 py-3 rounded-md transition-all ${
                            isActive("/vendor") &&
                            !isSettingsActive() &&
                            !isActive("/vendor/treks") &&
                            !isActive("/vendor/bookings-customers") &&
                            !isActive("/vendor/reviews") &&
                            !isActive("/vendor/coupons") &&
                            !isActive("/vendor/service-locations") &&
                            !isActive("/vendor/performance") &&
                            !isActive("/vendor/support")
                                ? "bg-white bg-opacity-20 text-white"
                                : "text-white hover:bg-white hover:bg-opacity-10"
                        }`}
                    >
                        <Home className="mr-3 h-5 w-5" />
                        <span>Dashboard</span>
                    </Link>

                    {/* Trek Management */}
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

                    {/* Trek Captains */}
                    <Link
                        to="/vendor/trek-captains"
                        className={`group flex items-center px-4 py-3 rounded-md transition-all ${
                            isActive("/vendor/trek-captains")
                                ? "bg-white bg-opacity-20 text-white"
                                : "text-white hover:bg-white hover:bg-opacity-10"
                        }`}
                    >
                        <User className="mr-3 h-5 w-5" />
                        <span>Trek Captains</span>
                    </Link>

                    {/* Bookings & Customers */}
                    <Link
                        to="/vendor/bookings-customers"
                        className={`group flex items-center px-4 py-3 rounded-md transition-all ${
                            isActive("/vendor/bookings-customers")
                                ? "bg-white bg-opacity-20 text-white"
                                : "text-white hover:bg-white hover:bg-opacity-10"
                        }`}
                    >
                        <Users className="mr-3 h-5 w-5" />
                        <span>Bookings & Customers</span>
                    </Link>

                    {/* Reviews & Feedback */}
                    <Link
                        to="/vendor/reviews"
                        className={`group flex items-center px-4 py-3 rounded-md transition-all ${
                            isActive("/vendor/reviews")
                                ? "bg-white bg-opacity-20 text-white"
                                : "text-white hover:bg-white hover:bg-opacity-10"
                        }`}
                    >
                        <Star className="mr-3 h-5 w-5" />
                        <span>Reviews & Feedback</span>
                    </Link>

                    {/* Coupons Management */}
                    <Link
                        to="/vendor/coupons"
                        className={`group flex items-center px-4 py-3 rounded-md transition-all ${
                            isActive("/vendor/coupons")
                                ? "bg-white bg-opacity-20 text-white"
                                : "text-white hover:bg-white hover:bg-opacity-10"
                        }`}
                    >
                        <Gift className="mr-3 h-5 w-5" />
                        <span>Coupons Management</span>
                    </Link>

                    {/* Wallets & Withdrawals */}
                    <Link
                        to="/vendor/wallets"
                        className={`group flex items-center px-4 py-3 rounded-md transition-all ${
                            isActive("/vendor/wallets")
                                ? "bg-white bg-opacity-20 text-white"
                                : "text-white hover:bg-white hover:bg-opacity-10"
                        }`}
                    >
                        <CreditCard className="mr-3 h-5 w-5" />
                        <span>Wallets & Withdrawals</span>
                    </Link>

                    {/* Service Locations */}
                    {/* <Link
                        to="/vendor/service-locations"
                        className={`group flex items-center px-4 py-3 rounded-md transition-all ${
                            isActive("/vendor/service-locations")
                                ? "bg-white bg-opacity-20 text-white"
                                : "text-white hover:bg-white hover:bg-opacity-10"
                        }`}
                    >
                        <MapPin className="mr-3 h-5 w-5" />
                        <span>Service Locations</span>
                    </Link> */}

                    {/* Performance Insights */}
                    <Link
                        to="/vendor/performance"
                        className={`group flex items-center px-4 py-3 rounded-md transition-all ${
                            isActive("/vendor/performance")
                                ? "bg-white bg-opacity-20 text-white"
                                : "text-white hover:bg-white hover:bg-opacity-10"
                        }`}
                    >
                        <TrendingUp className="mr-3 h-5 w-5" />
                        <span>Performance Insights</span>
                    </Link>

                    {/* Support & FAQs */}
                    <Link
                        to="/vendor/support"
                        className={`group flex items-center px-4 py-3 rounded-md transition-all ${
                            isActive("/vendor/support")
                                ? "bg-white bg-opacity-20 text-white"
                                : "text-white hover:bg-white hover:bg-opacity-10"
                        }`}
                    >
                        <HelpCircle className="mr-3 h-5 w-5" />
                        <span>Support & FAQs</span>
                    </Link>
                    </>}
                    {/* Settings Dropdown */}
                    <div className="relative">
                        <button
                            onClick={() => setSettingsOpen(!settingsOpen)}
                            className={`group flex items-center justify-between w-full px-4 py-3 rounded-md transition-all ${
                                isSettingsActive()
                                    ? "bg-white bg-opacity-20 text-white"
                                    : "text-white hover:bg-white hover:bg-opacity-10"
                            }`}
                        >
                            <div className="flex items-center">
                                <Settings className="mr-3 h-5 w-5" />
                                <span>Settings</span>
                            </div>
                            <svg
                                className={`w-4 h-4 transition-transform ${
                                    settingsOpen ? "rotate-180" : ""
                                }`}
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                    d="M19 9l-7 7-7-7"
                                />
                            </svg>
                        </button>

                        {settingsOpen && (
                            <div className="mt-1 ml-4 space-y-1">
                                <Link
                                    to="/vendor/profile"
                                    className={`group flex items-center px-4 py-2 rounded-md transition-all text-sm ${
                                        isActive("/vendor/profile")
                                            ? "bg-white bg-opacity-20 text-white"
                                            : "text-white hover:bg-white hover:bg-opacity-10"
                                    }`}
                                >
                                    <User className="mr-3 h-4 w-4" />
                                    <span>Profile</span>
                                </Link>
                                {/* 
                                <Link
                                    to="/vendor/edit-details"
                                    className={`group flex items-center px-4 py-2 rounded-md transition-all text-sm ${
                                        isActive("/vendor/edit-details")
                                            ? "bg-white bg-opacity-20 text-white"
                                            : "text-white hover:bg-white hover:bg-opacity-10"
                                    }`}
                                >
                                    <Edit className="mr-3 h-4 w-4" />
                                    <span>Edit Details</span>
                                </Link>
                                <Link
                                    to="/vendor/kyc"
                                    className={`group flex items-center px-4 py-2 rounded-md transition-all text-sm ${
                                        isActive("/vendor/kyc")
                                            ? "bg-white bg-opacity-20 text-white"
                                            : "text-white hover:bg-white hover:bg-opacity-10"
                                    }`}
                                >
                                    <Shield className="mr-3 h-4 w-4" />
                                    <span>Update (KYC)</span>
                                </Link>
                                 */}
                                { user?.application_status !== "REVERIFY" && user?.application_status !== "KYC_UPDATE_PENDING" && <>
                                <Link
                                    to="/vendor/coupons"
                                    className={`group flex items-center px-4 py-2 rounded-md transition-all text-sm ${
                                        isActive("/vendor/coupons")
                                            ? "bg-white bg-opacity-20 text-white"
                                            : "text-white hover:bg-white hover:bg-opacity-10"
                                    }`}
                                >
                                    <Gift className="mr-3 h-4 w-4" />
                                    <span>Manage Coupons</span>
                                </Link>
                                <Link
                                    to="/vendor/withdrawals"
                                    className={`group flex items-center px-4 py-2 rounded-md transition-all text-sm ${
                                        isActive("/vendor/withdrawals")
                                            ? "bg-white bg-opacity-20 text-white"
                                            : "text-white hover:bg-white hover:bg-opacity-10"
                                    }`}
                                >
                                    <CreditCard className="mr-3 h-4 w-4" />
                                    <span>Withdrawals</span>
                                </Link>
                                </>}
                            </div>
                        )}
                    </div>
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
            <div className="flex-1 flex flex-col min-w-0">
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
                                <div className="w-10 h-10 rounded-full overflow-hidden bg-aorbo-teal flex items-center justify-center">
                                {vendorProfile?.business_logo ? (
                                    <img src={normalizeImagePath(vendorProfile.business_logo)} alt="logo" className="w-full h-full object-cover" />
                                ) : (
                                    <span className="text-white font-bold text-sm">
                                    {(user?.name || "V").slice(0, 1).toUpperCase()}
                                    </span>
                                )}
                                </div>
                                <div className="ml-3 leading-tight">
                                    <p className="text-sm font-semibold text-gray-900">
                                        {user?.name || "Vendor"}
                                    </p>
                                    <p className="text-sm text-gray-700 flex items-center gap-2">
                                        {vendorProfile?.business_name || "Vendor"}
                                        <span className="px-2 py-0.5 text-xs font-semibold bg-blue-100 text-blue-700 rounded-full">
                                            {vendorProfile?.vin_id ? vendorProfile.vin_id : `ID:${user?.id || 0}`}
                                        </span>
                                    </p>
                                    <p className="text-xs text-gray-500 truncate max-w-[200px]">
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
