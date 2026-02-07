import { Link, useNavigate } from "react-router-dom";
import { useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import {
    Award,
    CheckCircle,
    ChevronRight,
    Calendar,
    BarChart,
} from "lucide-react";
import {
    getBuildConfig,
    getAppTitle,
    getAppDescription,
} from "@/lib/buildConfig";

const Index = () => {
    const navigate = useNavigate();
    const { user } = useAuth();
    const buildConfig = getBuildConfig();

    // Auto-redirect based on build type if user is not authenticated
    useEffect(() => {
        if (!user && (buildConfig.isAdminBuild || buildConfig.isVendorBuild)) {
            navigate(buildConfig.defaultLogin, { replace: true });
        }
    }, [user, buildConfig, navigate]);

    return (
        <div className="min-h-screen flex flex-col">
            <header className="bg-aorbo-teal py-4">
                <div className="container mx-auto px-4 flex justify-between items-center">
                    <div className="flex items-center gap-2">
                        <div className="w-10 h-10 rounded-full bg-aorbo-yellow flex items-center justify-center">
                            <span className="text-black font-bold text-lg">
                                A
                            </span>
                        </div>
                        <span className="text-white text-xl font-bold">
                            {getAppTitle()}
                        </span>
                    </div>
                    <nav>
                        {user ? (
                            <Link
                                to={
                                    user.role === "admin" ? "/admin" : "/vendor"
                                }
                                className="bg-white text-aorbo-teal px-4 py-2 rounded-md font-medium hover:bg-gray-100 transition-colors"
                            >
                                Dashboard
                            </Link>
                        ) : buildConfig.isDefaultBuild ? (
                            <div className="space-x-4">
                                <Link
                                    to="/admin/login"
                                    className="text-white hover:text-gray-200 transition-colors"
                                >
                                    Admin
                                </Link>
                                <Link
                                    to="/vendor/login"
                                    className="text-white hover:text-gray-200 transition-colors"
                                >
                                    Vendor
                                </Link>
                                <Link
                                    to="/agent/login"
                                    className="text-white hover:text-gray-200 transition-colors"
                                >
                                    Agent
                                </Link>
                                <Link
                                    to="/account/login"
                                    className="text-white hover:text-gray-200 transition-colors"
                                >
                                    Account Team
                                </Link>
                                <Link
                                    to="/technical/login"
                                    className="text-white hover:text-gray-200 transition-colors"
                                >
                                    Technical Team
                                </Link>
                                <Link
                                    to="/register"
                                    className="bg-white text-aorbo-teal px-4 py-2 rounded-md font-medium hover:bg-gray-100 transition-colors"
                                >
                                    Register
                                </Link>
                            </div>
                        ) : (
                            <Link
                                to={buildConfig.defaultLogin}
                                className="bg-white text-aorbo-teal px-4 py-2 rounded-md font-medium hover:bg-gray-100 transition-colors"
                            >
                                Login
                            </Link>
                        )}
                    </nav>
                </div>
            </header>

            <section className="bg-aorbo-teal text-white py-16 md:py-24">
                <div className="container mx-auto px-4 grid md:grid-cols-2 gap-8 items-center">
                    <div className="space-y-6 animate-fade-in">
                        <h1 className="text-4xl md:text-5xl font-bold leading-tight">
                            {buildConfig.isAdminBuild
                                ? "Administrative Portal - Manage Aorbo Platform"
                                : buildConfig.isVendorBuild
                                ? "Vendor Portal - Manage Your Treks"
                                : "Ignite travel dreams and bring adventure to life for countless explorers!"}
                        </h1>
                        <p className="text-lg md:text-xl opacity-90">
                            {getAppDescription()}
                        </p>
                        {buildConfig.isDefaultBuild && (
                            <div>
                                <Link
                                    to="/register"
                                    className="inline-flex items-center bg-aorbo-yellow text-black px-6 py-3 rounded-md font-medium hover:bg-opacity-90 transition-colors"
                                >
                                    Become a Partner{" "}
                                    <ChevronRight className="ml-2 h-5 w-5" />
                                </Link>
                            </div>
                        )}
                    </div>
                    <div className="hidden md:block">
                        <div className="rounded-lg overflow-hidden shadow-xl transform translate-y-4 relative bg-white p-4">
                            <div className="absolute -right-12 -top-12 w-24 h-24 rounded-full bg-aorbo-yellow opacity-50"></div>
                            <div className="relative z-10">
                                <img
                                    src="https://images.unsplash.com/photo-1482938289607-e9573fc25ebb?auto=format&fit=crop&w=600&q=80"
                                    alt="Trekking adventure"
                                    className="rounded-md mb-4"
                                />
                                <div className="space-y-2">
                                    <div className="flex items-center gap-2">
                                        <Award className="h-4 w-4 text-aorbo-teal" />
                                        <span className="text-sm font-medium">
                                            Premium Experience
                                        </span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <CheckCircle className="h-4 w-4 text-green-500" />
                                        <span className="text-sm">
                                            Verified Guides
                                        </span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <Calendar className="h-4 w-4 text-blue-500" />
                                        <span className="text-sm">
                                            Flexible Scheduling
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {buildConfig.isDefaultBuild && (
                <>
                    <section className="py-16 bg-gray-50">
                        <div className="container mx-auto px-4">
                            <div className="text-center mb-12">
                                <h2 className="text-3xl font-bold text-gray-900 mb-4">
                                    Why Choose Aorbo?
                                </h2>
                                <p className="text-lg text-gray-600 max-w-2xl mx-auto">
                                    We connect adventure seekers with
                                    experienced local guides, ensuring safe and
                                    unforgettable trekking experiences.
                                </p>
                            </div>
                            <div className="grid md:grid-cols-3 gap-8">
                                <div className="text-center">
                                    <div className="w-16 h-16 bg-aorbo-teal rounded-full flex items-center justify-center mx-auto mb-4">
                                        <Award className="h-8 w-8 text-white" />
                                    </div>
                                    <h3 className="text-xl font-semibold mb-2">
                                        Quality Assurance
                                    </h3>
                                    <p className="text-gray-600">
                                        All our guides are verified and
                                        experienced professionals committed to
                                        providing the best adventure
                                        experiences.
                                    </p>
                                </div>
                                <div className="text-center">
                                    <div className="w-16 h-16 bg-aorbo-teal rounded-full flex items-center justify-center mx-auto mb-4">
                                        <BarChart className="h-8 w-8 text-white" />
                                    </div>
                                    <h3 className="text-xl font-semibold mb-2">
                                        Transparent Pricing
                                    </h3>
                                    <p className="text-gray-600">
                                        Clear, upfront pricing with no hidden
                                        costs. Know exactly what you're paying
                                        for.
                                    </p>
                                </div>
                                <div className="text-center">
                                    <div className="w-16 h-16 bg-aorbo-teal rounded-full flex items-center justify-center mx-auto mb-4">
                                        <CheckCircle className="h-8 w-8 text-white" />
                                    </div>
                                    <h3 className="text-xl font-semibold mb-2">
                                        Safety First
                                    </h3>
                                    <p className="text-gray-600">
                                        Comprehensive safety protocols and
                                        emergency procedures to ensure your
                                        well-being throughout the journey.
                                    </p>
                                </div>
                            </div>
                        </div>
                    </section>

                    <section className="py-16">
                        <div className="container mx-auto px-4 text-center">
                            <h2 className="text-3xl font-bold text-gray-900 mb-4">
                                Ready to Start Your Adventure?
                            </h2>
                            <p className="text-lg text-gray-600 mb-8 max-w-2xl mx-auto">
                                Join thousands of adventurers who have
                                discovered amazing destinations with Aorbo.
                            </p>
                            <div className="flex flex-col sm:flex-row gap-4 justify-center">
                                <Link
                                    to="/register"
                                    className="bg-aorbo-teal text-white px-8 py-3 rounded-md font-medium hover:bg-opacity-90 transition-colors"
                                >
                                    Get Started
                                </Link>
                                <Link
                                    to="/vendor/login"
                                    className="border border-aorbo-teal text-aorbo-teal px-8 py-3 rounded-md font-medium hover:bg-aorbo-teal hover:text-white transition-colors"
                                >
                                    Partner with Us
                                </Link>
                            </div>
                        </div>
                    </section>
                </>
            )}

            <footer className="bg-gray-900 text-white py-8">
                <div className="container mx-auto px-4">
                    <div className="flex flex-col md:flex-row justify-between items-center">
                        <div className="flex items-center gap-2 mb-4 md:mb-0">
                            <div className="w-8 h-8 rounded-full bg-aorbo-yellow flex items-center justify-center">
                                <span className="text-black font-bold text-sm">
                                    A
                                </span>
                            </div>
                            <span className="text-lg font-bold">
                                Aorbo Treks
                            </span>
                        </div>
                        <div className="text-sm text-gray-400">
                            © 2024 Aorbo Treks. All rights reserved.
                        </div>
                    </div>
                </div>
            </footer>
        </div>
    );
};

export default Index;
