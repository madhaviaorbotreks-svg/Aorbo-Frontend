import { Operator, ApplicationStatus } from "../../../types";

export const mapVendorToOperator = (item: any): Operator => {
  const company = typeof item.company_info === "string" ? JSON.parse(item.company_info) : {};

  return {
    id: item.id.toString(),
    userId: item.user_id.toString(),
    operatorId: item.id.toString(),
    operatorName: item.OperatorDetails?.operatorName || company.contact_person || item.account_holder_name,
    businessType: item.business_type || company.business_type || "",
    businessName: item.business_name || company.company_name || "",
    email: item.OperatorDetails?.operatorEmail || company.email || "",
    phone: item.OperatorDetails?.operatorMobile || company.phone || "",
    businessAddress: item.business_address || item.address || company.address || "",
    submissionDate: item.createdAt,
    status: item.application_status ?? ApplicationStatus.NEW,

    bankName: item.bank_name || company.bank_name || "",
    accountNumber: item.account_number || company.account_number || "",
    ifsc: item.ifsc_code || company.ifsc || "",

    documents: [],
    //  { 
    //   panCard: item.pan_card_path,
    //   idProof: item.id_proof_path,
    //   cancelledCheque: item.cancelled_cheque_path,
    //   gstinCertificate: item.gstin_certificate_path,
    //   msmeCertificate: item.msme_certificate_path,
    //   shopEstablishment: item.shop_establishment_path,
    // },
    // kycStatus: item.kyc_status,
    // kycStep: item.kyc_step,
    // remark: item.remark,
    // statusReason: item.status_reason,
  };
};
