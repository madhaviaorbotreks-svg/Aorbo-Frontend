
import React, { useState, useEffect } from 'react';
import { Vendor, VendorStatus, AuditLog } from  '../../../../Type/vendorManagementTypes';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card';
import { Badge } from '../ui/Badge';
import { EditIcon, BanIcon, PauseIcon, CheckCircleIcon, XCircleIcon, FileIcon, DownloadIcon } from '../icons';
import { ToastType } from '../ui/Toast';
import { getCredibilityBreakdown } from '../utils';
import { apiVendorManagement } from '../../../../lib/vendorManaService';
import { BusinessEntity } from '../../../../../types';

interface ProfileSectionProps {
  vendor: Vendor;
  onSuspend: (vendorIds: string[], reason: string, days: number) => void;
  onBan: (vendorIds: string[]) => void;
  onActivate: (vendorIds: string[]) => void;
  onBack: () => void;
  onUpdate: (vendor: Vendor) => void;
  showToast: (message: string, type?: ToastType) => void;
}

interface LoginHistoryModalProps {
  vendorId: number|string; onClose: () => void;
}
const LoginHistoryModal: React.FC<LoginHistoryModalProps> = ({ vendorId, onClose }) => {
    const [logList, setLogList] = useState<AuditLog[]>([]);
    const [loading, setLoading] = useState<boolean>(false);
    useEffect(() => {
        if (vendorId) {
            fetchLogs();
        }
    }, [vendorId]);
    const fetchLogs = async () => {
        try {
            setLoading(true);
            const response = await apiVendorManagement.auditList( vendorId, {});
            if (response?.success) {
                setLogList(response.data || []);
            }
        } catch (error) {
            console.error("Error fetching audit logs:", error);
        } finally {
            setLoading(false);
        }
    };
    const formatDateTime = (dateString: string) => {
        if (!dateString) return "N/A";
        return new Date(dateString).toLocaleString();
    };
    return (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex justify-center items-center p-4">
            <div className="bg-white rounded-xl shadow-2xl w-full max-w-3xl max-h-[90vh] flex flex-col border border-slate-200">
                <div className="p-6 sticky top-0 bg-white border-b border-slate-100 rounded-t-xl">
                    <div className="flex justify-between items-center">
                        <h2 className="text-xl font-bold text-slate-900">Recent Login History</h2>
                        <button onClick={onClose} className="text-slate-400 hover:text-slate-600 transition-colors"><XCircleIcon className="h-6 w-6" /></button>
                    </div>
                </div>
                <div className="p-6 overflow-y-auto">
                    {loading ? (
                        <div className="text-center text-slate-500 py-10">
                            Loading login history...
                        </div>
                    ) : (
                        <table className="min-w-full divide-y divide-slate-200">
                            <thead className="bg-slate-50">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase">
                                        Date & Time
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase">
                                        IP Address
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-slate-100">
                                {logList?.length > 0 ? (
                                    logList.map((log) => (
                                        <tr key={log.id}>
                                            <td className="px-6 py-4 text-sm text-slate-600">
                                                {formatDateTime(log.timestamp)}
                                            </td>
                                            <td className="px-6 py-4 text-sm font-mono text-slate-600">
                                                {"N/A"}
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td
                                            colSpan={4}
                                            className="px-6 py-8 text-center text-slate-400 text-sm"
                                        >
                                            No login history available.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    )}
                </div>
            </div>
        </div>
    );
};

const DetailItem: React.FC<{ label: string; value: React.ReactNode; }> = ({ label, value }) => (
    <div className="grid grid-cols-2 gap-4 py-3 border-b border-slate-100 last:border-0">
        <dt className="text-sm font-medium text-slate-500">{label}</dt>
        <dd className="text-sm text-slate-900 font-medium flex items-center">{value}</dd>
    </div>
);

const EditableDetailItem: React.FC<{ label: string; name: string; value: string; onChange: (e: React.ChangeEvent<HTMLInputElement>) => void; }> = ({ label, name, value, onChange }) => (
    <div className="grid grid-cols-2 gap-4 py-3 items-center border-b border-slate-100 last:border-0">
        <label htmlFor={name} className="text-sm font-medium text-slate-500">{label}</label>
        <input
            type="text"
            id={name}
            name={name}
            value={value}
            onChange={onChange}
            className="text-sm text-slate-900 border border-slate-300 rounded-lg p-2 bg-white focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-shadow"
        />
    </div>
);


export const ProfileSection: React.FC<ProfileSectionProps> = ({ vendor, onSuspend, onBan, onActivate, onBack, onUpdate, showToast }) => {
    const [isEditing, setIsEditing] = useState(false);
    const [isSuspendModalOpen, setIsSuspendModalOpen] = useState(false);
    const [isLoginHistoryOpen, setIsLoginHistoryOpen] = useState(false);
    const [suspensionReason, setSuspensionReason] = useState('');
    const [suspensionDays, setSuspensionDays] = useState('');
    const [adminNotes, setAdminNotes] = useState(vendor.adminNotes || '');
    const [editableVendor, setEditableVendor] = useState<Vendor>(vendor);
  const documents = [
      {key:"Labour License",value: vendor?.labour_license_path},
      {key:"Business Logo",value: vendor?.business_logo},
      { key: "PAN Card", value: vendor?.pan_card_path},
      {key: "ID Proof (Aadhar/Passport)",value: vendor?.id_proof_path},
      {key: "Cancelled Cheque / Passbook",value: vendor?.cancelled_cheque_path},
      {key: "GSTIN Certificate",value: vendor?.gstin_certificate_path},
      {key: "MSME Certificate",value: vendor?.msme_certificate_path},
    ];
    const getRequiredEntityDocs = (entity: string) => {
    switch (entity) {
        case BusinessEntity.SOLE_PROPRIETORSHIP:
        return [{key:"Shop & Est. License",value: vendor?.shop_establishment_path}];
        case BusinessEntity.PARTNERSHIP:
        return [{key:"Shop License",value: vendor?.shop_establishment_path}];
        case BusinessEntity.PRIVATE_LIMITED:
        case BusinessEntity.LLP:
        return [{key:"Cert. of Incorporation",value: vendor?.insurance_policy_path}, {key: "Board Resolution",value: vendor?.experience_certificate_path}];
        default:
        return [{key:"Labour License",value: vendor?.labour_license_path}];
    }
    };
    const entityDocs = getRequiredEntityDocs(vendor?.business_entity);
    const allDocuments = [...documents, ...entityDocs];
    useEffect(() => {
        setEditableVendor(vendor);
        setAdminNotes(vendor.adminNotes || '');
    }, [vendor]);

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        const keys = name.split('.');
        if (keys.length > 1) {
            setEditableVendor(prev => ({
                ...prev,
                [keys[0]]: {
                    ...(prev[keys[0] as keyof Vendor] as object),
                    [keys[1]]: value
                }
            }));
        } else {
            setEditableVendor(prev => ({ ...prev, [name]: value }));
        }
    };
    
    const handleSave = () => {
        onUpdate(editableVendor);
        setIsEditing(false);
        showToast('Profile updated successfully!', 'success');
    };

    const handleCancel = () => {
        setEditableVendor(vendor);
        setIsEditing(false);
    };
    
    const handleSaveNotes = async () => {
        const result = await apiVendorManagement.saveNotes({ "vendor_id":vendor.user_id, "notes":adminNotes });
        if(result?.success){
            onUpdate({ ...vendor, adminNotes });
            showToast('Admin notes saved successfully.', 'success');
            setAdminNotes("");
        }       
    };

    const handleBan = async () => {
        if (window.confirm(`Are you sure you want to permanently ban ${vendor.companyName}? This action cannot be undone.`)) {
            const result = await apiVendorManagement?.statusChange({
                "user_id":vendor.user_id, "status": "banned", "suspended_reason":"", "suspended_time":""
            });
            showToast(result?.message || `Successfully banned vendor.`, 'error');
            onBan([vendor.id]);
            onBack();
        }
    }
    
    const handleReactivate = async () => {
        const result = await apiVendorManagement.statusChange({"user_id":vendor.user_id, "status": "active", "suspended_reason":"", "suspended_time":''});
        onActivate([vendor.id]);
    }

    const handleConfirmSuspend = async () => {
        const days = parseInt(suspensionDays, 10);
        if (suspensionReason && !isNaN(days) && days > 0) {
            const result = await apiVendorManagement.statusChange({"user_id":vendor.user_id, "status": "suspended", "suspended_reason":suspensionReason, "suspended_time":days});
            onSuspend([vendor.id], suspensionReason, days);
            setIsSuspendModalOpen(false);
            setSuspensionReason('');
            setSuspensionDays('');
            onBack();
        } else {
            alert('Please provide a valid reason and number of days.');
        }
    };
    
    const getStatusColor = (status: VendorStatus) => {
        switch (status) {
          case VendorStatus.Active:
            return 'bg-emerald-100 text-emerald-800 border border-emerald-200';
          case VendorStatus.Suspended:
            return 'bg-amber-100 text-amber-800 border border-amber-200';
          case VendorStatus.Banned:
            return 'bg-rose-100 text-rose-800 border border-rose-200';
        }
    };

    const breakdown = getCredibilityBreakdown(vendor);
    const scoreColor = breakdown.score >= 4.0 ? 'text-emerald-600' : breakdown.score >= 2.5 ? 'text-amber-600' : 'text-rose-600';
const getDocumentUrl = (path: string | undefined): string | null => {
  if (!path) return null;
  
  // If path already starts with http/https, return as is
  if (path.startsWith('http://') || path.startsWith('https://')) {
    return path;
  }
  
  // Get base URL from environment variable
  const baseUrl = import.meta.env.VITE_IMAGE_URL || 'https://api.aorbotreks.co.in';
  
  // Clean the path - remove various prefixes that might be present
  let cleanPath = path
    .replace(/^\/var\/www\/html\//, '')
    .replace(/^\/var\/www\//, '')
    .replace(/^html\//, '')
    .replace(/^public\//, '')
    .replace(/^uploads\//, '')
    .replace(/^storage\//, '');
  
  // Ensure path starts with /storage/ for document serving
  if (!cleanPath.startsWith('/storage/')) {
    // If it doesn't start with storage/, assume it's in documents folder
    if (!cleanPath.startsWith('storage/')) {
      cleanPath = `/storage/documents/${cleanPath}`;
    } else {
      cleanPath = `/${cleanPath}`;
    }
  }
  
  // Get auth token from localStorage
  const token = localStorage.getItem('aorboToken');
  
  // Construct final URL
  const url = `${baseUrl}${cleanPath}`;
  
  // Add token for authentication (required for /storage/documents)
  if (token) {
    return `${url}?token=${encodeURIComponent(token)}`;
  }
  
  return url;
};
  return (
    <>
    <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <Card className="lg:col-span-2">
                <CardHeader className="pb-2">
                    <CardTitle>Credibility Score Breakdown</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="flex items-center justify-between p-3 bg-slate-50 rounded-lg border border-slate-100">
                        <span className="text-sm font-medium text-slate-500">Overall Score</span>
                        <div className="flex items-center space-x-2">
                            <span className={`font-extrabold text-3xl ${scoreColor}`}>{breakdown.score.toFixed(2)}</span>
                            <span className="text-slate-400 text-sm font-medium">/ 5.0</span>
                        </div>
                    </div>
                     <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm pt-2">
                         <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-100">
                            <div className="flex justify-between mb-1">
                                <p className="text-slate-500 text-xs">Rating Score (60%)</p>
                                <span className="text-emerald-600 font-bold">{breakdown.components.rating.contribution.toFixed(2)} pts</span>
                            </div>
                            <p className="font-semibold text-slate-800 text-lg">{breakdown.components.rating.score.toFixed(1)}</p>
                         </div>
                         <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-100">
                            <div className="flex justify-between mb-1">
                                <p className="text-slate-500 text-xs">Dispute Resolution (25%)</p>
                                <span className="text-indigo-600 font-bold">{breakdown.components.disputes.contribution.toFixed(2)} pts</span>
                            </div>
                            <p className="font-semibold text-slate-800 text-lg">{breakdown.components.disputes.score.toFixed(1)}</p>
                         </div>
                         <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-100">
                            <div className="flex justify-between mb-1">
                                <p className="text-slate-500 text-xs">Cancellation Impact (15%)</p>
                                <span className="text-amber-600 font-bold">{breakdown.components.cancellations.contribution.toFixed(2)} pts</span>
                            </div>
                            <p className="font-semibold text-slate-800 text-lg">{breakdown.components.cancellations.score.toFixed(1)}</p>
                         </div>
                    </div>
                </CardContent>
            </Card>

            <Card>
                <CardHeader className="pb-2">
                    <CardTitle>Admin Controls</CardTitle>
                </CardHeader>
                <CardContent className="flex flex-col space-y-3 pt-2">
                    {isEditing ? (
                        <>
                            <button onClick={handleSave} className="flex items-center justify-center w-full px-4 py-2.5 text-sm font-semibold text-white bg-emerald-600 rounded-lg hover:bg-emerald-700 transition-colors shadow-sm">
                                <CheckCircleIcon className="w-4 h-4 mr-2" /> Save Changes
                            </button>
                            <button onClick={handleCancel} className="flex items-center justify-center w-full px-4 py-2.5 text-sm font-semibold text-slate-700 bg-slate-100 rounded-lg hover:bg-slate-200 transition-colors">
                                <XCircleIcon className="w-4 h-4 mr-2" /> Cancel
                            </button>
                        </>
                    ) : (
                        <>
                            <button onClick={() => setIsEditing(true)} className="flex items-center justify-center w-full px-4 py-2.5 text-sm font-semibold text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 transition-colors shadow-sm shadow-indigo-500/30">
                                <EditIcon className="w-4 h-4 mr-2" /> Edit Profile
                            </button>
                            {vendor.status === VendorStatus.Active && (
                                <>
                                    <button onClick={() => setIsSuspendModalOpen(true)} className="flex items-center justify-center w-full px-4 py-2.5 text-sm font-semibold text-white bg-amber-500 rounded-lg hover:bg-amber-600 transition-colors shadow-sm shadow-amber-500/30">
                                        <PauseIcon className="w-4 h-4 mr-2" /> Suspend
                                    </button>
                                    <button onClick={handleBan} className="flex items-center justify-center w-full px-4 py-2.5 text-sm font-semibold text-white bg-rose-600 rounded-lg hover:bg-rose-700 transition-colors shadow-sm shadow-rose-500/30">
                                        <BanIcon className="w-4 h-4 mr-2" /> Ban
                                    </button>
                                </>
                            )}
                            {(vendor.status === VendorStatus.Suspended || vendor.status === VendorStatus.Banned) && (
                                <button onClick={handleReactivate} className="flex items-center justify-center w-full px-4 py-2.5 text-sm font-semibold text-white bg-emerald-600 rounded-lg hover:bg-emerald-700 transition-colors shadow-sm">
                                    <CheckCircleIcon className="w-4 h-4 mr-2" /> Reactivate
                                </button>
                            )}
                        </>
                    )}
                </CardContent>
            </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-6">
                <Card>
                    <CardHeader><CardTitle>Personal Information</CardTitle></CardHeader>
                    <CardContent>
                        <dl>
                            <DetailItem label="Full Name" value={vendor?.OperatorDetails?.operatorName} />
                            <DetailItem label="Contact Phone" value={vendor?.OperatorDetails?.operatorMobile} />
                            <DetailItem label="Contact Email" value={vendor?.OperatorDetails?.operatorEmail} />
                            {/* <DetailItem label="Personal Address" value={vendor?.address} /> */}
                        </dl>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader><CardTitle>Business Information</CardTitle></CardHeader>
                    <CardContent>
                        <dl>
                            <DetailItem label="Business Name" value={vendor?.business_name} />
                            <DetailItem label="Business Type" value={vendor?.business_type} />
                            <DetailItem label="Business Entity" value={vendor?.business_entity} />
                            <DetailItem label="Business Address" value={vendor?.address} />
                            <DetailItem label="GSTIN Number" value={vendor?.gstin || <span className="text-slate-400">Not Provided / ---</span>} />
                        </dl>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader><CardTitle>Account Statistics</CardTitle></CardHeader>
                    <CardContent>
                        <dl>
                            <DetailItem label="Account Status" value={<Badge className={getStatusColor(vendor.status)}>{vendor.status}</Badge>} />
                            <DetailItem label="Years of Experience" value={`${vendor?.yoe || 0} Years`} />
                            <DetailItem label="Last Logout IP" value={<button onClick={() => setIsLoginHistoryOpen(true)} className="text-indigo-600 hover:text-indigo-800 hover:underline font-medium">{vendor.lastLogoutAddress} (View History)</button>} />
                        </dl>
                    </CardContent>
                </Card>
            </div>

            <div className="space-y-6">
                <Card>
                    <CardHeader><CardTitle>Documents</CardTitle></CardHeader>
                          <CardContent className="space-y-3">
                      {allDocuments.map(({ key, value }) => {
                                  const docUrl = getDocumentUrl(value);
                                  const isPdf = value?.toLowerCase().includes('.pdf');
                                  const isImage = value ? /\.(jpg|jpeg|png|gif|webp)$/i.test(value.toLowerCase()) : false;

                                  return (
                                      <div key={key} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg border border-slate-100 hover:bg-slate-100 transition-colors">
                                          <div className="flex items-center space-x-2">
                                              <span className="text-sm font-medium text-slate-700">{key}</span>
                                              {isPdf && <span className="text-xs bg-red-100 text-red-700 px-2 py-1 rounded">PDF</span>}
                                              {isImage && <span className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded">IMG</span>}
                                          </div>
                                          {docUrl ? (
                                              <a
                                                  href={docUrl}
                                                  target="_blank"
                                                  rel="noopener noreferrer"
                                                  className="flex items-center text-sm font-semibold text-indigo-600 hover:text-indigo-700 hover:underline group"
                                                  onClick={(e) => {
                                                      // Add click tracking for debugging
                                                      console.log('Document clicked:', {
                                                          key,
                                                          originalPath: value,
                                                          finalUrl: docUrl,
                                                          isPdf,
                                                          isImage
                                                      });
                                                  }}
                                              >
                                                  <DownloadIcon className="w-4 h-4 mr-1 group-hover:translate-y-[-1px] transition-transform" />
                                                  {isPdf ? 'View PDF' : 'View'}
                                              </a>
                                          ) : (
                                              <span className="text-xs text-slate-400 font-medium italic">Not Provided</span>
                                          )}
                                      </div>
                                  );
                              })}
                          </CardContent>
                </Card>

                 <Card>
                    <CardHeader><CardTitle>Bank Details</CardTitle></CardHeader>
                    <CardContent>
                        <dl className="space-y-1">
                            <DetailItem label="Account Holder Name" value={vendor?.account_holder_name}/>
                            <DetailItem label="Bank Name" value={vendor?.bank_name}/>
                            <DetailItem label="Account Number" value={vendor?.account_number}/>
                            <DetailItem label="IFSC Code" value={vendor?.ifsc_code}/>
                        </dl>
                    </CardContent>
                </Card>
                
                <Card>
                    <CardHeader><CardTitle>Admin Notes</CardTitle></CardHeader>
                    <CardContent className="space-y-3">
                        <textarea
                            value={adminNotes}
                            onChange={(e) => setAdminNotes(e.target.value)}
                            rows={3}
                            className="w-full p-3 border border-slate-200 rounded-lg text-sm bg-white focus:ring-2 focus:ring-indigo-500 outline-none"
                            placeholder="Add internal notes..."
                        />
                        <button onClick={handleSaveNotes} className="w-full px-4 py-2 text-sm font-semibold text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 shadow-sm transition-colors">Save Notes</button>
                    </CardContent>
                </Card>
            </div>
        </div>
    </div>
    {isSuspendModalOpen && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex justify-center items-center p-4">
          <div className="bg-white rounded-xl shadow-2xl p-8 w-full max-w-md">
            <h3 className="text-xl font-bold text-slate-900 mb-2">Suspend Vendor</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">Reason</label>
                <input type="text" value={suspensionReason} onChange={e => setSuspensionReason(e.target.value)} className="w-full border border-slate-300 rounded-lg py-2 px-3 outline-none focus:ring-2 focus:ring-amber-500" placeholder="e.g. Policy Violation" />
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">Duration (Days)</label>
                <input type="number" value={suspensionDays} onChange={e => setSuspensionDays(e.target.value)} className="w-full border border-slate-300 rounded-lg py-2 px-3 outline-none focus:ring-2 focus:ring-amber-500" placeholder="30" />
              </div>
            </div>
            <div className="mt-6 flex justify-end space-x-3">
              <button onClick={() => setIsSuspendModalOpen(false)} className="px-4 py-2 text-sm font-medium text-slate-600 hover:text-slate-800">Cancel</button>
              <button onClick={handleConfirmSuspend} className="px-4 py-2 text-sm font-medium text-white bg-amber-500 rounded-lg hover:bg-amber-600">Confirm</button>
            </div>
          </div>
        </div>
      )}
      {isLoginHistoryOpen && <LoginHistoryModal vendorId={vendor?.id} onClose={() => setIsLoginHistoryOpen(false)} />}
    </>
  );
};
