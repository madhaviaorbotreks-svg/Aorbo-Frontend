import React, { useState, useEffect } from 'react';
import {
    Check, ChevronRight, ChevronLeft, UploadCloud, FileText,
    AlertCircle, Save, Building2, User, Landmark, FileCheck,
    Edit2, Loader2, ShieldCheck, Image as ImageIcon, X, Trash2,
    XCircle, AlertTriangle, RefreshCw, ArrowRight, HelpCircle,
    Rocket, LayoutDashboard, Eye, EyeOff
} from 'lucide-react';
import { toast } from 'sonner';
import { apiVendor } from "@/lib/api";


const compressImage = (file) => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = (event) => {
            const img = new Image();
            img.src = event.target?.result;
            img.onload = () => {
                const canvas = document.createElement('canvas');
                let width = img.width;
                let height = img.height;

                const MAX_DIM = 1200;
                if (width > height) {
                    if (width > MAX_DIM) {
                        height *= MAX_DIM / width;
                        width = MAX_DIM;
                    }
                } else {
                    if (height > MAX_DIM) {
                        width *= MAX_DIM / height;
                        height = MAX_DIM;
                    }
                }

                canvas.width = width;
                canvas.height = height;
                const ctx = canvas.getContext('2d');
                ctx?.drawImage(img, 0, 0, width, height);

                const mimeType = file.type || 'image/png';

                canvas.toBlob(
                    (blob) => {
                        if (!blob) return reject(new Error("Compression failed"));

                        const newFile = new File(
                            [blob],
                            file.name,
                            {
                                type: mimeType,
                                lastModified: Date.now(),
                            }
                        );
                        resolve(newFile);
                    },
                    mimeType,
                    0.7
                );
            };
            img.onerror = (err) => reject(err);
        };
        reader.onerror = (err) => reject(err);
    });
};


