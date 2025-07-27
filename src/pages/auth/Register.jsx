import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ArrowLeft, CheckCircle } from "lucide-react";

const Register = () => {
    const navigate = useNavigate();
    const { register, user, isLoading } = useAuth();
    const [formData, setFormData] = useState({
        name: "",
        email: "",
        phone: "",
        password: "",
        confirmPassword: "",
        agreeTerms: false,
    });
    const [isSubmitting, setIsSubmitting] = useState(false);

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

    // Don't render register form if user is authenticated
    if (user) {
        return null;
    }

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData({
            ...formData,
            [name]: type === "checkbox" ? checked : value,
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        // Validation
        if (
            !formData.name ||
            !formData.email ||
            !formData.phone ||
            !formData.password
        ) {
            toast.error("Please fill in all required fields");
            return;
        }
        if (formData.password !== formData.confirmPassword) {
            toast.error("Passwords do not match");
            return;
        }
        if (!formData.agreeTerms) {
            toast.error("Please agree to the terms and conditions");
            return;
        }

        try {
            setIsSubmitting(true);
            await register(
                formData.name,
                formData.email,
                formData.phone,
                formData.password
            );
            toast.success("Registration successful!");

            // Redirect based on user role
            const storedUser = localStorage.getItem("aorboUser");
            if (storedUser) {
                const user = JSON.parse(storedUser);
                if (user.role === "admin") {
                    navigate("/admin");
                } else if (user.role === "vendor") {
                    navigate("/vendor");
                } else {
                    navigate("/");
                }
            } else {
                navigate("/registration");
            }
        } catch (error) {
            toast.error(error.message || "Failed to register");
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 flex">
            <div className="flex-1 flex flex-col justify-center px-4 py-12 sm:px-6 lg:flex-none lg:px-20 xl:px-24">
                <div className="mx-auto w-full max-w-sm lg:w-96">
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
                    <h2 className="mt-6 text-3xl font-bold text-gray-900">
                        Create your vendor account
                    </h2>
                    <p className="mt-2 text-sm text-gray-600">
                        Already registered?{" "}
                        <Link
                            to="/login"
                            className="font-medium text-aorbo-teal hover:text-aorbo-teal/90"
                        >
                            Sign in to your account
                        </Link>
                    </p>
                    <div className="mt-8">
                        <div className="bg-white py-8 px-4 shadow sm:rounded-lg sm:px-10">
                            <form className="space-y-6" onSubmit={handleSubmit}>
                                <div>
                                    <label
                                        htmlFor="name"
                                        className="block text-sm font-medium text-gray-700"
                                    >
                                        Company/Business Name
                                    </label>
                                    <div className="mt-1">
                                        <Input
                                            id="name"
                                            name="name"
                                            type="text"
                                            autoComplete="organization"
                                            required
                                            value={formData.name}
                                            onChange={handleChange}
                                            className="block w-full"
                                        />
                                    </div>
                                </div>
                                <div>
                                    <label
                                        htmlFor="email"
                                        className="block text-sm font-medium text-gray-700"
                                    >
                                        Email address
                                    </label>
                                    <div className="mt-1">
                                        <Input
                                            id="email"
                                            name="email"
                                            type="email"
                                            autoComplete="email"
                                            required
                                            value={formData.email}
                                            onChange={handleChange}
                                            className="block w-full"
                                        />
                                    </div>
                                </div>
                                <div>
                                    <label
                                        htmlFor="phone"
                                        className="block text-sm font-medium text-gray-700"
                                    >
                                        Phone number
                                    </label>
                                    <div className="mt-1">
                                        <Input
                                            id="phone"
                                            name="phone"
                                            type="tel"
                                            autoComplete="tel"
                                            required
                                            value={formData.phone}
                                            onChange={handleChange}
                                            className="block w-full"
                                        />
                                    </div>
                                </div>
                                <div>
                                    <label
                                        htmlFor="password"
                                        className="block text-sm font-medium text-gray-700"
                                    >
                                        Password
                                    </label>
                                    <div className="mt-1">
                                        <Input
                                            id="password"
                                            name="password"
                                            type="password"
                                            autoComplete="new-password"
                                            required
                                            value={formData.password}
                                            onChange={handleChange}
                                            className="block w-full"
                                        />
                                    </div>
                                </div>
                                <div>
                                    <label
                                        htmlFor="confirmPassword"
                                        className="block text-sm font-medium text-gray-700"
                                    >
                                        Confirm Password
                                    </label>
                                    <div className="mt-1">
                                        <Input
                                            id="confirmPassword"
                                            name="confirmPassword"
                                            type="password"
                                            required
                                            value={formData.confirmPassword}
                                            onChange={handleChange}
                                            className="block w-full"
                                        />
                                    </div>
                                </div>
                                <div className="flex items-start">
                                    <div className="flex items-center h-5">
                                        <input
                                            id="agreeTerms"
                                            name="agreeTerms"
                                            type="checkbox"
                                            checked={formData.agreeTerms}
                                            onChange={handleChange}
                                            className="h-4 w-4 rounded border-gray-300 text-aorbo-teal focus:ring-aorbo-teal"
                                        />
                                    </div>
                                    <div className="ml-3 text-sm">
                                        <label
                                            htmlFor="agreeTerms"
                                            className="font-medium text-gray-700"
                                        >
                                            I agree to the{" "}
                                            <a
                                                href="#"
                                                className="text-aorbo-teal hover:text-aorbo-teal/90"
                                            >
                                                terms and conditions
                                            </a>
                                        </label>
                                    </div>
                                </div>
                                <div className="pt-2">
                                    <Button
                                        type="submit"
                                        className="w-full bg-aorbo-teal hover:bg-aorbo-teal/90"
                                        disabled={isSubmitting}
                                    >
                                        {isSubmitting
                                            ? "Creating account..."
                                            : "Create account"}
                                    </Button>
                                </div>
                            </form>
                            <div className="mt-6 space-y-4">
                                <div className="relative">
                                    <div className="absolute inset-0 flex items-center">
                                        <div className="w-full border-t border-gray-300" />
                                    </div>
                                    <div className="relative flex justify-center text-sm">
                                        <span className="bg-white px-2 text-gray-500">
                                            Why join as a vendor?
                                        </span>
                                    </div>
                                </div>
                                <div className="space-y-3">
                                    <div className="flex items-start">
                                        <CheckCircle className="h-5 w-5 text-aorbo-teal mt-0.5 mr-2" />
                                        <p className="text-sm text-gray-600">
                                            Reach thousands of adventure
                                            enthusiasts across India
                                        </p>
                                    </div>
                                    <div className="flex items-start">
                                        <CheckCircle className="h-5 w-5 text-aorbo-teal mt-0.5 mr-2" />
                                        <p className="text-sm text-gray-600">
                                            Simple booking management and
                                            payment processing
                                        </p>
                                    </div>
                                    <div className="flex items-start">
                                        <CheckCircle className="h-5 w-5 text-aorbo-teal mt-0.5 mr-2" />
                                        <p className="text-sm text-gray-600">
                                            Detailed analytics to grow your
                                            trekking business
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            <div className="hidden lg:block relative w-0 flex-1">
                <img
                    className="absolute inset-0 h-full w-full object-cover"
                    src="https://images.unsplash.com/photo-1501854140801-50d01698950b?auto=format&fit=crop&w=1500&q=80"
                    alt="Mountain trek"
                />
            </div>
        </div>
    );
};

export default Register;
