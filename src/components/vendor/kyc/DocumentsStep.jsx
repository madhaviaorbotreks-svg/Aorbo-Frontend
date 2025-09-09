import React, { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Upload, Check, AlertCircle } from "lucide-react";
import { toast } from "sonner";
import { apiVendor } from "@/lib/api";

const DocumentsStep = ({ data, updateData, onNext, onPrev }) => {
    const [uploadedFiles, setUploadedFiles] = useState({
        panCard: null,
        idProof: null,
        cancelledCheque: null,
        gstinCertificate: null,
        msmeCertificate: null,
        shopEstablishment: null,
        businessLicense: null,
        insurancePolicy: null,
        experienceCertificate: null,
    });

    const [isUploading, setIsUploading] = useState({});

    // Load existing documents when component mounts
    useEffect(() => {
        console.log("DocumentsStep - data received:", data);
        console.log("DocumentsStep - data.documents:", data.documents);
        console.log("DocumentsStep - data.documents type:", typeof data.documents);
        console.log("DocumentsStep - data.documents keys:", data.documents ? Object.keys(data.documents) : "No documents");
        
        if (data.documents && typeof data.documents === 'object') {
            console.log("Loading existing documents:", data.documents);
            
            // Convert new document structure to old structure for compatibility
            const convertedDocuments = {};
            Object.keys(data.documents).forEach(fieldName => {
                const doc = data.documents[fieldName];
                if (doc && doc.path) {
                    // Extract filename from path (handle both / and \ separators)
                    const filename = doc.path.split(/[/\\]/).pop() || 'Document';
                    
                    // Convert new structure (path + verified) to old structure for display
                    convertedDocuments[fieldName] = {
                        path: doc.path,
                        verified: doc.verified,
                        // Use clean filename for display
                        name: filename,
                        originalname: filename
                    };
                } else {
                    // Document is null or doesn't exist, set to null
                    convertedDocuments[fieldName] = null;
                }
            });
            
            console.log("Converted documents for display:", convertedDocuments);
            setUploadedFiles(convertedDocuments);
        } else {
            console.log("No documents to load or documents is not an object");
            setUploadedFiles({});
        }
    }, [data.documents]);

    const handleFileUpload = async (field, file) => {
        if (!file) return;

        setIsUploading(prev => ({ ...prev, [field]: true }));

        try {
            // Create FormData for actual file upload
            const formData = new FormData();
            formData.append(field, file);

            console.log(`Uploading ${field} file:`, file.name);

            // Upload file to server
            const response = await apiVendor.saveDocumentsStep(formData);

            if (response.success) {
                // Reload documents from server to get actual paths
                const phoneNumber = localStorage.getItem("verifiedPhone") || localStorage.getItem("registrationPhone");
                if (phoneNumber && phoneNumber !== "null" && phoneNumber !== "undefined") {
                    const statusResponse = await apiVendor.getKYCStatus({ phone: phoneNumber });
                    if (statusResponse.success && statusResponse.documents) {
                        // Update local state with server data
                        const serverDocuments = statusResponse.documents;
                        const convertedDocuments = {};
                        
                        Object.keys(serverDocuments).forEach(fieldName => {
                            const doc = serverDocuments[fieldName];
                            if (doc && doc.path) {
                                const filename = doc.path.split(/[/\\]/).pop() || 'Document';
                                convertedDocuments[fieldName] = {
                                    path: doc.path,
                                    verified: doc.verified,
                                    name: filename,
                                    originalname: filename
                                };
                            } else {
                                convertedDocuments[fieldName] = null;
                            }
                        });
                        
                        setUploadedFiles(convertedDocuments);
                        updateData("documents", serverDocuments);
                    }
                }

                toast.success("Document uploaded successfully");
            } else {
                toast.error(response.message || "Failed to upload document");
            }
        } catch (error) {
            console.error('Error uploading document:', error);
            toast.error("Failed to upload document. Please try again.");
        } finally {
            setIsUploading(prev => ({ ...prev, [field]: false }));
        }
    };

    const handleFileChange = (field, event) => {
        const file = event.target.files[0];
        if (file) {
            handleFileUpload(field, file);
        }
    };

    const removeFile = async (field) => {
        try {
            const phoneNumber = localStorage.getItem("verifiedPhone") || localStorage.getItem("registrationPhone");
            if (phoneNumber && phoneNumber !== "null" && phoneNumber !== "undefined") {
                const response = await apiVendor.removeDocument({
                    fieldName: field,
                    phone: phoneNumber
                });
                
                if (response.success) {
                    // Set the field to null in uploadedFiles to show upload interface
                    setUploadedFiles(prev => ({
                        ...prev,
                        [field]: null
                    }));
                    
                    // Update the data.documents to set the field to null
                    const updatedDocuments = { ...data.documents };
                    updatedDocuments[field] = null;
                    updateData("documents", updatedDocuments);
                    
                    toast.success("Document removed successfully");
                } else {
                    toast.error(response.message || "Failed to remove document");
                }
            } else {
                // Fallback to local removal if no phone number
                setUploadedFiles(prev => ({
                    ...prev,
                    [field]: null
                }));
                
                const updatedDocuments = { ...data.documents };
                updatedDocuments[field] = null;
                updateData("documents", updatedDocuments);
                toast.success("Document removed successfully");
            }
        } catch (error) {
            console.error("Error removing document:", error);
            toast.error("Failed to remove document");
        }
    };

    const [isSaving, setIsSaving] = useState(false);

    const handleNext = async () => {
        if (!isFormValid) return;

        setIsSaving(true);
        try {
            const formData = new FormData();
            
            // Add all uploaded files to FormData
            console.log("Uploaded files state:", uploadedFiles);
            Object.keys(uploadedFiles).forEach(field => {
                console.log(`Processing field: ${field}`, uploadedFiles[field]);
                if (uploadedFiles[field] && uploadedFiles[field].file) {
                    console.log(`Adding file to FormData: ${field}`, uploadedFiles[field].file);
                    formData.append(field, uploadedFiles[field].file);
                } else {
                    console.log(`No file found for field: ${field}`);
                }
            });
            
            console.log("FormData entries:");
            for (let [key, value] of formData.entries()) {
                console.log(key, value);
            }

            const response = await apiVendor.saveDocumentsStep(formData);

            if (response.success) {
                toast.success("Documents step completed successfully!");
                onNext();
            } else {
                toast.error(response.message || "Failed to save documents");
            }
        } catch (error) {
            console.error('Error completing documents step:', error);
            toast.error("Failed to complete documents step. Please try again.");
        } finally {
            setIsSaving(false);
        }
    };

    const isFormValid = uploadedFiles.panCard && uploadedFiles.idProof && uploadedFiles.cancelledCheque;

    const documentFields = [
        {
            field: "panCard",
            label: "PAN Card",
            description: "Permanent Account Number card of the owner",
            required: true
        },
        {
            field: "idProof",
            label: "ID Proof",
            description: "Aadhar Card, Driving License, Passport, or Voter ID",
            required: true
        },
        {
            field: "cancelledCheque",
            label: "Cancelled Cheque",
            description: "Bank account verification document",
            required: true
        },
        {
            field: "gstinCertificate",
            label: "GSTIN Certificate",
            description: "GST registration certificate (if applicable)",
            required: false
        },
        {
            field: "msmeCertificate",
            label: "MSME Certificate",
            description: "Micro, Small & Medium Enterprise certificate (if applicable)",
            required: false
        },
        {
            field: "shopEstablishment",
            label: "Shop & Establishment License",
            description: "Shop & Establishment license or Labour license document",
            required: true
        },
        {
            field: "businessLicense",
            label: "Business License",
            description: "Trade license or business operation permit",
            required: false
        },
        {
            field: "insurancePolicy",
            label: "Insurance Policy",
            description: "Professional indemnity or business insurance policy",
            required: false
        },
        {
            field: "experienceCertificate",
            label: "Experience Certificate",
            description: "Previous work experience or client testimonials",
            required: false
        },
    ];

    return (
        <div className="space-y-6 sm:space-y-8 md:space-y-10">
            <Card className="p-4 sm:p-6 md:p-8 lg:p-12 bg-gradient-to-br from-green-800/95 to-emerald-700/95 backdrop-blur-sm border border-green-600/30 shadow-2xl shadow-green-900/50">
                <div className="flex items-center gap-3 sm:gap-4 mb-6 sm:mb-8 md:mb-10">
                    <div className="w-10 h-10 sm:w-12 sm:h-12 md:w-14 md:h-14 bg-gradient-to-br from-purple-500 to-indigo-600 rounded-xl sm:rounded-2xl flex items-center justify-center shadow-lg">
                        <Upload className="w-5 h-5 sm:w-6 sm:h-6 md:w-7 md:h-7 text-white" />
                    </div>
                    <h3 className="text-xl sm:text-2xl md:text-3xl font-bold text-white">Document Uploads</h3>
                </div>

                {/* Required Documents Info */}
                <div className="bg-gradient-to-r from-yellow-500/20 to-orange-500/20 border border-yellow-400/30 rounded-2xl p-8 mb-10">
                    <div className="flex items-start gap-4">
                        <AlertCircle className="w-6 h-6 text-yellow-300 mt-1" />
                        <div>
                            <h4 className="font-bold text-yellow-100 mb-3 text-xl">Required Documents</h4>
                            <p className="text-yellow-200 text-lg mb-4">
                                Please upload all mandatory documents to proceed. Additional documents may be required based on your business entity type.
                            </p>
                            <ul className="text-yellow-200 text-lg space-y-2">
                                <li>• <span className="font-bold">Mandatory for all:</span> PAN Card, ID Proof, Cancelled Cheque</li>
                                <li>• <span className="font-bold">Optional:</span> GSTIN Certificate, MSME Certificate</li>
                                <li>• <span className="font-bold">Required for Proprietorship Firm:</span> Shop & Establishment / Labour License</li>
                            </ul>
                        </div>
                    </div>
                </div>

                {/* Document Upload Fields */}
                <div className="space-y-10">
                    {/* Mandatory Documents */}
                    <div>
                        <h4 className="text-2xl font-bold text-white mb-8 flex items-center gap-3">
                            <span className="w-3 h-3 bg-red-400 rounded-full"></span>
                            Mandatory Documents
                        </h4>
                        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 sm:gap-6 md:gap-8">
                            {documentFields.slice(0, 3).map((doc) => (
                                <div key={doc.field} className="space-y-4">
                                    {/* Header Section - OUTSIDE the box */}
                                    <div>
                                        <div className="flex items-center gap-3 mb-3">
                                            <Label className="text-lg font-bold text-green-100">
                                                {doc.label} *
                                            </Label>
                                            <span className="px-3 py-1 bg-red-500/20 text-red-200 text-sm rounded-full border border-red-400">
                                                Mandatory
                                            </span>
                                        </div>
                                        <p className="text-sm text-green-200 leading-relaxed">{doc.description}</p>
                                    </div>
                                    
                                    {/* Uploaded File Display - OUTSIDE the dashed box */}
                                    {uploadedFiles[doc.field] ? (
                                        <div className="space-y-4">
                                            <div className={`flex items-center gap-3 p-4 rounded-xl border ${
                                                uploadedFiles[doc.field].verified 
                                                    ? 'bg-green-500/20 border-green-400/50' 
                                                    : 'bg-green-500/20 border-green-400/50'
                                            }`}>
                                                <Check className={`w-5 h-5 ${
                                                    uploadedFiles[doc.field].verified 
                                                        ? 'text-green-300' 
                                                        : 'text-green-300'
                                                }`} />
                                                <div className="flex-1 min-w-0">
                                                    <div className="flex items-center gap-2 mb-1">
                                                        <span className="text-lg text-green-100 font-semibold truncate">
                                                            {uploadedFiles[doc.field].originalname || uploadedFiles[doc.field].name || 'Uploaded Document'}
                                                        </span>
                                                    </div>
                                                    <div className={`flex items-center gap-1 text-sm ${
                                                        uploadedFiles[doc.field].verified 
                                                            ? 'text-green-200' 
                                                            : 'text-yellow-200'
                                                    }`}>
                                                        <span className="text-xs">
                                                            {uploadedFiles[doc.field].verified ? '✓' : '⏳'}
                                                        </span>
                                                        <span>
                                                            {uploadedFiles[doc.field].verified ? 'Verified' : 'Pending Verification'}
                                                        </span>
                                                    </div>
                                                </div>
                                            </div>
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                onClick={() => removeFile(doc.field)}
                                                className="w-full h-12 rounded-xl bg-red-600/20 border-red-500 text-red-200 hover:bg-red-600/30 hover:border-red-400 font-semibold"
                                            >
                                                Remove
                                            </Button>
                                        </div>
                                    ) : (
                                        /* Upload Box - Only the dashed border area */
                                        <div className="bg-green-900/30 border-2 border-dashed border-green-400/50 rounded-2xl p-8 text-center hover:border-green-300/70 transition-colors min-h-64 flex flex-col justify-center">
                                            <Upload className="w-12 h-12 text-green-300 mx-auto mb-4" />
                                            <p className="text-lg text-green-100 mb-2 font-bold">Upload {doc.label}</p>
                                            <p className="text-sm text-green-200 mb-4">PDF, JPG, PNG (Max 5MB)</p>
                                            <input
                                                type="file"
                                                id={doc.field}
                                                onChange={(e) => handleFileChange(doc.field, e)}
                                                accept=".pdf,.jpg,.jpeg,.png"
                                                className="hidden"
                                            />
                                            <Button
                                                variant="outline"
                                                onClick={() => document.getElementById(doc.field).click()}
                                                disabled={isUploading[doc.field]}
                                                className="w-full h-12 rounded-2xl bg-green-600/20 border-green-500 text-green-100 hover:bg-green-600/30 hover:border-green-400 font-semibold"
                                            >
                                                {isUploading[doc.field] ? "Uploading..." : "Choose File"}
                                            </Button>
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Optional Documents */}
                    <div>
                        <h4 className="text-2xl font-bold text-white mb-8 flex items-center gap-3">
                            <span className="w-3 h-3 bg-blue-400 rounded-full"></span>
                            Optional Documents
                        </h4>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6 md:gap-8">
                            {documentFields.slice(3, 5).map((doc) => (
                                <div key={doc.field} className="space-y-4 flex flex-col h-full">
                                    <Label className="text-lg font-bold text-green-100">
                                        {doc.label}
                                    </Label>
                                    <p className="text-sm text-green-200">{doc.description}</p>
                                    
                                    {uploadedFiles[doc.field] ? (
                                        <div className="space-y-4 flex-1 flex flex-col">
                                            <div className={`flex items-center gap-3 p-4 rounded-xl border ${
                                                uploadedFiles[doc.field].verified 
                                                    ? 'bg-green-500/20 border-green-400/50' 
                                                    : 'bg-green-500/20 border-green-400/50'
                                            }`}>
                                                <Check className={`w-5 h-5 ${
                                                    uploadedFiles[doc.field].verified 
                                                        ? 'text-green-300' 
                                                        : 'text-green-300'
                                                }`} />
                                                <div className="flex-1 min-w-0">
                                                    <div className="flex items-center gap-2 mb-1">
                                                        <span className="text-lg text-green-100 font-semibold truncate">
                                                            {uploadedFiles[doc.field].originalname || uploadedFiles[doc.field].name || 'Uploaded Document'}
                                                        </span>
                                                    </div>
                                                    <div className={`flex items-center gap-1 text-sm ${
                                                        uploadedFiles[doc.field].verified 
                                                            ? 'text-green-200' 
                                                            : 'text-yellow-200'
                                                    }`}>
                                                        <span className="text-xs">
                                                            {uploadedFiles[doc.field].verified ? '✓' : '⏳'}
                                                        </span>
                                                        <span>
                                                            {uploadedFiles[doc.field].verified ? 'Verified' : 'Pending Verification'}
                                                        </span>
                                                    </div>
                                                </div>
                                            </div>
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                onClick={() => removeFile(doc.field)}
                                                className="w-full h-12 rounded-xl bg-red-600/20 border-red-500 text-red-200 hover:bg-red-600/30 hover:border-red-400 font-semibold"
                                            >
                                                Remove
                                            </Button>
                                        </div>
                                    ) : (
                                        <div className="border-2 border-dashed border-green-400/50 rounded-2xl p-8 text-center hover:border-green-300/70 transition-colors bg-green-900/30 flex-1 flex flex-col justify-center min-h-48">
                                            <Upload className="w-12 h-12 text-green-300 mx-auto mb-4" />
                                            <p className="text-lg text-green-100 mb-2 font-bold">Upload {doc.label}</p>
                                            <p className="text-sm text-green-200 mb-4">PDF, JPG, PNG (Max 5MB)</p>
                                            <input
                                                type="file"
                                                id={doc.field}
                                                onChange={(e) => handleFileChange(doc.field, e)}
                                                accept=".pdf,.jpg,.jpeg,.png"
                                                className="hidden"
                                            />
                                            <Button
                                                variant="outline"
                                                onClick={() => document.getElementById(doc.field).click()}
                                                disabled={isUploading[doc.field]}
                                                className="w-full h-12 rounded-2xl bg-green-600/20 border-green-500 text-green-100 hover:bg-green-600/30 hover:border-green-400 font-semibold"
                                            >
                                                {isUploading[doc.field] ? "Uploading..." : "Choose File"}
                                            </Button>
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Business Entity Specific Documents */}
                    <div>
                        <h4 className="text-2xl font-bold text-white mb-8 flex items-center gap-3">
                            <span className="w-3 h-3 bg-orange-400 rounded-full"></span>
                            Business Entity Specific Documents
                        </h4>
                        <div className="grid grid-cols-1 gap-4 sm:gap-6 md:gap-8">
                            {documentFields.slice(5, 6).map((doc) => (
                                <div key={doc.field} className="space-y-4 flex flex-col h-full">
                                    <div className="flex items-center gap-3">
                                        <Label className="text-lg font-bold text-green-100">
                                            {doc.label} *
                                        </Label>
                                        <span className="px-3 py-1 bg-red-500/20 text-red-200 text-sm rounded-full border border-red-400">
                                            Mandatory
                                        </span>
                                    </div>
                                    <p className="text-sm text-green-200">{doc.description}</p>
                                    
                                    {uploadedFiles[doc.field] ? (
                                        <div className="space-y-4 flex-1 flex flex-col">
                                            <div className={`flex items-center gap-3 p-4 rounded-xl border ${
                                                uploadedFiles[doc.field].verified 
                                                    ? 'bg-green-500/20 border-green-400/50' 
                                                    : 'bg-green-500/20 border-green-400/50'
                                            }`}>
                                                <Check className={`w-5 h-5 ${
                                                    uploadedFiles[doc.field].verified 
                                                        ? 'text-green-300' 
                                                        : 'text-green-300'
                                                }`} />
                                                <div className="flex-1 min-w-0">
                                                    <div className="flex items-center gap-2 mb-1">
                                                        <span className="text-lg text-green-100 font-semibold truncate">
                                                            {uploadedFiles[doc.field].originalname || uploadedFiles[doc.field].name || 'Uploaded Document'}
                                                        </span>
                                                    </div>
                                                    <div className={`flex items-center gap-1 text-sm ${
                                                        uploadedFiles[doc.field].verified 
                                                            ? 'text-green-200' 
                                                            : 'text-yellow-200'
                                                    }`}>
                                                        <span className="text-xs">
                                                            {uploadedFiles[doc.field].verified ? '✓' : '⏳'}
                                                        </span>
                                                        <span>
                                                            {uploadedFiles[doc.field].verified ? 'Verified' : 'Pending Verification'}
                                                        </span>
                                                    </div>
                                                </div>
                                            </div>
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                onClick={() => removeFile(doc.field)}
                                                className="w-full h-12 rounded-xl bg-red-600/20 border-red-500 text-red-200 hover:bg-red-600/30 hover:border-red-400 font-semibold"
                                            >
                                                Remove
                                            </Button>
                                        </div>
                                    ) : (
                                        <div className="border-2 border-dashed border-green-400/50 rounded-2xl p-8 text-center hover:border-green-300/70 transition-colors bg-green-900/30 flex-1 flex flex-col justify-center min-h-48">
                                            <Upload className="w-12 h-12 text-green-300 mx-auto mb-4" />
                                            <p className="text-lg text-green-100 mb-2 font-bold">Upload {doc.label}</p>
                                            <p className="text-sm text-green-200 mb-4">PDF, JPG, PNG (Max 5MB)</p>
                                            <input
                                                type="file"
                                                id={doc.field}
                                                onChange={(e) => handleFileChange(doc.field, e)}
                                                accept=".pdf,.jpg,.jpeg,.png"
                                                className="hidden"
                                            />
                                            <Button
                                                variant="outline"
                                                onClick={() => document.getElementById(doc.field).click()}
                                                disabled={isUploading[doc.field]}
                                                className="w-full h-12 rounded-2xl bg-green-600/20 border-green-500 text-green-100 hover:bg-green-600/30 hover:border-green-400 font-semibold"
                                            >
                                                {isUploading[doc.field] ? "Uploading..." : "Choose File"}
                                            </Button>
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Additional Professional Documents */}
                    <div>
                        <h4 className="text-2xl font-bold text-white mb-8 flex items-center gap-3">
                            <span className="w-3 h-3 bg-purple-400 rounded-full"></span>
                            Additional Professional Documents
                        </h4>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 md:gap-8">
                            {documentFields.slice(6).map((doc) => (
                                <div key={doc.field} className="space-y-4 flex flex-col h-full">
                                    <div className="flex items-center gap-3">
                                        <Label className="text-lg font-bold text-green-100">
                                            {doc.label}
                                        </Label>
                                        <span className="px-3 py-1 bg-blue-500/20 text-blue-200 text-sm rounded-full border border-blue-400">
                                            Optional
                                        </span>
                                    </div>
                                    <p className="text-sm text-green-200">{doc.description}</p>
                                    
                                    {uploadedFiles[doc.field] ? (
                                        <div className="space-y-4 flex-1 flex flex-col">
                                            <div className={`flex items-center gap-3 p-4 rounded-xl border ${
                                                uploadedFiles[doc.field].verified 
                                                    ? 'bg-green-500/20 border-green-400/50' 
                                                    : 'bg-green-500/20 border-green-400/50'
                                            }`}>
                                                <Check className={`w-5 h-5 ${
                                                    uploadedFiles[doc.field].verified 
                                                        ? 'text-green-300' 
                                                        : 'text-green-300'
                                                }`} />
                                                <div className="flex-1 min-w-0">
                                                    <div className="flex items-center gap-2 mb-1">
                                                        <span className="text-lg text-green-100 font-semibold truncate">
                                                            {uploadedFiles[doc.field].originalname || uploadedFiles[doc.field].name || 'Uploaded Document'}
                                                        </span>
                                                    </div>
                                                    <div className={`flex items-center gap-1 text-sm ${
                                                        uploadedFiles[doc.field].verified 
                                                            ? 'text-green-200' 
                                                            : 'text-yellow-200'
                                                    }`}>
                                                        <span className="text-xs">
                                                            {uploadedFiles[doc.field].verified ? '✓' : '⏳'}
                                                        </span>
                                                        <span>
                                                            {uploadedFiles[doc.field].verified ? 'Verified' : 'Pending Verification'}
                                                        </span>
                                                    </div>
                                                </div>
                                            </div>
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                onClick={() => removeFile(doc.field)}
                                                className="w-full h-12 rounded-xl bg-red-600/20 border-red-500 text-red-200 hover:bg-red-600/30 hover:border-red-400 font-semibold"
                                            >
                                                Remove
                                            </Button>
                                        </div>
                                    ) : (
                                        <div className="border-2 border-dashed border-green-400/50 rounded-2xl p-8 text-center hover:border-green-300/70 transition-colors bg-green-900/30 flex-1 flex flex-col justify-center min-h-48">
                                            <Upload className="w-12 h-12 text-green-300 mx-auto mb-4" />
                                            <p className="text-lg text-green-100 mb-2 font-bold">Upload {doc.label}</p>
                                            <p className="text-sm text-green-200 mb-4">PDF, JPG, PNG (Max 5MB)</p>
                                            <input
                                                type="file"
                                                id={doc.field}
                                                onChange={(e) => handleFileChange(doc.field, e)}
                                                accept=".pdf,.jpg,.jpeg,.png"
                                                className="hidden"
                                            />
                                            <Button
                                                variant="outline"
                                                onClick={() => document.getElementById(doc.field).click()}
                                                disabled={isUploading[doc.field]}
                                                className="w-full h-12 rounded-2xl bg-green-600/20 border-green-500 text-green-100 hover:bg-green-600/30 hover:border-green-400 font-semibold"
                                            >
                                                {isUploading[doc.field] ? "Uploading..." : "Choose File"}
                                            </Button>
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* File Requirements */}
                <div className="bg-gradient-to-r from-blue-500/20 to-indigo-500/20 border border-blue-400/30 rounded-2xl p-8 mt-10">
                    <h4 className="font-bold text-blue-100 mb-4 text-xl">File Requirements:</h4>
                    <ul className="text-blue-200 text-lg space-y-2">
                        <li>• Documents should be clear and readable</li>
                        <li>• File size should not exceed 5MB</li>
                        <li>• Supported formats: PDF, JPG, PNG</li>
                        <li>• All information should be clearly visible</li>
                        <li>• Ensure documents are not expired</li>
                    </ul>
                </div>

                {/* Navigation Buttons */}
                <div className="flex flex-col sm:flex-row justify-between items-center gap-4 sm:gap-0 mt-8 sm:mt-12 md:mt-16 pt-6 sm:pt-8 md:pt-10 border-t border-green-600/30">
                    <Button
                        onClick={onPrev}
                        variant="outline"
                        className="w-full sm:w-auto px-6 sm:px-8 py-3 sm:py-4 rounded-xl sm:rounded-2xl bg-transparent border-2 border-green-400 text-green-100 hover:bg-green-700 text-sm sm:text-base md:text-lg font-semibold"
                    >
                        Previous
                    </Button>
                    <div className="w-full sm:w-auto flex justify-end">
                        <Button
                            onClick={handleNext}
                            disabled={!isFormValid || isSaving}
                            className="w-full sm:w-auto px-8 sm:px-12 py-3 sm:py-4 bg-gradient-to-r from-emerald-500 to-green-600 hover:from-emerald-600 hover:to-green-700 text-white rounded-xl sm:rounded-2xl shadow-xl shadow-emerald-500/25 text-sm sm:text-base md:text-lg font-bold disabled:opacity-50"
                        >
                            {isSaving ? "Saving..." : "Save & Continue"}
                        </Button>
                    </div>
                </div>
            </Card>
        </div>
    );
};

export default DocumentsStep;
