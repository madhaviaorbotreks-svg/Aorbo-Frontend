import React, { useState, useEffect, useRef } from 'react';
import { X, Sparkles, RefreshCw, Check, AlertCircle, Plus, Trash2, Calendar, Clock, Users, MapPin, Copy, ExternalLink, CreditCard, Landmark, DollarSign, Percent, BarChart, Briefcase } from 'lucide-react';
import { Coupon, CouponScope, Vendor, SocialPlatform, SocialProfile, DiscountModeConfig, CommissionSlab, DEFAULT_COUPON_STYLING } from '../../../Type/CouponTypes';
import { generateCouponDescription } from '../../../lib/geminiService';
import VendorSelectionModal from './VendorSelectionModal';
import ConfirmationModal from './ConfirmationModal';
import { CouponCustomization } from './CouponCustomization';
import { CouponPreview } from './CouponPreview';
import { DEFAULT_COUPON_CONFIG } from './constants';

// DEFAULT_COUPON_CONFIG is now imported from ./constants

interface CouponModalProps {
  isOpen: boolean;
  onClose: () => void;
  scope: CouponScope;
  couponToEdit?: Coupon;
  onSave: (coupon: any) => void;
  isFromRequest?: boolean; 
  requestDetails?: { vendorId: string, vendorName: string, trekId?: string, trekName?: string };
  availableModes: DiscountModeConfig[];
  allVendors: Vendor[];
}

