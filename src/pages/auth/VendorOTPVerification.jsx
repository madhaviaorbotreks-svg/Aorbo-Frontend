import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ArrowLeft, Loader2, Mountain } from "lucide-react";

const VendorOTPVerification = () => {
    const navigate = useNavigate();
    const [otp, setOtp] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [phoneNumber] = useState(localStorage.getItem("registrationPhone") || "");
    const [generatedOTP, setGeneratedOTP] = useState("");

    // Generate random 6-digit OTP on component mount
    useEffect(() => {
        const randomOTP = Math.floor(100000 + Math.random() * 900000).toString();
        setGeneratedOTP(randomOTP);
        localStorage.setItem("staticOTP", randomOTP);
        console.log("Generated OTP:", randomOTP);
    }, []);

    const handleVerifyOTP = async () => {
        if (!otp || otp.length !== 6) {
            toast.error("Please enter a valid 6-digit OTP");
            return;
        }

        setIsLoading(true);
        try {
            // Verify against generated OTP
            console.log("Verifying OTP:", otp, "Expected:", generatedOTP);
            
            // Simulate API delay
            await new Promise(resolve => setTimeout(resolve, 1000));
            
            if (otp === generatedOTP) {
                // Store temp token for KYC process (static for testing)
                localStorage.setItem("tempToken", "static-temp-token-12345");
                localStorage.setItem("verifiedPhone", phoneNumber);
                
                console.log("OTP verified successfully! Redirecting to KYC onboarding...");
                toast.success("OTP verified successfully!");
                
                // Navigate to KYC onboarding
                setTimeout(() => {
                    console.log("Navigating to /vendor/kyc-onboarding");
                    navigate("/vendor/kyc-onboarding");
                }, 1000);
            } else {
                throw new Error(`Invalid OTP. Please use ${generatedOTP} for testing.`);
            }
        } catch (error) {
            toast.error(error.message || "Invalid OTP. Please try again.");
        } finally {
            setIsLoading(false);
        }
    };

    const handleResendOTP = async () => {
        setIsLoading(true);
        try {
            // Generate new random OTP
            const newOTP = Math.floor(100000 + Math.random() * 900000).toString();
            setGeneratedOTP(newOTP);
            localStorage.setItem("staticOTP", newOTP);
            
            console.log("Resending new OTP for phone:", phoneNumber, "New OTP:", newOTP);
            
            // Simulate API delay
            await new Promise(resolve => setTimeout(resolve, 1000));
            
            toast.success(`OTP resent successfully! Use ${newOTP} to verify.`);
        } catch (error) {
            toast.error(error.message || "Failed to resend OTP");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-green-900 to-green-800 flex">
            <div className="flex-1 flex flex-col justify-center px-4 py-12 sm:px-6 lg:px-20 xl:px-24">
                <div className="mx-auto w-full max-w-md">
                    
                    {/* Header Section - OUTSIDE the box */}
                    <div className="text-center mb-8">
                        <div className="w-16 h-16 rounded-full bg-green-700 flex items-center justify-center mx-auto mb-4">
                            <Mountain className="h-8 w-8 text-white" />
                        </div>
                        <h2 className="text-3xl font-bold text-white mb-2">
                            Verify Your Number
                        </h2>
                        <p className="text-green-100 text-sm">
                            We've sent a 6-digit code to {phoneNumber}
                        </p>
                    </div>
                    
                    {/* Form Section - INSIDE the green box */}
                    <div className="bg-green-600 rounded-2xl shadow-2xl p-8 border border-green-500">
                        <form className="space-y-6" onSubmit={(e) => { e.preventDefault(); handleVerifyOTP(); }}>
                            <div>
                                <Label htmlFor="otp" className="text-sm font-medium text-white mb-2 block">
                                    Enter 6-Digit OTP
                                </Label>
                                <Input
                                    id="otp"
                                    type="text"
                                    value={otp}
                                    onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                                    placeholder="123456"
                                    className="h-12 bg-green-700 border-green-500 text-white placeholder-white focus:border-green-400 focus:ring-green-400 rounded-xl text-center text-lg tracking-widest"
                                    maxLength={6}
                                />
                            </div>

                            <Button
                                type="submit"
                                disabled={isLoading || otp.length !== 6}
                                className="w-full h-12 bg-green-700 hover:bg-green-800 text-white rounded-xl font-semibold shadow-lg"
                            >
                                {isLoading ? (
                                    <Loader2 className="h-5 w-5 animate-spin" />
                                ) : (
                                    "Verify & Join Platform"
                                )}
                            </Button>

                            <div className="text-center space-y-3">
                                <Button
                                    type="button"
                                    onClick={handleResendOTP}
                                    disabled={isLoading}
                                    variant="outline"
                                    className="w-full bg-transparent border-green-400 text-green-200 hover:bg-green-700 hover:text-white rounded-xl"
                                >
                                    {isLoading ? (
                                        <Loader2 className="h-4 w-4 animate-spin" />
                                    ) : (
                                        "Resend OTP"
                                    )}
                                </Button>
                                
                                <Link
                                    to="/vendor/registration"
                                    className="text-green-200 hover:text-white text-sm flex items-center gap-1 mx-auto w-fit"
                                >
                                    <ArrowLeft className="h-4 w-4" />
                                    Change Mobile Number
                                </Link>
                            </div>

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

export default VendorOTPVerification;


