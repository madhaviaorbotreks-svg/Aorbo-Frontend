import React, { useState, useEffect, useCallback } from "react";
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
    MapPin,
    Building,
    Globe,
    Shield,
    CheckCircle,
    Clock,
    AlertCircle,
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { apiVendor } from "@/lib/api";

const safeParseArray = (value) => {
    try {
        return Array.isArray(JSON.parse(value)) ? JSON.parse(value) : [];
    } catch {
        return [];
    }
};

const mapApiToFormData = (apiData) => {
    const { vendor } = apiData || {};
    const [firstName = "", lastName = ""] = apiData?.name?.split(" ") || [];
    return {
        user_id: apiData?.id,
        firstName,
        lastName,
        email: apiData?.email || "",
        phone: apiData?.phone || "",
        alternatePhone: "",

        businessName: vendor?.business_name || "",
        businessType: vendor?.business_type ?? undefined,
        gstNumber: vendor?.gstin || "",
        panNumber: "",
        website: "",
        establishedYear: "",
        description: "",
        languages: "",

        address: vendor?.address || "",
        city: "",
        state: "",
        pincode: "",
        country: "India",

        specialties: safeParseArray(vendor?.specialties).join(", "),
        certifications: safeParseArray(vendor?.certifications).join(", "),
        preferredContactMethod: "email",
        notificationPreferences: {
            email: true,
            sms: true,
            push: false,
        },
        autoConfirmBookings: false,
        requireAdvancePayment: false,
    };
};

const EditDetails = () => {
    const { user } = useAuth();
    const [isEditing, setIsEditing] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [saveStatus, setSaveStatus] = useState(null);
    const [formData, setFormData] = useState(null);

    const loadVendorDetails = useCallback(async () => {
        if (!user?.id) return;
        try {
            setIsLoading(true);
            const res = await apiVendor.getProfile({ user_id: user.id });
            if (!res?.data) return;
            setFormData(mapApiToFormData(res.data));
        } catch (err) {
            console.error("Failed to load vendor details", err);
        } finally {
            setIsLoading(false);
        }
    }, [user?.id]);

    useEffect(() => {
        loadVendorDetails();
    }, [loadVendorDetails]);

    const handleInputChange = (field, value) => {
        setFormData((prev) => ({ ...prev, [field]: value }));
    };

    const handleNestedChange = (parent, field, value) => {
        setFormData((prev) => ({
            ...prev,
            [parent]: { ...prev[parent], [field]: value },
        }));
    };

    const handleSave = async () => {
        try {
            setIsLoading(true);
            setSaveStatus(null);

            await apiVendor.editProfile(formData);

            setSaveStatus("success");
            setIsEditing(false);
        } catch (err) {
            console.error("Save failed", err);
            setSaveStatus("error");
        } finally {
            setIsLoading(false);
            setTimeout(() => setSaveStatus(null), 3000);
        }
    };

    const handleCancel = () => {
        setIsEditing(false);
        loadVendorDetails();
    };

    const getStatusBadge = (status) => {
        const map = {
            verified: ["bg-green-100 text-green-800", CheckCircle, "Verified"],
            pending: ["bg-yellow-100 text-yellow-800", Clock, "Pending"],
            rejected: ["bg-red-100 text-red-800", AlertCircle, "Rejected"],
        };

        const config = map[status];
        if (!config) return <Badge variant="secondary">Not Submitted</Badge>;

        const [cls, Icon, label] = config;
        return (
            <Badge className={cls}>
                <Icon className="w-3 h-3 mr-1" />
                {label}
            </Badge>
        );
    };

    if (isLoading || !formData) {
        return <div className="p-6 text-gray-500">Loading details…</div>;
    }

    /* -------- render -------- */

    return (
        <div className="container mx-auto p-6 space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold">Edit Details</h1>
                    <p className="text-gray-600">
                        Update your business information
                    </p>
                </div>

                {!isEditing ? (
                    <Button onClick={() => setIsEditing(true)}>
                        <Edit className="w-4 h-4 mr-2" />
                        Edit
                    </Button>
                ) : (
                    <div className="flex gap-2">
                        <Button variant="outline" onClick={handleCancel}>
                            <X className="w-4 h-4 mr-2" />
                            Cancel
                        </Button>
                        <Button onClick={handleSave} disabled={isLoading}>
                            <Save className="w-4 h-4 mr-2" />
                            Save
                        </Button>
                    </div>
                )}
            </div>

            {saveStatus && (
                <Alert
                    className={
                        saveStatus === "success"
                            ? "bg-green-50 border-green-200"
                            : "bg-red-50 border-red-200"
                    }
                >
                    <AlertDescription>
                        {saveStatus === "success"
                            ? "Details updated successfully"
                            : "Failed to save changes"}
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
                                    key={formData.businessType}
                                    value={formData.businessType}
                                    onValueChange={(value) =>
                                        handleInputChange("businessType", value)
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
                                    Business License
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
