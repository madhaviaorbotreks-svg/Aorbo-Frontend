import React, { useState, useEffect } from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import {
    User,
    Mail,
    Phone,
    MapPin,
    Building,
    Globe,
    Calendar,
    Edit,
    Save,
    X,
    Camera,
    Shield,
    CheckCircle,
    Clock,
} from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";
import { apiVendor } from "@/lib/api";
import { normalizeImagePath } from "../../lib/mappers/operatorMapper";

const Profile = () => {
    const { user } = useAuth();
    const [loading, setLoading] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [previewImage, setPreviewImage] = useState(null);
    const fileInputRef = React.useRef(null);
    const [profileData, setProfileData] = useState({
        user_id: user?.user_id,
        name: user?.name || "",
        email: user?.email || "",
        phone: "",
        company_name: "",
        business_type: "",
        address: "",
        city: "",
        state: "",
        pincode: "",
        specialties: [],
        certifications: [],
        business_logo: null,
    });
    
    // Store vendor data for verification status display
    const [vendorData, setVendorData] = useState(null);
    
    // Helper function to get KYC status badge
    const getKycStatusBadge = () => {
        const kycStatus = vendorData?.kyc_status || "pending";
        const applicationStatus = vendorData?.application_status || "NEW";
        
        // If application is approved, show as verified
        if (applicationStatus === "APPROVED") {
            return {
                variant: "default",
                icon: <CheckCircle className="h-3 w-3" />,
                text: "Verified",
                className: "bg-green-100 text-green-800 border-green-200"
            };
        }
        
        // If KYC is completed but application not approved yet
        if (kycStatus === "completed") {
            return {
                variant: "default",
                icon: <CheckCircle className="h-3 w-3" />,
                text: "Completed",
                className: "bg-blue-100 text-blue-800 border-blue-200"
            };
        }
        
        // If rejected
        if (kycStatus === "rejected" || applicationStatus === "REJECTED") {
            return {
                variant: "destructive",
                icon: <X className="h-3 w-3" />,
                text: "Rejected",
                className: "bg-red-100 text-red-800 border-red-200"
            };
        }
        
        // If in progress
        if (kycStatus === "in_progress") {
            return {
                variant: "secondary",
                icon: <Clock className="h-3 w-3" />,
                text: "In Progress",
                className: "bg-yellow-100 text-yellow-800 border-yellow-200"
            };
        }
        
        // Default: pending
        return {
            variant: "secondary",
            icon: <Clock className="h-3 w-3" />,
            text: "Pending",
            className: "bg-gray-100 text-gray-800 border-gray-200"
        };
    };
    
    // Helper function to check if document is verified
    // A document is only verified if:
    // 1. The document path exists (document was uploaded)
    // 2. The verified flag is true (document was approved by admin)
    const isDocumentVerified = (documentPathField, documentVerifiedField) => {
        // If vendor is approved, all documents are considered verified
        if (vendorData?.application_status === "APPROVED") {
            return true;
        }
        // Check if document path exists AND verified flag is true
        const hasPath = vendorData?.[documentPathField] !== null && vendorData?.[documentPathField] !== undefined;
        const isVerified = vendorData?.[documentVerifiedField] === true;
        return hasPath && isVerified;
    };

    const ALL_SPECIALTIES = [
        "Trekking",
        "Mountaineering",
        "Adventure Sports",
    ];

    const ALL_CERTIFICATIONS = [
        "Licensed Travel Agent",
        "First Aid Certified",
        "Mountain Guide License",
    ];

    const parseStringArray = (value) => {
        if (!value) return [];
        try {
            const cleaned = value.trim().replace(/,\s*$/, "");
            return JSON.parse(cleaned);
        } catch {
            return [];
        }
    };
    const stringifyArray = (value) => JSON.stringify(value);
    const toggleSpecialty = (value) => {
        setProfileData(prev => ({
            ...prev,
            specialties: prev.specialties.includes(value)
                ? prev.specialties.filter(item => item !== value)
                : [...prev.specialties, value],
        }));
    };

    const toggleCertification = (value) => {
        setProfileData(prev => ({
            ...prev,
            certifications: prev.certifications.includes(value)
                ? prev.certifications.filter(item => item !== value)
                : [...prev.certifications, value],
        }));
    };

    const handleImageChange = (e) => {
        const file = e.target.files?.[0];
        if (file) {
            if (!file.type.startsWith('image/')) {
                toast.error("Please select a valid image file");
                return;
            }
            if (file.size > 5 * 1024 * 1024) {
                toast.error("Image size must be less than 5MB");
                return;
            }
            const reader = new FileReader();
            reader.onloadend = () => {
                setPreviewImage(reader.result);
            };
            reader.readAsDataURL(file);
            setProfileData(prev => ({
                ...prev,
                business_logo: file,
            }));
        }
    };

    const triggerFileInput = () => {
        fileInputRef.current?.click();
    };

    // Load profile data from API
    const loadProfileData = async () => {
        try {
            setLoading(true);
            const response = await apiVendor.getProfile({ user_id: user?.id });
            const apiData = response?.data;
            if (!apiData) return;
            const vendor = apiData.vendor;
            
            // Store vendor data for verification status
            setVendorData(vendor);
            
            const logoPath = normalizeImagePath(vendor?.business_logo);
            setProfileData({
                user_id: user?.id,
                name: apiData.name || "",
                email: apiData.email || "",
                phone: apiData.phone || "",
                company_name: vendor?.business_name || "",
                business_type: vendor?.business_type || "",
                address: vendor?.address || vendor?.business_address || "",
                city: vendor?.city || "",
                state: vendor?.state || "",
                pincode: vendor?.pincode || "",
                specialties: parseStringArray(vendor?.specialties),
                certifications: parseStringArray(vendor?.certifications),
                business_logo: logoPath || null,
            });
            if (logoPath) {
                setPreviewImage(logoPath);
            }
        } catch (error) {
            console.error("Error loading profile:", error);
            toast.error("Failed to load profile data. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadProfileData();
    }, []);

    const handleSave = async () => {
        try {
            setLoading(true);
            const formData = new FormData();
            formData.append("user_id", profileData.user_id);
            formData.append("name", profileData.name);
            formData.append("email", profileData.email);
            formData.append("phone", profileData.phone);
            formData.append("company_name", profileData.company_name);
            formData.append("business_type", profileData.business_type);
            formData.append("address", profileData.address);
            formData.append("city", profileData.city);
            formData.append("state", profileData.state);
            formData.append("pincode", profileData.pincode);
            formData.append("specialties", stringifyArray(profileData.specialties));
            formData.append("certifications", stringifyArray(profileData.certifications));
            if (profileData.business_logo instanceof File) {
                formData.append("buisness_logo", profileData.business_logo);
            }
            const res = await apiVendor.editProfile(formData);
            await new Promise((resolve) => setTimeout(resolve, 1000));
            setIsEditing(false);
            toast.success("Profile updated successfully");
            loadProfileData();
        } catch (error) {
            console.error("Error saving profile:", error);
            toast.error("Failed to update profile");
        } finally {
            setLoading(false);
        }
    };

    const handleCancel = () => {
        setIsEditing(false);
        setPreviewImage(null);
        loadProfileData();
    };

    const handleInputChange = (field, value) => {
        setProfileData((prev) => ({
            ...prev,
            [field]: value,
        }));
    };

    if (loading) {
        return (
            <div className="flex justify-center items-center h-64">
                <div className="text-center space-y-2">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
                    <div className="text-lg text-muted-foreground">
                        Loading profile...
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">
                        Profile
                    </h1>
                    <p className="text-muted-foreground">
                        Manage your profile information and business details.
                    </p>
                </div>
                <div className="flex gap-2">
                    {!isEditing ? (
                        <Button onClick={() => setIsEditing(true)}>
                            <Edit className="h-4 w-4 mr-2" />
                            Edit Profile
                        </Button>
                    ) : (
                        <>
                            <Button onClick={handleCancel} variant="outline">
                                <X className="h-4 w-4 mr-2" />
                                Cancel
                            </Button>
                            <Button onClick={handleSave} disabled={loading}>
                                <Save className="h-4 w-4 mr-2" />
                                Save Changes
                            </Button>
                        </>
                    )}
                </div>
            </div>

            {/* Profile Overview */}
            <div className="grid gap-6 lg:grid-cols-3">
                {/* Profile Card */}
                <div className="lg:col-span-1">
                    <Card className="shadow-md">
                        <CardContent className="p-6">
                            <div className="flex flex-col items-center space-y-4">
                                <div className="relative">
                                    <Avatar className="h-24 w-24">
                                        <AvatarImage
                                            src={previewImage || profileData.business_logo} alt={profileData.name}
                                        />
                                        <AvatarFallback className="text-2xl">
                                            {profileData.name?.charAt(0) || "V"}
                                        </AvatarFallback>
                                    </Avatar>
                                    {isEditing && (
                                        <>
                                            <Button
                                                size="sm" className="absolute -bottom-2 -right-2 rounded-full h-8 w-8 p-0"
                                                onClick={triggerFileInput} type="button"
                                            >
                                                <Camera className="h-4 w-4" />
                                            </Button>
                                            <input
                                                ref={fileInputRef}
                                                type="file"
                                                accept="image/*"
                                                onChange={handleImageChange}
                                                className="hidden"
                                                aria-label="Upload business logo"
                                            />
                                        </>
                                    )}
                                </div>
                                <div className="text-center">
                                    <h2 className="text-xl font-semibold">
                                        {profileData.name}
                                    </h2>
                                    <p className="text-muted-foreground">
                                        {profileData.company_name}
                                    </p>
                                    <Badge variant="secondary" className="mt-2">
                                        {profileData.business_type || "Not specified"}
                                    </Badge>
                                </div>
                                <div className="w-full space-y-2">
                                    <div className="flex items-center space-x-2 text-sm">
                                        <Mail className="h-4 w-4 text-muted-foreground" />
                                        <span>{profileData.email}</span>
                                    </div>
                                    <div className="flex items-center space-x-2 text-sm">
                                        <Phone className="h-4 w-4 text-muted-foreground" />
                                        <span>{profileData.phone || "Not provided"}</span>
                                    </div>
                                    <div className="flex items-center space-x-2 text-sm">
                                        <MapPin className="h-4 w-4 text-muted-foreground" />
                                        <span>
                                            {profileData.address && `${profileData.address}, `}
                                            {profileData.city && `${profileData.city}, `}
                                            {profileData.state && `${profileData.state} `}
                                            {profileData.pincode && `- ${profileData.pincode}`}
                                            {!profileData.address && !profileData.city && !profileData.state && !profileData.pincode && "Not provided"}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Verification Status */}
                    <Card className="shadow-md mt-6">
                        <CardHeader>
                            <CardTitle className="text-lg">
                                Verification Status
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-3">
                                <div className="flex items-center justify-between">
                                    <span className="text-sm">
                                        Email Verified
                                    </span>
                                    <Badge
                                        variant="default"
                                        className="flex items-center gap-1 bg-green-100 text-green-800 border-green-200"
                                    >
                                        <CheckCircle className="h-3 w-3" />
                                        Verified
                                    </Badge>
                                </div>
                                <div className="flex items-center justify-between">
                                    <span className="text-sm">
                                        Phone Verified
                                    </span>
                                    <Badge
                                        variant="default"
                                        className="flex items-center gap-1 bg-green-100 text-green-800 border-green-200"
                                    >
                                        <CheckCircle className="h-3 w-3" />
                                        Verified
                                    </Badge>
                                </div>
                                <div className="flex items-center justify-between">
                                    <span className="text-sm">KYC Status</span>
                                    {vendorData ? (
                                        <Badge
                                            variant={getKycStatusBadge().variant}
                                            className={`flex items-center gap-1 ${getKycStatusBadge().className}`}
                                        >
                                            {getKycStatusBadge().icon}
                                            {getKycStatusBadge().text}
                                        </Badge>
                                    ) : (
                                        <Badge
                                            variant="secondary"
                                            className="flex items-center gap-1"
                                        >
                                            <Clock className="h-3 w-3" />
                                            Loading...
                                        </Badge>
                                    )}
                                </div>
                                <div className="flex items-center justify-between">
                                    <span className="text-sm">
                                        Document Status
                                    </span>
                                    {vendorData ? (
                                        vendorData?.application_status === "APPROVED" || (
                                            isDocumentVerified('pan_card_path', 'pan_card_verified') && 
                                            isDocumentVerified('id_proof_path', 'id_proof_verified') && 
                                            isDocumentVerified('gstin_certificate_path', 'gstin_certificate_verified')
                                        ) ? (
                                            <Badge
                                                variant="default"
                                                className="flex items-center gap-1 bg-green-100 text-green-800 border-green-200"
                                            >
                                                <CheckCircle className="h-3 w-3" />
                                                Verified
                                            </Badge>
                                        ) : (
                                            <Badge
                                                variant="secondary"
                                                className="flex items-center gap-1 bg-yellow-100 text-yellow-800 border-yellow-200"
                                            >
                                                <Clock className="h-3 w-3" />
                                                Pending
                                            </Badge>
                                        )
                                    ) : (
                                        <Badge
                                            variant="outline"
                                            className="flex items-center gap-1"
                                        >
                                            <Shield className="h-3 w-3" />
                                            Loading...
                                        </Badge>
                                    )}
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Profile Details */}
                <div className="lg:col-span-2 space-y-6">
                    {/* Basic Information */}
                    <Card className="shadow-md">
                        <CardHeader>
                            <CardTitle>Basic Information</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="name">Full Name</Label>
                                    <Input
                                        id="name"
                                        value={profileData.name}
                                        onChange={(e) =>
                                            handleInputChange(
                                                "name",
                                                e.target.value
                                            )
                                        }
                                        disabled={!isEditing}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="email">Email</Label>
                                    <Input
                                        id="email"
                                        type="email"
                                        value={profileData.email}
                                        onChange={(e) =>
                                            handleInputChange(
                                                "email",
                                                e.target.value
                                            )
                                        }
                                        disabled={!isEditing}
                                    />
                                </div>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="phone">Phone Number</Label>
                                    <Input
                                        id="phone"
                                        value={profileData.phone}
                                        onChange={(e) =>
                                            handleInputChange(
                                                "phone",
                                                e.target.value
                                            )
                                        }
                                        disabled={!isEditing}
                                    />
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Business Information */}
                    <Card className="shadow-md">
                        <CardHeader>
                            <CardTitle>Business Information</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="company_name">
                                        Company Name
                                    </Label>
                                    <Input
                                        id="company_name"
                                        value={profileData.company_name}
                                        onChange={(e) =>
                                            handleInputChange(
                                                "company_name",
                                                e.target.value
                                            )
                                        }
                                        disabled={!isEditing}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="business_type">
                                        Business Type
                                    </Label>
                                    <Select
                                        value={profileData.business_type}
                                        onValueChange={(value) =>
                                            handleInputChange(
                                                "business_type",
                                                value
                                            )
                                        }
                                        disabled={!isEditing}
                                    >
                                        <SelectTrigger>
                                            <SelectValue placeholder="Select business type" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="Travel Agency">Travel Agency</SelectItem>
                                            <SelectItem value="Tour Operator">Tour Operator</SelectItem>
                                            <SelectItem value="Adventure Company">Adventure Company</SelectItem>
                                            <SelectItem value="Individual Guide">Individual Guide</SelectItem>
                                            <SelectItem value="Trekking Company">Trekking Company</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Address Information */}
                    <Card className="shadow-md">
                        <CardHeader>
                            <CardTitle>Address Information</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="address">Street Address</Label>
                                <Textarea
                                    id="address"
                                    value={profileData.address}
                                    onChange={(e) =>
                                        handleInputChange(
                                            "address",
                                            e.target.value
                                        )
                                    }
                                    disabled={!isEditing}
                                    rows={2}
                                    placeholder="House/Office number, Street name"
                                />
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="city">City</Label>
                                    <Input
                                        id="city"
                                        value={profileData.city}
                                        onChange={(e) =>
                                            handleInputChange(
                                                "city",
                                                e.target.value
                                            )
                                        }
                                        disabled={!isEditing}
                                        placeholder="Enter city"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="state">State</Label>
                                    <Input
                                        id="state"
                                        value={profileData.state}
                                        onChange={(e) =>
                                            handleInputChange(
                                                "state",
                                                e.target.value
                                            )
                                        }
                                        disabled={!isEditing}
                                        placeholder="Enter state"
                                    />
                                </div>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="pincode">Pincode / ZIP Code</Label>
                                    <Input
                                        id="pincode"
                                        value={profileData.pincode}
                                        onChange={(e) =>
                                            handleInputChange(
                                                "pincode",
                                                e.target.value
                                            )
                                        }
                                        disabled={!isEditing}
                                        placeholder="Enter pincode"
                                    />
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Specialties and Certifications */}
                    <div className="grid gap-6 md:grid-cols-2">
                        <Card className="shadow-md">
                            <CardHeader>
                                <CardTitle>Specialties</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="space-y-2">
                                    {ALL_SPECIALTIES.map((specialty) => (
                                        <label
                                            key={specialty}
                                            className={`flex items-center gap-2 ${
                                                !isEditing ? "opacity-60 cursor-not-allowed" : "cursor-pointer"
                                            }`}
                                        >
                                            <input
                                                type="checkbox"
                                                disabled={!isEditing}
                                                checked={profileData.specialties.includes(specialty)}
                                                onChange={() => toggleSpecialty(specialty)}
                                            />
                                            <span>{specialty}</span>
                                        </label>
                                    ))}
                                </div>
                                <div className="flex flex-wrap gap-2">
                                    {profileData.specialties.map((specialty, index) => (
                                        <Badge key={index} variant="secondary">
                                            {specialty}
                                        </Badge>
                                    ))}
                                </div>
                            </CardContent>
                        </Card>

                        <Card className="shadow-md">
                            <CardHeader>
                                <CardTitle>Certifications</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="space-y-2">
                                    {ALL_CERTIFICATIONS.map((cert) => (
                                        <label
                                            key={cert}
                                            className={`flex items-center gap-2 ${
                                                !isEditing ? "opacity-60 cursor-not-allowed" : "cursor-pointer"
                                            }`}
                                        >
                                            <input
                                                type="checkbox"
                                                disabled={!isEditing}
                                                checked={profileData.certifications.includes(cert)}
                                                onChange={() => toggleCertification(cert)}
                                            />
                                            <span>{cert}</span>
                                        </label>
                                    ))}
                                </div>
                                <div className="flex flex-wrap gap-2">
                                    {profileData.certifications.map((cert, index) => (
                                        <Badge key={index} variant="outline">
                                            {cert}
                                        </Badge>
                                    ))}
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Profile;
