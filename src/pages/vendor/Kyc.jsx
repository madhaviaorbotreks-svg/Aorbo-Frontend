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
    Eye,
    Edit,
    Save,
    Info,
    User,
    Building,
    CreditCard,
    Phone,
    Search,
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { apiVendor } from "@/lib/api";
import { normalizeImagePath } from "../../lib/mappers/operatorMapper";
import { toast } from "sonner";
const BANKS = [
    "Airtel Payments Bank", "Andhra Pradesh Grameena Bank", "Assam Gramin Bank",
    "AU Small Finance Bank", "Axis Bank", "Bandhan Bank", "Bank of Baroda",
    "Bank of India", "Bank of Maharashtra", "Canara Bank", "Capital Small Finance Bank",
    "Central Bank of India", "City Union Bank", "CSB Bank", "DCB Bank", "Dhanlaxmi Bank",
    "Equitas Small Finance Bank", "ESAF Small Finance Bank", "Federal Bank", "Fino Payments Bank",
    "HDFC Bank", "ICICI Bank", "IDBI Bank", "IDFC FIRST Bank",
    "India Post Payments Bank", "Indian Bank", "Indian Overseas Bank", "IndusInd Bank",
    "Jammu & Kashmir Bank", "Jana Small Finance Bank", "Jio Payments Bank", "Karnataka Bank",
    "Karur Vysya Bank", "Kerala Grameena Bank", "Kotak Mahindra Bank", "Maharashtra Gramin Bank",
    "Nainital Bank", "North East Small Finance Bank", "Punjab & Sind Bank", "Punjab National Bank",
    "RBL Bank", "South Indian Bank", "State Bank of India", "Suryoday Small Finance Bank",
    "Tamilnad Mercantile Bank", "UCO Bank", "Ujjivan Small Finance Bank", "Union Bank of India",
    "Unity Small Finance Bank", "Uttar Pradesh Gramin Bank", "Utkarsh Small Finance Bank", "YES Bank"
];
const SORTED_BANKS = [...BANKS].sort();
const compressImage = (file) => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = (event) => {
            const img = new Image();
            img.src = event.target?.result;
            img.onload = () => {
                const canvas = document.createElement("canvas");
                let width = img.width;
                let height = img.height;
                const MAX_DIM = 1200;
                if (width > height && width > MAX_DIM) {
                    height *= MAX_DIM / width;
                    width = MAX_DIM;
                } else if (height > MAX_DIM) {
                    width *= MAX_DIM / height;
                    height = MAX_DIM;
                }
                canvas.width = width;
                canvas.height = height;
                const ctx = canvas.getContext("2d");
                ctx?.drawImage(img, 0, 0, width, height);
                canvas.toBlob(
                    (blob) => {
                        if (!blob) return reject(new Error("Compression failed"));
                        resolve(
                            new File([blob], file.name, {
                                type: file.type || "image/png",
                                lastModified: Date.now()
                            })
                        );
                    },
                    file.type,
                    0.7
                );
            };
            img.onerror = reject;
        };
        reader.onerror = reject;
    });
};

const formatAadhar = (value) => {
    const cleaned = value.replace(/\D/g, '').substring(0, 12);
    if (cleaned.length <= 4) return cleaned;
    if (cleaned.length <= 8) return cleaned.slice(0, 4) + '-' + cleaned.slice(4);
    return cleaned.slice(0, 4) + '-' + cleaned.slice(4, 8) + '-' + cleaned.slice(8);
};

const getRequiredDocs = (entity) => {
    const common = [
        { id: 'panCard', label: 'PAN Card', required: true },
        { id: 'idProof', label: 'ID Proof (Aadhar/Passport)', required: true },
        { id: 'cancelledCheque', label: 'Cancelled Cheque / Passbook', required: true }
    ];
    switch (entity) {
        case 'Individual/Freelancer':
            return common;
        case 'Proprietorship Firm':
            return [...common, { id: 'shopEstablishment', label: 'Shop & Est. License', required: true }];
        case 'Partnership Firm':
            return [...common, { id: 'shopEstablishment', label: 'Shop License', required: true }];
        case 'Private Limited Company':
        case 'LLP':
            return [...common, { id: 'insurancePolicy', label: 'Cert. of Incorporation', required: true }, { id: 'experienceCertificate', label: 'Board Resolution (Optional)', required: false }];
        default:
            return common;
    }
};

