import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ArrowLeft, Loader2, Mountain } from "lucide-react";

const VendorRegistration = () => {
    const navigate = useNavigate();
    const [phoneNumber, setPhoneNumber] = useState("");
    const [isLoading, setIsLoading] = useState(false);

    const handleSendOTP = async () => {
        if (!phoneNumber || phoneNumber.length < 10) {
            toast.error("Please enter a valid phone number");
            return;
        }

        setIsLoading(true);
        try {
            // Generate random 6-digit OTP
            const randomOTP = Math.floor(100000 + Math.random() * 900000).toString();
            console.log("Sending OTP for phone:", phoneNumber, "Generated OTP:", randomOTP);
            
            // Simulate API delay
            await new Promise(resolve => setTimeout(resolve, 1000));
            
            // Store phone number and OTP for next step
            localStorage.setItem("registrationPhone", phoneNumber);
            localStorage.setItem("staticOTP", randomOTP);
            
            toast.success(`OTP sent successfully! view in console log to verify.`);
            // Navigate to OTP verification page
            navigate("/vendor/otp-verification");
        } catch (error) {
            console.error("OTP Error:", error);
            toast.error(error.message || "Failed to send OTP. Please try again.");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-green-900 to-green-800 flex">
            <div className="flex-1 flex flex-col justify-center px-4 py-12 sm:px-6 lg:px-20 xl:px-24">
                <div className="mx-auto w-full max-w-md">
                    <div className="mb-6">
                        <Link
                            to="/vendor/login"
                            className="flex items-center text-sm text-green-200 hover:text-green-100"
                        >
                            <ArrowLeft className="mr-2 h-4 w-4" />
                            Back to login
                        </Link>
                    </div>
                    
                    {/* Header Section - OUTSIDE the box */}
                    <div className="text-center mb-8">
                        <div className="w-16 h-16 rounded-full bg-green-700 flex items-center justify-center mx-auto mb-4">
                            <Mountain className="h-8 w-8 text-white" />
                        </div>
                        <h2 className="text-3xl font-bold text-white mb-2">
                            Join TrekVendor Pro
                        </h2>
                        <p className="text-green-100 text-sm">
                            Start your growth journey today
                        </p>
                    </div>
                    
                    {/* Form Section - INSIDE the green box */}
                    <div className="bg-green-600 rounded-2xl shadow-2xl p-8 border border-green-500">
                        <form className="space-y-6" onSubmit={(e) => { e.preventDefault(); handleSendOTP(); }}>
                            <div>
                                <Label htmlFor="phone" className="text-sm font-medium text-white mb-2 block">
                                    Mobile Number
                                </Label>
                                <Input
                                    id="phone"
                                    type="tel"
                                    value={phoneNumber}
                                    onChange={(e) => setPhoneNumber(e.target.value)}
                                    placeholder="+91 9876543210"
                                    className="h-12 bg-green-700 border-green-500 text-white placeholder-white focus:border-green-400 focus:ring-green-400 rounded-xl"
                                />
                            </div>

                            <Button
                                type="submit"
                                disabled={isLoading || !phoneNumber}
                                className="w-full h-12 bg-green-700 hover:bg-green-800 text-white rounded-xl font-semibold shadow-lg"
                            >
                                {isLoading ? (
                                    <Loader2 className="h-5 w-5 animate-spin" />
                                ) : (
                                    "Get OTP & Start Growing"
                                )}
                            </Button>

                            <div className="text-center">
                                <p className="text-xs text-green-200">
                                    By continuing, you agree to{" "}
                                    <a href="#" className="text-white hover:underline">Terms</a>{" "}
                                    &{" "}
                                    <a href="#" className="text-white hover:underline">Privacy</a>
                                </p>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
            <div className="hidden lg:block relative w-0 flex-1">
                <img
                    className="absolute inset-0 h-full w-full object-cover opacity-30"
                    src="https://images.unsplash.com/photo-1513836279014-a89f7a76ae86?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=1588&q=80"
                    alt="Mountain landscape"
                />
                <div className="absolute inset-0 bg-gradient-to-r from-green-900/50 to-green-800/50"></div>
            </div>
        </div>
    );
};

export default VendorRegistration;

