import React, { useState } from "react";
import { User, Shield, Check } from "lucide-react";
import Profile from "./Profile";
import Kyc from "./Kyc";

const steps = [
    { id: 1, label: "Profile", icon: User },
    { id: 2, label: "KYC", icon: Shield },
];

const ProfileKYC = () => {
    const [currentStep, setCurrentStep] = useState(2);

    return (
        <div className="p-6 space-y-6">
            <div>
                <h1 className="text-3xl font-bold tracking-tight">Profile & KYC</h1>
                <p className="text-muted-foreground">Manage your profile and complete KYC verification.</p>
            </div>
            <div className="flex items-center justify-center">
                {steps.map((step, index) => {
                    const Icon = step.icon;
                    const isActive = currentStep === step.id;
                    return (
                        <React.Fragment key={step.id}>
                            <button
                                onClick={() => setCurrentStep(step.id)}
                                className="flex flex-col items-center gap-1 focus:outline-none"
                            >
                                <div className={`w-10 h-10 rounded-full flex items-center justify-center border-2 transition-all
                                    ${ isActive
                                        ? "bg-primary border-primary text-white"
                                        : "bg-white border-slate-300 text-slate-400"
                                    }`}
                                >
                                    <Icon className="w-4 h-4" />
                                </div>
                                <span className={`text-xs font-medium ${
                                    isActive ? "text-primary" : "text-slate-400"
                                }`}>
                                    {step.label}
                                </span>
                            </button>

                            {index < steps.length - 1 && (
                                <div className={`flex-1 h-0.5 mx-3 mb-5 transition-all max-w-32 ${
                                     "bg-slate-200"
                                }`} />
                            )}
                        </React.Fragment>
                    );
                })}
            </div>
            {currentStep === 1 && <Profile />}
            {currentStep === 2 && <Kyc />}
            <div className="flex justify-between pt-2">
                <button
                    onClick={() => setCurrentStep(prev => prev - 1)}
                    disabled={currentStep === 1}
                    className="px-5 py-2 text-sm font-medium text-slate-600 border border-slate-300 rounded-lg hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition"
                >
                    ← Back
                </button>
                <button
                    onClick={() => setCurrentStep(prev => prev + 1)}
                    disabled={currentStep === steps.length}
                    className="px-5 py-2 text-sm font-medium text-white bg-primary rounded-lg hover:bg-primary/90 disabled:opacity-40 disabled:cursor-not-allowed transition"
                >
                    Next →
                </button>
            </div>
        </div>
    );
};

export default ProfileKYC;