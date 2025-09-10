import React, { useState, useEffect } from "react";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
    Edit,
    Save,
    X,
    User,
    Mail,
    Phone,
    MapPin,
    Building,
    Globe,
    Calendar,
    Camera,
    Shield,
    CheckCircle,
    Clock,
    AlertCircle,
    Info,
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { apiVendor } from "@/lib/api";

const EditDetails = () => {
    const { user } = useAuth();
    const [isEditing, setIsEditing] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [saveStatus, setSaveStatus] = useState(null);
    const [formData, setFormData] = useState({
        // Basic Information
        firstName: "",
        lastName: "",
        email: "",
        phone: "",
        alternatePhone: "",

        // Business Information
        businessName: "",
        businessType: "",
        gstNumber: "",
        panNumber: "",
        website: "",
        establishedYear: "",

        // Address Information
        address: "",
        city: "",
        state: "",
        pincode: "",
        country: "",

        // Business Details
        description: "",
        specialties: "",
        certifications: "",
        languages: "",

        // Preferences
        preferredContactMethod: "email",
        notificationPreferences: {
            email: true,
            sms: true,
            push: false,
        },
        autoConfirmBookings: false,
        requireAdvancePayment: true,
    });

    useEffect(() => {
        loadVendorDetails();
    }, []);

    const loadVendorDetails = async () => {
        try {
            setIsLoading(true);
            // Mock data for now - replace with actual API call
            const mockData = {
                firstName: "Rajesh",
                lastName: "Kumar",
                email: "rajesh@adventurevibes.com",
                phone: "+91 98765 43210",
                alternatePhone: "+91 87654 32109",
                businessName: "Adventure Vibes",
                businessType: "Sole Proprietorship",
                gstNumber: "27ABCDE1234F1Z5",
                panNumber: "ABCDE1234F",
                website: "www.adventurevibes.com",
                establishedYear: "2018",
                address: "123 Adventure Street, Bandra West",
                city: "Mumbai",
                state: "Maharashtra",
                pincode: "400050",
                country: "India",
                description:
                    "Leading adventure tourism company specializing in trekking, camping, and outdoor activities across Maharashtra and Goa.",
                specialties: "Trekking, Camping, Rock Climbing, Wildlife Tours",
                certifications:
                    "ISO 9001:2015, Adventure Tourism Certified, First Aid Certified",
                languages: "English, Hindi, Marathi, Gujarati",
                preferredContactMethod: "email",
                notificationPreferences: {
                    email: true,
                    sms: true,
                    push: false,
                },
                autoConfirmBookings: false,
                requireAdvancePayment: true,
            };

            setFormData(mockData);
        } catch (error) {
            console.error("Error loading vendor details:", error);
        } finally {
            setIsLoading(false);
        }
    };

    const handleInputChange = (field, value) => {
        setFormData((prev) => ({
            ...prev,
            [field]: value,
        }));
    };

    const handleNestedChange = (parent, field, value) => {
        setFormData((prev) => ({
            ...prev,
            [parent]: {
                ...prev[parent],
                [field]: value,
            },
        }));
    };

    const handleSave = async () => {
        try {
            setIsLoading(true);
            setSaveStatus(null);

            // Mock API call - replace with actual API
            await new Promise((resolve) => setTimeout(resolve, 1000));

            // Simulate API call
            // await apiVendor.updateProfile(formData);

            setSaveStatus("success");
            setIsEditing(false);

            setTimeout(() => setSaveStatus(null), 3000);
        } catch (error) {
            console.error("Error saving details:", error);
            setSaveStatus("error");
        } finally {
            setIsLoading(false);
        }
    };

    const handleCancel = () => {
        setIsEditing(false);
        loadVendorDetails(); // Reload original data
    };

    const getStatusBadge = (status) => {
        switch (status) {
            case "verified":
                return (
                    <Badge className="bg-green-100 text-green-800">
                        <CheckCircle className="w-3 h-3 mr-1" />
                        Verified
                    </Badge>
                );
            case "pending":
                return (
                    <Badge className="bg-yellow-100 text-yellow-800">
                        <Clock className="w-3 h-3 mr-1" />
                        Pending
                    </Badge>
                );
            case "rejected":
                return (
                    <Badge className="bg-red-100 text-red-800">
                        <AlertCircle className="w-3 h-3 mr-1" />
                        Rejected
                    </Badge>
                );
            default:
                return <Badge variant="secondary">Not Submitted</Badge>;
        }
    };

    if (isLoading) {
        return (
            <div className="container mx-auto p-6">
                <div className="animate-pulse">
                    <div className="h-8 bg-gray-200 rounded w-1/4 mb-6"></div>
                    <div className="space-y-4">
                        {[...Array(6)].map((_, i) => (
                            <div
                                key={i}
                                className="h-32 bg-gray-200 rounded"
                            ></div>
                        ))}
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="container mx-auto p-6 space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">
                        Edit Details
                    </h1>
                    <p className="text-gray-600 mt-2">
                        Update your business information and preferences
                    </p>
                </div>
                <div className="flex gap-2">
                    {!isEditing ? (
                        <Button
                            onClick={() => setIsEditing(true)}
                            className="flex items-center gap-2"
                        >
                            <Edit className="w-4 h-4" />
                            Edit Details
                        </Button>
                    ) : (
                        <>
                            <Button
                                variant="outline"
                                onClick={handleCancel}
                                className="flex items-center gap-2"
                            >
                                <X className="w-4 h-4" />
                                Cancel
                            </Button>
                            <Button
                                onClick={handleSave}
                                disabled={isLoading}
                                className="flex items-center gap-2"
                            >
                                <Save className="w-4 h-4" />
                                {isLoading ? "Saving..." : "Save Changes"}
                            </Button>
                        </>
                    )}
                </div>
            </div>

            {/* Status Alert */}
            {saveStatus && (
                <Alert
                    className={
                        saveStatus === "success"
                            ? "border-green-200 bg-green-50"
                            : "border-red-200 bg-red-50"
                    }
                >
                    <AlertDescription
                        className={
                            saveStatus === "success"
                                ? "text-green-800"
                                : "text-red-800"
                        }
                    >
                        {saveStatus === "success"
                            ? "Details updated successfully!"
                            : "Failed to update details. Please try again."}
                    </AlertDescription>
                </Alert>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Basic Information */}
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <User className="w-5 h-5" />
                            Basic Information
                        </CardTitle>
                        <CardDescription>
                            Your personal contact details
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <Label htmlFor="firstName">First Name</Label>
                                <Input
                                    id="firstName"
                                    value={formData.firstName}
                                    onChange={(e) =>
                                        handleInputChange(
                                            "firstName",
                                            e.target.value
                                        )
                                    }
                                    disabled={!isEditing}
                                    className="mt-1"
                                />
                            </div>
                            <div>
                                <Label htmlFor="lastName">Last Name</Label>
                                <Input
                                    id="lastName"
                                    value={formData.lastName}
                                    onChange={(e) =>
                                        handleInputChange(
                                            "lastName",
                                            e.target.value
                                        )
                                    }
                                    disabled={!isEditing}
                                    className="mt-1"
                                />
                            </div>
                        </div>

                        <div>
                            <Label htmlFor="email">Email Address</Label>
                            <Input
                                id="email"
                                type="email"
                                value={formData.email}
                                onChange={(e) =>
                                    handleInputChange("email", e.target.value)
                                }
                                disabled={!isEditing}
                                className="mt-1"
                            />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <Label htmlFor="phone">Primary Phone</Label>
                                <Input
                                    id="phone"
                                    value={formData.phone}
                                    onChange={(e) =>
                                        handleInputChange(
                                            "phone",
                                            e.target.value
                                        )
                                    }
                                    disabled={!isEditing}
                                    className="mt-1"
                                />
                            </div>
                            <div>
                                <Label htmlFor="alternatePhone">
                                    Alternate Phone
                                </Label>
                                <Input
                                    id="alternatePhone"
                                    value={formData.alternatePhone}
                                    onChange={(e) =>
                                        handleInputChange(
                                            "alternatePhone",
                                            e.target.value
                                        )
                                    }
                                    disabled={!isEditing}
                                    className="mt-1"
                                />
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Business Information */}
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Building className="w-5 h-5" />
                            Business Information
                        </CardTitle>
                        <CardDescription>
                            Your business details and legal information
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div>
                            <Label htmlFor="businessName">Business Name</Label>
                            <Input
                                id="businessName"
                                value={formData.businessName}
                                onChange={(e) =>
                                    handleInputChange(
                                        "businessName",
                                        e.target.value
                                    )
                                }
                                disabled={!isEditing}
                                className="mt-1"
                            />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <Label htmlFor="businessType">
                                    Business Type
                                </Label>
                                <Select
                                    value={formData.businessType}
                                    onValueChange={(value) =>
                                        handleInputChange(
                                            "businessType",
                                            value
                                        )
                                    }
                                    disabled={!isEditing}
                                >
                                    <SelectTrigger className="mt-1">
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
                            <div>
                                <Label htmlFor="establishedYear">
                                    Established Year
                                </Label>
                                <Input
                                    id="establishedYear"
                                    value={formData.establishedYear}
                                    onChange={(e) =>
                                        handleInputChange(
                                            "establishedYear",
                                            e.target.value
                                        )
                                    }
                                    disabled={!isEditing}
                                    className="mt-1"
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <Label htmlFor="gstNumber">GST Number</Label>
                                <Input
                                    id="gstNumber"
                                    value={formData.gstNumber}
                                    onChange={(e) =>
                                        handleInputChange(
                                            "gstNumber",
                                            e.target.value
                                        )
                                    }
                                    disabled={!isEditing}
                                    className="mt-1"
                                />
                            </div>
                            <div>
                                <Label htmlFor="panNumber">PAN Number</Label>
                                <Input
                                    id="panNumber"
                                    value={formData.panNumber}
                                    onChange={(e) =>
                                        handleInputChange(
                                            "panNumber",
                                            e.target.value
                                        )
                                    }
                                    disabled={!isEditing}
                                    className="mt-1"
                                />
                            </div>
                        </div>

                        <div>
                            <Label htmlFor="website">Website</Label>
                            <Input
                                id="website"
                                value={formData.website}
                                onChange={(e) =>
                                    handleInputChange("website", e.target.value)
                                }
                                disabled={!isEditing}
                                className="mt-1"
                            />
                        </div>
                    </CardContent>
                </Card>

                {/* Address Information */}
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <MapPin className="w-5 h-5" />
                            Address Information
                        </CardTitle>
                        <CardDescription>
                            Your business address and location
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div>
                            <Label htmlFor="address">Full Address</Label>
                            <Textarea
                                id="address"
                                value={formData.address}
                                onChange={(e) =>
                                    handleInputChange("address", e.target.value)
                                }
                                disabled={!isEditing}
                                className="mt-1"
                                rows={3}
                            />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <Label htmlFor="city">City</Label>
                                <Input
                                    id="city"
                                    value={formData.city}
                                    onChange={(e) =>
                                        handleInputChange(
                                            "city",
                                            e.target.value
                                        )
                                    }
                                    disabled={!isEditing}
                                    className="mt-1"
                                />
                            </div>
                            <div>
                                <Label htmlFor="state">State</Label>
                                <Input
                                    id="state"
                                    value={formData.state}
                                    onChange={(e) =>
                                        handleInputChange(
                                            "state",
                                            e.target.value
                                        )
                                    }
                                    disabled={!isEditing}
                                    className="mt-1"
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <Label htmlFor="pincode">Pincode</Label>
                                <Input
                                    id="pincode"
                                    value={formData.pincode}
                                    onChange={(e) =>
                                        handleInputChange(
                                            "pincode",
                                            e.target.value
                                        )
                                    }
                                    disabled={!isEditing}
                                    className="mt-1"
                                />
                            </div>
                            <div>
                                <Label htmlFor="country">Country</Label>
                                <Input
                                    id="country"
                                    value={formData.country}
                                    onChange={(e) =>
                                        handleInputChange(
                                            "country",
                                            e.target.value
                                        )
                                    }
                                    disabled={!isEditing}
                                    className="mt-1"
                                />
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Business Details */}
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Globe className="w-5 h-5" />
                            Business Details
                        </CardTitle>
                        <CardDescription>
                            Your services, specialties, and certifications
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div>
                            <Label htmlFor="description">
                                Business Description
                            </Label>
                            <Textarea
                                id="description"
                                value={formData.description}
                                onChange={(e) =>
                                    handleInputChange(
                                        "description",
                                        e.target.value
                                    )
                                }
                                disabled={!isEditing}
                                className="mt-1"
                                rows={3}
                            />
                        </div>

                        <div>
                            <Label htmlFor="specialties">Specialties</Label>
                            <Input
                                id="specialties"
                                value={formData.specialties}
                                onChange={(e) =>
                                    handleInputChange(
                                        "specialties",
                                        e.target.value
                                    )
                                }
                                disabled={!isEditing}
                                className="mt-1"
                                placeholder="e.g., Trekking, Camping, Wildlife Tours"
                            />
                        </div>

                        <div>
                            <Label htmlFor="certifications">
                                Certifications
                            </Label>
                            <Input
                                id="certifications"
                                value={formData.certifications}
                                onChange={(e) =>
                                    handleInputChange(
                                        "certifications",
                                        e.target.value
                                    )
                                }
                                disabled={!isEditing}
                                className="mt-1"
                                placeholder="e.g., ISO 9001:2015, Adventure Tourism Certified"
                            />
                        </div>

                        <div>
                            <Label htmlFor="languages">Languages Spoken</Label>
                            <Input
                                id="languages"
                                value={formData.languages}
                                onChange={(e) =>
                                    handleInputChange(
                                        "languages",
                                        e.target.value
                                    )
                                }
                                disabled={!isEditing}
                                className="mt-1"
                                placeholder="e.g., English, Hindi, Marathi"
                            />
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Preferences */}
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Shield className="w-5 h-5" />
                        Preferences & Settings
                    </CardTitle>
                    <CardDescription>
                        Manage your booking and notification preferences
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <Label className="text-base font-medium">
                                Notification Preferences
                            </Label>
                            <div className="space-y-3 mt-3">
                                <div className="flex items-center justify-between">
                                    <span className="text-sm text-gray-600">
                                        Email Notifications
                                    </span>
                                    <input
                                        type="checkbox"
                                        checked={
                                            formData.notificationPreferences
                                                .email
                                        }
                                        onChange={(e) =>
                                            handleNestedChange(
                                                "notificationPreferences",
                                                "email",
                                                e.target.checked
                                            )
                                        }
                                        disabled={!isEditing}
                                        className="rounded border-gray-300"
                                    />
                                </div>
                                <div className="flex items-center justify-between">
                                    <span className="text-sm text-gray-600">
                                        SMS Notifications
                                    </span>
                                    <input
                                        type="checkbox"
                                        checked={
                                            formData.notificationPreferences.sms
                                        }
                                        onChange={(e) =>
                                            handleNestedChange(
                                                "notificationPreferences",
                                                "sms",
                                                e.target.checked
                                            )
                                        }
                                        disabled={!isEditing}
                                        className="rounded border-gray-300"
                                    />
                                </div>
                                <div className="flex items-center justify-between">
                                    <span className="text-sm text-gray-600">
                                        Push Notifications
                                    </span>
                                    <input
                                        type="checkbox"
                                        checked={
                                            formData.notificationPreferences
                                                .push
                                        }
                                        onChange={(e) =>
                                            handleNestedChange(
                                                "notificationPreferences",
                                                "push",
                                                e.target.checked
                                            )
                                        }
                                        disabled={!isEditing}
                                        className="rounded border-gray-300"
                                    />
                                </div>
                            </div>
                        </div>

                        <div>
                            <Label className="text-base font-medium">
                                Booking Preferences
                            </Label>
                            <div className="space-y-3 mt-3">
                                <div className="flex items-center justify-between">
                                    <span className="text-sm text-gray-600">
                                        Auto-confirm Bookings
                                    </span>
                                    <input
                                        type="checkbox"
                                        checked={formData.autoConfirmBookings}
                                        onChange={(e) =>
                                            handleInputChange(
                                                "autoConfirmBookings",
                                                e.target.checked
                                            )
                                        }
                                        disabled={!isEditing}
                                        className="rounded border-gray-300"
                                    />
                                </div>
                                <div className="flex items-center justify-between">
                                    <span className="text-sm text-gray-600">
                                        Require Advance Payment
                                    </span>
                                    <input
                                        type="checkbox"
                                        checked={formData.requireAdvancePayment}
                                        onChange={(e) =>
                                            handleInputChange(
                                                "requireAdvancePayment",
                                                e.target.checked
                                            )
                                        }
                                        disabled={!isEditing}
                                        className="rounded border-gray-300"
                                    />
                                </div>
                            </div>
                        </div>
                    </div>

                    <Separator />

                    <div>
                        <Label
                            htmlFor="preferredContactMethod"
                            className="text-base font-medium"
                        >
                            Preferred Contact Method
                        </Label>
                        <select
                            id="preferredContactMethod"
                            value={formData.preferredContactMethod}
                            onChange={(e) =>
                                handleInputChange(
                                    "preferredContactMethod",
                                    e.target.value
                                )
                            }
                            disabled={!isEditing}
                            className="mt-2 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                        >
                            <option value="email">Email</option>
                            <option value="phone">Phone</option>
                            <option value="whatsapp">WhatsApp</option>
                        </select>
                    </div>
                </CardContent>
            </Card>

            {/* Verification Status */}
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Shield className="w-5 h-5" />
                        Verification Status
                    </CardTitle>
                    <CardDescription>
                        Current verification status of your business documents
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="space-y-4">
                        <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                            <div>
                                <h4 className="font-medium">
                                    Business Registration
                                </h4>
                                <p className="text-sm text-gray-600">
                                    GST and PAN verification
                                </p>
                            </div>
                            {getStatusBadge("verified")}
                        </div>

                        <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                            <div>
                                <h4 className="font-medium">
                                    Address Verification
                                </h4>
                                <p className="text-sm text-gray-600">
                                    Business address confirmation
                                </p>
                            </div>
                            {getStatusBadge("pending")}
                        </div>

                        <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                            <div>
                                <h4 className="font-medium">Bank Account</h4>
                                <p className="text-sm text-gray-600">
                                    Payment account verification
                                </p>
                            </div>
                            {getStatusBadge("verified")}
                        </div>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
};

export default EditDetails;
