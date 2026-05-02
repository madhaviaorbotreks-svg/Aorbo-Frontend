import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    Check, ChevronRight, ChevronLeft, UploadCloud, FileText,
    AlertCircle, Save, Building2, User, Landmark, FileCheck,
    Edit2, Loader2, ShieldCheck, Image as ImageIcon, X, Trash2,
    XCircle, AlertTriangle, RefreshCw, ArrowRight, HelpCircle,
    Rocket, LayoutDashboard, Eye, EyeOff, Search
} from 'lucide-react';
import { toast } from 'sonner';
import { apiVendor } from "@/lib/api";

const STORAGE_KEYS = {
    FORM_DATA: 'onboarding_form_data',
    CURRENT_STEP: 'onboarding_current_step',
    DOCUMENTS_META: 'onboarding_documents_meta',
    STATUS: 'onboarding_status',
    DECLARATION_CHECKED: 'onboarding_declaration_checked'
};

const ALLOWED_FILE_TYPES = {
    'image/jpeg': ['.jpg', '.jpeg'],
    'image/png': ['.png'],
    'image/webp': ['.webp'],
    'application/pdf': ['.pdf']
};

const IMAGE_ONLY_FILE_TYPES = {
    'image/jpeg': ['.jpg', '.jpeg'],
    'image/png': ['.png'],
    'image/webp': ['.webp']
};

