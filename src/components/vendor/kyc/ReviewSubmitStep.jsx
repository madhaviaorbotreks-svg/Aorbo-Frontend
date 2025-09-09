import React, { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
    User, 
    Building2, 
    CreditCard, 
    FileText, 
    ChevronDown, 
    ChevronUp, 
    Edit3,
    CheckCircle,
    AlertCircle,
    Clock,
    Mail,
    MessageSquare
} from "lucide-react";
import { toast } from "sonner";
import { apiVendor } from "@/lib/api";

const ReviewSubmitStep = ({ data, onEdit, onPrev, onComplete }) => {
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isSubmitted, setIsSubmitted] = useState(false);
    
    // Debug logging
    console.log("ReviewSubmitStep - Bank data:", data.bank);
    console.log("ReviewSubmitStep - Bank document:", data.bank?.bankDocument);
    console.log("ReviewSubmitStep - Bank statement:", data.bank?.bankStatement);
    const [expandedSections, setExpandedSections] = useState({
        personal: true,
        documents: false,
        bank: false
    });

    // Helper function to get uploaded documents count
    const getUploadedDocumentsCount = () => {
        return Object.entries(data.documents || {}).filter(([key, doc]) => 
            doc && doc.path && doc.path.trim() !== ''
        ).length;
    };

    const toggleSection = (section) => {
        setExpandedSections(prev => ({
            ...prev,
            [section]: !prev[section]
        }));
    };

    const renderPersonalBusinessDetails = () => (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8 md:gap-12">
            <div>
                <h4 className="text-lg sm:text-xl md:text-2xl font-bold text-green-100 mb-4 sm:mb-6 md:mb-8">Personal Information</h4>
                <div className="space-y-3 sm:space-y-4 md:space-y-6 text-sm sm:text-base md:text-lg">
                    <div className="flex flex-col sm:flex-row items-start gap-1 sm:gap-2 md:gap-4">
                        <span className="font-bold text-green-200 min-w-16 sm:min-w-20 md:min-w-24 text-xs sm:text-sm md:text-base">Name:</span>
                        <span className="text-white font-medium text-xs sm:text-sm md:text-base">{data.personal?.fullName || "Not provided"}</span>
                    </div>
                    <div className="flex flex-col sm:flex-row items-start gap-1 sm:gap-2 md:gap-4">
                        <span className="font-bold text-green-200 min-w-16 sm:min-w-20 md:min-w-24 text-xs sm:text-sm md:text-base">Mobile:</span>
                        <span className="text-white font-medium text-xs sm:text-sm md:text-base">{data.personal?.mobile || "Not provided"}</span>
                    </div>
                    <div className="flex flex-col sm:flex-row items-start gap-1 sm:gap-2 md:gap-4">
                        <span className="font-bold text-green-200 min-w-16 sm:min-w-20 md:min-w-24 text-xs sm:text-sm md:text-base">Email:</span>
                        <span className="text-white font-medium text-xs sm:text-sm md:text-base">{data.personal?.email || "Not provided"}</span>
                    </div>
                    <div className="flex flex-col sm:flex-row items-start gap-1 sm:gap-2 md:gap-4">
                        <span className="font-bold text-green-200 min-w-16 sm:min-w-20 md:min-w-24 text-xs sm:text-sm md:text-base">Address:</span>
                        <span className="text-white font-medium text-xs sm:text-sm md:text-base">{data.personal?.address || "Not provided"}</span>
                    </div>
                    <div className="flex flex-col sm:flex-row items-start gap-1 sm:gap-2 md:gap-4">
                        <span className="font-bold text-green-200 min-w-16 sm:min-w-20 md:min-w-24 text-xs sm:text-sm md:text-base">City:</span>
                        <span className="text-white font-medium text-xs sm:text-sm md:text-base">{data.personal?.city || "Not provided"}</span>
                    </div>
                    <div className="flex flex-col sm:flex-row items-start gap-1 sm:gap-2 md:gap-4">
                        <span className="font-bold text-green-200 min-w-16 sm:min-w-20 md:min-w-24 text-xs sm:text-sm md:text-base">State:</span>
                        <span className="text-white font-medium text-xs sm:text-sm md:text-base">{data.personal?.state || "Not provided"}</span>
                    </div>
                    <div className="flex flex-col sm:flex-row items-start gap-1 sm:gap-2 md:gap-4">
                        <span className="font-bold text-green-200 min-w-16 sm:min-w-20 md:min-w-24 text-xs sm:text-sm md:text-base">Pincode:</span>
                        <span className="text-white font-medium text-xs sm:text-sm md:text-base">{data.personal?.pincode || "Not provided"}</span>
                    </div>
                </div>
            </div>
            <div>
                <h4 className="text-lg sm:text-xl md:text-2xl font-bold text-green-100 mb-4 sm:mb-6 md:mb-8">Business Information</h4>
                <div className="space-y-3 sm:space-y-4 md:space-y-6 text-sm sm:text-base md:text-lg">
                    <div className="flex flex-col sm:flex-row items-start gap-1 sm:gap-2 md:gap-4">
                        <span className="font-bold text-green-200 min-w-20 sm:min-w-24 md:min-w-32 text-xs sm:text-sm md:text-base">Business Name:</span>
                        <span className="text-white font-medium text-xs sm:text-sm md:text-base">{data.business?.businessName || "Not provided"}</span>
                    </div>
                    <div className="flex flex-col sm:flex-row items-start gap-1 sm:gap-2 md:gap-4">
                        <span className="font-bold text-green-200 min-w-20 sm:min-w-24 md:min-w-32 text-xs sm:text-sm md:text-base">Type:</span>
                        <span className="text-white font-medium text-xs sm:text-sm md:text-base">{data.business?.businessType || "Not provided"}</span>
                    </div>
                    <div className="flex flex-col sm:flex-row items-start gap-1 sm:gap-2 md:gap-4">
                        <span className="font-bold text-green-200 min-w-20 sm:min-w-24 md:min-w-32 text-xs sm:text-sm md:text-base">Entity:</span>
                        <span className="text-white font-medium text-xs sm:text-sm md:text-base">{data.business?.businessEntity || "Not provided"}</span>
                    </div>
                    <div className="flex flex-col sm:flex-row items-start gap-1 sm:gap-2 md:gap-4">
                        <span className="font-bold text-green-200 min-w-20 sm:min-w-24 md:min-w-32 text-xs sm:text-sm md:text-base">Address:</span>
                        <span className="text-white font-medium text-xs sm:text-sm md:text-base">{data.business?.businessAddress || "Not provided"}</span>
                    </div>
                    <div className="flex flex-col sm:flex-row items-start gap-1 sm:gap-2 md:gap-4">
                        <span className="font-bold text-green-200 min-w-20 sm:min-w-24 md:min-w-32 text-xs sm:text-sm md:text-base">GSTIN:</span>
                        <span className="text-white font-medium text-xs sm:text-sm md:text-base">{data.business?.gstin || "Not provided"}</span>
                    </div>
                    <div className="flex flex-col sm:flex-row items-start gap-1 sm:gap-2 md:gap-4">
                        <span className="font-bold text-green-200 min-w-20 sm:min-w-24 md:min-w-32 text-xs sm:text-sm md:text-base">City:</span>
                        <span className="text-white font-medium text-xs sm:text-sm md:text-base">{data.business?.businessCity || "Not provided"}</span>
                    </div>
                    <div className="flex flex-col sm:flex-row items-start gap-1 sm:gap-2 md:gap-4">
                        <span className="font-bold text-green-200 min-w-20 sm:min-w-24 md:min-w-32 text-xs sm:text-sm md:text-base">State:</span>
                        <span className="text-white font-medium text-xs sm:text-sm md:text-base">{data.business?.businessState || "Not provided"}</span>
                    </div>
                </div>
            </div>
        </div>
    );

    const renderDocumentDetails = () => {
        // Filter only documents that actually have files uploaded
        const uploadedDocuments = Object.entries(data.documents || {}).filter(([key, doc]) => 
            doc && doc.path && doc.path.trim() !== ''
        );
        
        return (
        <div className="space-y-4 sm:space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
                {uploadedDocuments.map(([key, doc]) => (
                    <div key={key} className="flex items-center gap-3 sm:gap-4 p-4 sm:p-6 bg-green-500/20 border-2 border-green-400/50 rounded-xl sm:rounded-2xl">
                        <CheckCircle className="w-6 h-6 sm:w-8 sm:h-8 text-green-300" />
                        <div className="flex-1 min-w-0">
                            <p className="text-sm sm:text-base md:text-lg font-bold text-green-100 truncate">
                                {key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}
                            </p>
                            <p className="text-xs sm:text-sm md:text-base text-green-200 truncate">{doc.name}</p>
                        </div>
                    </div>
                ))}
            </div>
            {uploadedDocuments.length === 0 && (
                <div className="text-center py-8 sm:py-12 text-green-300">
                    <AlertCircle className="w-8 h-8 sm:w-10 sm:h-10 md:w-12 md:h-12 mx-auto mb-3 sm:mb-4" />
                    <p className="text-base sm:text-lg md:text-xl font-semibold">No documents uploaded</p>
                </div>
            )}
        </div>
    );
    };

    const renderBankDetails = () => (
        <div className="space-y-4 sm:space-y-6 md:space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8 md:gap-12">
                <div>
                    <h5 className="text-base sm:text-lg md:text-xl font-bold text-green-100 mb-3 sm:mb-4 md:mb-6">Account Details</h5>
                    <div className="space-y-2 sm:space-y-3 md:space-y-4 text-sm sm:text-base md:text-lg">
                        <div className="flex flex-col sm:flex-row items-start gap-1 sm:gap-2 md:gap-4">
                            <span className="font-bold text-green-200 min-w-12 sm:min-w-16 md:min-w-20 text-xs sm:text-sm md:text-base">Holder:</span>
                            <span className="text-white font-medium text-xs sm:text-sm md:text-base">{data.bank?.accountHolderName || "Not provided"}</span>
                        </div>
                        <div className="flex flex-col sm:flex-row items-start gap-1 sm:gap-2 md:gap-4">
                            <span className="font-bold text-green-200 min-w-12 sm:min-w-16 md:min-w-20 text-xs sm:text-sm md:text-base">Bank:</span>
                            <span className="text-white font-medium text-xs sm:text-sm md:text-base">{data.bank?.bankName || "Not provided"}</span>
                        </div>
                        <div className="flex flex-col sm:flex-row items-start gap-1 sm:gap-2 md:gap-4">
                            <span className="font-bold text-green-200 min-w-12 sm:min-w-16 md:min-w-20 text-xs sm:text-sm md:text-base">IFSC:</span>
                            <span className="text-white font-medium text-xs sm:text-sm md:text-base">{data.bank?.ifscCode || "Not provided"}</span>
                        </div>
                        <div className="flex flex-col sm:flex-row items-start gap-1 sm:gap-2 md:gap-4">
                            <span className="font-bold text-green-200 min-w-12 sm:min-w-16 md:min-w-20 text-xs sm:text-sm md:text-base">Account:</span>
                            <span className="text-white font-medium text-xs sm:text-sm md:text-base">{data.bank?.accountNumber ? "****" + data.bank.accountNumber.slice(-4) : "Not provided"}</span>
                        </div>
                        <div className="flex flex-col sm:flex-row items-start gap-1 sm:gap-2 md:gap-4">
                            <span className="font-bold text-green-200 min-w-12 sm:min-w-16 md:min-w-20 text-xs sm:text-sm md:text-base">Branch:</span>
                            <span className="text-white font-medium text-xs sm:text-sm md:text-base">{data.bank?.branchName || "Not provided"}</span>
                        </div>
                        <div className="flex flex-col sm:flex-row items-start gap-1 sm:gap-2 md:gap-4">
                            <span className="font-bold text-green-200 min-w-12 sm:min-w-16 md:min-w-20 text-xs sm:text-sm md:text-base">Type:</span>
                            <span className="text-white font-medium text-xs sm:text-sm md:text-base">{data.bank?.accountType || "Not provided"}</span>
                        </div>
                    </div>
                </div>
                
            </div>
        </div>
    );

    const handleSubmit = async () => {
        setIsSubmitting(true);
        try {
            const response = await apiVendor.submitKYC();

            if (response.success) {
                toast.success("Registration completed successfully! Your KYC is under review.");
                setIsSubmitted(true);
                // Don't call onComplete to avoid redirect - just show success message
            } else {
                toast.error(response.message || "Failed to submit KYC application");
            }
        } catch (error) {
            console.error('Error submitting KYC:', error);
            toast.error("Failed to submit KYC application. Please try again.");
        } finally {
            setIsSubmitting(false);
        }
    };

    if (isSubmitted) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-green-900 to-green-800 flex items-center justify-center p-2 sm:p-4">
                <Card className="max-w-xs sm:max-w-md md:max-w-lg lg:max-w-2xl w-full p-4 sm:p-6 md:p-8 lg:p-12 bg-gradient-to-br from-green-800/95 to-emerald-700/95 backdrop-blur-sm border border-green-600/30 shadow-2xl shadow-green-900/50 rounded-2xl sm:rounded-3xl text-center">
                    <CheckCircle className="w-12 h-12 sm:w-14 sm:h-14 md:w-16 md:h-16 text-emerald-400 mx-auto mb-4 sm:mb-6" />
                    <h1 className="text-xl sm:text-2xl md:text-3xl font-bold text-white mb-2 sm:mb-3">KYC Submitted</h1>
                    <p className="text-sm sm:text-base md:text-lg text-green-100 mb-6 sm:mb-8">You will receive  an email notification once approved</p>
                    <Button 
                        onClick={() => window.location.href = '/vendor/login'}
                        className="bg-white text-green-800 hover:bg-green-100 font-semibold px-4 sm:px-6 md:px-8 py-2 sm:py-3 rounded-lg transition-colors text-sm sm:text-base"
                    >
                        Go to Login
                    </Button>
                </Card>
            </div>
        );
    }

    return (
        <div className="space-y-4 sm:space-y-6 md:space-y-8 lg:space-y-10">
            <Card className="p-3 sm:p-4 md:p-6 lg:p-8 xl:p-12 bg-gradient-to-br from-green-800/95 to-emerald-700/95 backdrop-blur-sm border border-green-600/30 shadow-2xl shadow-green-900/50">
                <div className="text-center mb-4 sm:mb-6 md:mb-8">
                    <h3 className="text-lg sm:text-xl md:text-2xl lg:text-3xl font-bold text-white mb-2 sm:mb-3 md:mb-4">Review & Submit</h3>
                    <p className="text-xs sm:text-sm md:text-base lg:text-lg xl:text-xl text-green-100">Please review all information before submitting your KYC application</p>
                </div>

                {/* Review Sections */}
                <div className="space-y-4 sm:space-y-6 md:space-y-8">
                    {/* Personal & Business Details */}
                    <Card className="border border-green-600/30 bg-green-900/30">
                        <div 
                            className="p-4 sm:p-6 md:p-8 cursor-pointer"
                            onClick={() => toggleSection('personal')}
                        >
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-2 sm:gap-3 md:gap-4">
                                    <div className="w-8 h-8 sm:w-10 sm:h-10 md:w-12 md:h-12 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl sm:rounded-2xl flex items-center justify-center shadow-lg">
                                        <User className="w-4 h-4 sm:w-5 sm:h-5 md:w-6 md:h-6 text-white" />
                                    </div>
                                    <span className="text-sm sm:text-base md:text-lg lg:text-xl font-bold text-white">Personal & Business Details</span>
                                </div>
                                {expandedSections.personal ? (
                                    <ChevronUp className="w-4 h-4 sm:w-5 sm:h-5 md:w-6 md:h-6 text-green-300" />
                                ) : (
                                    <ChevronDown className="w-4 h-4 sm:w-5 sm:h-5 md:w-6 md:h-6 text-green-300" />
                                )}
                            </div>
                        </div>
                        {expandedSections.personal && (
                            <div className="px-4 sm:px-6 md:px-8 pb-4 sm:pb-6 md:pb-8 border-t border-green-600/30">
                                {renderPersonalBusinessDetails()}
                                <div className="mt-4 sm:mt-6">
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={() => onEdit(1)}
                                        className="flex items-center gap-2 h-8 sm:h-10 md:h-12 rounded-lg sm:rounded-xl bg-green-600/20 border-green-500 text-green-100 hover:bg-green-600/30 hover:border-green-400 font-semibold text-xs sm:text-sm"
                                    >
                                        <Edit3 className="w-3 h-3 sm:w-4 sm:h-4 md:w-5 md:h-5" />
                                        Edit Details
                                    </Button>
                                </div>
                            </div>
                        )}
                    </Card>

                    {/* Document Details */}
                    <Card className="border border-green-600/30 bg-green-900/30">
                        <div 
                            className="p-4 sm:p-6 md:p-8 cursor-pointer"
                            onClick={() => toggleSection('documents')}
                        >
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-2 sm:gap-3 md:gap-4">
                                    <div className="w-8 h-8 sm:w-10 sm:h-10 md:w-12 md:h-12 bg-gradient-to-br from-purple-500 to-indigo-600 rounded-xl sm:rounded-2xl flex items-center justify-center shadow-lg">
                                        <FileText className="w-4 h-4 sm:w-5 sm:h-5 md:w-6 md:h-6 text-white" />
                                    </div>
                                    <div className="flex items-center gap-2 sm:gap-3">
                                        <span className="text-sm sm:text-base md:text-lg lg:text-xl font-bold text-white">Document Uploads</span>
                                        <Badge variant="secondary" className="bg-green-600 text-green-100 text-xs sm:text-sm">
                                            {getUploadedDocumentsCount()} files
                                        </Badge>
                                    </div>
                                </div>
                                {expandedSections.documents ? (
                                    <ChevronUp className="w-4 h-4 sm:w-5 sm:h-5 md:w-6 md:h-6 text-green-300" />
                                ) : (
                                    <ChevronDown className="w-4 h-4 sm:w-5 sm:h-5 md:w-6 md:h-6 text-green-300" />
                                )}
                            </div>
                        </div>
                        {expandedSections.documents && (
                            <div className="px-4 sm:px-6 md:px-8 pb-4 sm:pb-6 md:pb-8 border-t border-green-600/30">
                                {renderDocumentDetails()}
                                <div className="mt-4 sm:mt-6">
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={() => onEdit(2)}
                                        className="flex items-center gap-2 h-8 sm:h-10 md:h-12 rounded-lg sm:rounded-xl bg-green-600/20 border-green-500 text-green-100 hover:bg-green-600/30 hover:border-green-400 font-semibold text-xs sm:text-sm"
                                    >
                                        <Edit3 className="w-3 h-3 sm:w-4 sm:h-4 md:w-5 md:h-5" />
                                        Edit Documents
                                    </Button>
                                </div>
                            </div>
                        )}
                    </Card>

                    {/* Bank Details */}
                    <Card className="border border-green-600/30 bg-green-900/30">
                        <div 
                            className="p-8 cursor-pointer"
                            onClick={() => toggleSection('bank')}
                        >
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-4">
                                    <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-emerald-600 rounded-2xl flex items-center justify-center shadow-lg">
                                        <CreditCard className="w-6 h-6 text-white" />
                                    </div>
                                    <span className="text-xl font-bold text-white">Bank Account Details</span>
                                </div>
                                {expandedSections.bank ? (
                                    <ChevronUp className="w-6 h-6 text-green-300" />
                                ) : (
                                    <ChevronDown className="w-6 h-6 text-green-300" />
                                )}
                            </div>
                        </div>
                        {expandedSections.bank && (
                            <div className="px-8 pb-8 border-t border-green-600/30">
                                {renderBankDetails()}
                                <div className="mt-6">
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={() => onEdit(3)}
                                        className="flex items-center gap-2 h-12 rounded-xl bg-green-600/20 border-green-500 text-green-100 hover:bg-green-600/30 hover:border-green-400 font-semibold"
                                    >
                                        <Edit3 className="w-5 h-5" />
                                        Edit Bank Details
                                    </Button>
                                </div>
                            </div>
                        )}
                    </Card>
                </div>

                {/* Submission Notice */}
                <div className="bg-gradient-to-r from-blue-500/20 to-indigo-500/20 border border-blue-400/30 rounded-xl sm:rounded-2xl p-4 sm:p-6 md:p-8 mt-6 sm:mt-8 md:mt-10">
                    <div className="flex items-start gap-3 sm:gap-4">
                        <AlertCircle className="w-4 h-4 sm:w-5 sm:h-5 md:w-6 md:h-6 text-blue-300 mt-1" />
                        <div>
                            <h4 className="font-bold text-blue-100 mb-2 sm:mb-3 text-sm sm:text-base md:text-lg lg:text-xl">Important Notice</h4>
                            <p className="text-blue-200 text-xs sm:text-sm md:text-base lg:text-lg mb-3 sm:mb-4">
                                By submitting this application, you agree to our terms and conditions. Your KYC application will be reviewed within 2-3 business days.
                            </p>
                            <ul className="text-blue-200 text-xs sm:text-sm md:text-base lg:text-lg space-y-1 sm:space-y-2">
                                <li>• All information provided must be accurate and up-to-date</li>
                                <li>• Documents will be verified by our team</li>
                                <li>• Contact support if you have any questions</li>
                            </ul>
                        </div>
                    </div>
                </div>

                {/* Navigation Buttons */}
                <div className="flex flex-col sm:flex-row justify-between items-center gap-3 sm:gap-4 md:gap-0 mt-6 sm:mt-8 md:mt-12 lg:mt-16 pt-4 sm:pt-6 md:pt-8 lg:pt-10 border-t border-green-600/30">
                    <Button
                        onClick={onPrev}
                        variant="outline"
                        className="w-full sm:w-auto px-4 sm:px-6 md:px-8 py-2 sm:py-3 md:py-4 rounded-lg sm:rounded-xl md:rounded-2xl bg-transparent border-2 border-green-400 text-green-100 hover:bg-green-700 text-xs sm:text-sm md:text-base lg:text-lg font-semibold"
                    >
                        Previous
                    </Button>
                    <Button
                        onClick={handleSubmit}
                        disabled={isSubmitting}
                        className="w-full sm:w-auto px-6 sm:px-8 md:px-12 py-2 sm:py-3 md:py-4 bg-gradient-to-r from-emerald-500 to-green-600 hover:from-emerald-600 hover:to-green-700 text-white rounded-lg sm:rounded-xl md:rounded-2xl shadow-xl shadow-emerald-500/25 text-xs sm:text-sm md:text-base lg:text-lg font-bold"
                    >
                        {isSubmitting ? "Submitting..." : "Submit KYC Application"}
                    </Button>
                </div>
            </Card>
        </div>
    );
};

export default ReviewSubmitStep;