const CouponModal: React.FC<CouponModalProps> = ({ isOpen, onClose, scope, couponToEdit, onSave, isFromRequest, requestDetails, availableModes, allVendors }) => {
  const [loadingAi, setLoadingAi] = useState(false);
  const [showVendorSelector, setShowVendorSelector] = useState(false);
  const [copied, setCopied] = useState(false);
  
  // Validation State
  const [errors, setErrors] = useState<Record<string, boolean>>({});
  
  // Influencer validation errors
  const [influencerErrors, setInfluencerErrors] = useState({
    name: '',
    mobile: '',
    email: ''
  });
  
  // Refs for auto-focusing
  const fieldRefs = useRef<Record<string, HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement | null>>({});
  
  // Internal Confirmation State
  const [showConfirm, setShowConfirm] = useState(false);

  const [formData, setFormData] = useState<Partial<Coupon>>({
    code: '',
    description: '',
    scope: scope,
    mode: 'PERCENTAGE',
    validFrom: '',
    validTill: '',
    targetCondition: 'NONE',
    totalUsageLimit: '' as any,
    userLimit: 1, 
    autoApply: false,
    config: {
      ...DEFAULT_COUPON_CONFIG,
      styling: DEFAULT_COUPON_STYLING
    }
  });

  const [noExpiry, setNoExpiry] = useState(true);
  const [selectedVendors, setSelectedVendors] = useState<Vendor[]>([]);
  const [socials, setSocials] = useState<SocialProfile[]>([]);
  const [activePlatform, setActivePlatform] = useState<SocialPlatform>('INSTAGRAM');
  const [tempHandle, setTempHandle] = useState('');
  
  // Influencer Payment Details State
  const [bankDetails, setBankDetails] = useState({
      bankName: '',
      accountHolder: '',
      accountNumber: '',
      confirmAccountNumber: '',
      ifsc: ''
  });
  const [upiId, setUpiId] = useState('');

  // Influencer Commission State
  const [commissionSlabs, setCommissionSlabs] = useState<CommissionSlab[]>([]);

  useEffect(() => {
    if (couponToEdit) {
      // Type assertion for legacy database fields that may not be in type definition
      const couponData = couponToEdit as any;
      
      // Normalize field names — API returns snake_case, modal uses camelCase
      const validFrom = couponToEdit.validFrom || couponToEdit.valid_from || '';
      const validTill = couponToEdit.validTill || couponToEdit.valid_until || '';
      const totalUsageLimit = couponToEdit.totalUsageLimit ?? couponData.max_uses ?? '';
      const discountValue = couponToEdit.config?.discountValue ?? couponData.discount_value ?? '';

      setFormData({
          ...formData,
          ...couponToEdit,
          // Map snake_case DB fields to camelCase modal fields
          mode: couponToEdit.mode || couponData.discount_type || 'PERCENTAGE',
          validFrom: validFrom ? String(validFrom).slice(0, 16) : '',
          validTill: validTill ? String(validTill).slice(0, 16) : '',
          totalUsageLimit: totalUsageLimit as any,
          targetCondition: couponToEdit.targetCondition || 'NONE',
          autoApply: !!couponToEdit.autoApply,
          config: {
            ...DEFAULT_COUPON_CONFIG,
            ...couponToEdit.config,
            discountValue: (discountValue ?? '') as any,
            maxDiscount: (couponToEdit.config?.maxDiscount ?? couponData.max_discount_amount ?? '') as any,
            minOrderValue: (couponToEdit.config?.minOrderValue ?? couponData.min_amount ?? '') as any,
            payoutRules: {
                ...DEFAULT_COUPON_CONFIG.payoutRules,
                ...(couponToEdit.config?.payoutRules || {})
            } as any,
            styling: {
                ...DEFAULT_COUPON_STYLING,
                ...(couponToEdit.config?.styling || {})
            } as any
          }
      });
      setNoExpiry(!validTill);
      
      if (couponToEdit.scope === 'SPECIAL' && couponToEdit.targetVendorIds) {
        const selected = (allVendors || []).filter(v => couponToEdit.targetVendorIds?.includes(v.id));
        setSelectedVendors(selected);
      }
      if (couponToEdit.config?.influencerSocials) {
        setSocials(couponToEdit.config.influencerSocials);
      }
      
      if (couponToEdit.scope === 'INFLUENCER') {
          setBankDetails({
              bankName: couponToEdit.config?.bankName || '',
              accountHolder: couponToEdit.config?.bankAccountHolder || '',
              accountNumber: couponToEdit.config?.bankAccountNumber || '',
              confirmAccountNumber: couponToEdit.config?.bankAccountNumber || '',
              ifsc: couponToEdit.config?.bankIfsc || ''
          });
          setUpiId(couponToEdit.config?.upiId || '');
          
          if(couponToEdit.config?.commissionSlabs) {
              setCommissionSlabs(couponToEdit.config.commissionSlabs);
          }
      }

    } else if (isFromRequest && requestDetails) {
       setFormData({
        code: '',
        description: '',
        scope: scope,
        mode: availableModes.length > 0 ? availableModes[0].id : 'PERCENTAGE',
        validFrom: '',
        validTill: '' as any,
        totalUsageLimit: '' as any,
        userLimit: 1,
        autoApply: false,
        config: DEFAULT_COUPON_CONFIG
      });
    } else {
      setFormData({
        code: '',
        description: '',
        scope: scope,
        mode: availableModes.length > 0 ? availableModes[0].id : 'PERCENTAGE',
        validFrom: '',
        validTill: '' as any,
        totalUsageLimit: '' as any,
        userLimit: 1,
        autoApply: false,
        config: DEFAULT_COUPON_CONFIG
      });
      setNoExpiry(true);
      setSelectedVendors([]);
      setSocials([]);
      setTempHandle('');
      setBankDetails({ bankName: '', accountHolder: '', accountNumber: '', confirmAccountNumber: '', ifsc: '' });
      setUpiId('');
      setCommissionSlabs([]);
    }
    setErrors({});
    setCopied(false);
  }, [couponToEdit, scope, isOpen, availableModes, isFromRequest]);

  if (!isOpen) return null;

  const validateForm = () => {
      const newErrors: Record<string, boolean> = {};
      if (!formData.code) newErrors.code = true;
      if (!formData.description) newErrors.description = true;
      
      // Enhanced date validation
      if (!formData.validFrom) {
          newErrors.validFrom = true;
      } else {
          const validFromDate = new Date(formData.validFrom);
          const now = new Date();
          const currentYear = now.getFullYear();
          
          // Check if it's a future date
          if (validFromDate <= now) {
              newErrors.validFrom = true;
          }
          
          // Check year range
          if (validFromDate.getFullYear() < currentYear || validFromDate.getFullYear() > 2030) {
              newErrors.validFrom = true;
          }
      }
      
      if (!noExpiry && !formData.validTill) {
          newErrors.validTill = true;
      } else if (!noExpiry && formData.validTill) {
          const validTillDate = new Date(formData.validTill);
          const validFromDate = formData.validFrom ? new Date(formData.validFrom) : new Date();
          
          // Check if end date is after start date
          if (validTillDate <= validFromDate) {
              newErrors.validTill = true;
          }
          
          // Check year range
          if (validTillDate.getFullYear() > 2030) {
              newErrors.validTill = true;
          }
      }
      
      if (!formData.config?.discountValue) newErrors.discountValue = true;
      if (!formData.totalUsageLimit) newErrors.totalUsageLimit = true;
      
      // Special Scope Validation
      if (scope === 'SPECIAL' && selectedVendors.length === 0) {
          alert("Please select at least one vendor for Special coupons."); 
          return false;
      }
      
      // Influencer Validation
      if (scope === 'INFLUENCER') {
          // Validate influencer name
          if (!formData.config?.influencerName || !formData.config.influencerName.trim()) {
              newErrors.influencerName = true;
              setInfluencerErrors(prev => ({...prev, name: 'Influencer name is required'}));
          } else if (!/^[A-Za-z\s]+$/.test(formData.config.influencerName)) {
              newErrors.influencerName = true;
              setInfluencerErrors(prev => ({...prev, name: 'Only alphabetic characters and spaces are allowed'}));
          }
          
          // Validate mobile number
          if (!formData.config?.influencerMobile) {
              newErrors.influencerMobile = true;
              setInfluencerErrors(prev => ({...prev, mobile: 'Mobile number is required'}));
          } else if (formData.config.influencerMobile.length !== 10) {
              newErrors.influencerMobile = true;
              setInfluencerErrors(prev => ({...prev, mobile: 'Must be exactly 10 digits'}));
          }
          
          // Validate email
          if (!formData.config?.influencerEmail) {
              newErrors.influencerEmail = true;
              setInfluencerErrors(prev => ({...prev, email: 'Email address is required'}));
          } else {
              const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
              if (!emailRegex.test(formData.config.influencerEmail)) {
                  newErrors.influencerEmail = true;
                  setInfluencerErrors(prev => ({...prev, email: 'Invalid email format'}));
              }
          }
          
          // Bank/UPI Check
          const hasUpi = !!upiId;
          const hasFullBank = !!(bankDetails.bankName && bankDetails.accountHolder && bankDetails.accountNumber && bankDetails.ifsc);
          
          if (!hasUpi && !hasFullBank) {
              newErrors.paymentMethod = true;
              alert("Please provide either complete Bank Details or a UPI ID for influencer commission.");
              return false;
          }
          
          if (!hasUpi && hasFullBank) {
              if (bankDetails.accountNumber !== bankDetails.confirmAccountNumber) {
                   newErrors.confirmAccountNumber = true;
                   setErrors(prev => ({...prev, confirmAccountNumber: true}));
                   alert("Bank Account Numbers do not match! Please check and try again.");
                   return false;
              }
          }
          
          // Commission Check
          if (formData.config?.commissionType === 'TIERED' && commissionSlabs.length === 0) {
              alert("Please add at least one slab for tiered commission.");
              return false;
          }
          if (formData.config?.commissionType !== 'TIERED' && !formData.config?.commissionValue) {
              newErrors.commissionValue = true;
          }
      }

      setErrors(newErrors);
      
      if (Object.keys(newErrors).length > 0) {
          const firstError = Object.keys(newErrors)[0];
          if (fieldRefs.current[firstError]) {
              fieldRefs.current[firstError]?.focus();
              fieldRefs.current[firstError]?.scrollIntoView({ behavior: 'smooth', block: 'center' });
          }
          return false;
      }

      return true;
  };

  const handleGenerateCode = () => {
    const prefix = scope.substring(0, 3).toUpperCase();
    const random = Math.random().toString(36).substring(2, 8).toUpperCase();
    setFormData({ ...formData, code: `${prefix}_${random}` });
    setErrors(prev => ({...prev, code: false}));
  };

  const handleAiDescription = async () => {
    if (!formData.code || !formData.config?.discountValue) return;
    setLoadingAi(true);
    const desc = await generateCouponDescription(
      formData.code, 
      formData.mode || 'PERCENTAGE', 
      formData.config?.discountValue, 
      scope
    );
    setFormData({ ...formData, description: desc });
    setErrors(prev => ({...prev, description: false}));
    setLoadingAi(false);
  };

  const handleCopyCode = () => {
      if(formData.code) {
          navigator.clipboard.writeText(formData.code);
          setCopied(true);
          setTimeout(() => setCopied(false), 2000);
      }
  };

  const generateSocialUrl = (platform: SocialPlatform, handle: string) => {
      const cleanHandle = handle.replace('@', '');
      switch(platform) {
          case 'INSTAGRAM': return `https://instagram.com/${cleanHandle}`;
          case 'YOUTUBE': return `https://youtube.com/@${cleanHandle}`;
          case 'FACEBOOK': return `https://facebook.com/${cleanHandle}`;
          case 'TWITTER': return `https://twitter.com/${cleanHandle}`;
          default: return '#';
      }
  };

  const handleAddSocial = () => {
      if (tempHandle) {
          const url = generateSocialUrl(activePlatform, tempHandle);
          setSocials([...socials, { platform: activePlatform, handle: tempHandle, url }]);
          setTempHandle('');
      }
  };

  const handleAddSlab = () => {
      setCommissionSlabs([...commissionSlabs, { from: 0, to: null, value: 0 }]);
  };

  const handleRemoveSlab = (idx: number) => {
      setCommissionSlabs(commissionSlabs.filter((_, i) => i !== idx));
  };

  const handleUpdateSlab = (idx: number, field: keyof CommissionSlab, value: any) => {
      const updated = [...commissionSlabs];
      updated[idx] = { ...updated[idx], [field]: value };
      setCommissionSlabs(updated);
  };

  const handleSaveClick = () => {
     if (validateForm()) {
         setShowConfirm(true);
     }
  };

  const performSave = () => {
    // Sanitize data before sending to API
    const sanitizedData = {
        ...formData,
        totalUsageLimit: (formData.totalUsageLimit as any) === '' ? null : Number(formData.totalUsageLimit),
        validTill: noExpiry ? null : (formData.validTill || null),
        targetVendorIds: selectedVendors.map(v => v.id),
        config: { 
            ...(formData.config || DEFAULT_COUPON_CONFIG), 
            discountValue: (formData.config?.discountValue as any) === '' ? 0 : Number(formData.config?.discountValue),
            maxDiscount: ((formData.config?.maxDiscount as any) === '' || formData.config?.maxDiscount === undefined) ? null : Number(formData.config?.maxDiscount),
            minOrderValue: ((formData.config?.minOrderValue as any) === '' || formData.config?.minOrderValue === undefined) ? null : Number(formData.config?.minOrderValue),
            influencerSocials: socials,
            ...(scope === 'INFLUENCER' ? {
                bankName: bankDetails.bankName,
                bankAccountHolder: bankDetails.accountHolder,
                bankAccountNumber: bankDetails.accountNumber,
                bankIfsc: bankDetails.ifsc,
                upiId: upiId,
                commissionSlabs: formData.config?.commissionType === 'TIERED' ? commissionSlabs : undefined
            } : {}),
            ...(isFromRequest ? { 
                requestedByVendorId: requestDetails?.vendorId, 
                requestedByVendorName: requestDetails?.vendorName,
                specificTrekId: requestDetails?.trekId,
                specificTrekName: requestDetails?.trekName
            } : {})
        }
    };

    onSave(sanitizedData);
    setShowConfirm(false);
  };

  const inputClass = (field: string) => 
    `mt-1 block w-full rounded-md border shadow-sm p-2 sm:text-sm ${
        errors[field] ? 'border-red-500 ring-1 ring-red-500 animate-shake' : 'border-gray-300 focus:ring-blue-500 focus:border-blue-500'
    }`;

  const renderSpecificFields = () => {
    switch (scope) {
      case 'PLATFORM':
        return (
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label htmlFor="targetCondition" className="block text-sm font-medium text-gray-700">Target Condition</label>
                <select 
                id="targetCondition"
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm p-2 border"
                value={formData.targetCondition || 'NONE'}
                onChange={(e) => setFormData({...formData, targetCondition: e.target.value as any})}
              >
                <option value="NONE">All Users (Once per user)</option>
                <option value="NEW_USER">New Users Only</option>
                <option value="FIRST_BOOKING">First Booking Only</option>
                <option value="MIN_ORDER">Min Order Value</option>
              </select>
            </div>
            <div className="flex items-center pt-6">
               <input 
                type="checkbox" 
                id="autoApply"
                className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                checked={formData.autoApply}
                onChange={(e) => setFormData({...formData, autoApply: e.target.checked})}
              />
              <label htmlFor="autoApply" className="ml-2 block text-sm text-gray-900">
                Auto-apply at checkout
              </label>
            </div>
          </div>
        );
      case 'NORMAL':
        return (
           <div className="grid grid-cols-2 gap-4">
            {/* Assign to specific vendor */}
            <div className="col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Assign to Vendor <span className="text-xs text-gray-400">(optional — leave blank for all vendors)</span>
              </label>
              <select
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm p-2 border"
                value={(formData as any).vendor_id || ''}
                onChange={(e) => setFormData({...formData, vendor_id: e.target.value || null} as any)}
              >
                <option value="">— All Vendors (no restriction) —</option>
                {(allVendors || []).map((v: any) => (
                  <option key={v.id} value={v.id}>{v.name || v.business_name || `Vendor #${v.id}`}</option>
                ))}
              </select>
              <p className="text-xs text-gray-400 mt-1">
                If a vendor is selected, this coupon will appear in their panel.
              </p>
            </div>
            <div>
              <label htmlFor="vendorLimitFreq" className="block text-sm font-medium text-gray-700">Vendor Limit Freq</label>
              <select 
                id="vendorLimitFreq"
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm p-2 border"
                value={formData.config?.vendorFrequency || 'MONTHLY'}
                onChange={(e) => setFormData({...formData, config: {...formData.config!, vendorFrequency: e.target.value as any}})}
              >
                <option value="MONTHLY">Per Month</option>
                <option value="LIFETIME">Lifetime</option>
              </select>
            </div>
             <div>
              <label className="block text-sm font-medium text-gray-700">Max Uses Per Vendor</label>
              <input 
                id="vendorLimit"
                type="number" 
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm p-2 border"
                value={formData.config?.vendorLimit || 5}
                onChange={(e) => setFormData({...formData, config: {...formData.config!, vendorLimit: Number.parseInt(e.target.value)}})}
              />
            </div>
           </div>
        );
      case 'SPECIAL':
        return (
          <div className="col-span-2">
            <label htmlFor="targeted-vendors" className="block text-sm font-medium text-gray-700 mb-2">Targeted Vendors <span className="text-red-500">*</span></label>
            <div id="targeted-vendors" className="flex items-center gap-3 mb-2">
                 <button 
                    onClick={() => setShowVendorSelector(true)}
                    className="flex items-center gap-2 px-4 py-2 bg-gray-900 text-white rounded-lg text-sm font-bold hover:bg-black transition-colors"
                 >
                     <Users size={16} />
                     Select Vendors
                 </button>
                 <span className={`text-sm ${selectedVendors.length === 0 ? 'text-red-500 font-bold' : 'text-gray-500'}`}>
                    {selectedVendors.length} vendors selected
                 </span>
            </div>
            {selectedVendors.length > 0 && (
                <div className="border rounded-md p-2 max-h-32 overflow-y-auto bg-gray-50 flex flex-wrap gap-2">
                {selectedVendors.map(v => (
                    <div key={v.id} className="flex items-center bg-white border border-gray-200 rounded-md px-2 py-1 text-xs shadow-sm">
                        <span className="font-medium mr-1">{v.name}</span>
                        <button onClick={() => setSelectedVendors(selectedVendors.filter(sv => sv.id !== v.id))} className="text-red-500 hover:text-red-700"><X size={12}/></button>
                    </div>
                ))}
                </div>
            )}
            <VendorSelectionModal 
                isOpen={showVendorSelector}
                onClose={() => setShowVendorSelector(false)}
                selectedIds={selectedVendors.map(v => v.id)}
                onConfirm={(vendors) => setSelectedVendors(vendors)}
                vendors={allVendors}
            />
          </div>
        );
      case 'PREMIUM':
        return (
           <div className="grid grid-cols-2 gap-4">
             {isFromRequest && (
                 <div className="col-span-2 bg-blue-50 p-3 rounded-lg border border-blue-100 mb-2">
                     <p className="text-xs font-bold text-blue-600 uppercase tracking-wide">Request Source</p>
                     <p className="text-sm font-medium text-gray-900">{requestDetails?.vendorName} (Approved)</p>
                     {requestDetails?.trekName && (
                          <div className="mt-2 flex items-center gap-1 text-xs font-semibold text-blue-700">
                             <MapPin size={12}/> Target Trek: {requestDetails.trekName}
                          </div>
                     )}
                 </div>
             )}
             
             {(formData.config?.specificTrekName || requestDetails?.trekName) && (
                <div className="col-span-2">
                    <label htmlFor="specific-trek" className="block text-sm font-medium text-gray-700">Specific Trek (Locked)</label>
                    <input 
                        id="specific-trek"
                        type="text" 
                        disabled 
                        value={formData.config?.specificTrekName || requestDetails?.trekName || ''}
                        className="mt-1 block w-full rounded-md border-gray-200 bg-gray-100 text-gray-500 shadow-sm p-2 border sm:text-sm"
                    />
                </div>
             )}

             <div>
              <label className="block text-sm font-medium text-gray-700">Target Tier</label>
              <div className="flex gap-4 mt-2">
                {['GOLD', 'PLATINUM', 'BOTH'].map((tier) => (
                  <label key={tier} className="flex items-center">
                    <input 
                      type="radio" 
                      name="tier" 
                      value={tier}
                      checked={formData.config?.tierTarget === tier}
                      onChange={(e) => setFormData({...formData, config: {...formData.config!, tierTarget: e.target.value as any}})}
                      className="text-blue-600 focus:ring-blue-500" 
                    />
                    <span className="ml-2 text-sm text-gray-700">{tier}</span>
                  </label>
                ))}
              </div>
             </div>
           </div>
        );
      case 'INFLUENCER':
        return (
          <div className="space-y-4">
             <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <label htmlFor="influencer-name" className="block text-sm font-medium text-gray-700">Influencer Name <span className="text-red-500">*</span></label>
                  <input 
                    id="influencer-name"
                    type="text" 
                    className={`mt-1 block w-full rounded-md shadow-sm p-2 border ${influencerErrors.name ? 'border-red-500 focus:ring-red-500 focus:border-red-500' : 'border-gray-300'}`}
                    value={formData.config?.influencerName || ''}
                    onChange={(e) => {
                      const value = e.target.value;
                      // Only allow alphabetic characters and spaces
                      if (value === '' || /^[A-Za-z\s]+$/.test(value)) {
                        setFormData({...formData, config: {...formData.config!, influencerName: value}});
                        setInfluencerErrors({...influencerErrors, name: ''});
                      } else {
                        setInfluencerErrors({...influencerErrors, name: 'Only alphabetic characters and spaces are allowed'});
                      }
                    }}
                    onBlur={(e) => {
                      const value = e.target.value.trim();
                      if (!value) {
                        setInfluencerErrors({...influencerErrors, name: 'Influencer name is required'});
                      } else if (!/^[A-Za-z\s]+$/.test(value)) {
                        setInfluencerErrors({...influencerErrors, name: 'Only alphabetic characters and spaces are allowed'});
                      } else {
                        setInfluencerErrors({...influencerErrors, name: ''});
                      }
                    }}
                    pattern="[A-Za-z\s]+"
                    title="Only alphabetic characters allowed"
                  />
                  {influencerErrors.name && (
                    <p className="text-xs text-red-500 mt-1 flex items-center gap-1">
                      <AlertCircle size={12} />
                      {influencerErrors.name}
                    </p>
                  )}
                  {!influencerErrors.name && (
                    <p className="text-xs text-gray-400 mt-1">Only alphabetic characters and spaces allowed</p>
                  )}
                </div>
                <div>
                  <label htmlFor="influencer-mobile" className="block text-sm font-medium text-gray-700">Mobile No <span className="text-red-500">*</span></label>
                  <input 
                    id="influencer-mobile"
                    type="tel" 
                    className={`mt-1 block w-full rounded-md shadow-sm p-2 border ${influencerErrors.mobile ? 'border-red-500 focus:ring-red-500 focus:border-red-500' : 'border-gray-300'}`}
                    placeholder="9876543210"
                    value={formData.config?.influencerMobile || ''}
                    onChange={(e) => {
                      const value = e.target.value.replace(/\D/g, ''); // Remove non-digits
                      if (value.length <= 10) {
                        setFormData({...formData, config: {...formData.config!, influencerMobile: value}});
                        if (value.length === 10) {
                          setInfluencerErrors({...influencerErrors, mobile: ''});
                        } else if (value.length > 0) {
                          setInfluencerErrors({...influencerErrors, mobile: 'Must be exactly 10 digits'});
                        }
                      }
                    }}
                    onBlur={(e) => {
                      const value = e.target.value;
                      if (!value) {
                        setInfluencerErrors({...influencerErrors, mobile: 'Mobile number is required'});
                      } else if (value.length !== 10) {
                        setInfluencerErrors({...influencerErrors, mobile: 'Must be exactly 10 digits'});
                      } else {
                        setInfluencerErrors({...influencerErrors, mobile: ''});
                      }
                    }}
                    maxLength={10}
                    pattern="\d{10}"
                    title="Must be exactly 10 digits"
                  />
                  {influencerErrors.mobile && (
                    <p className="text-xs text-red-500 mt-1 flex items-center gap-1">
                      <AlertCircle size={12} />
                      {influencerErrors.mobile}
                    </p>
                  )}
                  {!influencerErrors.mobile && (
                    <p className="text-xs text-gray-400 mt-1">Must be exactly 10 digits</p>
                  )}
                </div>
                <div>
                  <label htmlFor="influencer-email" className="block text-sm font-medium text-gray-700">Email Address <span className="text-red-500">*</span></label>
                  <input 
                    id="influencer-email"
                    type="email" 
                    className={`mt-1 block w-full rounded-md shadow-sm p-2 border ${influencerErrors.email ? 'border-red-500 focus:ring-red-500 focus:border-red-500' : 'border-gray-300'}`}
                    placeholder="influencer@example.com"
                    value={formData.config?.influencerEmail || ''}
                    onChange={(e) => {
                      const value = e.target.value;
                      setFormData({...formData, config: {...formData.config!, influencerEmail: value}});
                      
                      // Real-time email validation
                      if (value) {
                        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
                        if (!emailRegex.test(value)) {
                          setInfluencerErrors({...influencerErrors, email: 'Invalid email format'});
                        } else {
                          setInfluencerErrors({...influencerErrors, email: ''});
                        }
                      } else {
                        setInfluencerErrors({...influencerErrors, email: ''});
                      }
                    }}
                    onBlur={(e) => {
                      const value = e.target.value.trim();
                      if (!value) {
                        setInfluencerErrors({...influencerErrors, email: 'Email address is required'});
                      } else {
                        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
                        if (!emailRegex.test(value)) {
                          setInfluencerErrors({...influencerErrors, email: 'Invalid email format'});
                        } else {
                          setInfluencerErrors({...influencerErrors, email: ''});
                        }
                      }
                    }}
                    pattern="[^\s@]+@[^\s@]+\.[^\s@]+"
                    title="Must be a valid email address"
                  />
                  {influencerErrors.email && (
                    <p className="text-xs text-red-500 mt-1 flex items-center gap-1">
                      <AlertCircle size={12} />
                      {influencerErrors.email}
                    </p>
                  )}
                  {!influencerErrors.email && (
                    <p className="text-xs text-gray-400 mt-1">Valid email format required</p>
                  )}
                </div>
                <div className="col-span-2">
                  <label htmlFor="influencer-address" className="block text-sm font-medium text-gray-700">Address</label>
                  <input 
                    id="influencer-address"
                    type="text" 
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm p-2 border"
                    placeholder="123 Creator St, Mumbai"
                    value={formData.config?.influencerAddress || ''}
                    onChange={(e) => setFormData({...formData, config: {...formData.config!, influencerAddress: e.target.value}})}
                  />
                </div>

                {/* NEW COMMISSION STRUCTURE */}
                <div className="col-span-2 border-t border-gray-200 pt-4 mt-2">
                    <h3 className="text-sm font-bold text-gray-900 mb-4 flex items-center gap-2">
                        <Briefcase size={16} className="text-indigo-600"/>
                        Commission Structure
                    </h3>
                    
                    <div className="grid grid-cols-2 gap-4 mb-4">
                        <div className="col-span-1">
                             <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Commission Calculated On</label>
                             <select 
                                className="w-full rounded-md border-gray-300 shadow-sm p-2 border text-sm"
                                value={formData.config?.commissionBasis || 'BOOKING_BEFORE_DISCOUNT'}
                                onChange={(e) => setFormData({...formData, config: {...formData.config!, commissionBasis: e.target.value as any}})}
                             >
                                 <option value="BOOKING_BEFORE_DISCOUNT">Booking Amount (Before Discount)</option>
                                 <option value="BOOKING_AFTER_DISCOUNT">Booking Amount (After Discount)</option>
                                 <option value="DISCOUNT_AMOUNT">Discount Amount Only</option>
                             </select>
                             <p className="text-[10px] text-gray-400 mt-1">Base amount used for calculation.</p>
                        </div>
                        <div className="col-span-1">
                             <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Commission Type</label>
                             <select 
                                className="w-full rounded-md border-gray-300 shadow-sm p-2 border text-sm"
                                value={formData.config?.commissionType || 'PERCENTAGE'}
                                onChange={(e) => setFormData({...formData, config: {...formData.config!, commissionType: e.target.value as any}})}
                             >
                                 <option value="PERCENTAGE">Percentage (%)</option>
                                 <option value="FLAT">Flat Amount (₹)</option>
                                 <option value="TIERED">Tiered Slab</option>
                             </select>
                        </div>
                    </div>

                    {/* Dynamic Inputs Based on Type */}
                    <div className="bg-indigo-50 p-4 rounded-lg border border-indigo-100 mb-4">
                        {formData.config?.commissionType === 'PERCENTAGE' && (
                             <div>
                                 <label htmlFor="commission-percent" className="block text-sm font-bold text-indigo-900 mb-1">Commission %</label>
                                 <div className="relative">
                                     <input 
                                        id="commission-percent"
                                        type="number"
                                        className={`w-full rounded-md border-indigo-200 shadow-sm p-2 pl-3 pr-8 text-sm ${errors.commissionValue ? 'border-red-500' : ''}`}
                                        placeholder="e.g. 10"
                                        value={formData.config?.commissionValue || ''}
                                        onChange={(e) => setFormData({...formData, config: {...formData.config!, commissionValue: Number.parseFloat(e.target.value)}})}
                                     />
                                     <Percent size={14} className="absolute right-3 top-3 text-indigo-400"/>
                                 </div>
                                 {(formData.config?.commissionValue || 0) > 25 && (
                                     <p className="text-xs text-orange-600 mt-1 flex items-center gap-1"><AlertCircle size={10}/> High commission alert ({`&gt;`}25%)</p>
                                 )}
                             </div>
                        )}

                        {formData.config?.commissionType === 'FLAT' && (
                             <div>
                                 <label className="block text-sm font-bold text-indigo-900 mb-1">Flat Amount per Booking (₹)</label>
                                 <div className="relative">
                                     <DollarSign size={14} className="absolute left-3 top-3 text-indigo-400"/>
                                     <input 
                                        type="number"
                                        className={`w-full rounded-md border-indigo-200 shadow-sm p-2 pl-8 text-sm ${errors.commissionValue ? 'border-red-500' : ''}`}
                                        placeholder="e.g. 500"
                                        value={formData.config?.commissionValue || ''}
                                        onChange={(e) => setFormData({...formData, config: {...formData.config!, commissionValue: Number.parseFloat(e.target.value)}})}
                                     />
                                 </div>
                             </div>
                        )}

                        {formData.config?.commissionType === 'TIERED' && (
                            <div>
                                <label className="block text-sm font-bold text-indigo-900 mb-2">Commission Slabs</label>
                                <div className="space-y-2">
                                    {commissionSlabs.map((slab, idx) => (
                                        <div key={idx} className="flex gap-2 items-center">
                                            <input type="number" placeholder="From" className="w-20 rounded border-gray-200 text-xs p-1" value={slab.from} onChange={e => handleUpdateSlab(idx, 'from', Number.parseInt(e.target.value))}/>
                                            <span className="text-gray-400 text-xs">-</span>
                                            <input type="number" placeholder="To" className="w-20 rounded border-gray-200 text-xs p-1" value={slab.to || ''} onChange={e => handleUpdateSlab(idx, 'to', e.target.value ? Number.parseInt(e.target.value) : null)}/>
                                            <span className="text-gray-400 text-xs">=</span>
                                            <input type="number" placeholder="%" className="w-16 rounded border-gray-200 text-xs p-1 font-bold text-indigo-600" value={slab.value} onChange={e => handleUpdateSlab(idx, 'value', Number.parseFloat(e.target.value))}/>
                                            <button onClick={() => handleRemoveSlab(idx)} className="text-red-400 hover:text-red-600"><X size={14}/></button>
                                        </div>
                                    ))}
                                    <button onClick={handleAddSlab} className="text-xs text-indigo-600 font-bold hover:underline flex items-center gap-1 mt-2">
                                        <Plus size={12}/> Add Slab
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Payout Rules */}
                    <div className="grid grid-cols-2 gap-4">
                        <div className="flex items-center gap-2">
                            <input 
                                type="checkbox"
                                checked={formData.config?.payoutRules?.releaseOnCompletion ?? true}
                                onChange={(e) => setFormData({...formData, config: {...formData.config!, payoutRules: {...formData.config!.payoutRules!, releaseOnCompletion: e.target.checked}}})}
                                className="rounded text-indigo-600 focus:ring-indigo-500"
                            />
                            <label className="text-xs text-gray-700">Release after completion</label>
                        </div>
                         <div className="flex items-center gap-2">
                            <input 
                                type="checkbox"
                                checked={formData.config?.payoutRules?.reverseOnCancel ?? true}
                                onChange={(e) => setFormData({...formData, config: {...formData.config!, payoutRules: {...formData.config!.payoutRules!, reverseOnCancel: e.target.checked}}})}
                                className="rounded text-indigo-600 focus:ring-indigo-500"
                            />
                            <label className="text-xs text-gray-700">Reverse on cancel</label>
                        </div>
                        <div className="col-span-2">
                            <label htmlFor="lockInDays" className="text-xs font-bold text-gray-500 uppercase">Lock-in Period (Days)</label>
                            <input 
                                id="lockInDays"
                                type="number" 
                                className="mt-1 w-24 rounded-md border-gray-300 shadow-sm p-1 text-sm"
                                min="0"
                                max="365"
                                value={formData.config?.payoutRules?.lockInDays ?? 7}
                                onChange={(e) => {
                                  const value = Number.parseInt(e.target.value);
                                  if (value >= 0 && value <= 365) {
                                    setFormData({...formData, config: {...formData.config!, payoutRules: {...formData.config!.payoutRules!, lockInDays: value}}});
                                  }
                                }}
                            />
                            <p className="text-[10px] text-gray-400 mt-1">Must be between 0 and 365 days</p>
                        </div>
                    </div>
                </div>
             </div>
             
             {/* Payment Details Section */}
             <div className="border-t border-gray-200 pt-4 mt-4 bg-gray-50 p-3 rounded-lg border">
                <div className="flex items-center gap-2 mb-3">
                    <Landmark size={16} className="text-gray-600"/>
                    <label className="block text-sm font-bold text-gray-700">Payment Details (Bank / UPI)</label>
                </div>
                
                <div className="grid grid-cols-2 gap-3 mb-4">
                     <div className="col-span-2">
                         <label htmlFor="bankName" className="text-[10px] font-bold text-gray-500 uppercase block mb-1">Bank Name</label>
                         <input 
                            id="bankName"
                            type="text" 
                            className="w-full rounded-md border-gray-300 shadow-sm p-2 border text-sm"
                            placeholder="HDFC Bank"
                            value={bankDetails.bankName}
                            onChange={(e) => {
                              const value = e.target.value;
                              // Only allow alphabetic characters and spaces
                              if (value === '' || /^[A-Za-z\s]+$/.test(value)) {
                                setBankDetails({...bankDetails, bankName: value});
                              }
                            }}
                            pattern="[A-Za-z\s]+"
                            title="Only alphabetic characters allowed"
                         />
                         <p className="text-[10px] text-gray-400 mt-1">Only alphabetic characters allowed</p>
                     </div>
                     <div>
                         <label htmlFor="accountHolder" className="text-[10px] font-bold text-gray-500 uppercase block mb-1">Account Holder</label>
                         <input 
                            id="accountHolder"
                            type="text" 
                            className="w-full rounded-md border-gray-300 shadow-sm p-2 border text-sm"
                            value={bankDetails.accountHolder}
                            onChange={(e) => {
                              const value = e.target.value;
                              // Only allow alphabetic characters and spaces
                              if (value === '' || /^[A-Za-z\s]+$/.test(value)) {
                                setBankDetails({...bankDetails, accountHolder: value});
                              }
                            }}
                            pattern="[A-Za-z\s]+"
                            title="Only alphabetic characters allowed"
                         />
                         <p className="text-[10px] text-gray-400 mt-1">Only alphabetic characters allowed</p>
                     </div>
                     <div>
                         <label htmlFor="ifscCode" className="text-[10px] font-bold text-gray-500 uppercase block mb-1">IFSC Code</label>
                         <input 
                            id="ifscCode"
                            type="text" 
                            className="w-full rounded-md border-gray-300 shadow-sm p-2 border text-sm uppercase"
                            value={bankDetails.ifsc}
                            onChange={(e) => {
                              const value = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ''); // Only alphanumeric
                              if (value.length <= 11) {
                                setBankDetails({...bankDetails, ifsc: value});
                              }
                            }}
                            maxLength={11}
                            pattern="[A-Z0-9]{11}"
                            title="Must be exactly 11 alphanumeric characters"
                         />
                         <p className="text-[10px] text-gray-400 mt-1">Must be exactly 11 characters</p>
                     </div>
                     <div>
                         <label htmlFor="accountNumber" className="text-[10px] font-bold text-gray-500 uppercase block mb-1">Account Number</label>
                         <input 
                            id="accountNumber"
                            type="password" 
                            className="w-full rounded-md border-gray-300 shadow-sm p-2 border text-sm"
                            value={bankDetails.accountNumber}
                            onChange={(e) => {
                              const value = e.target.value.replace(/\D/g, ''); // Remove non-digits
                              if (value.length <= 14) {
                                setBankDetails({...bankDetails, accountNumber: value});
                              }
                            }}
                            maxLength={14}
                            pattern="\d{14}"
                            title="Must be exactly 14 digits"
                         />
                         <p className="text-[10px] text-gray-400 mt-1">Must be exactly 14 digits</p>
                     </div>
                     <div>
                         <label htmlFor="confirmAccNo" className="text-[10px] font-bold text-gray-500 uppercase block mb-1">Confirm Acc No.</label>
                         <input 
                            id="confirmAccNo"
                            type="text" 
                            className={`w-full rounded-md border shadow-sm p-2 text-sm ${errors.confirmAccountNumber ? 'border-red-500 ring-1 ring-red-500' : 'border-gray-300'}`}
                            value={bankDetails.confirmAccountNumber}
                            onChange={(e) => {
                              const value = e.target.value.replace(/\D/g, ''); // Remove non-digits
                              if (value.length <= 14) {
                                setBankDetails({...bankDetails, confirmAccountNumber: value});
                                setErrors(prev => ({...prev, confirmAccountNumber: false}));
                              }
                            }}
                            maxLength={14}
                            pattern="\d{14}"
                            title="Must match account number exactly"
                         />
                         {errors.confirmAccountNumber && <p className="text-[10px] text-red-500 mt-1">Numbers must match exactly</p>}
                     </div>
                </div>

                <div className="border-t border-gray-200 pt-3">
                    <div className="flex items-center gap-2 mb-1">
                        <CreditCard size={14} className="text-gray-500"/>
                        <label htmlFor="upiId" className="text-xs font-bold text-gray-700 uppercase">UPI ID (Optional)</label>
                    </div>
                    <input 
                        id="upiId"
                        type="text" 
                        placeholder="username@okicici"
                        className="w-full rounded-md border-gray-300 shadow-sm p-2 border text-sm"
                        value={upiId}
                        onChange={(e) => setUpiId(e.target.value)}
                    />
                </div>
             </div>

             {/* Social Media Channels Input */}
             <div className="border-t border-gray-200 pt-4 mt-4 bg-gray-50 p-3 rounded-lg border">
                <label className="block text-sm font-bold text-gray-700 mb-2">Social Media Channels</label>
                <div className="flex flex-col md:flex-row gap-2 mb-3 items-end">
                    <div className="flex-1 w-full">
                        <label htmlFor="activePlatform" className="text-[10px] text-gray-500 font-bold uppercase mb-1 block">Platform</label>
                        <select 
                            id="activePlatform"
                            value={activePlatform}
                            onChange={(e) => setActivePlatform(e.target.value as SocialPlatform)}
                            className="w-full rounded-md border-gray-300 shadow-sm p-2 text-sm border focus:ring-blue-500"
                        >
                            <option value="INSTAGRAM">Instagram</option>
                            <option value="YOUTUBE">YouTube</option>
                            <option value="FACEBOOK">Facebook</option>
                            <option value="TWITTER">Twitter</option>
                        </select>
                    </div>
                    <div className="flex-[1.5] w-full">
                        <label htmlFor="tempHandle" className="text-[10px] text-gray-500 font-bold uppercase mb-1 block">Profile ID / Handle</label>
                        <input 
                            id="tempHandle"
                            type="text"
                            placeholder="@handle"
                            value={tempHandle}
                            onChange={(e) => setTempHandle(e.target.value)}
                            className="w-full rounded-md border-gray-300 shadow-sm p-2 text-sm border focus:ring-blue-500"
                        />
                    </div>
                    
                    <div className="flex w-auto gap-2">
                        {tempHandle && (
                            <a 
                                href={generateSocialUrl(activePlatform, tempHandle)} 
                                target="_blank" 
                                rel="noreferrer"
                                className="bg-white text-gray-600 p-2.5 rounded-md hover:bg-gray-50 border border-gray-200 transition-colors shadow-sm flex items-center justify-center"
                                title="Check Link"
                            >
                                <ExternalLink size={18}/>
                            </a>
                        )}
                        <button 
                            onClick={handleAddSocial}
                            type="button"
                            className="bg-gray-900 text-white p-2.5 rounded-md hover:bg-black transition-colors shadow-sm"
                            title="Add Account"
                        >
                            <Plus size={18}/>
                        </button>
                    </div>
                </div>
                {/* List of Added Socials */}
                <div className="space-y-2">
                    {socials.length > 0 ? socials.map((s, idx) => (
                        <div key={idx} className="flex items-center justify-between bg-white p-2 rounded-md border border-gray-200 text-sm shadow-sm animate-fade-in">
                            <div className="flex items-center gap-2">
                                <span className={`font-bold ${
                                    s.platform === 'INSTAGRAM' ? 'text-pink-600' : 
                                    s.platform === 'YOUTUBE' ? 'text-red-600' : 
                                    s.platform === 'FACEBOOK' ? 'text-blue-600' : 'text-sky-500'
                                }`}>{s.platform}</span>
                                <span className="text-gray-600 font-medium">{s.handle}</span>
                            </div>
                            <button onClick={() => setSocials(socials.filter((_, i) => i !== idx))} className="text-gray-400 hover:text-red-500 p-1 hover:bg-red-50 rounded">
                                <Trash2 size={14}/>
                            </button>
                        </div>
                    )) : (
                        <p className="text-xs text-gray-400 italic">No social accounts added yet.</p>
                    )}
                </div>
            </div>
          </div>
        );
      default: return null;
    }
  };

  const previewStyling = {
    ...DEFAULT_COUPON_STYLING,
    ...(formData.config?.styling || {}),
    colors: {
      ...DEFAULT_COUPON_STYLING.colors,
      ...(formData.config?.styling?.colors || {})
    },
    dimensions: {
      ...DEFAULT_COUPON_STYLING.dimensions,
      ...(formData.config?.styling?.dimensions || {})
    }
  };

    return (
    <>
        <div className="fixed inset-0 bg-black/50 flex items-start lg:items-center justify-center z-50 p-2 sm:p-4 backdrop-blur-sm overflow-y-auto">
        <div className="bg-white rounded-2xl w-full max-w-6xl my-4 lg:my-0 lg:h-[92vh] flex flex-col lg:flex-row overflow-hidden shadow-2xl animate-fade-in relative min-h-[500px]">
            {/* Global Close Button */}
            <button 
                onClick={onClose}
                className="absolute top-6 right-6 text-gray-400 hover:text-orange-600 z-50 transition-colors p-2 hover:bg-orange-50 rounded-full"
                title="Close Modal"
            >
                <X size={24} />
            </button>
            
            {/* Left Side: Form Content Section (Scrollable) */}
            <div className="flex-1 flex flex-col min-h-0 h-full border-r border-gray-100 overflow-hidden relative">
                <div className="p-8 flex-1 overflow-y-auto scroll-smooth">
                    <div className="flex justify-between items-center mb-8 pr-12">
                        <div>
                            <h2 className="text-2xl font-black text-gray-900 tracking-tight">
                                {couponToEdit ? 'Edit Coupon' : isFromRequest ? 'Approve & Create Coupon' : `Create ${scope === 'NORMAL' ? 'Standard' : scope.charAt(0) + scope.slice(1).toLowerCase()} Coupon`}
                            </h2>
                            <p className="text-sm text-gray-500 mt-1">Configure your discount settings and visual appearance</p>
                        </div>
                    </div>

            <div className="space-y-6">
                {/* Core Fields */}
                <div className="grid grid-cols-2 gap-6">
                <div className="col-span-1">
                    <label htmlFor="couponCode" className="block text-sm font-medium text-gray-700">Coupon Code <span className="text-red-500">*</span></label>
                    <div className="mt-1 flex rounded-md shadow-sm">
                    <input
                        id="couponCode"
                        ref={el => { fieldRefs.current['code'] = el; }}
                        type="text"
                        maxLength={10}
                        className={`flex-1 rounded-l-md border p-2 focus:ring-blue-500 focus:border-blue-500 block w-full min-w-0 sm:text-sm uppercase tracking-wider font-mono font-bold ${errors.code ? 'border-red-500 ring-1 ring-red-500' : 'border-gray-300'}`}
                        placeholder="SUMMER2025"
                        value={formData.code || ''}
                        onChange={(e) => {
                             setFormData({...formData, code: e.target.value.toUpperCase()});
                             if(e.target.value) setErrors(prev => ({...prev, code: false}));
                        }}
                    />
                    <button 
                        onClick={handleGenerateCode}
                        type="button" 
                        className="inline-flex items-center px-3 rounded-r-md border border-l-0 border-gray-300 bg-gray-50 text-gray-500 text-sm hover:bg-gray-100"
                    >
                        <RefreshCw size={16} />
                    </button>
                    </div>
                    {errors.code && <p className="text-red-500 text-xs mt-1">Code is required</p>}
                    <p className="text-xs text-gray-400 mt-1">Maximum 10 characters</p>
                </div>

                <div className="col-span-1">
                    <label htmlFor="discountMode" className="block text-sm font-medium text-gray-700">Discount Mode</label>
                    <select
                    id="discountMode"
                    className="mt-1 block w-full pl-3 pr-10 py-2 text-base border border-gray-300 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm rounded-md"
                    value={formData.mode || 'PERCENTAGE'}
                    onChange={(e) => setFormData({...formData, mode: e.target.value})}
                    >
                     {availableModes.map(mode => (
                         <option key={mode.id} value={mode.id}>{mode.label}</option>
                     ))}
                    </select>
                </div>

                <div className="col-span-2">
                    <label htmlFor="couponDescription" className="block text-sm font-medium text-gray-700 mb-1">
                    Description <span className="text-red-500">*</span>
                    </label>
                    <textarea
                    id="couponDescription"
                    ref={el => { fieldRefs.current['description'] = el; }}
                    rows={2}
                    className={inputClass('description')}
                    placeholder="Enter a description for the user..."
                    value={formData.description || ''}
                    onChange={(e) => {
                        setFormData({...formData, description: e.target.value});
                        if(e.target.value) setErrors(prev => ({...prev, description: false}));
                    }}
                    />
                     {errors.description && <p className="text-red-500 text-xs mt-1">Description is required</p>}
                </div>

                <div className="col-span-1">
                    <label htmlFor="discountValueInput" className="block text-sm font-medium text-gray-700">Discount Value <span className="text-red-500">*</span></label>
                    <div className="mt-1 relative rounded-md shadow-sm">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <span className="text-gray-500 sm:text-sm">
                        {formData.mode === 'PERCENTAGE' ? '%' : '₹'}
                        </span>
                    </div>
                    <input
                        id="discountValueInput"
                        ref={el => { fieldRefs.current['discountValue'] = el; }}
                        type="number"
                        step={formData.mode === 'PERCENTAGE' ? '1' : 'any'}
                        max={formData.mode === 'FLAT' ? '1000' : '100'}
                        className={`focus:ring-blue-500 focus:border-blue-500 block w-full pl-7 pr-12 sm:text-sm border rounded-md p-2 ${errors.discountValue ? 'border-red-500 ring-1 ring-red-500' : 'border-gray-300'}`}
                        placeholder={formData.mode === 'PERCENTAGE' ? '10' : '500'}
                        value={formData.config?.discountValue ?? ''} // Show empty if undefined
                        onChange={(e) => {
                            const value = e.target.value === '' ? '' : Number.parseFloat(e.target.value);
                            // Validate percentage (no decimals, max 100) and flat amount (max 1000)
                            if (formData.mode === 'PERCENTAGE' && value !== '' && !Number.isInteger(Number(value))) {
                                alert('Percentage discount must be a whole number (no decimals)');
                                return;
                            }
                            if (formData.mode === 'PERCENTAGE' && value !== '' && Number(value) > 100) {
                                alert('Percentage discount cannot exceed 100%');
                                return;
                            }
                            if (formData.mode === 'FLAT' && value !== '' && Number(value) > 1000) {
                                alert('Flat discount amount cannot exceed ₹1000');
                                return;
                            }
                            setFormData({...formData, config: {...formData.config!, discountValue: value as any}});
                            if(e.target.value) setErrors(prev => ({...prev, discountValue: false}));
                        }}
                    />
                    </div>
                     {errors.discountValue && <p className="text-red-500 text-xs mt-1">Value is required</p>}
                     {formData.mode === 'PERCENTAGE' && <p className="text-xs text-gray-400 mt-1">Must be a whole number (no decimals), max 100%</p>}
                     {formData.mode === 'FLAT' && <p className="text-xs text-gray-400 mt-1">Maximum ₹1000</p>}
                </div>

                <div className="col-span-1">
                    <label htmlFor="maxDiscountOrMinOrder" className="block text-sm font-medium text-gray-700">
                    {formData.mode === 'PERCENTAGE' ? 'Max Discount (₹)' : 'Min Order Value (₹)'}
                    </label>
                    <input
                        id="maxDiscountOrMinOrder"
                        type="number"
                        max={formData.mode === 'PERCENTAGE' ? '1000' : undefined}
                        className="mt-1 focus:ring-blue-500 focus:border-blue-500 block w-full sm:text-sm border border-gray-300 rounded-md p-2"
                        value={formData.mode === 'PERCENTAGE' ? (formData.config?.maxDiscount ?? '') : (formData.config?.minOrderValue ?? '')}
                        onChange={(e) => {
                        const val = Number.parseFloat(e.target.value);
                        if (formData.mode === 'PERCENTAGE') {
                            if (val > 1000) {
                                alert('Maximum discount cannot exceed ₹1000');
                                return;
                            }
                            setFormData({...formData, config: {...formData.config!, maxDiscount: val}});
                        } else {
                            setFormData({...formData, config: {...formData.config!, minOrderValue: val}});
                        }
                        }}
                    />
                    {formData.mode === 'PERCENTAGE' && <p className="text-xs text-gray-400 mt-1">Maximum ₹1000</p>}
                </div>
                </div>

                <div className="border-t border-gray-200 pt-6">
                <h3 className="text-xs font-black text-gray-900 uppercase tracking-widest mb-4 flex items-center gap-2">
                  <div className="w-1 h-3 bg-orange-500 rounded-full"></div> Scope Specific Logic
                </h3>
                {renderSpecificFields()}
                </div>

                <div className="border-t border-gray-200 pt-6 grid grid-cols-2 gap-6">
                <div>
                    <label htmlFor="validFrom" className="block text-sm font-medium text-gray-700">Valid From <span className="text-red-500">*</span></label>
                    <div className="mt-1 flex items-center gap-2">
                        <Calendar size={16} className="text-gray-400"/>
                        <input 
                        id="validFrom"
                        ref={el => { fieldRefs.current['validFrom'] = el; }}
                        type="datetime-local"
                        min={new Date().toISOString().slice(0, 16)}
                        max="2030-12-31T23:59"
                        className={inputClass('validFrom')}
                        value={formData.validFrom || ''}
                        onChange={(e) => {
                            const selectedDate = new Date(e.target.value);
                            const now = new Date();
                            
                            // Validate future date
                            if (selectedDate <= now) {
                                setErrors(prev => ({...prev, validFrom: true}));
                                return;
                            }
                            
                            // Validate year range (current year to 2030)
                            const selectedYear = selectedDate.getFullYear();
                            const currentYear = now.getFullYear();
                            if (selectedYear < currentYear || selectedYear > 2030) {
                                setErrors(prev => ({...prev, validFrom: true}));
                                return;
                            }
                            
                            setFormData({...formData, validFrom: e.target.value});
                            setErrors(prev => ({...prev, validFrom: false}));
                        }}
                        onBlur={(e) => {
                            // Additional validation on blur for manual input
                            const value = e.target.value;
                            if (value) {
                                const selectedDate = new Date(value);
                                const now = new Date();
                                
                                if (selectedDate <= now || selectedDate.getFullYear() > 2030) {
                                    setErrors(prev => ({...prev, validFrom: true}));
                                    e.target.focus();
                                }
                            }
                        }}
                        />
                    </div>
                     {errors.validFrom && <p className="text-red-500 text-xs mt-1">Start date must be a future date (current year to 2030)</p>}
                     <p className="text-xs text-gray-400 mt-1">Must be a future date (current year to 2030)</p>
                </div>
                
                <div>
                    <label htmlFor="validTill" className="block text-sm font-medium text-gray-700 flex justify-between">
                        <span>Valid Till <span className="text-red-500">*</span></span>
                        <label className="flex items-center gap-2 text-xs font-normal text-gray-500 cursor-pointer">
                            <input type="checkbox" checked={!!noExpiry} onChange={(e) => {
                                setNoExpiry(e.target.checked);
                                if(e.target.checked) setFormData({...formData, validTill: ''});
                                setErrors(prev => ({...prev, validTill: false}));
                            }} className="rounded text-blue-600"/>
                            No Expiry (Infinity)
                        </label>
                    </label>
                    <div className="mt-1 flex items-center gap-2">
                        <Calendar size={16} className={noExpiry ? 'text-gray-200' : 'text-gray-400'}/>
                        <input 
                        id="validTill"
                        ref={el => { fieldRefs.current['validTill'] = el; }}
                        type="datetime-local"
                        min={formData.validFrom || new Date().toISOString().slice(0, 16)}
                        max="2030-12-31T23:59"
                        disabled={noExpiry}
                        className={`block w-full rounded-md shadow-sm p-2 border sm:text-sm ${noExpiry ? 'bg-gray-100 text-gray-400 cursor-not-allowed border-gray-300' : errors.validTill ? 'border-red-500 ring-1 ring-red-500 animate-shake' : 'border-gray-300'}`}
                        value={formData.validTill || ''}
                        onChange={(e) => {
                            const selectedDate = new Date(e.target.value);
                            const startDate = formData.validFrom ? new Date(formData.validFrom) : new Date();
                            
                            // Validate that end date is after start date
                            if (selectedDate <= startDate) {
                                setErrors(prev => ({...prev, validTill: true}));
                                return;
                            }
                            
                            // Validate year range (current year to 2030)
                            const selectedYear = selectedDate.getFullYear();
                            const currentYear = new Date().getFullYear();
                            if (selectedYear < currentYear || selectedYear > 2030) {
                                setErrors(prev => ({...prev, validTill: true}));
                                return;
                            }
                            
                            setFormData({...formData, validTill: e.target.value});
                            setErrors(prev => ({...prev, validTill: false}));
                        }}
                        onBlur={(e) => {
                            // Additional validation on blur for manual input
                            const value = e.target.value;
                            if (value && !noExpiry) {
                                const selectedDate = new Date(value);
                                const startDate = formData.validFrom ? new Date(formData.validFrom) : new Date();
                                
                                if (selectedDate <= startDate || selectedDate.getFullYear() > 2030) {
                                    setErrors(prev => ({...prev, validTill: true}));
                                    e.target.focus();
                                }
                            }
                        }}
                        />
                    </div>
                    {errors.validTill && <p className="text-red-500 text-xs mt-1">End date must be after start date (current year to 2030)</p>}
                    <p className="text-xs text-gray-400 mt-1">Must be after start date (current year to 2030)</p>
                </div>

                <div className="col-span-1">
                    <label htmlFor="totalUsageLimit" className="block text-sm font-medium text-gray-700">Global Total Usage Limit <span className="text-red-500">*</span></label>
                    <input 
                    id="totalUsageLimit"
                    ref={el => { fieldRefs.current['totalUsageLimit'] = el; }}
                    type="number"
                    className={inputClass('totalUsageLimit')}
                    value={formData.totalUsageLimit ?? ''}
                    onChange={(e) => {
                        setFormData({...formData, totalUsageLimit: e.target.value === '' ? '' as any : Number.parseInt(e.target.value)});
                         if(e.target.value) setErrors(prev => ({...prev, totalUsageLimit: false}));
                    }}
                    />
                    {errors.totalUsageLimit && <p className="text-red-500 text-xs mt-1">Limit is required</p>}
                </div>
                 <div className="col-span-1">
                    <label className="block text-sm font-medium text-gray-700">Per User Usage Limit</label>
                    <input 
                    type="number"
                    disabled={true} 
                    className="mt-1 block w-full rounded-md border-gray-300 bg-gray-100 shadow-sm p-2 border text-gray-500 cursor-not-allowed"
                    value={formData.userLimit || 1}
                    title="Strictly single use per user for Platform coupons"
                    />
                    <p className="text-[10px] text-gray-500 mt-1">Platform coupons are strictly 1 use per user.</p>
                </div>
                </div>

                </div>
                                
                {/* 🎨 Coupon Design Customization */}
                <div className="border-t border-gray-200 mt-8 pt-6">
                    <h3 className="text-xs font-black text-gray-900 uppercase tracking-widest mb-6 flex items-center gap-2">
                        <div className="w-1 h-3 bg-purple-500 rounded-full"></div> Coupon Design
                    </h3>
                    <CouponCustomization
                        styling={formData.config?.styling || DEFAULT_COUPON_STYLING}
                        onStylingChange={(newStyling) => setFormData({
                            ...formData, 
                            config: { ...(formData.config || (DEFAULT_COUPON_CONFIG as any)), styling: newStyling }
                        })}
                        couponCode={formData.code || 'CODE'}
                        discountValue={formData.config?.discountValue || 0}
                        discountMode={formData.mode || 'PERCENTAGE'}
                    />
                </div>
            </div>

            {/* Fixed Footer for Actions */}
            <div className="p-6 border-t border-gray-100 bg-gray-50/50 flex justify-end gap-3 shrink-0 rounded-bl-2xl">
                <button 
                    onClick={onClose}
                    className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 text-sm font-medium transition-colors"
                >
                    Cancel
                </button>
                <button 
                    onClick={handleSaveClick}
                    className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm font-medium shadow-md transition-all active:scale-95"
                >
                    {couponToEdit ? 'Update Coupon' : 'Create Coupon'}
                </button>
            </div>
        </div>

            {/* Right Side: Design Preview Sidebar (Sticky-ish / Scrollable) */}
            <div className="w-full lg:w-[400px] h-full bg-gray-50 flex flex-col min-h-0 border-l border-gray-100 shrink-0">
                <div className="p-8 flex-1 overflow-y-auto pt-16 flex flex-col items-center custom-scrollbar">

                <div className="w-full flex flex-col items-center">
                    <h3 className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] mb-8">Live Design Preview</h3>

                {/* Live Ticket Preview — uses CouponPreview so design changes reflect instantly */}
                <div className="bg-gray-900 rounded-2xl p-6 w-full flex items-center justify-center overflow-hidden mb-6 shadow-inner">
                    <div className="transform scale-[0.75] sm:scale-[0.85] lg:scale-[0.85] origin-top transition-transform">
                        <CouponPreview
                            styling={previewStyling}
                            couponCode={formData.code || 'CODE'}
                            discountValue={formData.config?.discountValue || 0}
                            discountMode={formData.mode || 'PERCENTAGE'}
                            imageUrl={previewStyling.imageUrl}
                        />
                    </div>
                </div>

                {/* Code copy + meta */}
                <div className="w-full space-y-3">
                    <div className="relative group">
                        <div className="rounded-lg border-2 border-dashed border-gray-200 p-2.5 flex flex-col items-center bg-white">
                            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-0.5">Coupon Code</span>
                            <span className="text-base font-mono font-bold tracking-wider text-gray-900">
                                {formData.code || 'CODE'}
                            </span>
                        </div>
                        {formData.code && (
                            <button
                                onClick={handleCopyCode}
                                className="absolute top-1/2 -translate-y-1/2 right-2 p-1.5 bg-white shadow-sm border border-gray-200 rounded hover:bg-gray-50 text-gray-500 hover:text-blue-600 transition-colors"
                                title="Copy Code"
                            >
                                {copied ? <Check size={14} className="text-green-600"/> : <Copy size={14} />}
                            </button>
                        )}
                        {copied && (
                            <div className="absolute top-0 right-0 -mt-7 bg-black text-white text-xs px-2 py-1 rounded shadow-lg">
                                Copied!
                            </div>
                        )}
                    </div>
                    <p className="text-gray-400 text-xs text-center leading-relaxed">
                        {formData.description || 'Description will appear here...'}
                    </p>
                    <div className="space-y-1">
                        <div className="flex items-start text-xs text-gray-500">
                            <Check size={12} className="mr-2 text-green-500 mt-0.5 shrink-0" />
                            <span>Valid for {scope === 'SPECIAL' ? `${selectedVendors.length} selected vendors` : 'all eligible adventures'}</span>
                        </div>
                        {formData.totalUsageLimit && (
                            <div className="flex items-start text-xs text-gray-500">
                                <AlertCircle size={12} className="mr-2 text-orange-500 mt-0.5 shrink-0" />
                                <span>Limited to first {formData.totalUsageLimit} redemptions</span>
                            </div>
                        )}
                        {formData.validTill && (
                            <div className="flex items-start text-xs text-gray-500">
                                <Clock size={12} className="mr-2 text-blue-500 mt-0.5 shrink-0" />
                                <span>Expires: {new Date(formData.validTill).toLocaleDateString()}</span>
                            </div>
                        )}
                    </div>
                </div>
                {/* Influencer Summary Block */}
                {scope === 'INFLUENCER' && (
                    <div className="mt-4 w-full max-w-xs bg-indigo-50 border border-indigo-100 p-4 rounded-xl">
                        <h4 className="text-xs font-bold text-indigo-700 uppercase mb-2 flex items-center gap-1">
                            <BarChart size={12}/> Commission Summary
                        </h4>
                        <div className="text-xs space-y-1 text-indigo-900">
                            <div className="flex justify-between">
                                <span className="text-indigo-500">Type:</span>
                                <span className="font-bold">{formData.config?.commissionType}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-indigo-500">Rate:</span>
                                <span className="font-bold">
                                    {formData.config?.commissionType === 'TIERED' 
                                    ? `${commissionSlabs.length} Slabs Configured` 
                                    : (formData.config?.commissionType === 'FLAT' ? `₹${formData.config?.commissionValue || 0}` : `${formData.config?.commissionValue || 0}%`)}
                                </span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-indigo-500">Lock-in:</span>
                                <span className="font-bold">{formData.config?.payoutRules?.lockInDays || 7} Days</span>
                            </div>
                        </div>
                    </div>
                )}
                    </div>
                </div>
            </div>
        </div>
    </div>
        <ConfirmationModal 
            isOpen={showConfirm}
            title={couponToEdit ? "Update Coupon?" : "Create New Coupon?"}
            message={`Are you sure you want to ${couponToEdit ? 'update' : 'create'} the coupon "${formData.code}"? It will be saved as a draft initially.`}
            type="SUCCESS"
            confirmText={couponToEdit ? "Update" : "Create"}
            onConfirm={performSave}
            onCancel={() => setShowConfirm(false)}
        />
    </>
  );
};

export default CouponModal;
