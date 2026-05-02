import { Operator, ApplicationStatus } from "../../../types";
const buildDocument = ( name: string, path?: string | null, verified?: boolean ) => ({
  name,
  isUploaded: Boolean(path),
  url: normalizeImagePath(path),
  status: path ? (verified ? 'approved' : 'pending') : 'pending',
});
export const imagePath= (path?: string | null) =>{
  if (!path) return '';
  // Already an absolute URL (Cloudinary, http, https) — return as-is
  if (path.startsWith('http://') || path.startsWith('https://')) return path;
  // Server absolute path like /var/www/html/arbo-trck-back/storage/...
  // Extract the part after arbo-trck-back/ and build URL
  if (path.includes('arbo-trck-back/')) {
    const idx = path.indexOf('arbo-trck-back/');
    const relativePart = path.substring(idx);
    const baseUrl = `${import.meta.env.VITE_IMAGE_URL}`.replace(/\/+$/, '');
    return `${baseUrl}/${relativePart}`;
  }
  const baseUrl = `${import.meta.env.VITE_IMAGE_URL}arbo-trck-back/`;
  return `${baseUrl}${path}`;
}
export const normalizeImagePath = (path?: string | number | null) => {
  if (!path || path === 0 || path === "0") return null;
  const pathStr = String(path);
  
  // Already absolute URL (Cloudinary etc.) — return as-is
  if (pathStr.startsWith("http")) return pathStr;
  
  // Windows backslash paths — convert to forward slashes
  const normalized = pathStr.replace(/\\/g, '/');
  
  // Bug #13 Fix: Handle different path formats
  // 1. If path starts with 'storage/', use it as-is (new format)
  // 2. If path contains 'arbo-trck-back/', extract filename and use storage/documents (legacy format)
  // 3. Otherwise, assume it's just a filename in storage/documents
  
  let finalPath = '';
  
  if (normalized.startsWith('storage/')) {
    // New format: storage/documents/filename.png
    finalPath = normalized;
  } else if (normalized.includes('arbo-trck-back/')) {
    // Legacy format: arbo-trck-back/bang/documents/document/1/filename.png
    // Extract just the filename and use storage/documents
    const filename = normalized.split('/').pop();
    finalPath = `storage/documents/${filename}`;
  } else if (normalized.includes('/')) {
    // Has path separators but not our known formats
    // Extract filename and use storage/documents
    const filename = normalized.split('/').pop();
    finalPath = `storage/documents/${filename}`;
  } else {
    // Just a filename
    finalPath = `storage/documents/${normalized}`;
  }
  
  // Build full URL
  const baseUrl = import.meta.env.VITE_IMAGE_URL?.replace(/\/+$/, '') || 'http://localhost:3001';
  let fullUrl = `${baseUrl}/${finalPath}`;
  
  // Bug #13 Fix: Add token to URL for authenticated image access
  // Images in <img> tags can't send Authorization headers, so we use query parameter
  if (finalPath.startsWith('storage/documents/')) {
    const token = localStorage.getItem('aorboToken');
    if (token) {
      fullUrl += `?token=${token}`;
    }
  }
  
  return fullUrl;
};

export const mapVendorToOperator = (item: any): Operator => {
  const company = typeof item.company_info === "string" ? JSON.parse(item.company_info) : {};
  
  // BUG FIX #8.1: Ensure business_logo is properly extracted and normalized
  // Handle both direct field and nested company_info
  const businessLogoPath = item.business_logo || company.business_logo || null;
  
  const documents = [
    buildDocument(
      "PAN Card",
      item.pan_card_path,
      item.pan_card_verified
    ),
    buildDocument(
      "ID Proof (Aadhar/Passport)",
      item.id_proof_path,
      item.id_proof_verified
    ),
    buildDocument(
      "Cancelled Cheque / Passbook",
      item.cancelled_cheque_path,
      item.cancelled_cheque_verified
    ),
    buildDocument(
      "GSTIN Certificate",
      item.gstin_certificate_path,
      item.gstin_certificate_verified
    ),
    buildDocument(
      "MSME Certificate",
      item.msme_certificate_path,
      item.msme_certificate_verified
    ),
    buildDocument(
      "Shop & Est. License",
      item.shop_establishment_path,
      item.shop_establishment_verified
    ),
    buildDocument(
      "Shop License",
      item.shop_establishment_path,
      item.shop_establishment_verified
    ),
    buildDocument(
      "Business Logo",
      item.business_logo,
      item.business_logo_verified ||true
    ),
    buildDocument(
      "Labour License",
      item.labour_license_path,
      item.labour_license_verified
    ),
    buildDocument(
      "Board Resolution",
      item.experience_certificate_path,
      item.experience_certificate_verified
    ),
    buildDocument(
      "Cert. of Incorporation",
      item.insurance_policy_path,
      item.insurance_policy_verified
    )
  ];

  return {
    id: item.id.toString(),
    userId: item.user_id.toString(),
    // Bug #13 Fix: Use vin_id as operator ID (reference ID) instead of database ID
    operatorId: item.vin_id || item.id.toString(),
    operatorName: item.OperatorDetails?.operatorName || item.user?.name || company.contact_person || item.account_holder_name || item.business_name || "Unknown Vendor",
    businessType: item.business_type || company.business_type || "",
    // BUG FIX #8.1: Use the extracted businessLogoPath with proper fallback
    businessLogo: normalizeImagePath(businessLogoPath) || "",
    businessName: item.business_name || company.company_name || "",
    businessEntity: item?.business_entity || "",
    accountHolder: item?.account_holder_name || "",
    email: item.OperatorDetails?.operatorEmail || item.user?.email || company.email || "",
    phone: item.OperatorDetails?.operatorMobile || item.user?.phone || company.phone || "",
    gstin: item?.gstin || "",
    personalAddress: item?.address || "",
    city: item?.city || "",
    state: item?.state || "",
    pincode: item?.pincode || "",
    businessAddress: item.business_address || item.address || company.address || "",
    updatedAt: item?.updatedAt || "",
    submissionDate: item.createdAt,
    kyc_status: item?.kyc_status || "",
    status: item.application_status ?? ApplicationStatus.NEW,
    status_reason: item.status_reason || "",
// fieldChanges:
    bankName: item.bank_name || company.bank_name || "",
    accountNumber: item.account_number || company.account_number || "",
    ifsc: item.ifsc_code || company.ifsc || "",
    documents,
  };
};
