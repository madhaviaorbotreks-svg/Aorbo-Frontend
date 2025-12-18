import { ApplicationStatus, BusinessEntity, BusinessType, Operator, AuditLogEntry } from '../../../../types';

export const MOCK_OPERATORS: Operator[] = [
  // --- NEW APPLICATIONS ---
  {
    id: 'OP-1001',
    operatorName: 'Priya Verma',
    businessName: 'Verma Travels',
    // NO LOGO for this one to test Initials generation
    email: 'priya.verma@example.com',
    phone: '+91 9810012345',
    personalAddress: 'Flat 402, Sunset Apts, Delhi',
    businessAddress: '12/B, Connaught Place, New Delhi',
    submissionDate: '13-12-2025 16:42',
    status: ApplicationStatus.NEW,
    businessType: BusinessType.TRAVEL_AGENCY,
    businessEntity: BusinessEntity.SOLE_PROPRIETORSHIP,
    accountHolder: 'Priya Verma',
    bankName: 'SBI',
    ifsc: 'SBIN0001234',
    accountNumber: '12345678901',
    documents: [
      { name: 'PAN Card', url: 'https://picsum.photos/400/300?random=10', type: 'mandatory', isUploaded: true },
      { name: 'ID Proof (Aadhar)', url: 'https://picsum.photos/400/300?random=11', type: 'mandatory', isUploaded: true },
      { name: 'Shop & Establishment License', url: 'https://picsum.photos/400/300?random=12', type: 'entity-specific', isUploaded: true },
      { name: 'Cancelled Cheque', url: 'https://picsum.photos/400/300?random=13', type: 'mandatory', isUploaded: true }
    ]
  },
  {
    id: 'OP-1002',
    operatorName: 'Rahul Mehta',
    businessName: 'Mehta Travels',
    logoUrl: 'https://picsum.photos/200/200?random=500', // Has Logo
    email: 'rahul.mehta@example.com',
    phone: '+91 9810024690',
    personalAddress: '15, Civil Lines, Mumbai',
    businessAddress: 'Shop 5, Dadar, Mumbai',
    submissionDate: '12-12-2025 16:42',
    status: ApplicationStatus.NEW,
    businessType: BusinessType.TOUR_OPERATOR,
    businessEntity: BusinessEntity.PARTNERSHIP,
    accountHolder: 'Mehta Travels',
    bankName: 'Kotak Mahindra',
    ifsc: 'KKBK0001234',
    accountNumber: '5566778899',
    documents: [
      { name: 'PAN Card', url: 'https://picsum.photos/400/300?random=50', type: 'mandatory', isUploaded: true },
      { name: 'ID Proof (Aadhar)', url: 'https://picsum.photos/400/300?random=51', type: 'mandatory', isUploaded: true },
      { name: 'Partnership Deed', url: 'https://picsum.photos/400/300?random=52', type: 'entity-specific', isUploaded: true },
      { name: 'Cancelled Cheque', url: 'https://picsum.photos/400/300?random=53', type: 'mandatory', isUploaded: true }
    ]
  },
  {
    id: 'OP-1003',
    operatorName: 'Neha Gupta',
    businessName: 'Gupta Travels',
    logoUrl: 'https://picsum.photos/200/200?random=501', // Has Logo
    email: 'neha.gupta@example.com',
    phone: '+91 9810037035',
    personalAddress: 'Villa 22, Bangalore',
    businessAddress: 'Office 3, MG Road, Bangalore',
    submissionDate: '11-12-2025 16:42',
    status: ApplicationStatus.NEW,
    businessType: BusinessType.INDIVIDUAL_GUIDE,
    businessEntity: BusinessEntity.SOLE_PROPRIETORSHIP,
    accountHolder: 'Neha Gupta',
    bankName: 'HDFC Bank',
    ifsc: 'HDFC0009999',
    accountNumber: '9988776655',
    documents: [
      { name: 'PAN Card', url: 'https://picsum.photos/400/300?random=60', type: 'mandatory', isUploaded: true },
      { name: 'ID Proof', url: 'https://picsum.photos/400/300?random=61', type: 'mandatory', isUploaded: true },
      { name: 'Shop & Establishment License', url: 'https://picsum.photos/400/300?random=62', type: 'entity-specific', isUploaded: true },
      { name: 'Cancelled Cheque', url: 'https://picsum.photos/400/300?random=63', type: 'mandatory', isUploaded: true }
    ]
  },

  // --- KYC UPDATES (Already Approved, requesting change) ---
  {
    id: 'OP-8899',
    operatorId: 'VID-20245591', 
    operatorName: 'Vikram Singh',
    businessName: 'Vikram Adventures',
    // No Logo
    email: 'vikram.singh@example.com',
    phone: '+91 9988776655',
    personalAddress: 'Sector 17, Chandigarh',
    businessAddress: 'Manali, Himachal Pradesh',
    submissionDate: '10-01-2025 09:30',
    updatedDate: '16-12-2025 11:00',
    status: ApplicationStatus.KYC_UPDATE_PENDING,
    businessType: BusinessType.ADVENTURE_COMPANY,
    businessEntity: BusinessEntity.SOLE_PROPRIETORSHIP,
    accountHolder: 'Vikram Singh',
    bankName: 'ICICI Bank',
    ifsc: 'ICIC0005555',
    accountNumber: '777788889999',
    // Requesting to change Bank Details and GST Doc
    fieldChanges: {
      'bankName': { oldValue: 'HDFC Bank', newValue: 'ICICI Bank' },
      'ifsc': { oldValue: 'HDFC0001234', newValue: 'ICIC0005555' }
    },
    documents: [
      { name: 'PAN Card', url: 'https://picsum.photos/400/300?random=100', type: 'mandatory', isUploaded: true },
      { name: 'ID Proof', url: 'https://picsum.photos/400/300?random=101', type: 'mandatory', isUploaded: true },
      { name: 'Cancelled Cheque', url: 'https://picsum.photos/400/300?random=103', type: 'mandatory', isUploaded: true, status: 'changed', oldUrl: 'https://picsum.photos/400/300?random=104' }
    ]
  },

  // --- UPDATED SUBMISSIONS (Re-verification) ---
  {
    id: 'OP-2001',
    operatorName: 'Anita Desai',
    businessName: 'Desai Travels',
    logoUrl: 'https://picsum.photos/200/200?random=502',
    email: 'anita.desai@example.com',
    phone: '+91 9810061725',
    personalAddress: '44, Lane 2, Pune',
    businessAddress: 'Shop 10, FC Road, Pune',
    submissionDate: '09-12-2025 16:42',
    updatedDate: '15-12-2025 05:42',
    status: ApplicationStatus.REVERIFICATION_UPDATED,
    reverificationReason: 'Documents verified by operator',
    businessType: BusinessType.TRAVEL_AGENCY,
    businessEntity: BusinessEntity.SOLE_PROPRIETORSHIP,
    accountHolder: 'Anita Desai',
    bankName: 'Axis Bank',
    ifsc: 'UTIB0001111',
    accountNumber: '1122334455',
    fieldChanges: {
      'gstin': { oldValue: 'Not Provided', newValue: '27AAAAA0000A1Z5' },
      'businessAddress': { oldValue: 'Shop 9, FC Road, Pune', newValue: 'Shop 10, FC Road, Pune' }
    },
    documents: [
      { name: 'PAN Card', url: 'https://picsum.photos/400/300?random=70', type: 'mandatory', isUploaded: true },
      { name: 'ID Proof', url: 'https://picsum.photos/400/300?random=71', type: 'mandatory', isUploaded: true },
      { name: 'Shop & Establishment License', url: 'https://picsum.photos/400/300?random=72', type: 'entity-specific', isUploaded: true },
      { name: 'Cancelled Cheque', url: 'https://picsum.photos/400/300?random=73', type: 'mandatory', isUploaded: true },
      { 
        name: 'GST Certificate', 
        url: 'https://picsum.photos/400/300?random=74', 
        oldUrl: 'https://picsum.photos/400/300?random=75',
        type: 'optional', 
        isUploaded: true, 
        status: 'changed' 
      }
    ]
  },
  {
    id: 'OP-2002',
    operatorName: 'Isha Nair',
    businessName: 'Nair Travels',
    // No Logo
    email: 'isha.nair@example.com',
    phone: '+91 9810123450',
    personalAddress: 'Kochi, Kerala',
    businessAddress: 'Fort Kochi, Kerala',
    submissionDate: '04-12-2025 16:42',
    updatedDate: '15-12-2025 00:42',
    status: ApplicationStatus.REVERIFICATION_UPDATED,
    reverificationReason: 'Documents verified by operator',
    businessType: BusinessType.TOUR_OPERATOR,
    businessEntity: BusinessEntity.PRIVATE_LIMITED,
    accountHolder: 'Nair Travels Pvt Ltd',
    bankName: 'SBI',
    ifsc: 'SBIN0002222',
    accountNumber: '3344556677',
    fieldChanges: {
      'bankName': { oldValue: 'HDFC', newValue: 'SBI' }
    },
    documents: [
      { name: 'PAN Card', url: 'https://picsum.photos/400/300?random=80', type: 'mandatory', isUploaded: true },
      { name: 'ID Proof', url: 'https://picsum.photos/400/300?random=81', type: 'mandatory', isUploaded: true },
      { name: 'Incorporation Certificate', url: 'https://picsum.photos/400/300?random=82', type: 'entity-specific', isUploaded: true, status: 'changed' },
      { name: 'Cancelled Cheque', url: 'https://picsum.photos/400/300?random=83', type: 'mandatory', isUploaded: true }
    ]
  },
  {
    id: 'OP-2003',
    operatorName: 'Ramesh Gupta',
    businessName: 'Gupta Travels',
    logoUrl: 'https://picsum.photos/200/200?random=503',
    email: 'ramesh.gupta@example.com',
    phone: '+91 9810185175',
    personalAddress: 'Lucknow, UP',
    businessAddress: 'Hazratganj, Lucknow',
    submissionDate: '29-11-2025 16:42',
    updatedDate: '14-12-2025 19:42',
    status: ApplicationStatus.REVERIFICATION_UPDATED,
    reverificationReason: 'Documents verified by operator',
    businessType: BusinessType.ADVENTURE_COMPANY,
    businessEntity: BusinessEntity.SOLE_PROPRIETORSHIP,
    accountHolder: 'Ramesh Gupta',
    bankName: 'PNB',
    ifsc: 'PUNB0001234',
    accountNumber: '8899001122',
    documents: [
      { name: 'PAN Card', url: 'https://picsum.photos/400/300?random=90', type: 'mandatory', isUploaded: true },
      { name: 'ID Proof', url: 'https://picsum.photos/400/300?random=91', type: 'mandatory', isUploaded: true },
      { name: 'Shop & Establishment License', url: 'https://picsum.photos/400/300?random=92', type: 'entity-specific', isUploaded: true },
      { name: 'Cancelled Cheque', url: 'https://picsum.photos/400/300?random=93', type: 'mandatory', isUploaded: true }
    ]
  },

  // --- AWAITING OPERATOR UPDATE (Pending) ---
  {
    id: 'OP-3001',
    operatorName: 'Arun Sharma',
    businessName: 'Sharma Travels',
    // No Logo
    email: 'arun.sharma@example.com',
    phone: '+91 9810000000',
    personalAddress: 'Jaipur, RJ',
    businessAddress: 'Jaipur, RJ',
    submissionDate: '14-12-2025 16:42',
    reverificationSentDate: '15-12-2025 10:00',
    status: ApplicationStatus.REVERIFICATION_PENDING,
    reverificationReason: 'Please update GST details',
    businessType: BusinessType.TRAVEL_AGENCY,
    businessEntity: BusinessEntity.SOLE_PROPRIETORSHIP,
    accountHolder: 'Arun Sharma',
    bankName: 'ICICI',
    ifsc: 'ICIC0001111',
    accountNumber: '1111111111',
    documents: [
      { name: 'PAN Card', url: 'https://picsum.photos/400/300?random=95', type: 'mandatory', isUploaded: true }
    ]
  },
  {
    id: 'OP-3002',
    operatorName: 'Sonal Kapoor',
    businessName: 'Kapoor Travels',
    logoUrl: 'https://picsum.photos/200/200?random=504',
    email: 'sonal.kapoor@example.com',
    phone: '+91 9810074070',
    personalAddress: 'Delhi',
    businessAddress: 'Delhi',
    submissionDate: '08-12-2025 16:42',
    reverificationSentDate: '09-12-2025 11:30',
    status: ApplicationStatus.REVERIFICATION_PENDING,
    reverificationReason: 'Please update GST details',
    businessType: BusinessType.TRAVEL_AGENCY,
    businessEntity: BusinessEntity.SOLE_PROPRIETORSHIP,
    accountHolder: 'Sonal Kapoor',
    bankName: 'HDFC',
    ifsc: 'HDFC0002222',
    accountNumber: '2222222222',
    documents: [
      { name: 'PAN Card', url: 'https://picsum.photos/400/300?random=96', type: 'mandatory', isUploaded: true }
    ]
  },

  // --- REJECTIONS ---
  {
    id: 'OP-4001',
    operatorName: 'Neha Gupta',
    businessName: 'Gupta Travels',
    // No Logo
    email: 'neha.gupta@example.com',
    phone: '+91 9810037035',
    personalAddress: 'Bangalore',
    businessAddress: 'Bangalore',
    submissionDate: '11-12-2025 16:42',
    rejectionDate: '15-12-2025 16:58',
    status: ApplicationStatus.REJECTED,
    rejectionReason: 'Invalid Documentation provided repeatedly.',
    businessType: BusinessType.INDIVIDUAL_GUIDE,
    businessEntity: BusinessEntity.SOLE_PROPRIETORSHIP,
    accountHolder: 'Neha Gupta',
    bankName: 'HDFC',
    ifsc: 'HDFC0009999',
    accountNumber: '9988776655',
    documents: [
      { name: 'PAN Card', url: 'https://picsum.photos/400/300?random=99', type: 'mandatory', isUploaded: true }
    ]
  }
];

