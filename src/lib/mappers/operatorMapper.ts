import { Operator, ApplicationStatus } from '../../../types';

export const mapVendorToOperator = (item: any): any => {
  const company = item.company_info ? JSON.parse(item.company_info) : {};

  return {
    id: item.id.toString(),                 // REQUIRED for actions
    operatorId: item.id.toString(),
    operatorName: item.OperatorDetails?.operatorName || company.contact_person,
    businessName: company.company_name,
    email: company.email,
    phone: company.phone,
    businessAddress: company.address,
    submissionDate: item.createdAt,
    status: item.application_status || ApplicationStatus.NEW,

    bankName: company.bank_name,
    accountNumber: company.account_number,
    ifsc: company.ifsc_code,

    documents: [], // backend paths not ready yet
  };
};