const OnboardingWizard = ({ mobileNumber, setMobileNumber }) => {
    const [status, setStatus] = useState('onboarding');
    const [currentStep, setCurrentStep] = useState(1);
    const [isLoading, setIsLoading] = useState(false);
    const [declarationChecked, setDeclarationChecked] = useState(false);
    const [showAccountNumber, setShowAccountNumber] = useState(false);
    const handleMobileChange = (e) => {
        const value = e.target.value;

        if (/^\d*$/.test(value)) {
            setMobileNumber(value);
        }
    };
    const banks = [
        "Airtel Payments Bank",
        "Andhra Pradesh Grameena Bank",
        "Assam Gramin Bank",
        "AU Small Finance Bank",
        "Axis Bank",
        "Bandhan Bank",
        "Bank of Baroda",
        "Bank of India",
        "Bank of Maharashtra",
        "Canara Bank",
        "Capital Small Finance Bank",
        "Central Bank of India",
        "City Union Bank",
        "CSB Bank",
        "DCB Bank",
        "Dhanlaxmi Bank",
        "Equitas Small Finance Bank",
        "ESAF Small Finance Bank",
        "Federal Bank",
        "Fino Payments Bank",
        "HDFC Bank",
        "ICICI Bank",
        "IDBI Bank (Majority owned by LIC)",
        "IDFC FIRST Bank",
        "India Post Payments Bank (IPPB)",
        "Indian Bank",
        "Indian Overseas Bank",
        "IndusInd Bank",
        "Jammu & Kashmir Bank",
        "Jana Small Finance Bank",
        "Jio Payments Bank",
        "Karnataka Bank",
        "Karur Vysya Bank",
        "Kerala Grameena Bank",
        "Kotak Mahindra Bank",
        "Maharashtra Gramin Bank",
        "Nainital Bank",
        "North East Small Finance Bank",
        "Punjab & Sind Bank",
        "Punjab National Bank (PNB)",
        "RBL Bank",
        "South Indian Bank",
        "State Bank of India (SBI)",
        "Suryoday Small Finance Bank",
        "Tamilnad Mercantile Bank",
        "UCO Bank",
        "Ujjivan Small Finance Bank",
        "Union Bank of India",
        "Unity Small Finance Bank",
        "Uttar Pradesh Gramin Bank",
        "Utkarsh Small Finance Bank",
        "YES Bank"
    ];

    const [formData, setFormData] = useState({
        // Personal
        fullName: '',
        email: '',
        address: '',
        city: '',
        state: '',
        pincode: '',
        // Business
        businessName: '',
        businessType: '',
        businessEntity: '',
        gstin: '',
        // Bank
        accountNumber: '',
        ifsc: '',
        bankName: '',
        branchName: '',
        accountHolderName: '',
    });

    // State to store uploaded files (File objects for UI preview)
    const [documents, setDocuments] = useState({});

    // State to store uploaded URLs returned from API
    const [uploadedUrls, setUploadedUrls] = useState({});

    // Track files currently being compressed/uploaded
    const [processingDocs, setProcessingDocs] = useState([]);
    const [isFetchingBank, setIsFetchingBank] = useState(false);

    // Auto-fetch bank details via API
    useEffect(() => {
        const ifscCode = formData.ifsc.toUpperCase();

        if (ifscCode.length === 11) {
            const fetchBank = async () => {
                setIsFetchingBank(true);
                // const details = await apiService.getBankDetails(ifscCode);

                // Mock Fallback if API fails locally
                if (ifscCode === 'INDB0000231') {
                    setFormData(prev => ({ ...prev, bankName: 'IndusInd Bank', branchName: 'Hyderabad' }));
                } else {
                    setFormData(prev => ({ ...prev, bankName: 'Verified Bank', branchName: 'Main Branch' }));
                }
                setIsFetchingBank(false);
            };

            // Debounce slightly to avoid too many API calls
            const timer = setTimeout(fetchBank, 500);
            return () => clearTimeout(timer);

        } else {
            setFormData(prev => ({ ...prev, bankName: '', branchName: '' }));
        }
    }, [formData.ifsc]);

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        // Validation for Full Name - only letters and spaces
        if (name === 'fullName') {
            if (value === '' || /^[a-zA-Z\s]*$/.test(value)) {
                setFormData(prev => ({ ...prev, [name]: value }));
            }
            return;
        }
        // Validation for Email
        if (name === 'email') {
            setFormData(prev => ({ ...prev, [name]: value }));
            return;
        }
        
        // Validation for Business Name - no special characters
        if (name === 'businessName') {
            if (value === '' || /^[a-zA-Z0-9\s]*$/.test(value)) {
                setFormData(prev => ({ ...prev, [name]: value }));
            }
            return;
        }
        
        // Validation for Account Holder Name - only letters and spaces
        if (name === 'accountHolderName') {
            if (value === '' || /^[a-zA-Z\s]*$/.test(value)) {
                setFormData(prev => ({ ...prev, [name]: value }));
            }
            return;
        }
        
        // Validation for IFSC - uppercase alphanumeric only, max 11 chars
        if (name === 'ifsc') {
            const upperValue = value.toUpperCase();
            if (upperValue === '' || (/^[A-Z0-9]*$/.test(upperValue) && upperValue.length <= 11)) {
                setFormData(prev => ({ ...prev, [name]: upperValue }));
            }
            return;
        }
        
        // Validation for Pincode - only numbers, max 6 digits
        if (name === 'pincode') {
            if (value === '' || (/^\d*$/.test(value) && value.length <= 6)) {
                setFormData(prev => ({ ...prev, [name]: value }));
            }
            return;
        }
        
        // Validation for Account Number - only numbers
        if (name === 'accountNumber') {
            if (value === '' || (/^\d*$/.test(value) && value.length <= 16)) {
                setFormData(prev => ({ ...prev, [name]: value }));
            }
            return;
        }
        
        // Default case for other fields
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleFileChange = async (e, docId) => {
        if (e.target.files && e.target.files[0]) {
            const originalFile = e.target.files[0];

            // 1. Validation
            if (originalFile.size > 5 * 1024 * 1024) {
                toast.error("File size exceeds 5MB limit.");
                e.target.value = '';
                return;
            }

            setProcessingDocs(prev => [...prev, docId]);

            try {
                let fileToUpload = originalFile;

                // 2. Compress Images (kept exactly as before)
                if (originalFile.type.startsWith('image/')) {
                    fileToUpload = await compressImage(originalFile);
                }

                setDocuments(prev => ({ ...prev, [docId]: fileToUpload }));

                // 4. NEW: Local storage logic (replaces API upload)
                const newFileData = {
                    file: fileToUpload,
                    name: fileToUpload.name,
                    path: URL.createObjectURL(fileToUpload),
                    verified: false,
                };

                // Store in uploadedUrls state (for preview URLs)
                setUploadedUrls(prev => ({
                    ...prev,
                    [docId]: newFileData.path  // URL for preview
                }));

                // Store structured data for form submission (add these states if missing)
                const fileInfo = {
                    filename: fileToUpload.name,
                    originalname: fileToUpload.name,
                    path: newFileData.path,
                    size: fileToUpload.size,
                    mimetype: fileToUpload.type,
                    uploaded_at: new Date().toISOString(),
                    verified: false,
                };

                // Update your formData.documents (adjust path if different)
                setFormData(prev => ({
                    ...prev,
                    documents: {
                        ...prev.documents,
                        [docId]: fileInfo
                    }
                }));

                toast?.success?.("Document selected successfully!");

            } catch (error) {
                console.error("File processing failed", error);
                toast.error("Failed to process file.");
                setDocuments(prev => ({ ...prev, [docId]: null }));
                setUploadedUrls(prev => {
                    const newState = { ...prev };
                    delete newState[docId];
                    return newState;
                });
            } finally {
                setProcessingDocs(prev => prev.filter(id => id !== docId));
            }
        }
    };


    const handleRemoveFile = (e, docId) => {
        e.preventDefault();
        e.stopPropagation();

        try {
            // 1. Clear from UI preview states (your existing logic - unchanged)
            setDocuments(prev => ({ ...prev, [docId]: null }));
            setUploadedUrls(prev => {
                const newState = { ...prev };
                delete newState[docId];
                return newState;
            });

            // 2. NEW: Clear from formData.documents (local storage equivalent)
            setFormData(prev => ({
                ...prev,
                documents: {
                    ...prev.documents,
                    [docId]: null  // or delete prev.documents[docId]
                }
            }));

            // 3. Revoke object URL to free memory (good practice)
            if (uploadedUrls[docId]) {
                URL.revokeObjectURL(uploadedUrls[docId]);
            }

            toast?.success?.("Document removed successfully");

        } catch (error) {
            console.error("Error removing document:", error);
            toast?.error?.("Failed to remove document");
        }
    };


    const getRequiredDocs = (entity) => {
        const common = [
            { id: 'panCard', label: 'PAN Card', required: true },
            { id: 'idProof', label: 'ID Proof (Aadhar/Passport)', required: true },
            { id: 'cancelledCheque', label: 'Cancelled Cheque', required: true }
        ];

        switch (entity) {
            case 'Individual/Freelancer':
                return [{ id: 'panCard', label: 'PAN Card', required: true }, { id: 'idProof', label: 'ID Proof', required: true }];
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

    const validateEmail = (email) => {
        const emailRegex = /^[a-zA-Z0-9._-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
        return emailRegex.test(email);
    };

    const validateStep = (step) => {
        switch (step) {
            case 1:
                if (!formData.fullName || !formData.email || !formData.businessEntity) {
                    toast.error("Please fill in all mandatory fields (Name, Email, Business Entity)");
                    return false;
                }
                if (!validateEmail(formData.email)) {
                    toast.error("Please enter a valid email address");
                    return false;
                }
                if (!formData.address) {
                    toast.error("Address is required");
                    return false;
                }
                if (!formData.businessType) {
                    toast.error("Business Type is required");
                    return false;
                }
                if (!formData.city) {
                    toast.error("City is required");
                    return false;
                }
                if (!formData.state) {
                    toast.error("State is required");
                    return false;
                }
                if (!formData.pincode || formData.pincode.length !== 6) {
                    toast.error("Please enter a valid 6-digit pincode");
                    return false;
                }
                return true;
            case 2:
                if (!documents.businessLicense) {
                    toast.error("Business License is required");
                    return false;
                }
                if (!documents.buisness_logo) {
                    toast.error("Business Logo is required");
                    return false;
                }
                if (!documents.panCard) {
                    toast.error("PAN Card is required");
                    return false;
                }
                if (!documents.idProof) {
                    toast.error("ID Proof is required");
                    return false;
                }
                // if (!documents.shopEstablishment) {
                //     toast.error("Shop Establishment is required");
                //     return false;
                // }
                // if (!documents.cancelledCheque) {
                //     toast.error("ID Proof is required");
                //     return false;
                // }
                return true;
            case 3:
                if (!formData.accountNumber || !formData.ifsc || !formData.accountHolderName || !formData.bankName) {
                    toast.error("Please fill in all bank details");
                    return false;
                }
                if (formData.accountNumber.length > 16) {
                    toast.error("Account number cannot exceed 16 digits");
                    return false;
                }
                if (formData.ifsc.length !== 11) {
                    toast.error("Please enter a valid 11-character IFSC code");
                    return false;
                }
                return true;
            case 4:
                if (!declarationChecked) {
                    toast.error("Please accept the declaration to proceed.");
                    return false;
                }
                return true;
            default:
                return true;
        }
    };

    const handleNext = async () => {
        if (validateStep(currentStep)) {
            setIsLoading(true);

            try {
                switch (currentStep) {
                    case 1:
                        // Step 1: Personal + Business Details
                        const personalData = {
                            fullName: formData.fullName,
                            email: formData.email,
                            mobile: localStorage.getItem("verifiedPhone") || "+91 98765 43210",
                            address: formData.address,
                            city: formData.city,
                            state: formData.state,
                            pincode: formData.pincode,
                        };
                        const businessData = {
                            businessName: formData.businessName,
                            businessType: formData.businessType,
                            businessEntity: formData.businessEntity,
                            buisnessAddress: formData.buisnessAddress,
                            gstin: formData.gstin,
                        };
                        const response1 = await apiVendor.savePersonalBusinessStep({
                            personal: personalData,
                            business: businessData
                        });
                        if (!response1.success) throw new Error(response1.message);
                        toast.success("Personal & Business details saved!");
                        break;

                    case 2:
                        const formDataUpload = new FormData();

                        let filesAdded = 0;
                        let existingFiles = 0;
                        let missingFiles = 0;

                        Object.entries(documents).forEach(([field, file]) => {

                            if (file && file instanceof File) {
                                formDataUpload.append(field, file);
                                filesAdded++;
                            } else if (uploadedUrls[field] && uploadedUrls[field].startsWith("blob:")) {
                                missingFiles++;
                            } else if (uploadedUrls[field] && !uploadedUrls[field].startsWith("blob:")) {
                                existingFiles++;
                            } else {
                                missingFiles++;
                            }
                        });


                        for (let [key, value] of formDataUpload.entries()) {
                            console.log(key, value);
                        }

                        const response2 = await apiVendor.testDocumentsStep(formDataUpload);
                        if (!response2.success) throw new Error(response2.message);
                        toast.success("Documents step completed successfully!");
                        break;
                    case 3:
                        // Step 3: Bank Details
                        const bankData = {
                            accountHolderName: formData.accountHolderName,
                            bankName: formData.bankName,
                            ifscCode: formData.ifsc,
                            accountNumber: formData.accountNumber,
                            confirmAccountNumber: formData.accountNumber,
                        };
                        const response3 = await apiVendor.saveBankDetailsStep({ bankData });
                        if (!response3.success) throw new Error(response3.message);
                        toast.success("Bank details saved!");
                        break;

                    case 4:
                        const response4 = await apiVendor.submitKYC();
                        if (!response4.success) throw new Error(response4.message);

                        toast.success("KYC submission completed!");
                        setStatus('submitted');
                        return;
                }

                setCurrentStep(prev => prev + 1);

            } catch (error) {
                console.error("Step save failed:", error);
                toast.error(error.message || "Failed to save step. Please try again.");
            } finally {
                setIsLoading(false);
            }
        }
    };

    const renderUploadField = (id, label, required = false, accept = ".pdf,.jpg,.jpeg,.png") => {
        const file = documents[id];
        const isImage = file?.type.startsWith('image/');
        const isProcessing = processingDocs.includes(id);

        return (
            <div key={id} className={`relative border-2 rounded-xl p-6 text-center transition-all group hover:bg-slate-50 overflow-hidden ${file ? 'border-dashed border-green-500 bg-white' : 'border-dashed border-slate-300 bg-slate-50/50'}`}>

                {/* Loader State */}
                {isProcessing && (
                    <div className="flex flex-col items-center justify-center py-4">
                        <Loader2 className="animate-spin text-green-600 mb-2" size={32} />
                        <p className="text-sm font-medium text-green-700">Uploading...</p>
                    </div>
                )}

                {/* File Present State */}
                {!isProcessing && file && (
                    <>
                        <button
                            type="button"
                            onClick={(e) => handleRemoveFile(e, id)}
                            className="absolute top-2 right-2 p-1.5 bg-white text-slate-400 hover:text-red-500 rounded-full shadow-sm border border-slate-200 hover:bg-red-50 transition-colors z-30 opacity-100"
                            title="Remove file"
                        >
                            <Trash2 size={16} />
                        </button>

                        <div className="relative z-10 group/file pointer-events-none">
                            <div className="w-12 h-12 bg-white border border-green-200 shadow-sm rounded-full flex items-center justify-center mx-auto mb-3 text-green-600 relative">
                                {isImage ? <ImageIcon size={24} /> : <FileText size={24} />}
                                <div className="absolute -top-1 -right-1 bg-green-500 text-white rounded-full p-0.5 border-2 border-white">
                                    <Check size={10} strokeWidth={4} />
                                </div>
                            </div>

                            <div className="px-1">
                                <h4 className="font-bold text-slate-800 mb-1 truncate text-sm w-full leading-tight" title={file.name}>{file.name}</h4>
                                <div className="text-xs text-slate-500 mb-3 font-medium">
                                    {(file.size / 1024).toFixed(1)} KB
                                </div>
                                <p className="text-xs text-green-600 font-bold uppercase tracking-wide">Click to Change</p>
                            </div>
                        </div>
                    </>
                )}

                {/* Empty State */}
                {!isProcessing && !file && (
                    <div className="relative z-10 pointer-events-none">
                        <div className="w-12 h-12 bg-white border border-slate-200 shadow-sm rounded-full flex items-center justify-center mx-auto mb-3 text-slate-400 group-hover:border-green-300 group-hover:text-green-600 transition-colors">
                            <UploadCloud size={24} />
                        </div>
                        <h4 className="font-semibold text-slate-700 mb-1 text-sm">{label} {required && <span className="text-red-500">*</span>}</h4>
                        <p className="text-xs text-slate-400">Click to upload or drag & drop</p>
                    </div>
                )}

                <input
                    type="file"
                    accept='.pdf,.jpg,.jpeg,.png'
                    onChange={(e) => handleFileChange(e, id)}
                    onClick={(e) => { (e.target).value = ''; }}
                    disabled={isProcessing}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-20 disabled:cursor-not-allowed"
                />
            </div>
        );
    };

    const getDocLabel = (key) => {
        if (key === 'businessLicense') return 'Business License';
        if (key === 'buisness_logo') return 'Business Logo';

        if (key === 'msmeCertificate') return 'MSME Certificate';
        if (key === 'gstinCertificate') return 'GSTIN Certificate';
        const allDocs = [
            { id: 'panCard', label: 'PAN Card' },
            { id: 'idProof', label: 'ID Proof' },
            { id: 'cancelledCheque', label: 'Cancelled Cheque' },
            { id: 'shopEstablishment', label: 'Shop License' },
            { id: 'insurancePolicy', label: 'Incorporation Cert' },
            { id: 'experienceCertificate', label: 'Board Resolution' }
        ];
        const found = allDocs.find(d => d.id === key);
        return found ? found.label : key;
    };

    // 1. REJECTED VIEW
    if (status === 'rejected') {
        return (
            <div className="max-w-2xl mx-auto my-12 bg-white rounded-2xl shadow-xl p-8 md:p-12 text-center border-t-8 border-red-500 animate-in zoom-in duration-300">
                <div className="w-24 h-24 bg-red-50 text-red-500 rounded-full flex items-center justify-center mx-auto mb-6">
                    <XCircle size={48} strokeWidth={2.5} />
                </div>
                <h2 className="text-3xl font-bold text-slate-900 mb-2">Application Rejected</h2>
                <p className="text-slate-500 mb-8 font-medium">Reference ID: #TRK-{Math.floor(Math.random() * 10000)}</p>

                <div className="bg-red-50 border border-red-100 rounded-xl p-6 mb-8 text-left">
                    <h4 className="font-semibold text-red-900 mb-2 flex items-center gap-2">
                        <AlertTriangle size={18} />
                        Reason for Rejection
                    </h4>
                    <p className="text-sm text-red-700 leading-relaxed">
                        We were unable to verify your business identity. The business name on your PAN card does not match the name on the provided shop license. Please ensure all documents belong to the same entity.
                    </p>
                </div>

                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                    <button
                        onClick={() => {
                            setStatus('onboarding');
                            setCurrentStep(1);
                            window.scrollTo({ top: 0, behavior: 'smooth' });
                        }}
                        className="px-8 py-3 bg-slate-900 text-white rounded-lg font-semibold hover:bg-slate-800 transition-colors flex items-center justify-center gap-2"
                    >
                        <RefreshCw size={18} />
                        Re-apply
                    </button>
                    <button className="px-8 py-3 bg-white border border-slate-300 text-slate-700 rounded-lg font-semibold hover:bg-slate-50 transition-colors flex items-center justify-center gap-2">
                        <HelpCircle size={18} />
                        Contact Support
                    </button>
                </div>
            </div>
        );
    }

    // 2. RE-VERIFICATION (CHANGES REQUESTED) VIEW
    if (status === 'changes_requested') {
        return (
            <div className="max-w-2xl mx-auto my-12 bg-white rounded-2xl shadow-xl p-8 md:p-12 text-center border-t-8 border-orange-400 animate-in zoom-in duration-300">
                <div className="w-24 h-24 bg-orange-50 text-orange-500 rounded-full flex items-center justify-center mx-auto mb-6">
                    <AlertTriangle size={48} strokeWidth={2.5} />
                </div>
                <h2 className="text-3xl font-bold text-slate-900 mb-2">Action Required</h2>
                <p className="text-slate-500 mb-8 font-medium">We need you to update a few details.</p>

                <div className="bg-orange-50 border border-orange-100 rounded-xl p-6 mb-8 text-left">
                    <h4 className="font-semibold text-orange-900 mb-3">Please fix the following:</h4>
                    <ul className="space-y-3 text-sm text-orange-800">
                        <li className="flex gap-2 items-start">
                            <XCircle size={16} className="text-orange-600 mt-0.5 shrink-0" />
                            <span><strong>PAN Card:</strong> The uploaded image is blurry and text is not readable. Please upload a clear copy.</span>
                        </li>
                        <li className="flex gap-2 items-start">
                            <XCircle size={16} className="text-orange-600 mt-0.5 shrink-0" />
                            <span><strong>Cancelled Cheque:</strong> Account holder name is missing on the cheque leaf.</span>
                        </li>
                    </ul>
                </div>

                <button
                    onClick={() => {
                        setStatus('onboarding');
                        setCurrentStep(2); // Jump back to Documents step
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="w-full sm:w-auto px-10 py-3 bg-orange-500 text-white rounded-lg font-bold hover:bg-orange-600 shadow-lg shadow-orange-200 transition-colors flex items-center justify-center gap-2 mx-auto"
                >
                    Update Application <ArrowRight size={18} />
                </button>
            </div>
        );
    }

    // 3. APPROVED (DASHBOARD ACCESS) VIEW
    if (status === 'approved') {
        return (
            <div className="max-w-2xl mx-auto my-12 bg-white rounded-2xl shadow-xl p-12 text-center border-t-8 border-green-500 animate-in zoom-in duration-300 relative overflow-hidden">
                {/* Background Confetti Effect (Simple CSS dots) */}
                <div className="absolute inset-0 overflow-hidden pointer-events-none opacity-20">
                    <div className="absolute top-10 left-10 w-4 h-4 bg-yellow-400 rounded-full"></div>
                    <div className="absolute top-20 right-20 w-6 h-6 bg-blue-400 rounded-full"></div>
                    <div className="absolute bottom-10 left-1/4 w-5 h-5 bg-red-400 rounded-full"></div>
                    <div className="absolute top-1/3 right-10 w-3 h-3 bg-green-500 rounded-full"></div>
                </div>

                <div className="relative z-10">
                    <div className="w-28 h-28 bg-green-50 text-green-600 rounded-full flex items-center justify-center mx-auto mb-8 shadow-inner ring-8 ring-green-50/50">
                        <Rocket size={56} strokeWidth={2} className="ml-1" />
                    </div>
                    <h2 className="text-4xl font-extrabold text-slate-900 mb-4 tracking-tight">Welcome Aboard!</h2>
                    <p className="text-lg text-slate-600 mb-8 max-w-lg mx-auto">
                        Your application has been verified and <span className="text-green-600 font-bold">Approved</span>.
                        You now have full access to list treks, manage bookings, and grow your business.
                    </p>

                    <button
                        onClick={() => window.location.reload()}
                        className="px-10 py-4 bg-green-600 text-white rounded-xl font-bold text-lg hover:bg-green-700 shadow-xl shadow-green-200 transition-all transform hover:-translate-y-1 flex items-center justify-center gap-3 mx-auto"
                    >
                        <LayoutDashboard size={24} />
                        Enter Dashboard
                    </button>

                    <p className="mt-6 text-sm text-slate-400">
                        Redirecting to Partner Dashboard in 30s...
                    </p>
                </div>
            </div>
        );
    }

    // 4. SUBMITTED VIEW (UNDER REVIEW)
    if (status === 'submitted') {
        return (
            <div className="max-w-2xl mx-auto my-12 bg-white rounded-2xl shadow-xl p-12 text-center border-t-8 border-green-500 animate-in zoom-in duration-300">
                <div className="w-24 h-24 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-6">
                    <ShieldCheck size={48} strokeWidth={3} />
                </div>
                <h2 className="text-3xl font-bold text-slate-900 mb-2">Application Under Review</h2>
                <p className="text-slate-500 mb-6 font-medium">Reference ID: #TRK-{Math.floor(Math.random() * 10000)}</p>

                <div className="bg-slate-50 rounded-xl p-6 mb-8 text-left">
                    <h4 className="font-semibold text-slate-900 mb-2">What happens next?</h4>
                    <ul className="space-y-3 text-sm text-slate-600">
                        <li className="flex gap-2">
                            <Check size={16} className="text-green-500 mt-0.5" />
                            Our team will verify your documents within 24-48 hours.
                        </li>
                        <li className="flex gap-2">
                            <Check size={16} className="text-green-500 mt-0.5" />
                            You will receive an SMS and Email once approved.
                        </li>
                        <li className="flex gap-2">
                            <Check size={16} className="text-green-500 mt-0.5" />
                            Dashboard access will be unlocked immediately after approval.
                        </li>
                    </ul>
                </div>

                {/* DEMO CONTROLS - FOR PREVIEWING OTHER STATES */}
                <div className="border-t border-slate-200 pt-6">
                    <p className="text-xs text-slate-400 uppercase tracking-widest font-bold mb-4">— Demo Controls (For Testing) —</p>
                    <div className="flex flex-wrap justify-center gap-3">
                        <button
                            onClick={() => setStatus('approved')}
                            className="text-xs px-4 py-2 bg-green-100 text-green-800 font-medium rounded-full hover:bg-green-200 border border-green-200 transition-colors"
                        >
                            Preview Approved (Dashboard)
                        </button>
                        <button
                            onClick={() => setStatus('rejected')}
                            className="text-xs px-4 py-2 bg-red-100 text-red-800 font-medium rounded-full hover:bg-red-200 border border-red-200 transition-colors"
                        >
                            Preview Rejected
                        </button>
                        <button
                            onClick={() => setStatus('changes_requested')}
                            className="text-xs px-4 py-2 bg-orange-100 text-orange-800 font-medium rounded-full hover:bg-orange-200 border border-orange-200 transition-colors"
                        >
                            Preview Re-verify
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    // -------------------------
    // MAIN WIZARD RENDER
    // -------------------------

    const renderStepContent = () => {
        switch (currentStep) {
            case 1:
                return (
                    <div className="space-y-8 animate-in slide-in-from-right-4 duration-300">
                        {/* Personal Info Section */}
                        <div>
                            <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-4 border-b border-slate-100 pb-2">Personal Information</h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">Full Name <span className="text-red-500">*</span></label>
                                    <input 
                                        type="text" 
                                        name="fullName" 
                                        value={formData.fullName} 
                                        onChange={handleInputChange} 
                                        className="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-green-500 outline-none transition-all" 
                                        placeholder="John Doe" 
                                    />
                                    <p className="text-xs text-slate-500 mt-1">Only letters allowed</p>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">Mobile Number</label>
                                    <input 
                                        type="text" 
                                        readOnly 
                                        placeholder="Mobile Number" 
                                        value={mobileNumber} 
                                        onChange={handleMobileChange} 
                                        maxLength={10} 
                                        className="w-full p-3 border border-slate-300 text-slate-500 rounded-lg bg-slate-50" 
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">Email Address <span className="text-red-500">*</span></label>
                                    <input 
                                        type="email" 
                                        name="email" 
                                        value={formData.email} 
                                        onChange={handleInputChange} 
                                        className="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-green-500 outline-none transition-all" 
                                        placeholder="john@example.com" 
                                    />
                                    <p className="text-xs text-slate-500 mt-1">Valid email format required</p>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">Address <span className="text-red-500">*</span></label>
                                    <input 
                                        type="text" 
                                        name="address" 
                                        value={formData.address} 
                                        onChange={handleInputChange} 
                                        className="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-green-500 outline-none transition-all" 
                                        placeholder="Street Address" 
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">City <span className="text-red-500">*</span></label>
                                    <input 
                                        type="text" 
                                        name="city" 
                                        value={formData.city} 
                                        onChange={handleInputChange} 
                                        className="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-green-500 outline-none transition-all" 
                                        placeholder="City Name" 
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">State <span className="text-red-500">*</span></label>
                                    <input 
                                        type="text" 
                                        name="state" 
                                        value={formData.state} 
                                        onChange={handleInputChange} 
                                        className="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-green-500 outline-none transition-all" 
                                        placeholder="State Name" 
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">Pincode <span className="text-red-500">*</span></label>
                                    <input 
                                        type="text" 
                                        name="pincode" 
                                        value={formData.pincode} 
                                        onChange={handleInputChange} 
                                        className="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-green-500 outline-none transition-all" 
                                        placeholder="123456" 
                                        maxLength={6}
                                    />
                                    <p className="text-xs text-slate-500 mt-1">6-digit pincode required</p>
                                </div>
                            </div>
                        </div>

                        {/* Business Info Section */}
                        <div>
                            <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-4 border-b border-slate-100 pb-2">Business Information</h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">Business Name</label>
                                    <input 
                                        type="text" 
                                        name="businessName" 
                                        value={formData.businessName} 
                                        onChange={handleInputChange} 
                                        className="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-green-500 outline-none transition-all" 
                                        placeholder="Summit Treks" 
                                    />
                                    <p className="text-xs text-slate-500 mt-1">No special characters allowed</p>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">Business Type <span className="text-red-500">*</span></label>
                                    <select 
                                        name="businessType" 
                                        value={formData.businessType} 
                                        onChange={handleInputChange} 
                                        className="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-green-500 outline-none transition-all"
                                    >
                                        <option value="">Select Type</option>
                                        <option value="Adventure Company">Adventure Company</option>
                                        <option value="Travel Agency">Travel Agency</option>
                                        <option value="Tour Operator">Tour Operator</option>
                                        <option value="Individual Guide">Individual Guide</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">Business Entity <span className="text-red-500">*</span></label>
                                    <select 
                                        name="businessEntity" 
                                        value={formData.businessEntity} 
                                        onChange={handleInputChange} 
                                        className="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-green-500 outline-none transition-all"
                                    >
                                        <option value="">Select Entity</option>
                                        <option value="Individual/Freelancer">Individual/Freelancer</option>
                                        <option value="Proprietorship Firm">Proprietorship Firm</option>
                                        <option value="Partnership Firm">Partnership Firm</option>
                                        <option value="LLP">LLP</option>
                                        <option value="Private Limited Company">Private Limited Company</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">GSTIN (Optional)</label>
                                    <input 
                                        type="text" 
                                        name="gstin" 
                                        value={formData.gstin} 
                                        onChange={handleInputChange} 
                                        className="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-green-500 outline-none transition-all" 
                                        placeholder="22AAAAA0000A1Z5" 
                                    />
                                </div>
                            </div>
                        </div>
                    </div>
                );
            case 2:
                return (
                    <div className="space-y-6 animate-in slide-in-from-right-4 duration-300">
                        <div className="bg-blue-50 border border-blue-100 rounded-lg p-4 flex items-start gap-3">
                            <AlertCircle className="text-blue-600 flex-shrink-0 mt-0.5" size={20} />
                            <p className="text-sm text-blue-700">
                                Please upload valid documents in JPG, PNG, or PDF format (Max 5MB each).
                                Files are securely compressed and encrypted.
                            </p>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {/* Business License Field - REQUIRED */}
                            {renderUploadField('businessLicense', 'Business License', true)}
                            {/* Business Logo Field - REQUIRED */}
                            {renderUploadField('buisness_logo', 'Business Logo', true)}

                            {/* Dynamic Required Docs */}
                            {getRequiredDocs(formData.businessEntity).map((doc) =>
                                renderUploadField(doc.id, doc.label, doc.required)
                            )}

                            {/* Optional Common Docs */}
                            {renderUploadField('msmeCertificate', 'MSME Certificate (Optional)', false)}
                            {/* New GSTIN Certificate Field */}
                            {renderUploadField('gstinCertificate', 'GSTIN Certificate (Optional)', false)}
                        </div>
                    </div>
                );
            case 3:
                return (
                    <div className="space-y-8 animate-in slide-in-from-right-4 duration-300">
                        <div className="bg-white rounded-lg p-1">
                            <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-6 border-b border-slate-100 pb-2">Bank Account Details</h3>
                            <div className="space-y-6 max-w-2xl">
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">Account Holder Name <span className="text-red-500">*</span></label>
                                    <div className="relative">
                                        <input
                                            type="text"
                                            name="accountHolderName"
                                            value={formData.accountHolderName}
                                            onChange={handleInputChange}
                                            className="w-full pl-10 pr-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-green-500 outline-none transition-all"
                                            placeholder="Name as per Bank Records"
                                        />
                                        <User className="absolute left-3 top-3.5 text-slate-400" size={18} />
                                    </div>
                                    <p className="text-xs text-slate-500 mt-1">Only letters allowed.</p>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">Account Number <span className="text-red-500">*</span></label>
                                    <div className="relative">
                                        <input
                                            type={showAccountNumber ? "text" : "password"}
                                            name="accountNumber"
                                            value={formData.accountNumber}
                                            onChange={handleInputChange}
                                            className="w-full pl-10 pr-12 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-green-500 outline-none transition-all font-mono tracking-widest"
                                            placeholder="000000000000"
                                            maxLength={16}
                                        />
                                        <Landmark className="absolute left-3 top-3.5 text-slate-400" size={18} />
                                        <button
                                            type="button"
                                            onClick={() => setShowAccountNumber(!showAccountNumber)}
                                            className="absolute right-3 top-3.5 text-slate-400 hover:text-slate-600 transition-colors"
                                        >
                                            {showAccountNumber ? <EyeOff size={18} /> : <Eye size={18} />}
                                        </button>
                                    </div>
                                    <p className="text-xs text-slate-500 mt-1">Numbers only, maximum 16 digits</p>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 mb-1">IFSC Code <span className="text-red-500">*</span></label>
                                        <div className="relative">
                                            <input
                                                type="text"
                                                name="ifsc"
                                                value={formData.ifsc}
                                                onChange={handleInputChange}
                                                className="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-green-500 outline-none transition-all uppercase"
                                                placeholder="HDFC0001234"
                                                maxLength={11}
                                            />
                                            {/* {isFetchingBank && (
                                                <div className="absolute right-3 top-3">
                                                    <Loader2 className="animate-spin text-green-600" size={20} />
                                                </div>
                                            )}
                                            {!isFetchingBank && formData.bankName && (
                                                <div className="absolute right-3 top-3">
                                                    <Check className="text-green-500" size={20} />
                                                </div>
                                            )} */}
                                        </div>
                                        <p className="text-xs text-slate-500 mt-1">Uppercase alphanumeric, 11 characters</p>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 mb-1">Bank Name <span className="text-red-500">*</span></label>
                                        <select
                                            name="bankName"
                                            value={formData.bankName}
                                            onChange={handleInputChange}
                                            className="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-green-500 outline-none transition-all"
                                        >
                                            <option value="">Select Bank</option>
                                            {banks.map((bank) => (
                                                <option key={bank} value={bank}>
                                                    {bank}
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                </div>

                                {/* {formData.branchName && (
                                    <div className="p-3 bg-green-50 text-green-700 text-sm rounded-lg flex items-center gap-2 border border-green-100 animate-in fade-in">
                                        <Check size={16} />
                                        Verified: {formData.bankName}, {formData.branchName}
                                    </div>
                                )} */}
                            </div>
                        </div>
                    </div>
                );
            case 4:
                return (
                    <div className="space-y-6 animate-in slide-in-from-right-4 duration-300">
                        <div className="bg-blue-50 border border-blue-100 rounded-lg p-4 flex items-start gap-3">
                            <FileCheck className="text-blue-600 flex-shrink-0 mt-0.5" size={20} />
                            <p className="text-sm text-blue-700">
                                Please review your details carefully. You can edit any section before final submission.
                            </p>
                        </div>

                        {/* Review Section 1: Details */}
                        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
                            <div className="px-6 py-3 bg-slate-50 border-b border-slate-200 flex justify-between items-center">
                                <h4 className="font-semibold text-slate-700 text-sm">Personal & Business Details</h4>
                                <button onClick={() => setCurrentStep(1)} className="text-green-600 hover:text-green-700 text-xs font-bold flex items-center gap-1">
                                    <Edit2 size={12} /> EDIT
                                </button>
                            </div>
                            <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-y-4 gap-x-8 text-sm">
                                <div>
                                    <span className="block text-slate-400 text-xs uppercase tracking-wider mb-1">Full Name</span>
                                    <span className="font-medium text-slate-800">{formData.fullName}</span>
                                </div>
                                <div>
                                    <span className="block text-slate-400 text-xs uppercase tracking-wider mb-1">Email</span>
                                    <span className="font-medium text-slate-800">{formData.email}</span>
                                </div>
                                <div>
                                    <span className="block text-slate-400 text-xs uppercase tracking-wider mb-1">Business Name</span>
                                    <span className="font-medium text-slate-800">{formData.businessName || '-'}</span>
                                </div>
                                <div>
                                    <span className="block text-slate-400 text-xs uppercase tracking-wider mb-1">Entity Type</span>
                                    <span className="font-medium text-slate-800">{formData.businessEntity}</span>
                                </div>
                            </div>
                        </div>

                        {/* Review Section 2: Bank */}
                        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
                            <div className="px-6 py-3 bg-slate-50 border-b border-slate-200 flex justify-between items-center">
                                <h4 className="font-semibold text-slate-700 text-sm">Bank Details</h4>
                                <button onClick={() => setCurrentStep(3)} className="text-green-600 hover:text-green-700 text-xs font-bold flex items-center gap-1">
                                    <Edit2 size={12} /> EDIT
                                </button>
                            </div>
                            <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-y-4 gap-x-8 text-sm">
                                <div>
                                    <span className="block text-slate-400 text-xs uppercase tracking-wider mb-1">Account Holder</span>
                                    <span className="font-medium text-slate-800">{formData.accountHolderName}</span>
                                </div>
                                <div>
                                    <span className="block text-slate-400 text-xs uppercase tracking-wider mb-1">Bank</span>
                                    <span className="font-medium text-slate-800">{formData.bankName}</span>
                                </div>
                                <div>
                                    <span className="block text-slate-400 text-xs uppercase tracking-wider mb-1">Account Number</span>
                                    <span className="font-medium text-slate-800 tracking-widest">••••{formData.accountNumber.slice(-4)}</span>
                                </div>
                                <div>
                                    <span className="block text-slate-400 text-xs uppercase tracking-wider mb-1">IFSC</span>
                                    <span className="font-medium text-slate-800">{formData.ifsc}</span>
                                </div>
                            </div>
                        </div>

                        {/* Review Section 3: Documents */}
                        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
                            <div className="px-6 py-3 bg-slate-50 border-b border-slate-200 flex justify-between items-center">
                                <h4 className="font-semibold text-slate-700 text-sm">Uploaded Documents</h4>
                                <button onClick={() => setCurrentStep(2)} className="text-green-600 hover:text-green-700 text-xs font-bold flex items-center gap-1">
                                    <Edit2 size={12} /> EDIT
                                </button>
                            </div>
                            <div className="p-6">
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                    {Object.entries(documents).map(([key, file]) => {
                                        if (!file) return null;
                                        const uploadedFile = file;

                                        return (
                                            <div key={key} className="flex items-center gap-3 p-3 border border-slate-200 rounded-lg bg-slate-50/50 hover:bg-slate-50 transition-colors">
                                                <div className="w-10 h-10 bg-white rounded-lg border border-slate-200 flex items-center justify-center text-green-600 shadow-sm shrink-0">
                                                    {uploadedFile.type.startsWith('image/') ? <ImageIcon size={20} /> : <FileText size={20} />}
                                                </div>
                                                <div className="min-w-0 flex-1">
                                                    <p className="font-semibold text-sm text-slate-700 truncate" title={getDocLabel(key)}>{getDocLabel(key)}</p>
                                                    <p className="text-xs text-slate-400 truncate" title={uploadedFile.name}>{uploadedFile.name}</p>
                                                </div>
                                                <div className="text-green-500">
                                                    <Check size={16} />
                                                </div>
                                            </div>
                                        );
                                    })}
                                    {Object.keys(documents).length === 0 && (
                                        <div className="col-span-full text-center py-4 text-slate-400 text-sm italic">
                                            No documents uploaded yet.
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Declaration */}
                        <div className="bg-slate-50 p-4 rounded-lg border border-slate-200">
                            <label className="flex items-start gap-3 cursor-pointer">
                                <input
                                    type="checkbox"
                                    className="mt-1 w-4 h-4 text-green-600 rounded border-slate-300 focus:ring-green-500"
                                    checked={declarationChecked}
                                    onChange={(e) => setDeclarationChecked(e.target.checked)}
                                />
                                <span className="text-sm text-slate-600 leading-relaxed">
                                    I hereby declare that the information provided above is true and accurate. I understand that providing false information may lead to the rejection of my application. I agree to the <a href="#" className="text-green-600 underline">Terms and Conditions</a>.
                                </span>
                            </label>
                        </div>
                    </div>
                );
            default:
                return null;
        }
    };

    return (
        <div className="max-w-4xl mx-auto my-8 md:my-12 px-4">
            <div className="bg-white rounded-2xl shadow-xl border border-slate-200 overflow-hidden">
                <div className="bg-slate-50 px-6 py-4 border-b border-slate-200 flex justify-between items-center">
                    <h2 className="text-lg md:text-xl font-bold text-slate-800 flex items-center gap-2">
                        {currentStep === 1 && <User className="text-green-600" size={24} />}
                        {currentStep === 2 && <FileText className="text-green-600" size={24} />}
                        {currentStep === 3 && <Landmark className="text-green-600" size={24} />}
                        {currentStep === 4 && <FileCheck className="text-green-600" size={24} />}

                        {currentStep === 1 && 'Personal & Business Details'}
                        {currentStep === 2 && 'Document Uploads'}
                        {currentStep === 3 && 'Bank Details'}
                        {currentStep === 4 && 'Review & Submit'}
                    </h2>
                    <button className="text-slate-500 hover:text-green-600 text-sm font-medium flex items-center gap-1 transition-colors">
                        <Save size={16} /> <span className="hidden sm:inline">Save Draft</span>
                    </button>
                </div>

                <div className="p-6 md:p-8 min-h-[400px]">
                    {renderStepContent()}
                </div>

                <div className="bg-slate-50 px-6 py-5 border-t border-slate-200 flex justify-between items-center">
                    {currentStep > 1 ? (
                        <button onClick={() => setCurrentStep(prev => prev - 1)} className="px-5 py-2.5 text-slate-600 font-semibold hover:bg-white hover:shadow-sm rounded-lg transition-all border border-transparent hover:border-slate-200 flex items-center gap-2">
                            <ChevronLeft size={18} /> Back
                        </button>
                    ) : (
                        <div></div>
                    )}

                    <button
                        onClick={handleNext}
                        disabled={isLoading}
                        className="px-8 py-3 bg-slate-900 text-white font-bold rounded-lg hover:bg-slate-800 disabled:bg-slate-700 shadow-lg shadow-slate-300/50 flex items-center gap-2 transition-all transform active:scale-95"
                    >
                        {isLoading ? (
                            <>
                                <Loader2 className="animate-spin" size={18} /> Processing...
                            </>
                        ) : (
                            <>
                                {currentStep === 4 ? 'Submit Application' : 'Next Step'} <ChevronRight size={18} />
                            </>
                        )}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default OnboardingWizard;