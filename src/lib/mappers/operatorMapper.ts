import { Operator, ApplicationStatus } from "../../../types";
const buildDocument = ( name: string, path?: string | null, verified?: boolean ) => ({
  name,
  isUploaded: Boolean(path),
  url: normalizeImagePath(path),
  status: path ? (verified ? 'approved' : 'pending') : 'pending',
});
export const imagePath= (path?: string | null) =>{
  const baseUrl = `${import.meta.env.VITE_IMAGE_URL}arbo-trck-back/`;
  return `${baseUrl}${path}`;
}
export const normalizeImagePath = (path?: string | number | null) => {
  if (!path || path === 0 || path === "0") return null;
  const pathStr = String(path);
  if (pathStr.startsWith("http")) return pathStr;
  const baseUrl = import.meta.env.VITE_IMAGE_URL?.replace(/\/+$/, '');
  const cleanedPath = pathStr.replace(/^.*arbo-trck-back\//, "arbo-trck-back/").replace(/^\/+/, "");
  return `${baseUrl}/${cleanedPath}`;
};

export const mapVendorToOperator = (item: any): Operator => {
  const company = typeof item.company_info === "string" ? JSON.parse(item.company_info) : {};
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
      item.business_license_path,
      item.business_license_path ||true
    ),
    buildDocument(
      "Board Resolution",
      item.experience_certificate_path,
      item.experience_certificate_path ||true
    ),
    buildDocument(
      "Cert. of Incorporation",
      item.insurance_policy_path,
      item.insurance_policy_path ||true
    )
  ];

  return {
    id: item.id.toString(),
    userId: item.user_id.toString(),
    operatorId: item.id.toString(),
    operatorName: item.OperatorDetails?.operatorName || company.contact_person || item.account_holder_name,
    businessType: item.business_type || company.business_type || "",
    businessLogo: normalizeImagePath(item?.business_logo|| ""),
    businessName: item.business_name || company.company_name || "",
    businessEntity: item?.business_entity || "",
    accountHolder: item?.account_holder_name || "",
    email: item.OperatorDetails?.operatorEmail || company.email || "",
    phone: item.OperatorDetails?.operatorMobile || company.phone || "",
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