const Kyc = () => {
    const { user } = useAuth();
    const [isEditing, setIsEditing] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [saveStatus, setSaveStatus] = useState(null);
    const [bankSearch, setBankSearch] = useState("");
    const [showBankDropdown, setShowBankDropdown] = useState(false);
    const [kycData, setKycData] = useState({
        // Personal Information
        // aadharNumber: "",
        // panNumber: "",
        // dateOfBirth: "",
        // gender: "",

        // Business Information
        business_name: "",
        businessType: "",
        businessEntity: "",
        gstNumber: "",
        business_address: "",
        businessCity: "",
        businessState: "",
        businessPincode: "",

        // Bank Information
        bank_name: "",
        account_number: "",
        ifsc_code: "",
        account_holder_name: "",

        // Documents
        documents: {
            businessLicense: { file: null, uploaded: false, verified: "pending", path: "" },
            // BUG #14 FIX: Fixed typo in field name
            business_logo: { file: null, uploaded: false, verified: "pending", path: "" },
            panCard: { file: null, uploaded: false, verified: "pending", path: "" },
            idProof: { file: null, uploaded: false, verified: "pending", path: "" },
            cancelledCheque: { file: null, uploaded: false, verified: "pending", path: "" },
            shopEstablishment: { file: null, uploaded: false, verified: "pending", path: "" },
            msmeCertificate: { file: null, uploaded: false, verified: "pending", path: "" },
            gstinCertificate: { file: null, uploaded: false, verified: "pending", path: "" },
            insurancePolicy: { file: null, uploaded: false, verified: "pending", path: "" },
            experienceCertificate: { file: null, uploaded: false, verified: "pending", path: "" },
        },

        // Additional Information
        emergencyContact: {
            name: "",
            relationship: "",
            phone: "",
        },

        // Verification Status
        overallStatus: "pending",
        kyc_status: "",
        submittedDate: "",
        lastUpdated: "",
    });
    const filteredBanks = SORTED_BANKS.filter(bank =>
        bank.toLowerCase().includes(bankSearch.toLowerCase())
    );

    useEffect(() => {
        loadKycData();
    }, []);

    const isValidFile = (value) => value && !["0", 0, "null", "undefined", ""].includes(value);
    const loadKycData = async () => {
        try {
            setIsLoading(true);
            const response = await apiVendor.getProfile({ user_id: user?.id });
            const apiData = response?.data;
            if (!apiData?.vendor) {
                console.log("No vendor data found");
                return;
            }
            const vendor = apiData.vendor;
            const userData = apiData;
            const mappedData = {
                // Personal Information
                user_id: user.id,
                // aadharNumber: vendor?.adhar_no || "",
                // panNumber: vendor?.pan_no || "",
                // dateOfBirth: vendor?.dob || "",
                // gender: vendor?.gender || "",

                // Business Information
                business_name: vendor.business_name || "",
                businessType: vendor.business_type || "",
                businessEntity: vendor.business_entity || "",
                gstNumber: vendor.gstin || "",
                business_address: vendor.business_address || vendor.address || "",
                businessCity: vendor?.city || "",
                businessState: vendor?.state || "",
                businessPincode: vendor?.pincode || "",

                // Bank Information
                bank_name: vendor.bank_name || "",
                account_number: vendor.account_number || "",
                ifsc_code: vendor.ifsc_code || "",
                account_holder_name: vendor.account_holder_name || "",
                // Documents - Map document paths
                documents: {
                    businessLicense: {
                        file: null,
                        uploaded: isValidFile(vendor.business_license_path),
                        verified: vendor.business_license_verified ? "verified" : "pending",
                        path: vendor.business_license_path || ""
                    },
                    // BUG #14 FIX: Fixed typo in field name
                    business_logo: {
                        file: null,
                        uploaded: isValidFile(vendor.business_logo),
                        verified: vendor.business_logo_verified ? "verified" : "pending",
                        path: vendor.business_logo || ""
                    },
                    panCard: {
                        file: null,
                        uploaded: isValidFile(vendor.pan_card_path),
                        verified: vendor.pan_card_verified ? "verified" : "pending",
                        path: vendor.pan_card_path || ""
                    },
                    idProof: {
                        file: null,
                        uploaded: isValidFile(vendor.id_proof_path),
                        verified: vendor.id_proof_verified ? "verified" : "pending",
                        path: vendor.id_proof_path || ""
                    },
                    gstinCertificate: {
                        file: null,
                        uploaded: isValidFile(vendor.gstin_certificate_path),
                        verified: vendor.gstin_certificate_verified ? "verified" : "pending",
                        path: vendor.gstin_certificate_path || ""
                    },
                    cancelledCheque: {
                        file: null,
                        uploaded: isValidFile(vendor.cancelled_cheque_path),
                        verified: vendor.cancelled_cheque_verified ? "verified" : "pending",
                        path: vendor.cancelled_cheque_path || ""
                    },
                    shopEstablishment: {
                        file: null,
                        uploaded: isValidFile(vendor.shop_establishment_path),
                        verified: vendor.shop_establishment_verified ? "verified" : "pending",
                        path: vendor.shop_establishment_path || ""
                    },
                    msmeCertificate: {
                        file: null,
                        uploaded: isValidFile(vendor.msme_certificate_path),
                        verified: vendor.msme_certificate_verified ? "verified" : "pending",
                        path: vendor.msme_certificate_path || ""
                    },
                    insurancePolicy: {
                        file: null,
                        uploaded: isValidFile(vendor.insurance_policy_path),
                        verified: vendor.insurance_policy_verified ? "verified" : "pending",
                        path: vendor.insurance_policy_path || ""
                    },
                    experienceCertificate: {
                        file: null,
                        uploaded: isValidFile(vendor.experience_certificate_path),
                        verified: vendor.experience_certificate_verified ? "verified" : "pending",
                        path: vendor.experience_certificate_path || ""
                    },
                },
                // Emergency Contact - Not in API response
                emergencyContact: {
                    name: "",
                    relationship: "",
                    phone: "",
                },
                // Verification Status
                overallStatus: vendor.application_status === "APPROVED" ? "verified" :
                    vendor.application_status === "REJECTED" ? "rejected" : "pending",
                kyc_status: vendor.kyc_status || "",
                submittedDate: vendor.createdAt ? new Date(vendor.createdAt).toISOString().split('T')[0] : "",
                lastUpdated: vendor.updatedAt ? new Date(vendor.updatedAt).toISOString().split('T')[0] : "",
                application_status: vendor.application_status,
                status_reason: vendor?.status_reason,
            };

            setKycData(mappedData);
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

    const handleFileChange = async (e, docId) => {
        const file = e.target.files?.[0];
        if (!file) return;

        if (file.size > 5 * 1024 * 1024) {
            toast.error("File size exceeds 5MB.");
            e.target.value = '';
            return;
        }

        try {
            let finalFile = file;

            if (file.type.startsWith("image/")) {
                finalFile = await compressImage(file);
            }

            setKycData((prev) => ({
                ...prev,
                documents: {
                    ...prev.documents,
                    [docId]: {
                        ...prev.documents[docId],
                        file: finalFile,
                        uploaded: true,
                        verified: "pending",
                        path: finalFile.name,
                    },
                },
            }));

            toast.success("Document uploaded successfully!");
        } catch (error) {
            toast.error("Failed to process file.");
            e.target.value = '';
        }
    };

    const handleSubmitKyc = async () => {
        try {
            setIsLoading(true);

            const formData = new FormData();

            formData.append('user_id', String(kycData.user_id));
            formData.append('business_name', kycData.business_name || '');
            formData.append('business_address', kycData.business_address || '');
            // BUG #25 FIX: Removed application_status, kyc_status, status_reason from vendor self-update FormData
            // Vendors must not be able to set their own application/kyc status or status_reason
            // BUGFIX [AV-18]: Set REVERIFICATION_UPDATED on resubmission.
            if (kycData.application_status?.toUpperCase() === 'REVERIFICATION_PENDING') {
                formData.append('application_status', 'REVERIFICATION_UPDATED');
            }
            formData.append('account_holder_name', kycData.account_holder_name || '');
            formData.append('bank_name', kycData.bank_name || '');
            formData.append('ifsc_code', kycData.ifsc_code || '');
            formData.append('account_number', kycData.account_number || '');
            formData.append('gstin', kycData.gstNumber || '');
            // formData.append('adhar_no', kycData.aadharNumber || '');
            // formData.append('pan_no', kycData.panNumber || '');
            // formData.append('dob', kycData.dateOfBirth || '');
            // formData.append('gender', kycData.gender || '');
            Object.entries(kycData.documents).forEach(([key, doc]) => {
                if (doc?.file instanceof File) {
                    formData.append(key, doc.file);
                }
            });

            const response = await apiVendor.editProfile(formData);
            toast.success("KYC submitted successfully!");
            setIsEditing(false);
            loadKycData();
        } catch (error) {
            toast.error(error.message);
        } finally {
            setIsLoading(false);
        }
    };

    const getStatusBadge = (status, applicationStatus) => {
        // If vendor is approved, show as verified regardless of individual document status
        if (applicationStatus === "APPROVED") {
            return (
                <Badge className="bg-green-100 text-green-800">
                    <CheckCircle className="w-3 h-3 mr-1" />
                    Verified
                </Badge>
            );
        }
        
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
        const status = kycData.overallStatus;
        // const kycStatus = kycData.application_status;
        // if (kycStatus === "completed") {
        //     return (
        //         <Badge className="bg-green-100 text-green-800 text-sm">
        //             <CheckCircle className="w-3 h-3 mr-1" />
        //             KYC Completed
        //         </Badge>
        //     );
        // }
        switch (status) {
            case "verified":
                return (
                    <Badge className="bg-green-100 text-green-800 text-sm">
                        <CheckCircle className="w-3 h-3 mr-1" />
                        Verified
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

    const openDocument = (path) => {
        if (path) {
            const fullUrl = normalizeImagePath(path);
            window.open(fullUrl, '_blank');
        }
    };

    const handlePersonalInfoChange = (field, value) => {
        if (field === "aadharNumber") {
            value = formatAadhar(value);
        } else if (field === "panNumber") {
            value = value.toUpperCase();
        }

        handleInputChange(field, value);
    };
    // Bank Dropdown Component
    const BankSelect = ({ value, onChange, disabled }) => {
        const [isOpen, setIsOpen] = useState(false);
        const [searchTerm, setSearchTerm] = useState("");

        const filteredBanks = SORTED_BANKS.filter(bank =>
            bank.toLowerCase().includes(searchTerm.toLowerCase())
        );

        const handleSelect = (bank) => {
            onChange(bank);
            setIsOpen(false);
            setSearchTerm("");
        };

        return (
            <div className="relative">
                <div
                    className={`mt-1 block w-full rounded-md border border-gray-300 shadow-sm focus-within:border-blue-500 focus-within:ring-1 focus-within:ring-blue-500 ${disabled ? 'bg-gray-100 cursor-not-allowed' : 'bg-white cursor-pointer'}`}
                    onClick={() => !disabled && setIsOpen(!isOpen)}
                >
                    <div className="flex items-center justify-between px-3 py-2">
                        <span className={`block truncate ${!value ? 'text-gray-500' : 'text-gray-900'}`}>
                            {value || "Select a bank"}
                        </span>
                        <svg className="h-5 w-5 text-gray-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                            <path fillRule="evenodd" d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z" clipRule="evenodd" />
                        </svg>
                    </div>
                </div>

                {isOpen && !disabled && (
                    <>
                        <div
                            className="fixed inset-0 z-10"
                            onClick={() => setIsOpen(false)}
                        />
                        <div className="absolute z-20 mt-1 w-full bg-white shadow-lg max-h-60 rounded-md py-1 text-base ring-1 ring-black ring-opacity-5 overflow-auto focus:outline-none sm:text-sm">
                            <div className="sticky top-0 bg-white p-2 border-b">
                                <div className="relative">
                                    <Search className="absolute left-2 top-2.5 h-4 w-4 text-gray-400" />
                                    <input
                                        type="text"
                                        className="w-full pl-8 pr-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500"
                                        placeholder="Search banks..."
                                        value={searchTerm}
                                        onChange={(e) => setSearchTerm(e.target.value)}
                                        onClick={(e) => e.stopPropagation()}
                                    />
                                </div>
                            </div>
                            {filteredBanks.length > 0 ? (
                                filteredBanks.map((bank) => (
                                    <div
                                        key={bank}
                                        className={`cursor-pointer select-none relative py-2 pl-3 pr-9 hover:bg-blue-100 ${value === bank ? 'bg-blue-50' : ''}`}
                                        onClick={() => handleSelect(bank)}
                                    >
                                        <span className={`block truncate ${value === bank ? 'font-semibold' : 'font-normal'}`}>
                                            {bank}
                                        </span>
                                        {value === bank && (
                                            <span className="absolute inset-y-0 right-0 flex items-center pr-4 text-blue-600">
                                                <CheckCircle className="h-4 w-4" />
                                            </span>
                                        )}
                                    </div>
                                ))
                            ) : (
                                <div className="px-3 py-2 text-gray-500">
                                    No banks found
                                </div>
                            )}
                        </div>
                    </>
                )}
            </div>
        );
    };

    if (isLoading && !kycData.business_name) {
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

    const DocumentCard = ({ docInfo, documentData, isEditing, handleFileChange, openDocument, getStatusBadge, applicationStatus }) => {
        const { id: key, required } = docInfo;
        const uploaded = documentData?.uploaded;
        return (
            <div className="border rounded-lg p-4">
                <div className="flex items-start justify-between mb-3">
                    <div>
                        <h4 className="font-medium">{docInfo.label}</h4>
                        {/* <p className="text-sm text-gray-600">{doc.description}</p> */}

                        <Badge
                            variant={required ? "destructive" : "outline"}
                            className={`text-xs mt-1 ${!required
                                    ? "bg-amber-50 text-amber-800 border-amber-300"
                                    : ""
                                }`}
                        >
                            {required ? "Required" : "Optional"}
                        </Badge>
                    </div>

                    {getStatusBadge(documentData?.verified || "pending", applicationStatus)}
                </div>
                {uploaded ? (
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
                                onClick={() => openDocument(documentData.path)}
                            >
                                <Eye className="w-3 h-3" />
                            </Button>

                            {isEditing && (
                                <>
                                    <input
                                        id={`file-upload-${key}`}
                                        type="file"
                                        className="hidden"
                                        accept=".jpg,.jpeg,.png,.pdf"
                                        onChange={(e) => handleFileChange(e, key)}
                                    />
                                    <Button
                                        size="sm"
                                        variant="outline"
                                        className="h-8"
                                        onClick={() =>
                                            document
                                                .getElementById(`file-upload-${key}`)
                                                .click()
                                        }
                                    >
                                        <Upload className="w-3 h-3" />
                                    </Button>
                                </>
                            )}
                        </div>
                    </div>
                ) : (
                    <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 text-center">
                        <Upload className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                        <p className="text-sm text-gray-600 mb-2">
                            Upload {docInfo.label}
                        </p>

                        {isEditing ? (
                            <>
                                <input
                                    id={`file-upload-${key}`}
                                    type="file"
                                    className="hidden"
                                    accept=".jpg,.jpeg,.png,.pdf"
                                    onChange={(e) => handleFileChange(e, key)}
                                />
                                <Button
                                    size="sm"
                                    variant="outline"
                                    className="flex items-center gap-2"
                                    onClick={() =>
                                        document
                                            .getElementById(`file-upload-${key}`)
                                            .click()
                                    }
                                >
                                    <Camera className="w-3 h-3" />
                                    Choose File
                                </Button>
                            </>
                        ) : (
                            <p className="text-sm text-gray-500">
                                {required ? "Required" : "Optional"}
                            </p>
                        )}
                    </div>
                )}
            </div>
        );
    };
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
                            {kycData.kyc_status === "completed" ? "Update Info" : "Complete KYC"}
                        </Button>
                    ) : (
                        <>
                            <Button
                                variant="outline"
                                onClick={() => {
                                    setIsEditing(false);
                                    loadKycData();
                                }}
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
                            ? "KYC updated successfully!"
                            : "Failed to update KYC. Please try again."}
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
                                {kycData.submittedDate && (
                                    <>Submitted on {kycData.submittedDate} • </>
                                )}
                                {kycData.lastUpdated && (
                                    <>Last updated {kycData.lastUpdated}</>
                                )}
                                {!kycData.submittedDate && !kycData.lastUpdated && (
                                    <>No submission date available</>
                                )}
                            </p>
                            <b className={`text-sm mt-1 border rounded px-2 py-1`}>
                                Application Status: {kycData?.application_status?.toUpperCase() || "-"}
                            </b>
                            {/* BUG #27 FIX: Changed "REVERIFY" to "REVERIFICATION_PENDING" to match the actual enum value returned by the backend */}
                            {kycData?.application_status?.toUpperCase() === "REVERIFICATION_PENDING" && <p className={`text-sm mt-1 px-2 py-1 border-red-500`}>
                                Status Reason: {kycData?.status_reason?.toUpperCase() || "-"}
                            </p>}
                        </div>
                        {getOverallStatusBadge()}
                    </div>
                </CardContent>
            </Card>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Personal Information */}
                {/* <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <User className="w-5 h-5" />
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
                                    handlePersonalInfoChange("aadharNumber", e.target.value)
                                }
                                disabled={!isEditing}
                                className={kycData.aadharNumber && validateAadhar(kycData.aadharNumber) ? 'border-red-500' : ''}
                                placeholder="XXXX-XXXX-XXXX"
                                maxLength={14}
                            />
                            {isEditing && kycData.aadharNumber && validateAadhar(kycData.aadharNumber) && (
                                <p className="text-red-500 text-xs mt-1">{validateAadhar(kycData.aadharNumber)}</p>
                            )}
                        </div>

                        <div>
                            <Label htmlFor="panNumber">PAN Number</Label>
                            <Input
                                id="panNumber"
                                value={kycData.panNumber}
                                onChange={(e) =>
                                    handlePersonalInfoChange("panNumber", e.target.value)
                                }
                                disabled={!isEditing}
                                className={kycData.panNumber && validatePAN(kycData.panNumber) ? 'border-red-500' : ''}
                                placeholder="ABCDE1234F"
                                maxLength={10}
                            />
                            {isEditing && kycData.panNumber && validatePAN(kycData.panNumber) && (
                                <p className="text-red-500 text-xs mt-1">{validatePAN(kycData.panNumber)}</p>
                            )}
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
                                        handlePersonalInfoChange("dateOfBirth", e.target.value)
                                    }
                                    disabled={!isEditing}
                                    max={getMaxDOB()}
                                    className={`mt-1 ${
                                        isEditing && kycData.dateOfBirth && validateDOB(kycData.dateOfBirth)
                                            ? 'border-red-500'
                                            : ''
                                    }`}
                                />
                                {isEditing && kycData.dateOfBirth && validateDOB(kycData.dateOfBirth) && (
                                    <p className="text-red-500 text-xs mt-1">
                                        {validateDOB(kycData.dateOfBirth)}
                                    </p>
                                )}
                                {isEditing && !kycData.dateOfBirth && (
                                    <p className="text-gray-500 text-xs mt-1">
                                        Must be at least 15 years old
                                    </p>
                                )}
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
                </Card> */}

                {/* Business Information */}
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Building className="w-5 h-5" />
                            Business Information
                        </CardTitle>
                        <CardDescription>
                            Your Business licensee details
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <Label htmlFor="businessName">Business Name</Label>
                                <Input
                                    id="businessName"
                                    value={kycData.business_name}
                                    onChange={(e) =>
                                        handleInputChange(
                                            "business_name",
                                            e.target.value
                                        )
                                    }
                                    disabled={!isEditing}
                                    className="mt-1"
                                />
                            </div>
                            <div>
                                <Label htmlFor="businessEntity">
                                    Business Entity
                                </Label>
                                <select
                                    id="businessEntity"
                                    value={kycData.businessEntity}
                                    onChange={(e) =>
                                        handleInputChange(
                                            "businessEntity",
                                            e.target.value
                                        )
                                    }
                                    // BUG #28 FIX: Changed from always-disabled to conditionally disabled based on isEditing state
                                    disabled={!isEditing}
                                    className="mt-1 block w-full rounded-md border border-gray-300 shadow-sm px-3 py-2 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 disabled:cursor-not-allowed disabled:bg-gray-50 disabled:text-gray-500  appearance-none bg-none">
                                    <option value="">Select Entity</option>
                                    <option value="Individual/Freelancer">Individual/Freelancer</option>
                                    <option value="Proprietorship Firm">Proprietorship Firm</option>
                                    <option value="Partnership Firm">Partnership Firm</option>
                                    <option value="LLP">LLP</option>
                                    <option value="Private Limited Company">Private Limited Company</option>
                                </select>
                            </div>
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
                                    className="mt-1 block w-full rounded-md border border-gray-300 shadow-sm px-3 py-2 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 disabled:cursor-not-allowed disabled:bg-gray-50 disabled:text-gray-500  appearance-none bg-none">
                                    <option value="">Select Type</option>
                                    <option value="Adventure Company">Adventure Company</option>
                                    <option value="Travel Agency">Travel Agency</option>
                                    <option value="Tour Operator">Tour Operator</option>
                                    <option value="Individual Guide">Individual Guide</option>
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
                                    placeholder=""
                                />
                            </div>
                        </div>

                        <div>
                            <Label htmlFor="businessAddress">
                                Business Address
                            </Label>
                            <Textarea
                                id="businessAddress"
                                value={kycData.business_address}
                                onChange={(e) =>
                                    handleInputChange(
                                        "business_address",
                                        e.target.value
                                    )
                                }
                                disabled={!isEditing}
                                className="mt-1"
                                rows={3}
                            />
                        </div>

                        {/* 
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
                         */}
                    </CardContent>
                </Card>

                {/* Bank Information */}
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <CreditCard className="w-5 h-5" />
                            Bank Information
                        </CardTitle>
                        <CardDescription>
                            Your bank account details for payments
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div>
                            <Label htmlFor="bankName">Bank Name</Label>
                            {isEditing ? (
                                <BankSelect
                                    value={kycData.bank_name}
                                    onChange={(value) => handleInputChange("bank_name", value)}
                                    disabled={!isEditing}
                                />
                            ) : (
                                <Input
                                    id="bankName"
                                    value={kycData.bank_name}
                                    disabled={true}
                                    className="mt-1 bg-gray-50"
                                />
                            )}
                        </div>

                        <div>
                            <Label htmlFor="accountNumber">
                                Account Number
                            </Label>
                            <Input
                                id="accountNumber"
                                value={kycData.account_number}
                                onChange={(e) =>
                                    handleInputChange(
                                        "account_number",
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
                                    value={kycData.ifsc_code}
                                    onChange={(e) =>
                                        handleInputChange(
                                            "ifsc_code",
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
                                    value={kycData.account_holder_name}
                                    onChange={(e) =>
                                        handleInputChange(
                                            "account_holder_name",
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
                {/* <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Phone className="w-5 h-5" />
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
                </Card> */}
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
                    {/* {!kycData.businessEntity ? (
                        <Alert className="border-yellow-200 bg-yellow-50">
                            <AlertCircle className="h-4 w-4 text-yellow-600" />
                            <AlertDescription className="text-yellow-800">
                                Please select a Business Entity to see required documents
                            </AlertDescription>
                        </Alert>
                    ) : (
                        <div className="space-y-4 mb-6">
                            <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                                <h4 className="font-semibold text-blue-900 mb-2">
                                    Documents Required for: {kycData.businessEntity}
                                </h4>
                                <div className="flex flex-wrap gap-2">
                                    {getRequiredDocs(kycData.businessEntity).map((doc) => (
                                        <Badge 
                                            key={doc.id}
                                            className={doc.required ? "bg-red-100 text-red-800" : "bg-amber-100 text-amber-800"}
                                        >
                                            {doc.label} {doc.required ? '(Required)' : '(Optional)'}
                                        </Badge>
                                    ))}
                                </div>
                            </div>
                        </div>
                    )} */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {[
                            { id: "businessLicense", label: 'Labour License', required: true },
                            // BUG #14 FIX: Fixed typo in field name
                            { id: "business_logo", label: 'Business Logo', required: true },
                            ...(kycData.businessEntity
                                ? getRequiredDocs(kycData.businessEntity)
                                : []),
                            { id: "msmeCertificate", label: 'MSME Certificate (Optional)', required: false },
                            { id: "gstinCertificate", label: 'GSTIN Certificate (Optional)', required: false },
                        ].map((docInfo) => {
                            const key = docInfo.id;
                            if (!key) return null;
                            return (<DocumentCard key={key} docInfo={docInfo} documentData={kycData.documents[key]} isEditing={isEditing} handleFileChange={handleFileChange} openDocument={openDocument} getStatusBadge={getStatusBadge} applicationStatus={kycData.application_status} />);
                        })}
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