// ✅ Email validation helper
const validateEmail = (email) => {
    const re = /^(([^<>()\[\]\\.,;:\s@"]+(\.[^<>()\[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/;
    return re.test(email);
};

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
                    if (width > MAX_DIM) { height *= MAX_DIM / width; width = MAX_DIM; }
                } else {
                    if (height > MAX_DIM) { width *= MAX_DIM / height; height = MAX_DIM; }
                }

                canvas.width = width;
                canvas.height = height;
                const ctx = canvas.getContext('2d');
                ctx?.drawImage(img, 0, 0, width, height);

                const mimeType = file.type || 'image/png';
                canvas.toBlob(
                    (blob) => {
                        if (!blob) return reject(new Error("Compression failed"));
                        const newFile = new File([blob], file.name, { type: mimeType, lastModified: Date.now() });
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

const isFileTypeAllowed = (file, isImageOnly = false) => {
    const allowedTypes = isImageOnly ? IMAGE_ONLY_FILE_TYPES : ALLOWED_FILE_TYPES;
    return Object.keys(allowedTypes).includes(file.type);
};

const OnboardingWizard = ({ mobileNumber, setMobileNumber }) => {
    const navigate = useNavigate();
    const [status, setStatus] = useState("onboarding");
    // BUG #22 FIX: Added statusReason state to display real rejection reason from backend
    const [statusReason, setStatusReason] = useState(null);
    useEffect(() => {
        const flow = localStorage.getItem("flow");
        const verifiedPhone = localStorage.getItem("verifiedPhone");
        setStatus(verifiedPhone == mobileNumber ? flow : "onboarding");
        // BUG #22 FIX: Load stored rejection reason on mount
        const storedReason = localStorage.getItem("vendor_rejection_reason");
        if (storedReason) setStatusReason(storedReason);
    }, [mobileNumber]);
    const [currentStep, setCurrentStep] = useState(1);
    const [isLoading, setIsLoading] = useState(false);
    const [declarationChecked, setDeclarationChecked] = useState(false);
    const [showAccountNumber, setShowAccountNumber] = useState(false);
    const [isInitialized, setIsInitialized] = useState(false);
    const [bankSearchOpen, setBankSearchOpen] = useState(false);
    const [bankSearchTerm, setBankSearchTerm] = useState('');
    const [validationErrors, setValidationErrors] = useState({});
    const vendor= JSON.parse(localStorage.getItem("vendor"))
    const [emailValidationState, setEmailValidationState] = useState({
        isChecking: false,
        isAvailable: null,
        message: ''
    });
    const emailCheckTimerRef = useRef(null);
    const banks = [
        "Airtel Payments Bank", "Andhra Pradesh Grameena Bank", "Assam Gramin Bank",
        "AU Small Finance Bank", "Axis Bank", "Bandhan Bank", "Bank of Baroda",
        "Bank of India", "Bank of Maharashtra", "Canara Bank", "Capital Small Finance Bank",
        "Central Bank of India", "City Union Bank", "CSB Bank", "DCB Bank", "Dhanlaxmi Bank",
        "Equitas Small Finance Bank", "ESAF Small Finance Bank", "Federal Bank", "Fino Payments Bank",
        "HDFC Bank", "ICICI Bank", "IDBI Bank (Majority owned by LIC)", "IDFC FIRST Bank",
        "India Post Payments Bank (IPPB)", "Indian Bank", "Indian Overseas Bank", "IndusInd Bank",
        "Jammu & Kashmir Bank", "Jana Small Finance Bank", "Jio Payments Bank", "Karnataka Bank",
        "Karur Vysya Bank", "Kerala Grameena Bank", "Kotak Mahindra Bank", "Maharashtra Gramin Bank",
        "Nainital Bank", "North East Small Finance Bank", "Punjab & Sind Bank", "Punjab National Bank (PNB)",
        "RBL Bank", "South Indian Bank", "State Bank of India (SBI)", "Suryoday Small Finance Bank",
        "Tamilnad Mercantile Bank", "UCO Bank", "Ujjivan Small Finance Bank", "Union Bank of India",
        "Unity Small Finance Bank", "Uttar Pradesh Gramin Bank", "Utkarsh Small Finance Bank", "YES Bank"
    ];

    const [formData, setFormData] = useState({
        fullName: '', email: '', address: '', city: '', state: '', pincode: '',
        businessName: '', businessType: '', businessEntity: '', gstin: '',
        accountNumber: '', ifsc: '', bankName: '', branchName: '', accountHolderName: '',
    });

    const [documents, setDocuments] = useState({});
    const [uploadedUrls, setUploadedUrls] = useState({});
    const [processingDocs, setProcessingDocs] = useState([]);
    const [isFetchingBank, setIsFetchingBank] = useState(false);
    // ✅ EMAIL AVAILABILITY CHECK FUNCTION
    const checkEmailAvailability = async (email) => {
        if (!email || !validateEmail(email)) {
            setEmailValidationState({ isChecking: false, isAvailable: null, message: '' });
            return;
        }
        setEmailValidationState(prev => ({ ...prev, isChecking: true }));
        console.log('🔍 Checking email availability for:', email);
        try {
            // ✅ Call API with email data
            const response = await apiVendor.checkEmail({ email: email.trim() });
            console.log('📧 API Response:', response);
            // ✅ Handle success - email is available (doesn't exist)
            if (response.success || (response.data && response.data.available === true)) {
                setEmailValidationState({
                    isChecking: false,
                    isAvailable: true,
                    message: '✓ Email is available'
                });
                console.log('✅ Email is available');
            } 
            // ✅ Handle error - email already exists
            else {
                setEmailValidationState({
                    isChecking: false,
                    isAvailable: false,
                    message: response.message || '✗ Email already registered'
                });
                console.log('❌ Email already registered');
            }
        } catch (error) {
            console.error('❌ Email check error:', error);
            setEmailValidationState({
                isChecking: false,
                isAvailable: false,
                message: error.message || 'Failed to verify email'
            });
        }
    };
    useEffect(() => {
        return () => {
            if (emailCheckTimerRef.current) {
                clearTimeout(emailCheckTimerRef.current);
            }
        };
    }, []);

    useEffect(() => {
        const loadFromStorage = () => {
            try {
                const savedFormData = localStorage.getItem(STORAGE_KEYS.FORM_DATA);
                if (savedFormData) setFormData(JSON.parse(savedFormData));

                const savedStep = localStorage.getItem(STORAGE_KEYS.CURRENT_STEP);
                if (savedStep) setCurrentStep(parseInt(savedStep));

                const savedStatus = localStorage.getItem(STORAGE_KEYS.STATUS);
                if (savedStatus) setStatus(savedStatus);

                const savedDeclaration = localStorage.getItem(STORAGE_KEYS.DECLARATION_CHECKED);
                if (savedDeclaration) setDeclarationChecked(JSON.parse(savedDeclaration));

                const savedDocsMeta = localStorage.getItem(STORAGE_KEYS.DOCUMENTS_META);
                if (savedDocsMeta) {
                    const docsMeta = JSON.parse(savedDocsMeta);
                    Object.entries(docsMeta).forEach(([key, meta]) => {
                        if (meta && meta.localStorageKey) {
                            const docData = localStorage.getItem(meta.localStorageKey);
                            if (docData) {
                                try {
                                    const blobData = JSON.parse(docData);
                                    const blob = new Blob([new Uint8Array(blobData.data)], { type: blobData.type });
                                    const file = new File([blob], blobData.name, { type: blobData.type });
                                    setDocuments(prev => ({ ...prev, [key]: file }));
                                    setUploadedUrls(prev => ({ ...prev, [key]: blobData.preview }));
                                } catch (e) {
                                    console.log(`Could not restore document ${key}`, e);
                                }
                            }
                        }
                    });
                }
                setIsInitialized(true);
            } catch (error) {
                console.error("Error loading from storage:", error);
                setIsInitialized(true);
            }
        };
        loadFromStorage();
    }, []);

    useEffect(() => {
        if (isInitialized) localStorage.setItem(STORAGE_KEYS.FORM_DATA, JSON.stringify(formData));
    }, [formData, isInitialized]);

    useEffect(() => {
        if (isInitialized) localStorage.setItem(STORAGE_KEYS.CURRENT_STEP, currentStep.toString());
    }, [currentStep, isInitialized]);

    useEffect(() => {
        if (isInitialized) localStorage.setItem(STORAGE_KEYS.DECLARATION_CHECKED, JSON.stringify(declarationChecked));
    }, [declarationChecked, isInitialized]);

    useEffect(() => {
        if (isInitialized) localStorage.setItem(STORAGE_KEYS.STATUS, status);
    }, [status, isInitialized]);

    useEffect(() => {
        if (isInitialized && Object.keys(documents).length > 0) {
            const docsMeta = {};
            Object.entries(documents).forEach(([key, file]) => {
                if (file) {
                    docsMeta[key] = {
                        name: file.name, type: file.type, size: file.size,
                        localStorageKey: `doc_${key}_blob`
                    };
                }
            });
            localStorage.setItem(STORAGE_KEYS.DOCUMENTS_META, JSON.stringify(docsMeta));
        }
    }, [documents, isInitialized]);

    useEffect(() => {
        const ifscCode = formData.ifsc?.toUpperCase() || '';
        if (ifscCode.length === 11) {
            const fetchBank = async () => {
                // BUG #24 FIX: Actually call the Razorpay IFSC API — was clearing fields but never fetching
                try {
                    setIsFetchingBank(true);
                    setFormData(prev => ({ ...prev, bankName: 'Fetching...', branchName: '' }));
                    const response = await fetch(`https://ifsc.razorpay.com/${ifscCode}`);
                    if (response.ok) {
                        const data = await response.json();
                        setFormData(prev => ({
                            ...prev,
                            bankName: data.BANK || '',
                            branchName: data.BRANCH || ''
                        }));
                    } else {
                        setFormData(prev => ({ ...prev, bankName: '', branchName: '' }));
                    }
                } catch (err) {
                    setFormData(prev => ({ ...prev, bankName: '', branchName: '' }));
                } finally {
                    setIsFetchingBank(false);
                }
            };
            const timer = setTimeout(fetchBank, 600);
            return () => clearTimeout(timer);
        } else {
            setFormData(prev => ({ ...prev, bankName: '', branchName: '' }));
        }
    }, [formData.ifsc]);

    // BUG #30 FIX: Added 30-second status polling on submission screen — vendor now auto-redirects when admin approves/rejects
    useEffect(() => {
        // Only poll when showing the submitted/under-review screen
        if (status !== 'submitted') return;

        const vendorPhone = mobileNumber || localStorage.getItem("verifiedPhone");
        if (!vendorPhone) return;

        const pollInterval = setInterval(async () => {
            try {
                const result = await apiVendor.getKYCStatus({ phone: vendorPhone });
                if (result?.application_status === 'APPROVED') {
                    clearInterval(pollInterval);
                    navigate('/vendor');
                } else if (result?.application_status === 'REJECTED') {
                    clearInterval(pollInterval);
                    setStatus('rejected');
                    setStatusReason(result.status_reason || '');
                    if (result.status_reason) {
                        localStorage.setItem("vendor_rejection_reason", result.status_reason);
                    }
                } else if (result?.application_status === 'REVERIFICATION_PENDING') {
                    clearInterval(pollInterval);
                    navigate('/vendor/kyc');
                }
            } catch (err) {
                // Silent fail — keep polling
            }
        }, 10000); // Poll every 10 seconds

        return () => clearInterval(pollInterval); // Cleanup on unmount
    }, [status, mobileNumber]);

    const validateCity = (value) => {
        if (!value) return '';
        if (!/^[a-zA-Z\s]*$/.test(value)) return 'City should contain only alphabets and spaces';
        return '';
    };

    const validateState = (value) => {
        if (!value) return '';
        if (!/^[a-zA-Z\s]*$/.test(value)) return 'State should contain only alphabets and spaces';
        return '';
    };

    const validateGSTIN = (value) => {
        if (!value) return '';
        if (value.length !== 15) {
            return `GSTIN must be exactly 15 characters (${value.length}/15)`;
        }
        if (!/^[A-Z0-9]{15}$/.test(value)) {
            return 'GSTIN must contain only letters (A-Z) and numbers (0-9)';
        }
        return '';
    };

    const validateAccountHolderName = (value) => {
        if (!value) return '';
        const trimmed = value.trim();
        if (!/^[a-zA-Z\s]*$/.test(value)) return 'Account holder name should contain only alphabets and spaces';
        if (trimmed.length < 2) return 'Account holder name must be at least 2 characters';
        if (/\s{2,}/.test(value)) return 'Multiple consecutive spaces are not allowed';
        return '';
    };

    const validateIFSC = (value) => {
        if (!value) return '';
        const ifscRegex = /^[A-Z]{4}0[A-Z0-9]{6}$/;
        if (!ifscRegex.test(value)) return 'IFSC must be 11 characters: 4 letters, then 0, then 6 alphanumeric characters (e.g., HDFC0001234)';
        return '';
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        let newValue = value;
        let error = '';

        if (name === 'fullName') {
            if (value === '' || /^[a-zA-Z\s]*$/.test(value)) {
                const trimmed = value.trim();
                newValue = value === '' ? '' : trimmed === '' ? '' : value;
                if (trimmed === '' && value !== '') error = 'Full Name cannot be only spaces';
            } else return;
        } else if (name === 'email') {
            const trimmed = value.trim();
            newValue = value === '' ? '' : trimmed === '' ? '' : value;
            if (emailCheckTimerRef.current) {
                clearTimeout(emailCheckTimerRef.current);
                emailCheckTimerRef.current = null;
            }
            if (!newValue) {
                setEmailValidationState({ isChecking: false, isAvailable: null, message: '' });
            } else {
                if (!validateEmail(newValue)) {
                    setEmailValidationState({ isChecking: false, isAvailable: null, message: '' });
                } else {
                    setEmailValidationState({ isChecking: false, isAvailable: null, message: '' });
                    emailCheckTimerRef.current = setTimeout(() => {
                        console.log('⏱️ Debounce timer fired, checking email:', newValue);
                        checkEmailAvailability(newValue);
                    }, 800);
                }
            }
        } 
        else if (name === 'address') {
            const trimmed = value.trim();
            if (trimmed === '' && value !== '') error = 'Business Address cannot be only spaces';
            newValue = value === '' ? '' : value;
        } else if (name === 'businessName') {
            if (value === '' || /^[a-zA-Z0-9\s]*$/.test(value)) {
                const trimmed = value.trim();
                newValue = value === '' ? '' : trimmed === '' ? '' : value;
                if (trimmed === '' && value !== '') error = 'Business Name cannot be only spaces';
            } else return;
        } else if (name === 'city') {
            if (value === '' || /^[a-zA-Z\s]*$/.test(value)) {
                const trimmed = value.trim();
                newValue = value === '' ? '' : trimmed === '' ? '' : value;
                error = validateCity(value);
                if (trimmed === '' && value !== '') error = 'City cannot be only spaces';
            } else return;
        } else if (name === 'state') {
            if (value === '' || /^[a-zA-Z\s]*$/.test(value)) {
                const trimmed = value.trim();
                newValue = value === '' ? '' : trimmed === '' ? '' : value;
                error = validateState(value);
                if (trimmed === '' && value !== '') error = 'State cannot be only spaces';
            } else return;
        } else if (name === 'accountHolderName') {
            if (value === '' || /^[a-zA-Z\s]*$/.test(value)) {
                const trimmed = value.trim();
                newValue = value === '' ? '' : trimmed === '' ? '' : value;
                error = validateAccountHolderName(value);
            } else return;
        } else if (name === 'gstin') {
            const upperValue = value.toUpperCase();
            if (upperValue === '' || (/^[A-Z0-9]*$/.test(upperValue) && upperValue.length <= 15)) {
                newValue = upperValue;
                error = validateGSTIN(newValue);
            } else return;
        } else if (name === 'ifsc') {
            const upperValue = value.toUpperCase();
            const trimmed = upperValue.trim();
            if (upperValue === '' || (/^[A-Z0-9]*$/.test(upperValue) && upperValue.length <= 11)) {
                newValue = upperValue === '' ? '' : trimmed === '' ? '' : upperValue;
                error = validateIFSC(newValue);
            } else return;
        } else if (name === 'pincode') {
            if (value === '' || (/^\d*$/.test(value) && value.length <= 6)) newValue = value;
            else return;
        } else if (name === 'accountNumber') {
            if (value === '' || (/^\d*$/.test(value) && value.length <= 16)) newValue = value;
            else return;
        }

        setFormData(prev => ({ ...prev, [name]: newValue }));
        setValidationErrors(prev => ({ ...prev, [name]: error }));
    };

    const handleFileChange = async (e, docId) => {
        if (e.target.files && e.target.files[0]) {
            const originalFile = e.target.files[0];
            const isImageOnly = docId === 'business_logo';
            if (!isFileTypeAllowed(originalFile, isImageOnly)) {
                if (isImageOnly) {
                    toast.error("Only JPEG, JPG, PNG and WebP image formats are allowed for logo");
                } else {
                    toast.error("Only JPEG, JPG, PNG, WEBP and PDF formats are allowed");
                }
                e.target.value = '';
                return;
            }
            if (originalFile.size > 5 * 1024 * 1024) {
                toast.error("File size exceeds 5MB limit.");
                e.target.value = '';
                return;
            }

            setProcessingDocs(prev => [...prev, docId]);
            try {
                let fileToUpload = originalFile;
                if (originalFile.type.startsWith('image/')) {
                    fileToUpload = await compressImage(originalFile);
                }
                setDocuments(prev => ({ ...prev, [docId]: fileToUpload }));
                const previewUrl = URL.createObjectURL(fileToUpload);
                setUploadedUrls(prev => ({ ...prev, [docId]: previewUrl }));
                const fileInfo = {
                    filename: fileToUpload.name, originalname: fileToUpload.name, path: previewUrl,
                    size: fileToUpload.size, mimetype: fileToUpload.type, uploaded_at: new Date().toISOString(), verified: false,
                };
                setFormData(prev => ({ ...prev, documents: { ...prev.documents, [docId]: fileInfo } }));
                toast?.success?.("Document selected successfully!");
            } catch (error) {
                console.error("File processing failed", error);
                toast.error("Failed to process file.");
                setDocuments(prev => ({ ...prev, [docId]: null }));
                setUploadedUrls(prev => { const newState = { ...prev }; delete newState[docId]; return newState; });
            } finally {
                setProcessingDocs(prev => prev.filter(id => id !== docId));
            }
        }
    };

    const handleRemoveFile = (e, docId) => {
        e.preventDefault();
        e.stopPropagation();
        try {
            setDocuments(prev => ({ ...prev, [docId]: null }));
            setUploadedUrls(prev => { const newState = { ...prev }; delete newState[docId]; return newState; });
            setFormData(prev => ({ ...prev, documents: { ...prev.documents, [docId]: null } }));
            if (uploadedUrls[docId]) URL.revokeObjectURL(uploadedUrls[docId]);
            localStorage.removeItem(`doc_${docId}_blob`);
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
            { id: 'cancelledCheque', label: 'Cancelled Cheque / Passbook', required: true }
        ];
        switch (entity) {
            case 'Individual/Freelancer': return common;
            case 'Proprietorship Firm': return [...common, { id: 'shopEstablishment', label: 'Shop & Est. License', required: true }];
            case 'Partnership Firm': return [...common, { id: 'shopEstablishment', label: 'Shop License', required: true }];
            case 'Private Limited Company':
            case 'LLP': return [...common, { id: 'insurancePolicy', label: 'Cert. of Incorporation', required: true }, { id: 'experienceCertificate', label: 'Board Resolution (Optional)', required: false }];
            default: return common;
        }
    };

    const validateStep = (step) => {
        switch (step) {
            case 1:
                if (!formData.fullName.trim() || !formData.email.trim() || !formData.businessEntity) {
                    toast.error("Please fill in all mandatory fields (Name, Email, Business Entity)");
                    return false;
                }
                if (!validateEmail(formData.email.trim())) { 
                    toast.error("Please enter a valid email address"); 
                    return false; 
                }
                // ✅ CHECK EMAIL AVAILABILITY
                if (emailValidationState.isAvailable === false) {
                    toast.error("This email is already registered. Please use a different email.");
                    return false;
                }
                if (emailValidationState.isChecking) {
                    toast.error("Please wait while we verify your email...");
                    return false;
                }
                if (!formData.address.trim()) { toast.error("Business Address is required"); return false; }
                if (!formData.businessType) { toast.error("Business Type is required"); return false; }
                if (!formData.businessName.trim()) { toast.error("Business name is required"); return false; }
                if (!formData.city.trim() || validationErrors.city) { toast.error("Please enter a valid city name (alphabets only)"); return false; }
                if (!formData.state.trim() || validationErrors.state) { toast.error("Please enter a valid state name (alphabets only)"); return false; }
                if (!formData.pincode || formData.pincode.length !== 6) { toast.error("Please enter a valid 6-digit pincode"); return false; }
                if (formData.gstin && formData.gstin.length > 0) {
                    const gstinError = validateGSTIN(formData.gstin);
                    if (gstinError) { toast.error(gstinError); return false; }
                }
                return true;
            case 2:
                if (!documents.businessLicense) { toast.error("Labour License is required"); return false; }
                if (!documents.business_logo) { toast.error("Business Logo is required"); return false; }
                if (!documents.panCard) { toast.error("PAN Card is required"); return false; }
                if (!documents.idProof) { toast.error("ID Proof is required"); return false; }
                if (!documents.cancelledCheque) { toast.error("Cancelled Cheque / Passbook is required"); return false; }
                const entity = formData.businessEntity;
                if ((entity === 'Proprietorship Firm' || entity === 'Partnership Firm') && !documents.shopEstablishment) {
                    toast.error("Shop & Establishment License is required"); return false;
                }
                if ((entity === 'Private Limited Company' || entity === 'LLP') && !documents.insurancePolicy) {
                    toast.error("Certificate of Incorporation is required"); return false;
                }
                return true;
            case 3:
                if (!formData.accountNumber.trim() || !formData.ifsc.trim() || !formData.accountHolderName.trim() || !formData.bankName.trim()) {
                    toast.error("Please fill in all bank details"); return false;
                }
                if (validationErrors.accountHolderName) { toast.error(validationErrors.accountHolderName); return false; }
                if (formData.accountNumber.length > 16) { toast.error("Account number cannot exceed 16 digits"); return false; }
                if (formData.ifsc.length !== 11 || validationErrors.ifsc) { toast.error("Please enter a valid 11-character IFSC code"); return false; }
                if (!formData.bankName.trim()) { toast.error("Please select a bank"); return false; }
                return true;
            case 4:
                if (!declarationChecked) { toast.error("Please accept the declaration to proceed."); return false; }
                return true;
            default:
                return true;
        }
    };

    const handleNext = async () => {
        if (!validateStep(currentStep)) return;
        if (currentStep < 4) {
            setCurrentStep(prev => prev + 1);
            return;
        }
        setIsLoading(true);
        try {
            const personalData = {
                fullName: formData.fullName.trim(), email: formData.email.trim(),
                mobile: localStorage.getItem("verifiedPhone") || mobileNumber || "",
                address: formData.address.trim(), city: formData.city.trim(), state: formData.state.trim(), pincode: formData.pincode,
            };
            const businessData = {
                businessName: formData.businessName.trim(), businessType: formData.businessType,
                businessEntity: formData.businessEntity, buisnessAddress: formData.address.trim(), gstin: formData.gstin.trim(),
            };

            const bankData = {
                accountHolderName: formData.accountHolderName.trim(),
                bankName: formData.bankName.trim(),
                ifscCode: formData.ifsc.trim(),
                accountNumber: formData.accountNumber,
                confirmAccountNumber: formData.accountNumber,
            };

            const formDataUpload = new FormData();
            Object.entries(documents).forEach(([field, file]) => {
                if (file && file instanceof File) {
                    formDataUpload.append(field, file);
                }
            });

            // ========== API CALL 1: Save Personal & Business Step ==========
            console.log('📝 Calling savePersonalBusinessStep...');
            const response1 = await apiVendor.savePersonalBusinessStep({
                personal: personalData,
                business: businessData,
                bankData: bankData
            });

            if (!response1.success) {
                throw new Error(response1.message || 'Failed to save personal and business data');
            }
            console.log('✅ Personal & Business data saved successfully');
            toast.success('Personal and business data saved');

            // BUG FIX: Changed from testDocumentsStep to saveDocumentsStep — was calling unauthenticated test endpoint
            console.log('📤 Calling saveDocumentsStep...');
            const response2 = await apiVendor.saveDocumentsStep(formDataUpload);

            if (!response2.success) {
                throw new Error(response2.message || 'Failed to upload documents');
            }
            console.log('✅ Documents uploaded successfully');
            toast.success('Documents uploaded successfully');

            // ========== API CALL 3: Submit KYC ==========
            console.log('🔐 Calling submitKYC...');
            const response3 = await apiVendor.submitKYC(localStorage.getItem("verifiedPhone") || personalData.mobile);
            if (!response3.success) { throw new Error(response3.message || 'Failed to submit KYC'); }
            toast.success('Application submitted successfully!');
            setStatus('submitted');
            Object.values(STORAGE_KEYS).forEach(key => localStorage.removeItem(key));
        } catch (error) {
            console.error('❌ Submission failed:', error);
            toast.error(error.message || 'Submission failed. Please try again.');
        } finally {
            setIsLoading(false);
        }
    };

    const renderUploadField = (id, label, required = false) => {
        const file = documents[id];
        const isImage = file?.type.startsWith('image/');
        const isProcessing = processingDocs.includes(id);
        const isBusinessLogo = id === 'business_logo';
        const acceptFormats = isBusinessLogo ? ".jpg,.jpeg,.png,.webp" : ".jpg,.jpeg,.png,.webp,.pdf";
        const supportedFormats = isBusinessLogo ? "JPEG, JPG, PNG, WebP" : "JPEG, JPG, PNG, WebP, PDF";

        return (
            <div key={id} className={`relative border-2 rounded-xl p-6 text-center transition-all group hover:bg-slate-50 overflow-hidden ${file ? 'border-dashed border-green-500 bg-white' : 'border-dashed border-slate-300 bg-slate-50/50'}`}>
                {isProcessing && (
                    <div className="flex flex-col items-center justify-center py-4">
                        <Loader2 className="animate-spin text-green-600 mb-2" size={32} />
                        <p className="text-sm font-medium text-green-700">Uploading...</p>
                    </div>
                )}

                {!isProcessing && file && (
                    <>
                        <button type="button" onClick={(e) => handleRemoveFile(e, id)} className="absolute top-2 right-2 p-1.5 bg-white text-slate-400 hover:text-red-500 rounded-full shadow-sm border border-slate-200 hover:bg-red-50 transition-colors z-30 opacity-100" title="Remove file">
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
                                <div className="text-xs text-slate-500 mb-3 font-medium">{(file.size / 1024).toFixed(1)} KB</div>
                                <p className="text-xs text-green-600 font-bold uppercase tracking-wide">Click to Change</p>
                            </div>
                        </div>
                    </>
                )}

                {!isProcessing && !file && (
                    <div className="relative z-10 pointer-events-none">
                        <div className="w-12 h-12 bg-white border border-slate-200 shadow-sm rounded-full flex items-center justify-center mx-auto mb-3 text-slate-400 group-hover:border-green-300 group-hover:text-green-600 transition-colors">
                            <UploadCloud size={24} />
                        </div>
                        <h4 className="font-semibold text-slate-700 mb-1 text-sm">{label} {required && <span className="text-red-500">*</span>}</h4>
                        <p className="text-xs text-slate-400">Click to upload or drag & drop</p>
                        <p className="text-xs text-slate-400 mt-2">Supported: {supportedFormats} (Max 5MB)</p>
                    </div>
                )}

                <input type="file" accept={acceptFormats} onChange={(e) => handleFileChange(e, id)} onClick={(e) => { e.target.value = ''; }} disabled={isProcessing} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-20 disabled:cursor-not-allowed" />
            </div>
        );
    };

    const getDocLabel = (key) => {
        const labels = {
            businessLicense: 'Labour License', business_logo: 'Business Logo', msmeCertificate: 'MSME Certificate',
            gstinCertificate: 'GSTIN Certificate', panCard: 'PAN Card', idProof: 'ID Proof', cancelledCheque: 'Cancelled Cheque / Passbook',
            shopEstablishment: 'Shop License', insurancePolicy: 'Incorporation Cert', experienceCertificate: 'Board Resolution'
        };
        return labels[key] || key;
    };

    const filteredBanks = banks.filter(bank => bank.toLowerCase().includes(bankSearchTerm.toLowerCase()));

    if (!isInitialized) {
        return (
            <div className="max-w-4xl mx-auto my-12 px-4 flex items-center justify-center h-96">
                <div className="text-center">
                    <Loader2 className="animate-spin text-green-600 mx-auto mb-4" size={40} />
                    <p className="text-slate-600 font-medium">Loading your application...</p>
                </div>
            </div>
        );
    }

    if (status === 'rejected') {
        return (
            <div className="max-w-2xl mx-auto my-12 bg-white rounded-2xl shadow-xl p-8 md:p-12 text-center border-t-8 border-red-500">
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
                        {/* BUG #22 FIX: Replaced hardcoded rejection text with real status_reason from backend */}
                        {statusReason || "Please contact support for the specific reason."}
                    </p>
                </div>
                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                    <button onClick={() => { setStatus('onboarding'); setCurrentStep(1); window.scrollTo({ top: 0, behavior: 'smooth' }); }} className="px-8 py-3 bg-slate-900 text-white rounded-lg font-semibold hover:bg-slate-800 flex items-center justify-center gap-2">
                        <RefreshCw size={18} /> Re-apply
                    </button>
                </div>
            </div>
        );
    }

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
                    </ul>
                </div>
                <button
                    onClick={() => { setStatus('onboarding'); setCurrentStep(2); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                    className="w-full sm:w-auto px-10 py-3 bg-orange-500 text-white rounded-lg font-bold hover:bg-orange-600 shadow-lg shadow-orange-200 transition-colors flex items-center justify-center gap-2 mx-auto"
                >
                    Update Application <ArrowRight size={18} />
                </button>
            </div>
        );
    }

    if (status === 'approved') {
        return (
            <div className="max-w-2xl mx-auto my-12 bg-white rounded-2xl shadow-xl p-12 text-center border-t-8 border-green-500 animate-in zoom-in duration-300 relative overflow-hidden">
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
                    </p>
                    <button
                        onClick={() => window.location.reload()}
                        className="px-10 py-4 bg-green-600 text-white rounded-xl font-bold text-lg hover:bg-green-700 shadow-xl shadow-green-200 transition-all transform hover:-translate-y-1 flex items-center justify-center gap-3 mx-auto"
                    >
                        <LayoutDashboard size={24} />
                        Enter Dashboard
                    </button>
                </div>
            </div>
        );
    }

    if (status === 'submitted') {
        return (
            <div className="max-w-2xl mx-auto my-12 bg-white rounded-2xl shadow-xl p-12 text-center border-t-8 border-green-500">
                <div className="w-24 h-24 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-6">
                    <ShieldCheck size={48} strokeWidth={3} />
                </div>
                <h2 className="text-3xl font-bold text-slate-900 mb-2">Application Under Review</h2>
                <p className="text-slate-500 mb-6 font-medium">Reference ID: {vendor?.vendor?.id || Math.floor(Math.random() * 10000)}</p>
                <div className="bg-slate-50 rounded-xl p-6 mb-8 text-left">
                    <h4 className="font-semibold text-slate-900 mb-2">What happens next?</h4>
                    <ul className="space-y-3 text-sm text-slate-600">
                        <li className="flex gap-2"><Check size={16} className="text-green-500 mt-0.5" />Our team will verify your documents within 24-48 hours.</li>
                        <li className="flex gap-2"><Check size={16} className="text-green-500 mt-0.5" />You will receive an SMS and Email once approved.</li>
                        <li className="flex gap-2"><Check size={16} className="text-green-500 mt-0.5" />Dashboard access will be unlocked immediately after approval.</li>
                    </ul>
                </div>
                {false && (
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
                )}
            </div>
        );
    }

    const renderStepContent = () => {
        switch (currentStep) {
            case 1:
                return (
                    <div className="space-y-8">
                        <div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">Full Name <span className="text-red-500">*</span></label>
                                    <input type="text" name="fullName" value={formData.fullName} onChange={handleInputChange} className="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-green-500 outline-none" placeholder="John Doe" />
                                    <p className="text-xs text-slate-500 mt-1">Only letters allowed</p>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">Mobile Number</label>
                                    <input type="text" readOnly placeholder="Mobile Number" value={mobileNumber} className="w-full p-3 border border-slate-300 text-slate-500 rounded-lg bg-slate-50" />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">
                                        Email Address <span className="text-red-500">*</span>
                                    </label>
                                    <div className="relative">
                                        <input type="email" 
                                            name="email" 
                                            value={formData.email} 
                                            onChange={handleInputChange}
                                            className={`w-full p-3 border rounded-lg focus:ring-2 focus:ring-green-500 outline-none pr-10 transition-all ${
                                                emailValidationState.isAvailable === true 
                                                    ? 'border-green-500 bg-green-50' 
                                                    : emailValidationState.isAvailable === false 
                                                    ? 'border-red-500 bg-red-50' 
                                                    : 'border-slate-300'
                                            }`}
                                            placeholder="john@example.com"
                                            disabled={emailValidationState.isChecking}
                                        />
                                        
                                        <div className="absolute right-3 top-3.5">
                                            {emailValidationState.isChecking ? (
                                                <div className="animate-spin">
                                                    <Loader2 size={18} className="text-blue-500" />
                                                </div>
                                            ) : emailValidationState.isAvailable === true ? (
                                                <Check size={18} className="text-green-500" strokeWidth={3} />
                                            ) : emailValidationState.isAvailable === false ? (
                                                <XCircle size={18} className="text-red-500" />
                                            ) : null}
                                        </div>
                                    </div>

                                    {emailValidationState.message && (
                                        <p className={`text-xs mt-2 font-semibold flex items-center gap-1 ${
                                            emailValidationState.isAvailable === true 
                                                ? 'text-green-600' 
                                                : 'text-red-600'
                                        }`}>
                                            {emailValidationState.isChecking ? (
                                                <>
                                                    <Loader2 size={12} className="animate-spin" />
                                                    Verifying email...
                                                </>
                                            ) : (
                                                emailValidationState.message
                                            )}
                                        </p>
                                    )}
                                    
                                    <p className="text-xs text-slate-500 mt-1">Valid email format required</p>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">Business Address <span className="text-red-500">*</span></label>
                                    <input type="text" name="address" value={formData.address} onChange={handleInputChange} className="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-green-500 outline-none" placeholder="Business Address" />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">City <span className="text-red-500">*</span></label>
                                    <input type="text" name="city" value={formData.city} onChange={handleInputChange} className={`w-full p-3 border rounded-lg focus:ring-2 focus:ring-green-500 outline-none ${validationErrors.city ? 'border-red-500' : 'border-slate-300'}`} placeholder="City Name" />
                                    {validationErrors.city && <p className="text-xs text-red-500 mt-1">{validationErrors.city}</p>}
                                    <p className="text-xs text-slate-500 mt-1">Only letters and spaces allowed</p>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">State <span className="text-red-500">*</span></label>
                                    <input type="text" name="state" value={formData.state} onChange={handleInputChange} className={`w-full p-3 border rounded-lg focus:ring-2 focus:ring-green-500 outline-none ${validationErrors.state ? 'border-red-500' : 'border-slate-300'}`} placeholder="State Name" />
                                    {validationErrors.state && <p className="text-xs text-red-500 mt-1">{validationErrors.state}</p>}
                                    <p className="text-xs text-slate-500 mt-1">Only letters and spaces allowed</p>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">Pincode <span className="text-red-500">*</span></label>
                                    <input type="text" name="pincode" value={formData.pincode} onChange={handleInputChange} className="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-green-500 outline-none" placeholder="123456" maxLength={6} />
                                    <p className="text-xs text-slate-500 mt-1">6-digit pincode required</p>
                                </div>
                            </div>
                        </div>

                        <div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">Business Name <span className="text-red-500">*</span></label>
                                    <input type="text" name="businessName" value={formData.businessName} onChange={handleInputChange} className="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-green-500 outline-none" placeholder="Summit Treks" />
                                    <p className="text-xs text-slate-500 mt-1">No special characters allowed</p>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">Business Type <span className="text-red-500">*</span></label>
                                    <select name="businessType" value={formData.businessType} onChange={handleInputChange} className="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-green-500 outline-none">
                                        <option value="">Select Type</option>
                                        <option value="Adventure Company">Adventure Company</option>
                                        <option value="Travel Agency">Travel Agency</option>
                                        <option value="Tour Operator">Tour Operator</option>
                                        <option value="Individual Guide">Individual Guide</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">Business Entity <span className="text-red-500">*</span></label>
                                    <select name="businessEntity" value={formData.businessEntity} onChange={handleInputChange} className="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-green-500 outline-none">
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
                                    <input type="text" name="gstin" value={formData.gstin} onChange={handleInputChange} className={`w-full p-3 border rounded-lg focus:ring-2 focus:ring-green-500 outline-none ${validationErrors.gstin ? 'border-red-500' : 'border-slate-300'}`} placeholder="22AAAAA0000A1Z5" />
                                    {validationErrors.gstin && <p className="text-xs text-red-500 mt-1">{validationErrors.gstin}</p>}
                                </div>
                            </div>
                        </div>
                    </div>
                );
            case 2:
                return (
                    <div className="space-y-6">
                        <div className="bg-blue-50 border border-blue-100 rounded-lg p-4 flex items-start gap-3">
                            <AlertCircle className="text-blue-600 flex-shrink-0 mt-0.5" size={20} />
                            <p className="text-sm text-blue-700">Please upload valid image or document files. Business logo requires image formats only. Max 5MB per file.</p>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {renderUploadField('businessLicense', 'Labour License', true)}
                            {renderUploadField('business_logo', 'Business Logo', true)}
                            {getRequiredDocs(formData.businessEntity).map((doc) => renderUploadField(doc.id, doc.label, doc.required))}
                            {renderUploadField('msmeCertificate', 'MSME Certificate (Optional)', false)}
                            {renderUploadField('gstinCertificate', 'GSTIN Certificate (Optional)', false)}
                        </div>
                    </div>
                );
            case 3:
                return (
                    <div className="space-y-8">
                        <div>
                            <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-6 border-b border-slate-100 pb-2">Bank Account Details</h3>
                            <div className="space-y-6 max-w-2xl">
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">Account Holder Name <span className="text-red-500">*</span></label>
                                    <div className="relative">
                                        <input type="text" name="accountHolderName" value={formData.accountHolderName} onChange={handleInputChange} className={`w-full pl-10 pr-4 py-3 border rounded-lg focus:ring-2 focus:ring-green-500 outline-none ${validationErrors.accountHolderName ? 'border-red-500' : 'border-slate-300'}`} placeholder="Name as per Bank Records" />
                                        <User className="absolute left-3 top-3.5 text-slate-400" size={18} />
                                    </div>
                                    {validationErrors.accountHolderName && <p className="text-xs text-red-500 mt-1">{validationErrors.accountHolderName}</p>}
                                    <p className="text-xs text-slate-500 mt-1">Only letters and single spaces allowed</p>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">Account Number <span className="text-red-500">*</span></label>
                                    <div className="relative">
                                        <input type={showAccountNumber ? "text" : "password"} name="accountNumber" value={formData.accountNumber} onChange={handleInputChange} className="w-full pl-10 pr-12 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-green-500 outline-none font-mono tracking-widest" placeholder="000000000000" maxLength={16} />
                                        <Landmark className="absolute left-3 top-3.5 text-slate-400" size={18} />
                                        <button type="button" onClick={() => setShowAccountNumber(!showAccountNumber)} className="absolute right-3 top-3.5 text-slate-400 hover:text-slate-600">
                                            {showAccountNumber ? <EyeOff size={18} /> : <Eye size={18} />}
                                        </button>
                                    </div>
                                    <p className="text-xs text-slate-500 mt-1">Numbers only, maximum 16 digits</p>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 mb-1">IFSC Code <span className="text-red-500">*</span></label>
                                        <input type="text" name="ifsc" value={formData.ifsc} onChange={handleInputChange} className={`w-full p-3 border rounded-lg focus:ring-2 focus:ring-green-500 outline-none uppercase ${validationErrors.ifsc ? 'border-red-500' : 'border-slate-300'}`} placeholder="HDFC0001234" maxLength={11} />
                                        {validationErrors.ifsc && <p className="text-xs text-red-500 mt-1">{validationErrors.ifsc}</p>}
                                        <p className="text-xs text-slate-500 mt-1">Format: 4 letters + 0 + 6 alphanumeric (e.g., HDFC0001234)</p>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 mb-1">Bank Name <span className="text-red-500">*</span></label>
                                        <div className="relative">
                                            <button type="button" onClick={() => setBankSearchOpen(!bankSearchOpen)} className="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-green-500 outline-none text-left flex items-center justify-between bg-white hover:bg-slate-50">
                                                <span className={formData.bankName ? 'text-slate-900' : 'text-slate-500'}>{formData.bankName || 'Select Bank'}</span>
                                                <ChevronRight size={18} className="text-slate-400" />
                                            </button>
                                            {bankSearchOpen && (
                                                <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-slate-300 rounded-lg shadow-lg z-10 max-h-64 overflow-hidden flex flex-col">
                                                    <div className="p-2 border-b border-slate-200">
                                                        <div className="relative">
                                                            <Search size={16} className="absolute left-3 top-2.5 text-slate-400" />
                                                            <input type="text" placeholder="Search bank..." value={bankSearchTerm} onChange={(e) => setBankSearchTerm(e.target.value)} className="w-full pl-9 pr-3 py-2 border border-slate-300 rounded-md outline-none focus:ring-2 focus:ring-green-500 text-sm" autoFocus />
                                                        </div>
                                                    </div>
                                                    <div className="overflow-y-auto">
                                                        {filteredBanks.length > 0 ? filteredBanks.map((bank) => (
                                                            <button key={bank} type="button" onClick={() => { setFormData(prev => ({ ...prev, bankName: bank })); setBankSearchOpen(false); setBankSearchTerm(''); }} className="w-full text-left px-4 py-2 hover:bg-green-50 text-sm text-slate-700 border-b border-slate-100 last:border-0 transition-colors">
                                                                {bank}
                                                            </button>
                                                        )) : (
                                                            <div className="px-4 py-6 text-center text-sm text-slate-500">No banks found</div>
                                                        )}
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                );
            case 4:
                return (
                    <div className="space-y-6">
                        <div className="bg-blue-50 border border-blue-100 rounded-lg p-4 flex items-start gap-3">
                            <FileCheck className="text-blue-600 flex-shrink-0 mt-0.5" size={20} />
                            <p className="text-sm text-blue-700">Please review your details carefully. You can edit any section before final submission.</p>
                        </div>

                        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
                            <div className="px-6 py-3 bg-slate-50 border-b border-slate-200 flex justify-between items-center">
                                <h4 className="font-semibold text-slate-700 text-sm flex items-center gap-2"><User size={16} /> Personal Details</h4>
                                <button onClick={() => setCurrentStep(1)} className="text-green-600 hover:text-green-700 text-xs font-bold flex items-center gap-1">
                                    <Edit2 size={12} /> EDIT
                                </button>
                            </div>
                            <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-y-4 gap-x-8 text-sm">
                                <div>
                                    <span className="block text-slate-400 text-xs uppercase tracking-wider mb-1">Full Name</span>
                                    <span className="font-medium text-slate-800">{formData.fullName || '-'}</span>
                                </div>
                                <div>
                                    <span className="block text-slate-400 text-xs uppercase tracking-wider mb-1">Mobile Number</span>
                                    <span className="font-medium text-slate-800">{mobileNumber || '-'}</span>
                                </div>
                                <div>
                                    <span className="block text-slate-400 text-xs uppercase tracking-wider mb-1">Email Address</span>
                                    <span className="font-medium text-slate-800">{formData.email || '-'}</span>
                                </div>
                                <div>
                                    <span className="block text-slate-400 text-xs uppercase tracking-wider mb-1">Business Address</span>
                                    <span className="font-medium text-slate-800">{formData.address || '-'}</span>
                                </div>
                                <div>
                                    <span className="block text-slate-400 text-xs uppercase tracking-wider mb-1">City</span>
                                    <span className="font-medium text-slate-800">{formData.city || '-'}</span>
                                </div>
                                <div>
                                    <span className="block text-slate-400 text-xs uppercase tracking-wider mb-1">State</span>
                                    <span className="font-medium text-slate-800">{formData.state || '-'}</span>
                                </div>
                                <div>
                                    <span className="block text-slate-400 text-xs uppercase tracking-wider mb-1">Pincode</span>
                                    <span className="font-medium text-slate-800">{formData.pincode || '-'}</span>
                                </div>
                            </div>
                        </div>

                        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
                            <div className="px-6 py-3 bg-slate-50 border-b border-slate-200 flex justify-between items-center">
                                <h4 className="font-semibold text-slate-700 text-sm flex items-center gap-2"><Building2 size={16} /> Business Details</h4>
                                <button onClick={() => setCurrentStep(1)} className="text-green-600 hover:text-green-700 text-xs font-bold flex items-center gap-1">
                                    <Edit2 size={12} /> EDIT
                                </button>
                            </div>
                            <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-y-4 gap-x-8 text-sm">
                                <div>
                                    <span className="block text-slate-400 text-xs uppercase tracking-wider mb-1">Business Name</span>
                                    <span className="font-medium text-slate-800">{formData.businessName || '-'}</span>
                                </div>
                                <div>
                                    <span className="block text-slate-400 text-xs uppercase tracking-wider mb-1">Business Type</span>
                                    <span className="font-medium text-slate-800">{formData.businessType || '-'}</span>
                                </div>
                                <div>
                                    <span className="block text-slate-400 text-xs uppercase tracking-wider mb-1">Business Entity</span>
                                    <span className="font-medium text-slate-800">{formData.businessEntity || '-'}</span>
                                </div>
                                <div>
                                    <span className="block text-slate-400 text-xs uppercase tracking-wider mb-1">GSTIN</span>
                                    <span className="font-medium text-slate-800">{formData.gstin || <span className="text-slate-400 italic">Not provided</span>}</span>
                                </div>
                            </div>
                        </div>

                        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
                            <div className="px-6 py-3 bg-slate-50 border-b border-slate-200 flex justify-between items-center">
                                <h4 className="font-semibold text-slate-700 text-sm flex items-center gap-2"><Landmark size={16} /> Bank Details</h4>
                                <button onClick={() => setCurrentStep(3)} className="text-green-600 hover:text-green-700 text-xs font-bold flex items-center gap-1">
                                    <Edit2 size={12} /> EDIT
                                </button>
                            </div>
                            <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-y-4 gap-x-8 text-sm">
                                <div>
                                    <span className="block text-slate-400 text-xs uppercase tracking-wider mb-1">Account Holder Name</span>
                                    <span className="font-medium text-slate-800">{formData.accountHolderName || '-'}</span>
                                </div>
                                <div>
                                    <span className="block text-slate-400 text-xs uppercase tracking-wider mb-1">Bank Name</span>
                                    <span className="font-medium text-slate-800">{formData.bankName || '-'}</span>
                                </div>
                                <div>
                                    <span className="block text-slate-400 text-xs uppercase tracking-wider mb-1">Account Number</span>
                                    <span className="font-medium text-slate-800 tracking-widest">
                                    {'•'.repeat(Math.max(0, formData.accountNumber.length - 4))}{formData.accountNumber.slice(-4) || '-'}
                                    </span>
                                </div>
                                <div>
                                    <span className="block text-slate-400 text-xs uppercase tracking-wider mb-1">IFSC Code</span>
                                    <span className="font-medium text-slate-800">{formData.ifsc || '-'}</span>
                                </div>
                                <div>
                                    <span className="block text-slate-400 text-xs uppercase tracking-wider mb-1">Branch Name</span>
                                    <span className="font-medium text-slate-800">{formData.branchName || <span className="text-slate-400 italic">Auto-fetched via IFSC</span>}</span>
                                </div>
                            </div>
                        </div>

                        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
                            <div className="px-6 py-3 bg-slate-50 border-b border-slate-200 flex justify-between items-center">
                                <h4 className="font-semibold text-slate-700 text-sm flex items-center gap-2"><FileText size={16} /> Uploaded Documents</h4>
                                <button onClick={() => setCurrentStep(2)} className="text-green-600 hover:text-green-700 text-xs font-bold flex items-center gap-1">
                                    <Edit2 size={12} /> EDIT
                                </button>
                            </div>
                            <div className="p-6">
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                    {Object.entries(documents).map(([key, file]) => {
                                        if (!file) return null;
                                        return (
                                            <div key={key} className="flex items-center gap-3 p-3 border border-slate-200 rounded-lg bg-slate-50/50 hover:bg-slate-50 transition-colors">
                                                <div className="w-10 h-10 bg-white rounded-lg border border-slate-200 flex items-center justify-center text-green-600 shadow-sm shrink-0">
                                                    {file.type.startsWith('image/') ? <ImageIcon size={20} /> : <FileText size={20} />}
                                                </div>
                                                <div className="min-w-0 flex-1">
                                                    <p className="font-semibold text-sm text-slate-700 truncate">{getDocLabel(key)}</p>
                                                    <p className="text-xs text-slate-400 truncate">{file.name}</p>
                                                    <p className="text-xs text-slate-400">{(file.size / 1024).toFixed(1)} KB</p>
                                                </div>
                                                <div className="text-green-500 shrink-0"><Check size={16} /></div>
                                            </div>
                                        );
                                    })}
                                    {Object.values(documents).every(f => !f) && (
                                        <div className="col-span-full text-center py-4 text-slate-400 text-sm italic">No documents uploaded yet.</div>
                                    )}
                                </div>
                            </div>
                        </div>

                        <div className="bg-slate-50 p-4 rounded-lg border border-slate-200">
                            <label className="flex items-start gap-3 cursor-pointer">
                                <input type="checkbox" className="mt-1 w-4 h-4 text-green-600 rounded border-slate-300 focus:ring-green-500" checked={declarationChecked} onChange={(e) => setDeclarationChecked(e.target.checked)} />
                                <span className="text-sm text-slate-600 leading-relaxed">I hereby declare that the information provided above is true and accurate. I understand that providing false information may lead to the rejection of my application. I agree to the <a href="#" className="text-green-600 underline">Terms and Conditions</a>.</span>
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
                </div>

                <div className="p-6 md:p-8 min-h-[400px]">
                    {renderStepContent()}
                </div>

                <div className="bg-slate-50 px-6 py-5 border-t border-slate-200 flex justify-between items-center">
                    {currentStep > 1 ? (
                        <button onClick={() => setCurrentStep(prev => prev - 1)} className="px-5 py-2.5 text-slate-600 font-semibold hover:bg-white hover:shadow-sm rounded-lg flex items-center gap-2">
                            <ChevronLeft size={18} /> Back
                        </button>
                    ) : (<div></div>)}

                    <button onClick={handleNext} disabled={isLoading} className="px-8 py-3 bg-slate-900 text-white font-bold rounded-lg hover:bg-slate-800 disabled:bg-slate-700 shadow-lg flex items-center gap-2">
                        {isLoading ? (<><Loader2 className="animate-spin" size={18} /> Processing...</>) : (<>{currentStep === 4 ? 'Submit Application' : 'Next Step'} <ChevronRight size={18} /></>)}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default OnboardingWizard;  
