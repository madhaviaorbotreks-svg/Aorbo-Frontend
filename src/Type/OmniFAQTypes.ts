
export enum Audience {
  USER = 'User App',
  VENDOR = 'Vendor App',
  WEB = 'Website',
  CHATBOT = 'AI Chatbot',
}

export enum FAQStatus {
  DRAFT = 'DRAFT',
  PUBLISHED = 'PUBLISHED',
  INACTIVE = 'INACTIVE',
  ARCHIVED = 'ARCHIVED',
}

export interface Category {
  id: string;
  name: string;
  parentId: string | null;
  audience: Audience;
  displayLimit: number; // Top N
  isActive: boolean;
  color: string;
  iconName: string;
  updatedAt?: string;
}

export interface FAQ {
  id: string;
  question: string;
  answer: string;
  categoryId: string;
  audience: Audience;
  status: FAQStatus;
  tags: string[];
  isPinned: boolean;
  enableChatSupport: boolean; // New field: Controls chat option on negative feedback
  source: 'MANUAL' | 'AI_GENERATED';
  lastUpdated: string;
  previousStatus?: FAQStatus; // Stores status before category deactivation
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
