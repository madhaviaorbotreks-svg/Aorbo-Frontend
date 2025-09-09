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
        dateOfBirth: data.personal?.dateOfBirth || "",
        gender: data.personal?.gender || "",
        panNumber: data.personal?.panNumber || "",
        aadharNumber: data.personal?.aadharNumber || "",
        address: data.personal?.address || "",
        city: data.personal?.city || "",
        state: data.personal?.state || "",
        pincode: data.personal?.pincode || "",
        emergencyContact: data.personal?.emergencyContact || "",
        emergencyRelation: data.personal?.emergencyRelation || "",
    });

    const [businessData, setBusinessData] = useState({
        businessName: data.business?.businessName || "",
        businessType: data.business?.businessType || "",
        businessEntity: data.business?.businessEntity || "",
        businessAddress: data.business?.businessAddress || "",
        businessCity: data.business?.businessCity || "",
        businessState: data.business?.businessState || "",
        businessPincode: data.business?.businessPincode || "",
        gstin: data.business?.gstin || "",
        panNumber: data.business?.panNumber || "",
        registrationNumber: data.business?.registrationNumber || "",
        incorporationDate: data.business?.incorporationDate || "",
        businessDescription: data.business?.businessDescription || "",
        website: data.business?.website || "",
        socialMedia: data.business?.socialMedia || "",
        yearsInBusiness: data.business?.yearsInBusiness || "",
        teamSize: data.business?.teamSize || "",
        annualRevenue: data.business?.annualRevenue || "",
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
        personalData.dateOfBirth &&
        personalData.gender &&
        personalData.aadharNumber &&
        personalData.city &&
        personalData.state &&
        personalData.pincode &&
        businessData.businessName &&
        businessData.businessType &&
        businessData.businessCity &&
        businessData.businessState &&
        businessData.businessPincode;

    // Debug validation - log missing fields
    React.useEffect(() => {
        const missingFields = [];
        if (!personalData.fullName) missingFields.push('Full Name');
        if (!personalData.email) missingFields.push('Email');
        if (!personalData.dateOfBirth) missingFields.push('Date of Birth');
        if (!personalData.gender) missingFields.push('Gender');
        if (!personalData.aadharNumber) missingFields.push('Aadhar Number');
        if (!personalData.city) missingFields.push('City');
        if (!personalData.state) missingFields.push('State');
        if (!personalData.pincode) missingFields.push('Pincode');
        if (!businessData.businessName) missingFields.push('Business Name');
        if (!businessData.businessType) missingFields.push('Business Type');
        if (!businessData.businessCity) missingFields.push('Business City');
        if (!businessData.businessState) missingFields.push('Business State');
        if (!businessData.businessPincode) missingFields.push('Business Pincode');
        
        if (missingFields.length > 0) {
            console.log('Missing required fields:', missingFields);
        } else {
            console.log('All required fields are filled - form is valid');
        }
    }, [personalData, businessData]);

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
                                <Label htmlFor="dateOfBirth" className="text-lg font-bold text-green-100 mb-3 block">
                                    Date of Birth *
                                </Label>
                                <Input
                                    id="dateOfBirth"
                                    type="date"
                                    value={personalData.dateOfBirth}
                                    onChange={(e) => handlePersonalChange("dateOfBirth", e.target.value)}
                                    className="h-16 rounded-2xl border-2 border-green-600/50 focus:border-emerald-400 bg-green-900/50 text-white placeholder-green-300 text-lg"
                                />
                            </div>

                            <div>
                                <Label htmlFor="gender" className="text-lg font-bold text-green-100 mb-3 block">
                                    Gender *
                                </Label>
                                <Select
                                    value={personalData.gender}
                                    onValueChange={(value) => handlePersonalChange("gender", value)}
                                >
                                    <SelectTrigger className="h-16 rounded-2xl border-2 border-green-600/50 focus:border-emerald-400 bg-green-900/50 text-white">
                                        <SelectValue placeholder="Select gender" />
                                    </SelectTrigger>
                                    <SelectContent className="bg-green-800 border-green-600">
                                        <SelectItem value="male" className="text-white hover:bg-green-700">Male</SelectItem>
                                        <SelectItem value="female" className="text-white hover:bg-green-700">Female</SelectItem>
                                        <SelectItem value="other" className="text-white hover:bg-green-700">Other</SelectItem>
                                        <SelectItem value="prefer-not-to-say" className="text-white hover:bg-green-700">Prefer not to say</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>


                            <div>
                                <Label htmlFor="aadharNumber" className="text-lg font-bold text-green-100 mb-3 block">
                                    Aadhar Number *
                                </Label>
                                <Input
                                    id="aadharNumber"
                                    value={personalData.aadharNumber}
                                    onChange={(e) => handlePersonalChange("aadharNumber", e.target.value.replace(/\D/g, '').slice(0, 12))}
                                    placeholder="123456789012"
                                    className="h-16 rounded-2xl border-2 border-green-600/50 focus:border-emerald-400 bg-green-900/50 text-white placeholder-green-300 text-lg"
                                    maxLength={12}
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

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                    <Label htmlFor="city" className="text-lg font-bold text-green-100 mb-3 block">
                                        City *
                                    </Label>
                                    <Input
                                        id="city"
                                        value={personalData.city}
                                        onChange={(e) => handlePersonalChange("city", e.target.value)}
                                        placeholder="Enter city"
                                        className="h-16 rounded-2xl border-2 border-green-600/50 focus:border-emerald-400 bg-green-900/50 text-white placeholder-green-300 text-lg"
                                    />
                                </div>
                                <div>
                                    <Label htmlFor="state" className="text-lg font-bold text-green-100 mb-3 block">
                                        State *
                                    </Label>
                                    <Input
                                        id="state"
                                        value={personalData.state}
                                        onChange={(e) => handlePersonalChange("state", e.target.value)}
                                        placeholder="Enter state"
                                        className="h-16 rounded-2xl border-2 border-green-600/50 focus:border-emerald-400 bg-green-900/50 text-white placeholder-green-300 text-lg"
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                    <Label htmlFor="pincode" className="text-lg font-bold text-green-100 mb-3 block">
                                        Pincode *
                                    </Label>
                                    <Input
                                        id="pincode"
                                        value={personalData.pincode}
                                        onChange={(e) => handlePersonalChange("pincode", e.target.value.replace(/\D/g, '').slice(0, 6))}
                                        placeholder="123456"
                                        className="h-16 rounded-2xl border-2 border-green-600/50 focus:border-emerald-400 bg-green-900/50 text-white placeholder-green-300 text-lg"
                                        maxLength={6}
                                    />
                                </div>
                                <div>
                                    <Label htmlFor="emergencyContact" className="text-lg font-bold text-green-100 mb-3 block">
                                        Emergency Contact
                                    </Label>
                                    <Input
                                        id="emergencyContact"
                                        value={personalData.emergencyContact}
                                        onChange={(e) => handlePersonalChange("emergencyContact", e.target.value.replace(/\D/g, '').slice(0, 10))}
                                        placeholder="9876543210"
                                        className="h-16 rounded-2xl border-2 border-green-600/50 focus:border-emerald-400 bg-green-900/50 text-white placeholder-green-300 text-lg"
                                        maxLength={10}
                                    />
                                </div>
                            </div>

                            <div>
                                <Label htmlFor="emergencyRelation" className="text-lg font-bold text-green-100 mb-3 block">
                                    Emergency Contact Relation
                                </Label>
                                <Select
                                    value={personalData.emergencyRelation}
                                    onValueChange={(value) => handlePersonalChange("emergencyRelation", value)}
                                >
                                    <SelectTrigger className="h-16 rounded-2xl border-2 border-green-600/50 focus:border-emerald-400 bg-green-900/50 text-white">
                                        <SelectValue placeholder="Select relation" />
                                    </SelectTrigger>
                                    <SelectContent className="bg-green-800 border-green-600">
                                        <SelectItem value="spouse" className="text-white hover:bg-green-700">Spouse</SelectItem>
                                        <SelectItem value="parent" className="text-white hover:bg-green-700">Parent</SelectItem>
                                        <SelectItem value="sibling" className="text-white hover:bg-green-700">Sibling</SelectItem>
                                        <SelectItem value="friend" className="text-white hover:bg-green-700">Friend</SelectItem>
                                        <SelectItem value="other" className="text-white hover:bg-green-700">Other</SelectItem>
                                    </SelectContent>
                                </Select>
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
                                    <SelectContent className="bg-green-800 border-green-600 max-h-60 overflow-y-auto">
                                        <SelectItem value="sole-proprietorship" className="text-white hover:bg-green-700">Sole Proprietorship</SelectItem>
                                        <SelectItem value="partnership" className="text-white hover:bg-green-700">Partnership</SelectItem>
                                        <SelectItem value="llc" className="text-white hover:bg-green-700">Limited Liability Company (LLC)</SelectItem>
                                        <SelectItem value="private-limited" className="text-white hover:bg-green-700">Private Limited Company (Pvt Ltd)</SelectItem>
                                        <SelectItem value="public-limited" className="text-white hover:bg-green-700">Public Limited Company</SelectItem>
                                        <SelectItem value="cooperative" className="text-white hover:bg-green-700">Cooperative</SelectItem>
                                        <SelectItem value="nonprofit" className="text-white hover:bg-green-700">Nonprofit / NGO</SelectItem>
                                        <SelectItem value="manufacturing" className="text-white hover:bg-green-700">Manufacturing</SelectItem>
                                        <SelectItem value="retail" className="text-white hover:bg-green-700">Retail</SelectItem>
                                        <SelectItem value="ecommerce" className="text-white hover:bg-green-700">E-commerce</SelectItem>
                                        <SelectItem value="wholesale" className="text-white hover:bg-green-700">Wholesale</SelectItem>
                                        <SelectItem value="distribution" className="text-white hover:bg-green-700">Distribution</SelectItem>
                                        <SelectItem value="service-based" className="text-white hover:bg-green-700">Service-based</SelectItem>
                                        <SelectItem value="technology" className="text-white hover:bg-green-700">Technology</SelectItem>
                                        <SelectItem value="saas" className="text-white hover:bg-green-700">SaaS</SelectItem>
                                        <SelectItem value="finance" className="text-white hover:bg-green-700">Finance</SelectItem>
                                        <SelectItem value="banking" className="text-white hover:bg-green-700">Banking</SelectItem>
                                        <SelectItem value="fintech" className="text-white hover:bg-green-700">Fintech</SelectItem>
                                        <SelectItem value="insurance" className="text-white hover:bg-green-700">Insurance</SelectItem>
                                        <SelectItem value="healthcare" className="text-white hover:bg-green-700">Healthcare</SelectItem>
                                        <SelectItem value="clinics" className="text-white hover:bg-green-700">Clinics</SelectItem>
                                        <SelectItem value="hospitals" className="text-white hover:bg-green-700">Hospitals</SelectItem>
                                        <SelectItem value="pharmaceuticals" className="text-white hover:bg-green-700">Pharmaceuticals</SelectItem>
                                        <SelectItem value="diagnostics" className="text-white hover:bg-green-700">Diagnostics</SelectItem>
                                        <SelectItem value="hospitality" className="text-white hover:bg-green-700">Hospitality</SelectItem>
                                        <SelectItem value="tourism" className="text-white hover:bg-green-700">Tourism</SelectItem>
                                        <SelectItem value="restaurants" className="text-white hover:bg-green-700">Restaurants</SelectItem>
                                        <SelectItem value="hotels" className="text-white hover:bg-green-700">Hotels</SelectItem>
                                        <SelectItem value="guest-houses" className="text-white hover:bg-green-700">Guest Houses</SelectItem>
                                        <SelectItem value="education" className="text-white hover:bg-green-700">Education</SelectItem>
                                        <SelectItem value="coaching" className="text-white hover:bg-green-700">Coaching</SelectItem>
                                        <SelectItem value="edtech" className="text-white hover:bg-green-700">EdTech</SelectItem>
                                        <SelectItem value="online-courses" className="text-white hover:bg-green-700">Online Courses</SelectItem>
                                        <SelectItem value="real-estate" className="text-white hover:bg-green-700">Real Estate</SelectItem>
                                        <SelectItem value="construction" className="text-white hover:bg-green-700">Construction</SelectItem>
                                        <SelectItem value="property-development" className="text-white hover:bg-green-700">Property Development</SelectItem>
                                        <SelectItem value="brokerage" className="text-white hover:bg-green-700">Brokerage</SelectItem>
                                        <SelectItem value="transportation" className="text-white hover:bg-green-700">Transportation</SelectItem>
                                        <SelectItem value="logistics" className="text-white hover:bg-green-700">Logistics</SelectItem>
                                        <SelectItem value="delivery-services" className="text-white hover:bg-green-700">Delivery Services</SelectItem>
                                        <SelectItem value="shipping" className="text-white hover:bg-green-700">Shipping</SelectItem>
                                        <SelectItem value="warehousing" className="text-white hover:bg-green-700">Warehousing</SelectItem>
                                        <SelectItem value="agriculture" className="text-white hover:bg-green-700">Agriculture</SelectItem>
                                        <SelectItem value="farming" className="text-white hover:bg-green-700">Farming</SelectItem>
                                        <SelectItem value="food-processing" className="text-white hover:bg-green-700">Food Processing</SelectItem>
                                        <SelectItem value="dairy" className="text-white hover:bg-green-700">Dairy</SelectItem>
                                        <SelectItem value="organic-products" className="text-white hover:bg-green-700">Organic Products</SelectItem>
                                        <SelectItem value="creative" className="text-white hover:bg-green-700">Creative</SelectItem>
                                        <SelectItem value="media" className="text-white hover:bg-green-700">Media</SelectItem>
                                        <SelectItem value="marketing" className="text-white hover:bg-green-700">Marketing</SelectItem>
                                        <SelectItem value="advertising" className="text-white hover:bg-green-700">Advertising</SelectItem>
                                        <SelectItem value="photography" className="text-white hover:bg-green-700">Photography</SelectItem>
                                        <SelectItem value="film-production" className="text-white hover:bg-green-700">Film Production</SelectItem>
                                        <SelectItem value="design-studio" className="text-white hover:bg-green-700">Design Studio</SelectItem>
                                        <SelectItem value="energy" className="text-white hover:bg-green-700">Energy</SelectItem>
                                        <SelectItem value="solar-power" className="text-white hover:bg-green-700">Solar Power</SelectItem>
                                        <SelectItem value="ev-charging" className="text-white hover:bg-green-700">EV Charging</SelectItem>
                                        <SelectItem value="recycling" className="text-white hover:bg-green-700">Recycling</SelectItem>
                                        <SelectItem value="green-tech" className="text-white hover:bg-green-700">Green Tech</SelectItem>
                                        <SelectItem value="online-business" className="text-white hover:bg-green-700">Online Business</SelectItem>
                                        <SelectItem value="offline-business" className="text-white hover:bg-green-700">Offline Business</SelectItem>
                                        <SelectItem value="franchise" className="text-white hover:bg-green-700">Franchise</SelectItem>
                                        <SelectItem value="home-based-business" className="text-white hover:bg-green-700">Home-based Business</SelectItem>
                                        <SelectItem value="tiffin-service" className="text-white hover:bg-green-700">Tiffin Service</SelectItem>
                                        <SelectItem value="home-bakery" className="text-white hover:bg-green-700">Home Bakery</SelectItem>
                                        <SelectItem value="online-tuition" className="text-white hover:bg-green-700">Online Tuition</SelectItem>
                                        <SelectItem value="export-business" className="text-white hover:bg-green-700">Export Business</SelectItem>
                                        <SelectItem value="import-business" className="text-white hover:bg-green-700">Import Business</SelectItem>
                                        <SelectItem value="trading-business" className="text-white hover:bg-green-700">Trading Business</SelectItem>
                                        <SelectItem value="consulting-business" className="text-white hover:bg-green-700">Consulting Business</SelectItem>
                                        <SelectItem value="freelancing-business" className="text-white hover:bg-green-700">Freelancing Business</SelectItem>
                                        <SelectItem value="event-management" className="text-white hover:bg-green-700">Event Management</SelectItem>
                                        <SelectItem value="fashion-business" className="text-white hover:bg-green-700">Fashion Business</SelectItem>
                                        <SelectItem value="textile-business" className="text-white hover:bg-green-700">Textile Business</SelectItem>
                                        <SelectItem value="jewelry-business" className="text-white hover:bg-green-700">Jewelry Business</SelectItem>
                                        <SelectItem value="fitness-business" className="text-white hover:bg-green-700">Fitness Business</SelectItem>
                                        <SelectItem value="gym-wellness" className="text-white hover:bg-green-700">Gym / Wellness Center</SelectItem>
                                        <SelectItem value="beauty-salon" className="text-white hover:bg-green-700">Beauty Salon</SelectItem>
                                        <SelectItem value="spa-business" className="text-white hover:bg-green-700">Spa Business</SelectItem>
                                        <SelectItem value="handicrafts-business" className="text-white hover:bg-green-700">Handicrafts Business</SelectItem>
                                        <SelectItem value="printing-publishing" className="text-white hover:bg-green-700">Printing & Publishing</SelectItem>
                                        <SelectItem value="sports-business" className="text-white hover:bg-green-700">Sports Business</SelectItem>
                                        <SelectItem value="entertainment-business" className="text-white hover:bg-green-700">Entertainment Business</SelectItem>
                                        <SelectItem value="other" className="text-white hover:bg-green-700">Other</SelectItem>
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

                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                <div>
                                    <Label htmlFor="businessCity" className="text-lg font-bold text-green-100 mb-3 block">
                                        City *
                                    </Label>
                                    <Input
                                        id="businessCity"
                                        value={businessData.businessCity}
                                        onChange={(e) => handleBusinessChange("businessCity", e.target.value)}
                                        placeholder="Enter city"
                                        className="h-16 rounded-2xl border-2 border-green-600/50 focus:border-emerald-400 bg-green-900/50 text-white placeholder-green-300 text-lg"
                                    />
                                </div>
                                <div>
                                    <Label htmlFor="businessState" className="text-lg font-bold text-green-100 mb-3 block">
                                        State *
                                    </Label>
                                    <Input
                                        id="businessState"
                                        value={businessData.businessState}
                                        onChange={(e) => handleBusinessChange("businessState", e.target.value)}
                                        placeholder="Enter state"
                                        className="h-16 rounded-2xl border-2 border-green-600/50 focus:border-emerald-400 bg-green-900/50 text-white placeholder-green-300 text-lg"
                                    />
                                </div>
                                <div>
                                    <Label htmlFor="businessPincode" className="text-lg font-bold text-green-100 mb-3 block">
                                        Pincode *
                                    </Label>
                                    <Input
                                        id="businessPincode"
                                        value={businessData.businessPincode}
                                        onChange={(e) => handleBusinessChange("businessPincode", e.target.value.replace(/\D/g, '').slice(0, 6))}
                                        placeholder="123456"
                                        className="h-16 rounded-2xl border-2 border-green-600/50 focus:border-emerald-400 bg-green-900/50 text-white placeholder-green-300 text-lg"
                                        maxLength={6}
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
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
                                <div>
                                    <Label htmlFor="panNumber" className="text-lg font-bold text-green-100 mb-3 block">
                                        Business PAN Number
                                    </Label>
                                    <Input
                                        id="panNumber"
                                        value={businessData.panNumber}
                                        onChange={(e) => handleBusinessChange("panNumber", e.target.value.toUpperCase())}
                                        placeholder="ABCDE1234F"
                                        className="h-16 rounded-2xl border-2 border-green-600/50 focus:border-emerald-400 bg-green-900/50 text-white placeholder-green-300 text-lg"
                                        maxLength={10}
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                    <Label htmlFor="registrationNumber" className="text-lg font-bold text-green-100 mb-3 block">
                                        Registration Number
                                    </Label>
                                    <Input
                                        id="registrationNumber"
                                        value={businessData.registrationNumber}
                                        onChange={(e) => handleBusinessChange("registrationNumber", e.target.value)}
                                        placeholder="Enter registration number"
                                        className="h-16 rounded-2xl border-2 border-green-600/50 focus:border-emerald-400 bg-green-900/50 text-white placeholder-green-300 text-lg"
                                    />
                                </div>
                                <div>
                                    <Label htmlFor="incorporationDate" className="text-lg font-bold text-green-100 mb-3 block">
                                        Incorporation Date
                                    </Label>
                                    <Input
                                        id="incorporationDate"
                                        type="date"
                                        value={businessData.incorporationDate}
                                        onChange={(e) => handleBusinessChange("incorporationDate", e.target.value)}
                                        className="h-16 rounded-2xl border-2 border-green-600/50 focus:border-emerald-400 bg-green-900/50 text-white placeholder-green-300 text-lg"
                                    />
                                </div>
                            </div>

                            <div>
                                <Label htmlFor="businessDescription" className="text-lg font-bold text-green-100 mb-3 block">
                                    Business Description
                                </Label>
                                <Textarea
                                    id="businessDescription"
                                    value={businessData.businessDescription}
                                    onChange={(e) => handleBusinessChange("businessDescription", e.target.value)}
                                    placeholder="Describe your business, services, and expertise"
                                    className="min-h-32 rounded-2xl border-2 border-green-600/50 focus:border-emerald-400 bg-green-900/50 text-white placeholder-green-300 resize-none text-lg"
                                />
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                    <Label htmlFor="website" className="text-lg font-bold text-green-100 mb-3 block">
                                        Website URL
                                    </Label>
                                    <Input
                                        id="website"
                                        type="url"
                                        value={businessData.website}
                                        onChange={(e) => handleBusinessChange("website", e.target.value)}
                                        placeholder="https://yourwebsite.com"
                                        className="h-16 rounded-2xl border-2 border-green-600/50 focus:border-emerald-400 bg-green-900/50 text-white placeholder-green-300 text-lg"
                                    />
                                </div>
                                <div>
                                    <Label htmlFor="socialMedia" className="text-lg font-bold text-green-100 mb-3 block">
                                        Social Media Handles
                                    </Label>
                                    <Input
                                        id="socialMedia"
                                        value={businessData.socialMedia}
                                        onChange={(e) => handleBusinessChange("socialMedia", e.target.value)}
                                        placeholder="@yourhandle or profile links"
                                        className="h-16 rounded-2xl border-2 border-green-600/50 focus:border-emerald-400 bg-green-900/50 text-white placeholder-green-300 text-lg"
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                <div>
                                    <Label htmlFor="yearsInBusiness" className="text-lg font-bold text-green-100 mb-3 block">
                                        Years in Business
                                    </Label>
                                    <Select
                                        value={businessData.yearsInBusiness}
                                        onValueChange={(value) => handleBusinessChange("yearsInBusiness", value)}
                                    >
                                        <SelectTrigger className="h-16 rounded-2xl border-2 border-green-600/50 focus:border-emerald-400 bg-green-900/50 text-white">
                                            <SelectValue placeholder="Select years" />
                                        </SelectTrigger>
                                        <SelectContent className="bg-green-800 border-green-600">
                                            <SelectItem value="0-1" className="text-white hover:bg-green-700">0-1 years</SelectItem>
                                            <SelectItem value="1-3" className="text-white hover:bg-green-700">1-3 years</SelectItem>
                                            <SelectItem value="3-5" className="text-white hover:bg-green-700">3-5 years</SelectItem>
                                            <SelectItem value="5-10" className="text-white hover:bg-green-700">5-10 years</SelectItem>
                                            <SelectItem value="10+" className="text-white hover:bg-green-700">10+ years</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div>
                                    <Label htmlFor="teamSize" className="text-lg font-bold text-green-100 mb-3 block">
                                        Team Size
                                    </Label>
                                    <Select
                                        value={businessData.teamSize}
                                        onValueChange={(value) => handleBusinessChange("teamSize", value)}
                                    >
                                        <SelectTrigger className="h-16 rounded-2xl border-2 border-green-600/50 focus:border-emerald-400 bg-green-900/50 text-white">
                                            <SelectValue placeholder="Select size" />
                                        </SelectTrigger>
                                        <SelectContent className="bg-green-800 border-green-600">
                                            <SelectItem value="1" className="text-white hover:bg-green-700">Just me (1)</SelectItem>
                                            <SelectItem value="2-5" className="text-white hover:bg-green-700">2-5 people</SelectItem>
                                            <SelectItem value="6-10" className="text-white hover:bg-green-700">6-10 people</SelectItem>
                                            <SelectItem value="11-25" className="text-white hover:bg-green-700">11-25 people</SelectItem>
                                            <SelectItem value="25+" className="text-white hover:bg-green-700">25+ people</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div>
                                    <Label htmlFor="annualRevenue" className="text-lg font-bold text-green-100 mb-3 block">
                                        Annual Revenue
                                    </Label>
                                    <Select
                                        value={businessData.annualRevenue}
                                        onValueChange={(value) => handleBusinessChange("annualRevenue", value)}
                                    >
                                        <SelectTrigger className="h-16 rounded-2xl border-2 border-green-600/50 focus:border-emerald-400 bg-green-900/50 text-white">
                                            <SelectValue placeholder="Select range" />
                                        </SelectTrigger>
                                        <SelectContent className="bg-green-800 border-green-600">
                                            <SelectItem value="0-5L" className="text-white hover:bg-green-700">₹0-5 Lakhs</SelectItem>
                                            <SelectItem value="5L-10L" className="text-white hover:bg-green-700">₹5-10 Lakhs</SelectItem>
                                            <SelectItem value="10L-25L" className="text-white hover:bg-green-700">₹10-25 Lakhs</SelectItem>
                                            <SelectItem value="25L-50L" className="text-white hover:bg-green-700">₹25-50 Lakhs</SelectItem>
                                            <SelectItem value="50L+" className="text-white hover:bg-green-700">₹50 Lakhs+</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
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


