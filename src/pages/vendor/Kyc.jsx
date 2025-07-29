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
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
    Shield,
    Upload,
    FileText,
    Camera,
    CheckCircle,
    Clock,
    AlertCircle,
    X,
    Download,
    Eye,
    Edit,
    Save,
    Info,
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { apiVendor } from "@/lib/api";

const Kyc = () => {
    const { user } = useAuth();
    const [isEditing, setIsEditing] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [saveStatus, setSaveStatus] = useState(null);
    const [kycData, setKycData] = useState({
        // Personal Information
        aadharNumber: "",
        panNumber: "",
        dateOfBirth: "",
        gender: "",

        // Business Information
        businessName: "",
        businessType: "",
        gstNumber: "",
        businessAddress: "",
        businessCity: "",
        businessState: "",
        businessPincode: "",

        // Bank Information
        bankName: "",
        accountNumber: "",
        ifscCode: "",
        accountHolderName: "",

        // Documents
        documents: {
            aadharCard: { file: null, uploaded: false, verified: "pending" },
            panCard: { file: null, uploaded: true, verified: "verified" },
            gstCertificate: {
                file: null,
                uploaded: false,
                verified: "pending",
            },
            bankPassbook: { file: null, uploaded: true, verified: "verified" },
            businessLicense: {
                file: null,
                uploaded: false,
                verified: "rejected",
            },
            addressProof: { file: null, uploaded: false, verified: "pending" },
        },

        // Additional Information
        emergencyContact: {
            name: "",
            relationship: "",
            phone: "",
        },

        // Verification Status
        overallStatus: "pending",
        submittedDate: "2024-01-15",
        lastUpdated: "2024-01-20",
    });

    useEffect(() => {
        loadKycData();
    }, []);

    const loadKycData = async () => {
        try {
            setIsLoading(true);
            // Mock data for now - replace with actual API call
            const mockData = {
                aadharNumber: "1234-5678-9012",
                panNumber: "ABCDE1234F",
                dateOfBirth: "1985-06-15",
                gender: "male",
                businessName: "Adventure Vibes",
                businessType: "Sole Proprietorship",
                gstNumber: "27ABCDE1234F1Z5",
                businessAddress: "123 Adventure Street, Bandra West",
                businessCity: "Mumbai",
                businessState: "Maharashtra",
                businessPincode: "400050",
                bankName: "HDFC Bank",
                accountNumber: "1234567890",
                ifscCode: "HDFC0001234",
                accountHolderName: "Rajesh Kumar",
                documents: {
                    aadharCard: {
                        file: null,
                        uploaded: false,
                        verified: "pending",
                    },
                    panCard: {
                        file: null,
                        uploaded: true,
                        verified: "verified",
                    },
                    gstCertificate: {
                        file: null,
                        uploaded: false,
                        verified: "pending",
                    },
                    bankPassbook: {
                        file: null,
                        uploaded: true,
                        verified: "verified",
                    },
                    businessLicense: {
                        file: null,
                        uploaded: false,
                        verified: "rejected",
                    },
                    addressProof: {
                        file: null,
                        uploaded: false,
                        verified: "pending",
                    },
                },
                emergencyContact: {
                    name: "Priya Kumar",
                    relationship: "Spouse",
                    phone: "+91 98765 43211",
                },
                overallStatus: "pending",
                submittedDate: "2024-01-15",
                lastUpdated: "2024-01-20",
            };

            setKycData(mockData);
        } catch (error) {
            console.error("Error loading KYC data:", error);
        } finally {
            setIsLoading(false);
        }
    };

    const handleInputChange = (field, value) => {
        setKycData((prev) => ({
            ...prev,
            [field]: value,
        }));
    };

    const handleNestedChange = (parent, field, value) => {
        setKycData((prev) => ({
            ...prev,
            [parent]: {
                ...prev[parent],
                [field]: value,
            },
        }));
    };

    const handleFileUpload = (documentType, file) => {
        setKycData((prev) => ({
            ...prev,
            documents: {
                ...prev.documents,
                [documentType]: {
                    ...prev.documents[documentType],
                    file: file,
                    uploaded: true,
                    verified: "pending",
                },
            },
        }));
    };

    const handleSubmitKyc = async () => {
        try {
            setIsLoading(true);
            setSaveStatus(null);

            // Mock API call - replace with actual API
            await new Promise((resolve) => setTimeout(resolve, 2000));

            // Simulate API call
            // await apiVendor.submitKyc(kycData);

            setSaveStatus("success");
            setIsEditing(false);

            setTimeout(() => setSaveStatus(null), 3000);
        } catch (error) {
            console.error("Error submitting KYC:", error);
            setSaveStatus("error");
        } finally {
            setIsLoading(false);
        }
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

    const getOverallStatusBadge = () => {
        switch (kycData.overallStatus) {
            case "verified":
                return (
                    <Badge className="bg-green-100 text-green-800 text-sm">
                        <CheckCircle className="w-3 h-3 mr-1" />
                        Fully Verified
                    </Badge>
                );
            case "pending":
                return (
                    <Badge className="bg-yellow-100 text-yellow-800 text-sm">
                        <Clock className="w-3 h-3 mr-1" />
                        Under Review
                    </Badge>
                );
            case "rejected":
                return (
                    <Badge className="bg-red-100 text-red-800 text-sm">
                        <AlertCircle className="w-3 h-3 mr-1" />
                        Rejected
                    </Badge>
                );
            default:
                return (
                    <Badge variant="secondary" className="text-sm">
                        Not Submitted
                    </Badge>
                );
        }
    };

    const documentTypes = {
        aadharCard: {
            name: "Aadhar Card",
            required: true,
            description: "Front and back side of Aadhar card",
        },
        panCard: {
            name: "PAN Card",
            required: true,
            description: "Clear image of PAN card",
        },
        gstCertificate: {
            name: "GST Certificate",
            required: true,
            description: "GST registration certificate",
        },
        bankPassbook: {
            name: "Bank Passbook",
            required: true,
            description: "First page of bank passbook",
        },
        businessLicense: {
            name: "Business License",
            required: false,
            description: "Business registration or license",
        },
        addressProof: {
            name: "Address Proof",
            required: true,
            description: "Utility bill or rental agreement",
        },
    };

    if (isLoading) {
        return (
            <div className="container mx-auto p-6">
                <div className="animate-pulse">
                    <div className="h-8 bg-gray-200 rounded w-1/4 mb-6"></div>
                    <div className="space-y-4">
                        {[...Array(4)].map((_, i) => (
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
                        KYC Verification
                    </h1>
                    <p className="text-gray-600 mt-2">
                        Complete your Know Your Customer verification
                    </p>
                </div>
                <div className="flex gap-2">
                    {!isEditing ? (
                        <Button
                            onClick={() => setIsEditing(true)}
                            className="flex items-center gap-2"
                        >
                            <Edit className="w-4 h-4" />
                            Update KYC
                        </Button>
                    ) : (
                        <>
                            <Button
                                variant="outline"
                                onClick={() => setIsEditing(false)}
                                className="flex items-center gap-2"
                            >
                                <X className="w-4 h-4" />
                                Cancel
                            </Button>
                            <Button
                                onClick={handleSubmitKyc}
                                disabled={isLoading}
                                className="flex items-center gap-2"
                            >
                                <Save className="w-4 h-4" />
                                {isLoading ? "Submitting..." : "Submit KYC"}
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
                            ? "KYC submitted successfully! We will review your documents within 2-3 business days."
                            : "Failed to submit KYC. Please try again."}
                    </AlertDescription>
                </Alert>
            )}

            {/* Overall Status */}
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Shield className="w-5 h-5" />
                        Verification Status
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                        <div>
                            <h3 className="font-medium text-lg">
                                Overall Status
                            </h3>
                            <p className="text-sm text-gray-600 mt-1">
                                Submitted on {kycData.submittedDate} • Last
                                updated {kycData.lastUpdated}
                            </p>
                        </div>
                        {getOverallStatusBadge()}
                    </div>
                </CardContent>
            </Card>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Personal Information */}
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Shield className="w-5 h-5" />
                            Personal Information
                        </CardTitle>
                        <CardDescription>
                            Your personal identification details
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div>
                            <Label htmlFor="aadharNumber">Aadhar Number</Label>
                            <Input
                                id="aadharNumber"
                                value={kycData.aadharNumber}
                                onChange={(e) =>
                                    handleInputChange(
                                        "aadharNumber",
                                        e.target.value
                                    )
                                }
                                disabled={!isEditing}
                                className="mt-1"
                                placeholder="XXXX-XXXX-XXXX"
                            />
                        </div>

                        <div>
                            <Label htmlFor="panNumber">PAN Number</Label>
                            <Input
                                id="panNumber"
                                value={kycData.panNumber}
                                onChange={(e) =>
                                    handleInputChange(
                                        "panNumber",
                                        e.target.value
                                    )
                                }
                                disabled={!isEditing}
                                className="mt-1"
                                placeholder="ABCDE1234F"
                            />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <Label htmlFor="dateOfBirth">
                                    Date of Birth
                                </Label>
                                <Input
                                    id="dateOfBirth"
                                    type="date"
                                    value={kycData.dateOfBirth}
                                    onChange={(e) =>
                                        handleInputChange(
                                            "dateOfBirth",
                                            e.target.value
                                        )
                                    }
                                    disabled={!isEditing}
                                    className="mt-1"
                                />
                            </div>
                            <div>
                                <Label htmlFor="gender">Gender</Label>
                                <select
                                    id="gender"
                                    value={kycData.gender}
                                    onChange={(e) =>
                                        handleInputChange(
                                            "gender",
                                            e.target.value
                                        )
                                    }
                                    disabled={!isEditing}
                                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                                >
                                    <option value="">Select Gender</option>
                                    <option value="male">Male</option>
                                    <option value="female">Female</option>
                                    <option value="other">Other</option>
                                </select>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Business Information */}
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Shield className="w-5 h-5" />
                            Business Information
                        </CardTitle>
                        <CardDescription>
                            Your business registration details
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div>
                            <Label htmlFor="businessName">Business Name</Label>
                            <Input
                                id="businessName"
                                value={kycData.businessName}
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
                                <select
                                    id="businessType"
                                    value={kycData.businessType}
                                    onChange={(e) =>
                                        handleInputChange(
                                            "businessType",
                                            e.target.value
                                        )
                                    }
                                    disabled={!isEditing}
                                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                                >
                                    <option value="">Select Type</option>
                                    <option value="Sole Proprietorship">
                                        Sole Proprietorship
                                    </option>
                                    <option value="Partnership">
                                        Partnership
                                    </option>
                                    <option value="Private Limited">
                                        Private Limited
                                    </option>
                                    <option value="Public Limited">
                                        Public Limited
                                    </option>
                                    <option value="LLP">LLP</option>
                                </select>
                            </div>
                            <div>
                                <Label htmlFor="gstNumber">GST Number</Label>
                                <Input
                                    id="gstNumber"
                                    value={kycData.gstNumber}
                                    onChange={(e) =>
                                        handleInputChange(
                                            "gstNumber",
                                            e.target.value
                                        )
                                    }
                                    disabled={!isEditing}
                                    className="mt-1"
                                    placeholder="27ABCDE1234F1Z5"
                                />
                            </div>
                        </div>

                        <div>
                            <Label htmlFor="businessAddress">
                                Business Address
                            </Label>
                            <Textarea
                                id="businessAddress"
                                value={kycData.businessAddress}
                                onChange={(e) =>
                                    handleInputChange(
                                        "businessAddress",
                                        e.target.value
                                    )
                                }
                                disabled={!isEditing}
                                className="mt-1"
                                rows={3}
                            />
                        </div>

                        <div className="grid grid-cols-3 gap-4">
                            <div>
                                <Label htmlFor="businessCity">City</Label>
                                <Input
                                    id="businessCity"
                                    value={kycData.businessCity}
                                    onChange={(e) =>
                                        handleInputChange(
                                            "businessCity",
                                            e.target.value
                                        )
                                    }
                                    disabled={!isEditing}
                                    className="mt-1"
                                />
                            </div>
                            <div>
                                <Label htmlFor="businessState">State</Label>
                                <Input
                                    id="businessState"
                                    value={kycData.businessState}
                                    onChange={(e) =>
                                        handleInputChange(
                                            "businessState",
                                            e.target.value
                                        )
                                    }
                                    disabled={!isEditing}
                                    className="mt-1"
                                />
                            </div>
                            <div>
                                <Label htmlFor="businessPincode">Pincode</Label>
                                <Input
                                    id="businessPincode"
                                    value={kycData.businessPincode}
                                    onChange={(e) =>
                                        handleInputChange(
                                            "businessPincode",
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

                {/* Bank Information */}
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Shield className="w-5 h-5" />
                            Bank Information
                        </CardTitle>
                        <CardDescription>
                            Your bank account details for payments
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div>
                            <Label htmlFor="bankName">Bank Name</Label>
                            <Input
                                id="bankName"
                                value={kycData.bankName}
                                onChange={(e) =>
                                    handleInputChange(
                                        "bankName",
                                        e.target.value
                                    )
                                }
                                disabled={!isEditing}
                                className="mt-1"
                            />
                        </div>

                        <div>
                            <Label htmlFor="accountNumber">
                                Account Number
                            </Label>
                            <Input
                                id="accountNumber"
                                value={kycData.accountNumber}
                                onChange={(e) =>
                                    handleInputChange(
                                        "accountNumber",
                                        e.target.value
                                    )
                                }
                                disabled={!isEditing}
                                className="mt-1"
                                placeholder="Enter account number"
                            />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <Label htmlFor="ifscCode">IFSC Code</Label>
                                <Input
                                    id="ifscCode"
                                    value={kycData.ifscCode}
                                    onChange={(e) =>
                                        handleInputChange(
                                            "ifscCode",
                                            e.target.value
                                        )
                                    }
                                    disabled={!isEditing}
                                    className="mt-1"
                                    placeholder="HDFC0001234"
                                />
                            </div>
                            <div>
                                <Label htmlFor="accountHolderName">
                                    Account Holder Name
                                </Label>
                                <Input
                                    id="accountHolderName"
                                    value={kycData.accountHolderName}
                                    onChange={(e) =>
                                        handleInputChange(
                                            "accountHolderName",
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

                {/* Emergency Contact */}
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Shield className="w-5 h-5" />
                            Emergency Contact
                        </CardTitle>
                        <CardDescription>
                            Emergency contact person details
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div>
                            <Label htmlFor="emergencyName">Contact Name</Label>
                            <Input
                                id="emergencyName"
                                value={kycData.emergencyContact.name}
                                onChange={(e) =>
                                    handleNestedChange(
                                        "emergencyContact",
                                        "name",
                                        e.target.value
                                    )
                                }
                                disabled={!isEditing}
                                className="mt-1"
                            />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <Label htmlFor="emergencyRelationship">
                                    Relationship
                                </Label>
                                <Input
                                    id="emergencyRelationship"
                                    value={
                                        kycData.emergencyContact.relationship
                                    }
                                    onChange={(e) =>
                                        handleNestedChange(
                                            "emergencyContact",
                                            "relationship",
                                            e.target.value
                                        )
                                    }
                                    disabled={!isEditing}
                                    className="mt-1"
                                    placeholder="e.g., Spouse, Parent"
                                />
                            </div>
                            <div>
                                <Label htmlFor="emergencyPhone">
                                    Phone Number
                                </Label>
                                <Input
                                    id="emergencyPhone"
                                    value={kycData.emergencyContact.phone}
                                    onChange={(e) =>
                                        handleNestedChange(
                                            "emergencyContact",
                                            "phone",
                                            e.target.value
                                        )
                                    }
                                    disabled={!isEditing}
                                    className="mt-1"
                                    placeholder="+91 98765 43210"
                                />
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Document Upload */}
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <FileText className="w-5 h-5" />
                        Required Documents
                    </CardTitle>
                    <CardDescription>
                        Upload clear, readable images of your documents
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {Object.entries(documentTypes).map(([key, doc]) => (
                            <div key={key} className="border rounded-lg p-4">
                                <div className="flex items-start justify-between mb-3">
                                    <div>
                                        <h4 className="font-medium">
                                            {doc.name}
                                        </h4>
                                        <p className="text-sm text-gray-600">
                                            {doc.description}
                                        </p>
                                        {doc.required && (
                                            <Badge
                                                variant="destructive"
                                                className="text-xs mt-1"
                                            >
                                                Required
                                            </Badge>
                                        )}
                                    </div>
                                    {getStatusBadge(
                                        kycData.documents[key].verified
                                    )}
                                </div>

                                {kycData.documents[key].uploaded ? (
                                    <div className="flex items-center justify-between p-3 bg-green-50 rounded border border-green-200">
                                        <div className="flex items-center gap-2">
                                            <CheckCircle className="w-4 h-4 text-green-600" />
                                            <span className="text-sm text-green-800">
                                                Document uploaded
                                            </span>
                                        </div>
                                        <div className="flex gap-1">
                                            <Button
                                                size="sm"
                                                variant="outline"
                                                className="h-8"
                                            >
                                                <Eye className="w-3 h-3" />
                                            </Button>
                                            {isEditing && (
                                                <Button
                                                    size="sm"
                                                    variant="outline"
                                                    className="h-8"
                                                >
                                                    <Upload className="w-3 h-3" />
                                                </Button>
                                            )}
                                        </div>
                                    </div>
                                ) : (
                                    <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 text-center">
                                        <Upload className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                                        <p className="text-sm text-gray-600 mb-2">
                                            Upload {doc.name}
                                        </p>
                                        {isEditing && (
                                            <Button
                                                size="sm"
                                                variant="outline"
                                                className="flex items-center gap-2"
                                            >
                                                <Camera className="w-3 h-3" />
                                                Choose File
                                            </Button>
                                        )}
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                </CardContent>
            </Card>

            {/* Important Notes */}
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Info className="w-5 h-5" />
                        Important Information
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="space-y-3 text-sm text-gray-600">
                        <div className="flex items-start gap-2">
                            <div className="w-2 h-2 bg-blue-500 rounded-full mt-2 flex-shrink-0"></div>
                            <p>
                                All documents must be clear, readable, and in
                                JPG, PNG, or PDF format (max 5MB each)
                            </p>
                        </div>
                        <div className="flex items-start gap-2">
                            <div className="w-2 h-2 bg-blue-500 rounded-full mt-2 flex-shrink-0"></div>
                            <p>
                                KYC verification typically takes 2-3 business
                                days to complete
                            </p>
                        </div>
                        <div className="flex items-start gap-2">
                            <div className="w-2 h-2 bg-blue-500 rounded-full mt-2 flex-shrink-0"></div>
                            <p>
                                You will receive email notifications about the
                                status of your verification
                            </p>
                        </div>
                        <div className="flex items-start gap-2">
                            <div className="w-2 h-2 bg-blue-500 rounded-full mt-2 flex-shrink-0"></div>
                            <p>
                                For any issues with document upload or
                                verification, contact our support team
                            </p>
                        </div>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
};

export default Kyc;
