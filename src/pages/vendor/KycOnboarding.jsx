import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Check, ArrowLeft, CheckCircle } from "lucide-react";
import { toast } from "sonner";
import { apiVendor } from "@/lib/api";
import PersonalBusinessStep from "@/components/vendor/kyc/PersonalBusinessStep";
import DocumentsStep from "@/components/vendor/kyc/DocumentsStep";
import BankDetailsStep from "@/components/vendor/kyc/BankDetailsStep";
import ReviewSubmitStep from "@/components/vendor/kyc/ReviewSubmitStep";

const KycOnboarding = () => {
    const navigate = useNavigate();
    const [currentStep, setCurrentStep] = useState(1);
    const [kycData, setKycData] = useState({
        personal: {},
        business: {},
        documents: {},
        bank: {},
        kyc_status: 'pending'
    });

    const steps = [
        { id: 1, title: "Personal & Business Details", description: "Basic information about you and your business" },
        { id: 2, title: "Document Uploads", description: "Identity and business verification documents" },
        { id: 3, title: "Bank Details", description: "Account information for payments" },
        { id: 4, title: "Review & Submit", description: "Final review before submission" },
        { id: 5, title: "KYC Submitted", description: "Your application has been submitted" },
    ];

    // Load existing KYC data when component mounts
    useEffect(() => {
        const loadExistingData = async () => {
            try {
                // Get phone number from localStorage
                const phoneNumber = localStorage.getItem("verifiedPhone") || localStorage.getItem("registrationPhone");
                console.log("Loading KYC data for phone:", phoneNumber);
                
                if (!phoneNumber || phoneNumber === "null" || phoneNumber === "undefined") {
                    console.log("No phone number found in localStorage, starting fresh");
                    setCurrentStep(1);
                    return;
                }
                
                const response = await apiVendor.getKYCStatus({ phone: phoneNumber });
                console.log("KYC Status API Response:", response);
                
                if (response.success && response.personal_data) {
                    console.log("Loading existing KYC data:", response);
                    console.log("Documents from API:", response.documents);
                    console.log("Documents type:", typeof response.documents);
                    
                    // Check if KYC is completed
                    if (response.kyc_status === 'completed') {
                        console.log("KYC is already completed, showing success message");
                        setCurrentStep(5); // Show step 5 with success message
                        return;
                    }
                    
                    // Documents are now in the new structure (path + verified)
                    const documents = response.documents || {};
                    console.log("Documents from API (initial load):", documents);
                    
                    setKycData({
                        personal: response.personal_data || {},
                        business: response.business_data || {},
                        documents: documents,
                        bank: response.bank_data || {},
                        kyc_status: response.kyc_status || 'pending'
                    });
                    // Set current step based on saved progress
                    setCurrentStep(response.kyc_step || 1);
                    console.log("Set current step to:", response.kyc_step || 1);
                } else {
                    console.log("No existing KYC data found for this phone number, starting fresh");
                    setCurrentStep(1);
                }
            } catch (error) {
                console.error("Error loading KYC data:", error);
                console.log("No existing KYC data found, starting fresh");
                setCurrentStep(1);
            }
        };

        loadExistingData();
    }, []);

    const updateData = (section, data) => {
        setKycData(prev => ({
            ...prev,
            [section]: { ...prev[section], ...data }
        }));
    };

    const handleNext = async () => {
        if (currentStep < steps.length) {
            const newStep = currentStep + 1;
            setCurrentStep(newStep);
            
            // If moving to Step 3 (bank details), reload the latest data to get updated documents
            if (newStep === 3) {
                try {
                    const phoneNumber = localStorage.getItem("verifiedPhone") || localStorage.getItem("registrationPhone");
                    if (phoneNumber && phoneNumber !== "null" && phoneNumber !== "undefined") {
                        console.log("Reloading KYC data for Step 3 (next)");
                        const response = await apiVendor.getKYCStatus({ phone: phoneNumber });
                        if (response.success) {
                            // Documents are now in the new structure (path + verified)
                            const documents = response.documents || {};
                            console.log("Documents from API (next):", documents);
                            
                            setKycData(prev => ({
                                ...prev,
                                documents: documents
                            }));
                            console.log("Updated documents data (next):", documents);
                        }
                    }
                } catch (error) {
                    console.error("Error reloading KYC data (next):", error);
                }
            }
        }
    };

    const handlePrev = async () => {
        if (currentStep > 1) {
            const newStep = currentStep - 1;
            setCurrentStep(newStep);
            
            // If going back to Step 2 (documents), reload the latest data
            if (newStep === 2) {
                try {
                    const phoneNumber = localStorage.getItem("verifiedPhone") || localStorage.getItem("registrationPhone");
                    if (phoneNumber && phoneNumber !== "null" && phoneNumber !== "undefined") {
                        console.log("Reloading KYC data for Step 2 (prev)");
                        const response = await apiVendor.getKYCStatus({ phone: phoneNumber });
                    if (response.success) {
                        // Documents are now in the new structure (path + verified)
                        const documents = response.documents || {};
                        console.log("Documents from API (prev):", documents);
                        
                        setKycData(prev => ({
                            ...prev,
                            documents: documents
                        }));
                        console.log("Updated documents data (prev):", documents);
                    }
                    }
                } catch (error) {
                    console.error("Error reloading KYC data (prev):", error);
                }
            }
        }
    };

    const goToStep = async (step) => {
        setCurrentStep(step);
        
        // If going to Step 2 (documents), reload the latest data
        if (step === 2) {
            try {
                const phoneNumber = localStorage.getItem("verifiedPhone") || localStorage.getItem("registrationPhone");
                if (phoneNumber && phoneNumber !== "null" && phoneNumber !== "undefined") {
                    console.log("Reloading KYC data for Step 2");
                    const response = await apiVendor.getKYCStatus({ phone: phoneNumber });
                    if (response.success) {
                        // Documents are now in the new structure (path + verified)
                        const documents = response.documents || {};
                        console.log("Documents from API (goToStep):", documents);
                        
                        setKycData(prev => ({
                            ...prev,
                            documents: documents
                        }));
                        console.log("Updated documents data:", documents);
                    }
                }
            } catch (error) {
                console.error("Error reloading KYC data:", error);
            }
        }
    };

    const handleEdit = async (section) => {
        // Navigate to the appropriate step for editing
        switch (section) {
            case 'personal':
                setCurrentStep(1);
                break;
            case 'documents':
                setCurrentStep(2);
                // Reload documents data when editing
                try {
                    const phoneNumber = localStorage.getItem("verifiedPhone") || localStorage.getItem("registrationPhone");
                    if (phoneNumber && phoneNumber !== "null" && phoneNumber !== "undefined") {
                        console.log("Reloading KYC data for editing documents");
                        const response = await apiVendor.getKYCStatus({ phone: phoneNumber });
                        if (response.success) {
                            // Documents are now in the new structure (path + verified)
                            const documents = response.documents || {};
                            console.log("Documents from API (edit):", documents);
                            
                            setKycData(prev => ({
                                ...prev,
                                documents: documents
                            }));
                            console.log("Updated documents data (edit):", documents);
                        }
                    }
                } catch (error) {
                    console.error("Error reloading KYC data (edit):", error);
                }
                break;
            case 'bank':
                setCurrentStep(3);
                break;
            default:
                break;
        }
    };

    const handleKYCComplete = (step = null) => {
        if (step) {
            // If a specific step is provided, go to that step
            setCurrentStep(step);
        } else {
            // Clear temp data and redirect to login
            localStorage.removeItem("tempToken");
            localStorage.removeItem("verifiedPhone");
            localStorage.removeItem("registrationPhone");
            localStorage.removeItem("staticOTP");
            
            // Show success message and redirect
            toast.success("KYC submitted successfully! Please login to continue.");
            setTimeout(() => {
                navigate("/vendor/login");
            }, 2000);
        }
    };

    const renderStep = () => {
        switch (currentStep) {
            case 1:
                return <PersonalBusinessStep data={kycData} updateData={updateData} onNext={handleNext} />
            case 2:
                return <DocumentsStep data={kycData} updateData={updateData} onNext={handleNext} onPrev={handlePrev} />
            case 3:
                return <BankDetailsStep data={kycData} updateData={updateData} onNext={handleNext} onPrev={handlePrev} />
            case 4:
                return <ReviewSubmitStep data={kycData} onEdit={goToStep} onPrev={handlePrev} onComplete={() => setCurrentStep(5)} updateData={updateData} />
            case 5:
                // KYC Submitted Success Message
                return (
                    <div className="min-h-screen bg-gradient-to-br from-green-900 to-green-800 flex items-center justify-center p-2 sm:p-4">
                        <Card className="max-w-xs sm:max-w-md md:max-w-lg lg:max-w-2xl w-full p-4 sm:p-6 md:p-8 lg:p-12 bg-gradient-to-br from-green-800/95 to-emerald-700/95 backdrop-blur-sm border border-green-600/30 shadow-2xl shadow-green-900/50 rounded-2xl sm:rounded-3xl text-center">
                            <CheckCircle className="w-12 h-12 sm:w-14 sm:h-14 md:w-16 md:h-16 text-emerald-400 mx-auto mb-4 sm:mb-6" />
                            <h1 className="text-xl sm:text-2xl md:text-3xl font-bold text-white mb-2 sm:mb-3">KYC Submitted</h1>
                            <p className="text-sm sm:text-base md:text-lg text-green-100 mb-6 sm:mb-8">You will receive an email notification once approved</p>
                            <Button
                                onClick={() => window.location.href = '/vendor/login'}
                                className="bg-white text-green-800 hover:bg-green-100 font-semibold px-4 sm:px-6 md:px-8 py-2 sm:py-3 rounded-lg transition-colors text-sm sm:text-base"
                            >
                                Go to Login
                            </Button>
                        </Card>
                    </div>
                )
            default:
                return null
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-green-900 to-green-800">
            <div className="w-full px-3 sm:px-6 lg:px-8 py-6 sm:py-12">
                {/* Header - Mobile responsive */}
                <div className="text-center mb-8 sm:mb-12">
                    <h1 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold text-white mb-3 sm:mb-6 px-2">Vendor KYC Onboarding</h1>
                    <p className="text-sm sm:text-base md:text-lg lg:text-xl text-green-200 px-2">Complete your verification to start listing your treks</p>
                </div>

                {/* Progress Bar - Mobile responsive */}
                <div className="w-full max-w-7xl mx-auto mb-8 sm:mb-12">
                    <Card className="p-4 sm:p-6 md:p-8 lg:p-12 bg-gradient-to-br from-green-800/95 to-emerald-700/95 backdrop-blur-sm border border-green-600/30 shadow-2xl shadow-green-900/50">
                        <div className="space-y-4 sm:space-y-6 md:space-y-8">
                            {/* Mobile: Vertical layout, Desktop: Horizontal layout */}
                            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 sm:gap-2 md:gap-4 lg:gap-6">
                                {steps.map((step, index) => (
                                    <div key={step.id} className="flex items-center flex-1 w-full sm:w-auto">
                                        <div className="flex flex-col items-center w-full">
                                            <div
                                                className={`w-14 h-14 sm:w-16 sm:h-16 md:w-18 md:h-18 lg:w-20 lg:h-20 rounded-full flex items-center justify-center font-bold text-sm sm:text-base md:text-lg transition-all duration-300 ${
                                                    (currentStep > step.id || (kycData.kyc_status === 'completed' && step.id <= 4))
                                                        ? "bg-green-500 text-white shadow-lg shadow-green-500/25"
                                                        : currentStep === step.id
                                                            ? "bg-blue-600 text-white shadow-lg shadow-blue-500/25"
                                                            : "bg-gray-400 text-white"
                                                }`}
                                            >
                                                {(currentStep > step.id || (kycData.kyc_status === 'completed' && step.id <= 4)) ? <Check className="w-5 h-5 sm:w-6 sm:h-6 md:w-7 md:h-7" /> : step.id}
                                            </div>
                                            <div className="mt-3 sm:mt-4 md:mt-5 text-center px-2">
                                                <div
                                                    className={`font-bold text-sm sm:text-base md:text-lg lg:text-xl ${(currentStep >= step.id || (kycData.kyc_status === 'completed' && step.id <= 4)) ? "text-white" : "text-green-200"}`}
                                                >
                                                    {step.title}
                                                </div>
                                                <div className="text-xs sm:text-sm md:text-base text-green-200 mt-2 leading-relaxed hidden sm:block">{step.description}</div>
                                            </div>
                                        </div>
                                        {index < steps.length - 1 && (
                                            <div className={`hidden sm:block flex-1 h-1 mx-2 sm:mx-4 md:mx-6 lg:mx-8 ${(currentStep > step.id || (kycData.kyc_status === 'completed' && step.id <= 4)) ? "bg-green-500" : "bg-green-600"}`} />
                                        )}
                                    </div>
                                ))}
                            </div>
                            <div className="w-full bg-green-700 rounded-full h-1.5 sm:h-2 md:h-3">
                                <div 
                                    className="bg-green-500 h-1.5 sm:h-2 md:h-3 rounded-full transition-all duration-300" 
                                    style={{ width: `${kycData.kyc_status === 'completed' ? '100%' : (currentStep / 5) * 100}%` }}
                                />
                            </div>
                        </div>
                    </Card>
                </div>

                {/* Step Content - Mobile responsive */}
                <div className="w-full max-w-7xl mx-auto">
                    {renderStep()}
                </div>
            </div>
        </div>
    );
};

export default KycOnboarding;