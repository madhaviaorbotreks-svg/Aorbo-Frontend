
export enum Audience {
  USER = "user",
  VENDOR = 'vendor',
  WEB = 'Website',
  CHATBOT = 'AI Chatbot',
}

export enum FAQStatus {
  DRAFT = 'DRAFT',
  LIVE = 'LIVE',
  PUBLISHED='PUBLISHED',
  INACTIVE = 'INACTIVE',
  ARCHIVED = 'ARCHIVE',
}

export interface Category {
  id: string;
  name: string;
  parentId: string | null;
  audience: Audience;
  display_limit: number; // Top 
  isActive: string;
  status: string;
  colors: string;
  folder_name: string;
  updatedAt?: string;

}
export interface FAQ{
  id: string;
  role_type: string;
  question: string;
  answer: string;
  category_id: string;
  category_name: string;
  audience: Audience;
  status: FAQStatus;
  tags: string[];
  isPinned: boolean;
  top_list:boolean;
  enableChatSupport: boolean; // New field: Controls chat option on negative feedback
  source: 'MANUAL' | 'AI_GENERATED';
  lastUpdated: string;
  previousStatus?: FAQStatus;
}

// 1. Category object from response
export interface FAQCategory {
  id: number;
  name: string;
  colors: string;
  folder_name: string;
}

// 2. Real API FAQ item (matches your JSON exactly)
export interface ApiFAQ {
  id: number;  // number, not string
  category_id: number;
  question: string;
  answer: string;
  tag: string[] | null;  // array or null
  role_type: string;
  status: 'LIVE' | 'DRAFT' | 'ARCHIVE' | 'AUDIT';
  top_list: boolean;
  createdAt: string;
  updatedAt: string;
  category: FAQCategory;
}

// 3. Complete API response structure
export interface FAQApiResponse {
  success: boolean;
  data: ApiFAQ[];
  counts: {
    LIVE: number;
    DRAFT: number;
    ARCHIVE: number;
    AUDIT: number;
  };
}

export interface AuditLog {
  id: string;
  entityId: string;
  entityType: 'FAQ' | 'CATEGORY';
  action: string; // 'CREATE' | 'UPDATE' | 'DELETE' | 'STATUS_CHANGE' | 'BULK_ACTION';
  details: string;
  audience: Audience;
  timestamp: string;
  user: string;
}

export interface AppState {
  faqs: FAQ[];
  categories: Category[];
  logs: AuditLog[];
}

export type Action =
  | { type: 'SET_DATA'; payload: AppState }
  | { type: 'ADD_FAQ'; payload: FAQ }
  | { type: 'UPDATE_FAQ'; payload: FAQ }
  | { type: 'DELETE_FAQ'; payload: string } // ID
  | { type: 'ADD_CATEGORY'; payload: Category }
  | { type: 'UPDATE_CATEGORY'; payload: Category }
  | { type: 'DELETE_CATEGORY'; payload: string }
  | { type: 'LOG_ACTION'; payload: AuditLog }
  | { type: 'REORDER_CATEGORIES'; payload: Category[] }
  | { type: 'BULK_DELETE_FAQS'; payload: string[] }
  | { type: 'BULK_UPDATE_STATUS'; payload: { ids: string[]; status: FAQStatus } }
  | { type: 'BULK_MOVE_FAQS'; payload: { ids: string[]; categoryId: string } }
  | { type: 'DEACTIVATE_CATEGORY_FAQS'; payload: string }
  | { type: 'RESTORE_CATEGORY_FAQS'; payload: string };