export const MOCK_AUDIT_LOGS: AuditLogEntry[] = [
  {
    id: 'LOG-001',
    action: 'APPROVE',
    targetVendor: 'Himalayan Treks',
    targetId: 'VID-2025001',
    adminName: 'Super Admin',
    timestamp: '15-12-2025 14:30',
    details: 'Vendor ID generated successfully'
  },
  {
    id: 'LOG-002',
    action: 'REJECT',
    targetVendor: 'Fake Agency Ltd',
    targetId: 'OP-9922',
    adminName: 'Super Admin',
    timestamp: '15-12-2025 13:15',
    details: 'Suspected fraud in provided documents'
  },
  {
    id: 'LOG-003',
    action: 'REVERIFY',
    targetVendor: 'Sharma Travels',
    targetId: 'OP-3001',
    adminName: 'Super Admin',
    timestamp: '15-12-2025 10:00',
    details: 'Asked to update GST details'
  },
  {
    id: 'LOG-004',
    action: 'APPROVE',
    targetVendor: 'Vikram Adventures',
    targetId: 'VID-20245591',
    adminName: 'Super Admin',
    timestamp: '14-12-2025 09:45',
    details: 'Initial onboarding approved'
  },
  {
    id: 'LOG-005',
    action: 'REVERIFY',
    targetVendor: 'Kapoor Travels',
    targetId: 'OP-3002',
    adminName: 'Super Admin',
    timestamp: '09-12-2025 11:30',
    details: 'Clarification on business address required'
  }
];