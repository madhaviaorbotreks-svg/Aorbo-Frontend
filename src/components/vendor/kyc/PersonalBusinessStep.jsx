import React, { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { User, Building2 } from "lucide-react";
import { apiVendor } from "@/lib/api";
import { toast } from "sonner";

const PersonalBusinessStep = ({ data, updateData, onNext }) => {
    const [personalData, setPersonalData] = useState({
        fullName: data.personal?.fullName || "",
        mobile: localStorage.getItem("verifiedPhone") || "+91 98765 43210", // From OTP verification
        email: data.personal?.email || "",
        address: data.personal?.address || "",
    });

    const [businessData, setBusinessData] = useState({
        businessName: data.business?.businessName || "",
        businessType: data.business?.businessType || "",
        businessEntity: data.business?.businessEntity || "",
        businessAddress: data.business?.businessAddress || "",
        gstin: data.business?.gstin || "",
    });

    const handlePersonalChange = (field, value) => {
        const updated = { ...personalData, [field]: value };
        setPersonalData(updated);
        updateData("personal", updated);
    };

    const handleBusinessChange = (field, value) => {
        const updated = { ...businessData, [field]: value };
        setBusinessData(updated);
        updateData("business", updated);
    };

    const [isSaving, setIsSaving] = useState(false);

    const handleSaveAndContinue = async () => {
        if (!isFormValid) return;

        setIsSaving(true);
        try {
            const response = await apiVendor.savePersonalBusinessStep({
                personal: personalData,
                business: businessData
            });

            if (response.success) {
                toast.success("Personal & Business details saved successfully!");
                onNext();
            } else {
                toast.error(response.message || "Failed to save details");
            }
        } catch (error) {
            console.error('Error saving personal & business details:', error);
            toast.error("Failed to save details. Please try again.");
        } finally {
            setIsSaving(false);
        }
    };

    const isFormValid =
        personalData.fullName &&
        personalData.email &&
        personalData.address &&
        businessData.businessName &&
        businessData.businessType &&
        businessData.businessEntity &&
        businessData.businessAddress;

    // Debug validation - log missing fields
    React.useEffect(() => {
        const missingFields = [];
        if (!personalData.fullName) missingFields.push('Full Name');
        if (!personalData.email) missingFields.push('Email');
        if (!personalData.address) missingFields.push('Address');
        if (!businessData.businessName) missingFields.push('Business Name');
        if (!businessData.businessType) missingFields.push('Business Type');
        if (!businessData.businessEntity) missingFields.push('Business Entity');
        if (!businessData.businessAddress) missingFields.push('Business Address');
    }, [personalData, businessData]);

    const businessTypes = [
        "Travel Agency",
        "Tour Operator",
        "Adventure Company",
        "Individual Guide",
        "Trekking Company"
    ];

    const businessEntities = [
        "Sole Proprietorship",
        "Partnership",
        "Private Limited Company",
        "Public Limited Company",
        "LLP"
    ];

    return (
        <div className="space-y-6 sm:space-y-8 md:space-y-10">
            <Card className="p-4 sm:p-6 md:p-8 lg:p-12 bg-gradient-to-br from-green-800/95 to-emerald-700/95 backdrop-blur-sm border border-green-600/30 shadow-2xl shadow-green-900/50">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 sm:gap-12 md:gap-16">
                    {/* Personal Information */}
                    <div className="space-y-8">
                        <div className="flex items-center gap-3 sm:gap-4 mb-6 sm:mb-8">
                            <div className="w-10 h-10 sm:w-12 sm:h-12 md:w-14 md:h-14 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl sm:rounded-2xl flex items-center justify-center shadow-lg">
                                <User className="w-5 h-5 sm:w-6 sm:h-6 md:w-7 md:h-7 text-white" />
                            </div>
                            <h3 className="text-xl sm:text-2xl md:text-3xl font-bold text-white">Personal Information</h3>
                        </div>

                        <div className="space-y-4 sm:space-y-6">
                            <div>
                                <Label htmlFor="fullName" className="text-sm sm:text-base md:text-lg font-bold text-green-100 mb-2 sm:mb-3 block">
                                    Full Name *
                                </Label>
                                <Input
                                    id="fullName"
                                    value={personalData.fullName}
                                    onChange={(e) => handlePersonalChange("fullName", e.target.value)}
                                    placeholder="Enter your full name"
                                    className="h-12 sm:h-14 md:h-16 rounded-xl sm:rounded-2xl border-2 border-green-600/50 focus:border-emerald-400 bg-green-900/50 text-white placeholder-green-300 text-sm sm:text-base md:text-lg"
                                />
                            </div>

                            <div>
                                <Label htmlFor="mobile" className="text-sm sm:text-base md:text-lg font-bold text-green-100 mb-2 sm:mb-3 block">
                                    Mobile Number
                                </Label>
                                <Input
                                    id="mobile"
                                    value={personalData.mobile}
                                    disabled
                                    className="h-12 sm:h-14 md:h-16 rounded-xl sm:rounded-2xl border-2 border-green-600/50 bg-green-900/30 text-green-200 text-sm sm:text-base md:text-lg"
                                />
                                <p className="text-xs sm:text-sm text-green-200 mt-2">Verified via OTP</p>
                            </div>

                            <div>
                                <Label htmlFor="email" className="text-lg font-bold text-green-100 mb-3 block">
                                    Email Address *
                                </Label>
                                <Input
                                    id="email"
                                    type="email"
                                    value={personalData.email}
                                    onChange={(e) => handlePersonalChange("email", e.target.value)}
                                    placeholder="your.email@example.com"
                                    className="h-16 rounded-2xl border-2 border-green-600/50 focus:border-emerald-400 bg-green-900/50 text-white placeholder-green-300 text-lg"
                                />
                            </div>

                            <div>
                                <Label htmlFor="address" className="text-lg font-bold text-green-100 mb-3 block">
                                    Address *
                                </Label>
                                <Textarea
                                    id="address"
                                    value={personalData.address}
                                    onChange={(e) => handlePersonalChange("address", e.target.value)}
                                    placeholder="Enter your complete address"
                                    className="min-h-32 rounded-2xl border-2 border-green-600/50 focus:border-emerald-400 bg-green-900/50 text-white placeholder-green-300 resize-none text-lg"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Business Information */}
                    <div className="space-y-8">
                        <div className="flex items-center gap-4 mb-8">
                            <div className="w-14 h-14 bg-gradient-to-br from-emerald-500 to-green-600 rounded-2xl flex items-center justify-center shadow-lg">
                                <Building2 className="w-7 h-7 text-white" />
                            </div>
                            <h3 className="text-3xl font-bold text-white">Business Information</h3>
                        </div>

                        <div className="space-y-6">
                            <div>
                                <Label htmlFor="businessName" className="text-lg font-bold text-green-100 mb-3 block">
                                    Business/Agency Name *
                                </Label>
                                <Input
                                    id="businessName"
                                    value={businessData.businessName}
                                    onChange={(e) => handleBusinessChange("businessName", e.target.value)}
                                    placeholder="Enter your business name"
                                    className="h-16 rounded-2xl border-2 border-green-600/50 focus:border-emerald-400 bg-green-900/50 text-white placeholder-green-300 text-lg"
                                />
                            </div>

                            <div>
                                <Label htmlFor="businessType" className="text-lg font-bold text-green-100 mb-3 block">
                                    Business Type *
                                </Label>
                                <Select
                                    value={businessData.businessType}
                                    onValueChange={(value) => handleBusinessChange("businessType", value)}
                                >
                                    <SelectTrigger className="h-16 rounded-2xl border-2 border-green-600/50 focus:border-emerald-400 bg-green-900/50 text-white">
                                        <SelectValue placeholder="Select business type" />
                                    </SelectTrigger>
                                    <SelectContent className="bg-green-800 border-green-600">
                                        {businessTypes.map((type) => (
                                            <SelectItem key={type} value={type} className="text-white hover:bg-green-700">
                                                {type}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>

                            <div>
                                <Label htmlFor="businessEntity" className="text-lg font-bold text-green-100 mb-3 block">
                                    Business Entity *
                                </Label>
                                <Select
                                    value={businessData.businessEntity}
                                    onValueChange={(value) => handleBusinessChange("businessEntity", value)}
                                >
                                    <SelectTrigger className="h-16 rounded-2xl border-2 border-green-600/50 focus:border-emerald-400 bg-green-900/50 text-white">
                                        <SelectValue placeholder="Select business entity" />
                                    </SelectTrigger>
                                    <SelectContent className="bg-green-800 border-green-600">
                                        {businessEntities.map((entity) => (
                                            <SelectItem key={entity} value={entity} className="text-white hover:bg-green-700">
                                                {entity}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>

                            <div>
                                <Label htmlFor="businessAddress" className="text-lg font-bold text-green-100 mb-3 block">
                                    Business Address *
                                </Label>
                                <Textarea
                                    id="businessAddress"
                                    value={businessData.businessAddress}
                                    onChange={(e) => handleBusinessChange("businessAddress", e.target.value)}
                                    placeholder="Enter your business address"
                                    className="min-h-32 rounded-2xl border-2 border-green-600/50 focus:border-emerald-400 bg-green-900/50 text-white placeholder-green-300 resize-none text-lg"
                                />
                            </div>

                            <div>
                                <Label htmlFor="gstin" className="text-lg font-bold text-green-100 mb-3 block">
                                    GSTIN <span className="text-green-200 font-normal">(Optional)</span>
                                </Label>
                                <Input
                                    id="gstin"
                                    value={businessData.gstin}
                                    onChange={(e) => handleBusinessChange("gstin", e.target.value.toUpperCase())}
                                    placeholder="22AAAAA0000A1Z5"
                                    className="h-16 rounded-2xl border-2 border-green-600/50 focus:border-emerald-400 bg-green-900/50 text-white placeholder-green-300 text-lg"
                                    maxLength={15}
                                />
                                <p className="text-sm text-green-200 mt-2">15-character alphanumeric code</p>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="flex justify-end items-center mt-8 sm:mt-12 md:mt-16 pt-6 sm:pt-8 md:pt-10 border-t border-green-600/30">
                    <Button
                        onClick={handleSaveAndContinue}
                        disabled={!isFormValid || isSaving}
                        className="w-full sm:w-auto px-8 sm:px-12 py-3 sm:py-4 bg-gradient-to-r from-emerald-500 to-green-600 hover:from-emerald-600 hover:to-green-700 text-white rounded-xl sm:rounded-2xl shadow-xl shadow-emerald-500/25 text-sm sm:text-base md:text-lg font-bold disabled:opacity-50"
                    >
                        {isSaving ? "Saving..." : "Save & Continue"}
                    </Button>
                </div>
            </Card>
        </div>
    );
};

export default PersonalBusinessStep;


