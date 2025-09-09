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
        bank: {}
    });

    const steps = [
        { id: 1, title: "Personal & Business Details", description: "Basic information about you and your business" },
        { id: 2, title: "Document Uploads", description: "Identity and business verification documents" },
        { id: 3, title: "Bank Details", description: "Account information for payments" },
        { id: 4, title: "Review & Submit", description: "Final review before submission" },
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
                        setCurrentStep(5); // Step 5 will show the success message
                        return;
                    }
                    
                    // Documents are now in the new structure (path + verified)
                    const documents = response.documents || {};
                    console.log("Documents from API (initial load):", documents);
                    
                    setKycData({
                        personal: response.personal_data || {},
                        business: response.business_data || {},
                        documents: documents,
                        bank: response.bank_data || {}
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
                return <ReviewSubmitStep data={kycData} onEdit={goToStep} onPrev={handlePrev} onComplete={handleKYCComplete} />
            case 5:
                // KYC Completed Success Message
                return (
                    <div className="min-h-screen bg-gradient-to-br from-green-900 to-green-800 flex items-center justify-center p-4">
                        <Card className="max-w-2xl w-full p-12 bg-gradient-to-br from-green-800/95 to-emerald-700/95 backdrop-blur-sm border border-green-600/30 shadow-2xl shadow-green-900/50 rounded-3xl text-center">
                            <CheckCircle className="w-16 h-16 text-emerald-400 mx-auto mb-6" />
                            <h1 className="text-3xl font-bold text-white mb-3">KYC Submitted</h1>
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
                            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 sm:gap-0">
                                {steps.map((step, index) => (
                                    <div key={step.id} className="flex items-center flex-1 w-full sm:w-auto">
                                        <div className="flex flex-col items-center w-full">
                                            <div
                                                className={`w-12 h-12 sm:w-14 sm:h-14 md:w-16 md:h-16 rounded-full flex items-center justify-center font-bold text-sm sm:text-base transition-all duration-300 ${
                                                    currentStep > step.id
                                                        ? "bg-green-500 text-white shadow-lg shadow-green-500/25"
                                                        : currentStep === step.id
                                                            ? "bg-blue-600 text-white shadow-lg shadow-blue-500/25"
                                                            : "bg-gray-400 text-white"
                                                }`}
                                            >
                                                {currentStep > step.id ? <Check className="w-4 h-4 sm:w-5 sm:h-5 md:w-6 md:h-6" /> : step.id}
                                            </div>
                                            <div className="mt-2 sm:mt-3 md:mt-4 text-center px-1">
                                                <div
                                                    className={`font-bold text-xs sm:text-sm md:text-base lg:text-lg ${currentStep >= step.id ? "text-white" : "text-green-200"}`}
                                                >
                                                    {step.title}
                                                </div>
                                                <div className="text-xs sm:text-sm text-green-200 mt-1 leading-relaxed hidden sm:block">{step.description}</div>
                                            </div>
                                        </div>
                                        {index < steps.length - 1 && (
                                            <div className={`hidden sm:block flex-1 h-1 mx-2 sm:mx-4 md:mx-6 ${currentStep > step.id ? "bg-green-500" : "bg-green-600"}`} />
                                        )}
                                    </div>
                                ))}
                            </div>
                            <div className="w-full bg-green-700 rounded-full h-1.5 sm:h-2 md:h-3">
                                <div 
                                    className="bg-green-500 h-1.5 sm:h-2 md:h-3 rounded-full transition-all duration-300" 
                                    style={{ width: `${(currentStep / 4) * 100}%` }}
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