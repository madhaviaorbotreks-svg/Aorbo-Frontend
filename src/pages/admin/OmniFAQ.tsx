import React, { useReducer, useState, useMemo, useEffect, useCallback } from 'react';
import { 
  Users, Store, Globe, Bot, Plus, Search, 
  LayoutGrid, FileText, History, Archive, 
  MoreVertical, CheckCircle2, Circle, Trash2, Edit2, 
  ChevronRight, ChevronDown, Folder, ShieldAlert,
  Menu, Filter, BarChart3, AlertTriangle, Layers, GripVertical, CheckSquare, FolderInput, Home,
  RefreshCw, User, Clock, MessageCircle, Sparkles, Loader2
} from 'lucide-react';
import { Audience, FAQ, Category, AppState, Action, FAQStatus, AuditLog } from './../../Type/OmniFAQTypes';
import { api } from '../../lib/omniFAQapi';
import { apiOmniFAQ } from '../../lib/omniFAQService';
import { Button, Badge, Switch, ConfirmModal, AlertModal, Checkbox, Modal } from './OmniFAQ/UI';
import { CategoryModal } from './OmniFAQ/CategoryModal';
import { FAQEditor } from './OmniFAQ/FAQEditor';

// --- GENERATOR ID UTILS ---
const generateId = () => Math.random().toString(36).substr(2, 9);

// --- INITIAL STATE (EMPTY) ---
const initialState: AppState = {
  categories: [],
  faqs: [],
  logs: []
};

// --- REDUCER ---
function appReducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case 'SET_DATA':
      return action.payload;
    case 'ADD_FAQ':
      return { ...state, faqs: [action.payload, ...state.faqs.data] };
    case 'UPDATE_FAQ':
      return { ...state, faqs: state.faqs.data.map(f => f.id === action.payload.id ? action.payload : f) };
    case 'DELETE_FAQ':
      return { ...state, faqs: state.faqs.data.filter(f => f.id !== action.payload) };
    case 'ADD_CATEGORY':
      return { ...state, categories: [...state.categories, action.payload] };
    case 'UPDATE_CATEGORY':
      return { ...state, categories: state.categories.map(c => c.id === action.payload.id ? action.payload : c) };
    case 'DELETE_CATEGORY': 
      return { 
        ...state, 
        categories: state.categories.filter(c => c.id !== action.payload),
        faqs: state.faqs.data.filter(f => f.category_id !== action.payload) 
      };
    case 'LOG_ACTION':
      return { ...state, logs: [action.payload, ...state.logs] };
    case 'REORDER_CATEGORIES':
      const payloadIds = new Set(action.payload.map(c => c.id));
      const untouched = state.categories.filter(c => !payloadIds.has(c.id));
      return { ...state, categories: [...action.payload, ...untouched] };
      case 'BULK_DELETE_FAQS':
        const idsToDelete = Array.isArray(action.payload) ? action.payload : [];
        return { 
          ...state, 
          faqs: {
            ...state.faqs,
            data: (state.faqs?.data ?? []).filter(f => !idsToDelete.includes(f.id))
          }
        };
      
    case 'BULK_UPDATE_STATUS':
      return { 
        ...state, 
        faqs: state.faqs.data.map(f => action.payload.ids.includes(f.id) ? { ...f, status: action.payload.status, lastUpdated: new Date().toISOString() } : f) 
      };
    case 'BULK_MOVE_FAQS':
      return {
        ...state,
        faqs: state.faqs.data.map(f => action.payload.ids.includes(f.id) ? { ...f, categoryId: action.payload.categoryId, lastUpdated: new Date().toISOString() } : f)
      };
    case 'DEACTIVATE_CATEGORY_FAQS':
      return {
        ...state,
        faqs: state.faqs.data.map(f => {
          if (f.category_id === action.payload) {
            const shouldSaveState = f.status === FAQStatus.LIVE || f.status === FAQStatus.DRAFT;
            return {
              ...f,
              status: FAQStatus.INACTIVE,
              previousStatus: shouldSaveState ? f.status : f.previousStatus
            };
          }
          return f;
        })
      };
    case 'RESTORE_CATEGORY_FAQS':
      return {
        ...state,
        faqs: state.faqs.data.map(f => {
          if (f.category_id === action.payload && f.previousStatus) {
            return {
              ...f,
              status: f.previousStatus,
              previousStatus: undefined
            };
          }
          return f;
        })
      };
    default:
      return state;
  }
}

// --- SUB-COMPONENTS ---
interface CategoryTreeItemProps {
  category: Category;
  isSelected: boolean;
  onClick: () => void;
  onDelete: (id: string) => void;
  onEdit: (cat: Category) => void;
  onToggle: (id: string) => void;
  onDrop: (draggedId: string, targetId: string) => void;
  activeCount: number;
  inactiveCount: number;
}

const CategoryTreeItem: React.FC<CategoryTreeItemProps> = ({ 
  category, isSelected, onClick, onDelete, onEdit, onToggle, onDrop, activeCount, inactiveCount 
}) => {
  const handleDragStart = (e: React.DragEvent) => {
    e.dataTransfer.setData('text/plain', category.id);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const draggedId = e.dataTransfer.getData('text/plain');
    if (draggedId && draggedId !== category.id) {
      onDrop(draggedId, category.id);
    }
  };

  return (
    <div 
      draggable
      onDragStart={handleDragStart}
      onDragOver={handleDragOver}
      onDrop={handleDrop}
      className={`group flex items-center justify-between px-3 py-3 rounded-xl cursor-pointer text-sm mb-2 transition-all duration-200 border relative overflow-hidden ${
        isSelected 
        ? 'bg-gradient-to-r from-indigo-500 to-indigo-600 text-white shadow-lg shadow-indigo-200 border-indigo-600' 
        : 'bg-white border-slate-100 text-slate-600 hover:border-indigo-100 hover:shadow-md hover:bg-slate-50'
      }`}
      onClick={onClick}
    >
      <div className="flex items-center gap-3 overflow-hidden flex-1 z-10">
        <div className={`cursor-grab active:cursor-grabbing ${isSelected ? 'text-indigo-200' : 'text-slate-300 hover:text-slate-400'}`}>
           <GripVertical className="w-4 h-4" />
        </div>
        <div className={`p-1.5 rounded-lg ${isSelected ? 'bg-white/20' : 'bg-slate-100 text-slate-500'}`}>
           <MessageCircle className="w-4 h-4" />
        </div>
        <div className="flex flex-col min-w-0">
          <span className={`truncate font-medium ${category.status === 'INACTIVE' ? 'opacity-50 line-through decoration-slate-400' : ''}`}>
             {category.name}
          </span>
          <div className="flex gap-2 text-[10px] mt-0.5 opacity-90">
             <span className={`${isSelected ? 'text-indigo-100' : 'text-emerald-600'}`}>• {category?.status === 'ACTIVE' ? '1' : '0'} Active</span>
             <span className={`${isSelected ? 'text-indigo-200' : 'text-slate-400'}`}>• {category?.status === 'INACTIVE' ? '1' : '0'} Inactive</span>
          </div>
        </div>
      </div>
      
      <div className={`flex items-center gap-1 transition-all duration-200 z-10 ${isSelected ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'}`}>
         <div onClick={(e) => e.stopPropagation()} className="scale-75 origin-right">
            <Switch checked={category.status === 'ACTIVE'} onChange={() => onToggle(category.id)} />
         </div>
         <button 
           onClick={(e) => { e.stopPropagation(); onEdit(category); }} 
           className={`p-1.5 rounded-lg transition-colors ${isSelected ? 'hover:bg-white/20 text-white' : 'hover:bg-indigo-50 text-slate-400 hover:text-indigo-600'}`}
         >
           <Edit2 className="w-3.5 h-3.5" />
         </button>
         <button 
           onClick={(e) => { e.stopPropagation(); onDelete(category.id); }} 
           className={`p-1.5 rounded-lg transition-colors ${isSelected ? 'hover:bg-white/20 text-white' : 'hover:bg-red-50 text-slate-400 hover:text-red-500'}`}
         >
           <Trash2 className="w-3.5 h-3.5" />
         </button>
      </div>
    </div>
  );
};

const StatsCard = ({ title, value, icon: Icon, colorClass }: { title: string, value: number, icon: any, colorClass: string }) => (
  <div className={`rounded-2xl p-5 text-white shadow-lg ${colorClass} bg-opacity-90 backdrop-blur-sm relative overflow-hidden group hover:shadow-xl transition-all duration-300`}>
    <div className="absolute -right-6 -top-6 w-32 h-32 bg-white opacity-10 rounded-full group-hover:scale-110 transition-transform duration-700 blur-2xl"></div>
    <div className="flex justify-between items-start relative z-10">
      <div>
        <p className="text-white/80 text-xs font-bold uppercase tracking-wider mb-2">{title}</p>
        <h3 className="text-4xl font-extrabold tracking-tight">{value}</h3>
      </div>
      <div className="p-3 bg-white/20 rounded-2xl backdrop-blur-md shadow-inner">
        <Icon className="w-6 h-6 text-white" />
      </div>
    </div>
  </div>
);

export default function AdminOmniFAQ() {
    const [state, dispatch] = useReducer(appReducer, initialState);
  const [selectedAudience, setSelectedAudience] = useState<Audience>(Audience.USER);
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'LIVE' | 'DRAFT' | 'ARCHIVE' | 'HISTORY'>('LIVE');
  const [statusFilter, setStatusFilter] = useState<'ALL' | FAQStatus>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isActionLoading, setIsActionLoading] = useState(false);
  const [selectedFaqIds, setSelectedFaqIds] = useState<Set<string>>(new Set<string>());
  const [isBulkMoveOpen, setIsBulkMoveOpen] = useState(false);
  const [bulkMoveTargetId, setBulkMoveTargetId] = useState('');
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [editingFaq, setEditingFaq] = useState<FAQ | null>(null);
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [confirmState, setConfirmState] = useState<{ isOpen: boolean; title: string; message: string; onConfirm: () => void; isDestructive?: boolean }>({ isOpen: false, title: '', message: '', onConfirm: () => {} });
  const [alertState, setAlertState] = useState<{ isOpen: boolean; title: string; message: string; action?: () => void; actionLabel?: string }>({ isOpen: false, title: '', message: '' });

  const getFaqParams = () => {
    const params: any = {};
    if (selectedCategoryId) params.category_id = selectedCategoryId;
    if (viewMode ) params.status = viewMode;
    if (searchQuery) params.search = searchQuery;
    return params;
  };
  // ✅ REAL BACKEND DATA FETCHING
  const fetchData = useCallback(async () => {
    setIsLoading(true);
    try {
      const [faqs, categories, logs] = await Promise.all([
        apiOmniFAQ?.faqList(getFaqParams()),
        apiOmniFAQ?.categoryList({}),
        apiOmniFAQ?.faqList({})
      ]);
      dispatch({ type: 'SET_DATA', payload: { faqs: faqs, categories:categories.data, logs } });
    } catch (error) {
      console.error("Fetch failure", error);
      setAlertState({ 
        isOpen: true, 
        title: "Connection Error", 
        message: "Could not load data from the server. Make sure backend is running on port 5000." 
      });
    } finally {
      setIsLoading(false);
    }
  }, [selectedAudience,selectedCategoryId,viewMode]);

  useEffect(() => { fetchData(); }, [fetchData]);

  useEffect(() => {
    setSelectedFaqIds(new Set());
    setStatusFilter('ALL');
  }, [selectedAudience, selectedCategoryId, viewMode]);

const filteredCategories = useMemo(() => {
  if (!Array.isArray(state.categories)) return [];
  return state.categories
}, [state.categories]);
  
 const allAudienceFaqs = useMemo(() => {
  if (!Array.isArray(state.faqs.data)) return [];
  return state.faqs.data.filter(f => f.role_type === selectedAudience);
}, [state.faqs, selectedAudience]);

  const tabCounts = useMemo(() => {
  let source = state.faqs.counts;

  return {
    live: source?.LIVE,
    drafts: source?.DRAFT,
    archived: source?.ARCHIVE,
    history: source?.AUDIT,
  };
}, [allAudienceFaqs, selectedCategoryId, state.logs, selectedAudience]);

console.log('tabcounts',tabCounts)

  const filteredFaqs = useMemo(() => {
    let list = allAudienceFaqs;
    if (selectedCategoryId) list = list.filter(f => f.category_id === selectedCategoryId);
    if (statusFilter !== 'ALL') {
      list = list.filter(f => f.status === statusFilter);
    } else {
      if (viewMode === 'LIVE') 
        list = list.filter(f => f.status === FAQStatus.LIVE || f.status === FAQStatus.INACTIVE);
      list = list.filter(f => f.status )
      if (viewMode === 'DRAFT') list = list.filter(f => f.status === FAQStatus.DRAFT);
      if (viewMode === 'ARCHIVE') list = list.filter(f => f.status === FAQStatus.ARCHIVED);
    }
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      list = list.filter(f => 
        f.question.toLowerCase().includes(q) || 
        f.answer.toLowerCase().includes(q) || 
        f.tags.some(t => t.toLowerCase().includes(q))
      );
    }
    return list;
  }, [allAudienceFaqs, selectedCategoryId, viewMode, statusFilter, searchQuery]);
  const groupedLogs = useMemo(() => {
    const groups: Record<string, AuditLog[]> = {};
    Array.isArray(state.logs) && state.logs.filter(l => l.audience === selectedAudience).forEach(log => {
      const date = new Date(log.timestamp).toLocaleDateString(undefined, { 
        weekday: 'long', 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric' 
      });
      if (!groups[date]) groups[date] = [];
      groups[date].push(log);
    });
    return groups;
  }, [state.logs, selectedAudience]);

  const stats = useMemo(() => {
    const liveCount = tabCounts.live;
    const draftCount = tabCounts.drafts;
    const archivedCount = tabCounts.archived;
    
    return {
      total: liveCount + draftCount + archivedCount,
      published: liveCount,
      drafts: draftCount,
      archived: archivedCount,
    };
  }, [tabCounts.live, tabCounts.drafts, tabCounts.archived]);
  

  const logAction = async (entityType: 'FAQ' | 'CATEGORY', action: string, details: string) => {
    try {
      const logEntry: AuditLog = { 
        id: generateId(), 
        entityId: 'n/a', 
        entityType, 
        action, 
        details, 
        audience: selectedAudience, 
        timestamp: new Date().toISOString(), 
        user: 'Admin' 
      };
      await api.logs.create(logEntry);
      dispatch({ type: 'LOG_ACTION', payload: logEntry });
    } catch (error) {
      console.error('Audit log failed:', error);
    }
  };

  const handleAudienceChange = (aud: Audience) => { 
    setSelectedAudience(aud); 
    setSelectedCategoryId(null); 
    setViewMode('LIVE'); 
  };

  const handleCreateFaq = () => { 
    setEditingFaq(null); 
    setIsEditorOpen(true); 
  };

  const handleEditFaq = (faq: FAQ) => { 
    setEditingFaq(faq); 
    setIsEditorOpen(true); 
  };

  const handleDeleteFaq = (id: string) => {
    const faq = state.faqs.data.find(f => f.id === id);
    if (!faq) return;
    const isArchived = faq.status === FAQStatus.ARCHIVED;
    setConfirmState({
      isOpen: true,
      title: isArchived ? 'Permanent Delete' : 'Archive FAQ',
      message: isArchived ? 'This will permanently remove the record.' : 'Moving to Archive.',
      isDestructive: true,
      onConfirm: async () => {
        setIsActionLoading(true);
        try {
          if (isArchived) { 
            await apiOmniFAQ.deletePickupPoint(id); 
            dispatch({ type: 'DELETE_FAQ', payload: id }); 
          } else { 
            const upd = { ...faq, status: FAQStatus.ARCHIVED }; 
            await apiOmniFAQ.deletePickupPoint(id); 
            await fetchData()
            dispatch({ type: 'UPDATE_FAQ', payload: upd }); 
          }
          // await logAction('FAQ', 'DELETE', 'FAQ Removal/Archive');
        } catch (error) {
          console.error('Delete failed:', error);
          setAlertState({
            isOpen: true,
            title: 'Delete Failed',
            message: 'Could not delete FAQ. Please try again.'
          });
        } finally { 
          setIsActionLoading(false); 
        }
      }
    });
  };

  const handleToggleFaqStatus = async (faq: FAQ) => {
    const newStatus = faq.status === FAQStatus.LIVE ? FAQStatus.DRAFT : FAQStatus.LIVE;
    setIsActionLoading(true);
    try {
      const upd = { ...faq, status: newStatus, updatedAt: new Date().toISOString() };
      await apiOmniFAQ.updateFaq(faq.id, upd);
      dispatch({ type: 'UPDATE_FAQ', payload: upd });
      await fetchData()
      // await logAction('FAQ', 'STATUS_CHANGE', `To ${newStatus}`);
    } catch (error) {
      console.error('Status toggle failed:', error);
    } finally { 
      setIsActionLoading(false); 
    }
  };

  const handleSaveFaq = async (faqData: Partial<FAQ>) => {
    setIsActionLoading(true);
    try {
      if (faqData.id) {
        const upd = { ...editingFaq!, ...faqData, updatedAt: new Date().toISOString() } as FAQ;
        await apiOmniFAQ.updateFaq(faqData.id, upd);
        dispatch({ type: 'UPDATE_FAQ', payload: upd });
       
        // await logAction('FAQ', 'UPDATE', 'FAQ Updated');
      } else {
        const newFaq = await apiOmniFAQ.createFaq(faqData as FAQ);
        dispatch({ type: 'ADD_FAQ', payload: newFaq });
        // await logAction('FAQ', 'CREATE', 'FAQ Created');
      }
      await fetchData()
      setIsEditorOpen(false);
    } catch (error) {
      console.error('Save failed:', error);
      setAlertState({
        isOpen: true,
        title: 'Save Failed',
        message: 'Could not save FAQ. Please try again.'
      });
    } finally { 
      setIsActionLoading(false); 
    }
  };

  const handleSaveCategory = async (catData: Partial<Category>) => {
    setIsActionLoading(true);
    try {
      if (catData.id) {
        const upd = { ...editingCategory!, ...catData, updatedAt: new Date().toISOString() } as Category;
        await apiOmniFAQ.updateCategory(upd.id, upd);
        dispatch({ type: 'UPDATE_CATEGORY', payload: upd });
        // await logAction('CATEGORY', 'UPDATE', 'Category Updated');
      } else {
        const newCat = await apiOmniFAQ.createCategory(catData as Category);
        dispatch({ type: 'ADD_CATEGORY', payload: newCat });
        // await logAction('CATEGORY', 'CREATE', 'Category Created');
      }
      setIsCategoryModalOpen(false);
      await fetchData()
    } catch (error) {
      console.error('Save failed:', error);
      setAlertState({
        isOpen: true,
        title: 'Save Failed',
        message: 'Could not save category. Please try again.'
      });
    } finally { 
      setIsActionLoading(false); 
    }
  };

  const handleToggleCategory = async (id: string) => {
    const cat = state.categories.find(c => c.id === id);
    if (!cat) return;
    
    setIsActionLoading(true);
    try {
      const newStatus = cat.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
      
      await apiOmniFAQ.updateCategory(id, { status: newStatus });
      
      if (newStatus === 'ACTIVE') {
        dispatch({ type: 'RESTORE_CATEGORY_FAQS', payload: id });
      } else {
        dispatch({ type: 'DEACTIVATE_CATEGORY_FAQS', payload: id });
      }
      
      dispatch({ 
        type: 'UPDATE_CATEGORY', 
        payload: { ...cat, status: newStatus, updatedAt: new Date().toISOString() } 
      });
      await fetchData()
      // await logAction('CATEGORY', 'TOGGLE_STATUS', `Category ${newStatus === 'ACTIVE' ? 'activated' : 'deactivated'}`);
    } catch (error) {
      console.error('Toggle failed:', error);
    } finally { 
      setIsActionLoading(false); 
    }
  };
  const handleDeleteCategory = async (id: string) => {
    // if (!confirm('Are you sure you want to delete this category? All FAQs will be unassigned.')) return;
    
    setIsActionLoading(true);
    try {
      await apiOmniFAQ.deleteCategory(id);
      
      // Remove category from state
      dispatch({ 
        type: 'DELETE_CATEGORY', 
        payload: id 
      });
      await fetchData()
      
      // await logAction('CATEGORY', 'DELETE', `Category ${id} deleted`);
    } catch (error) {
      console.error('Delete failed:', error);
      alert('Failed to delete category');
    } finally { 
      setIsActionLoading(false); 
    }
  };
  

  const handleCategoryDrop = async (draggedId: string, targetId: string) => {
    const drgIdx = filteredCategories.findIndex(c => c.id === draggedId);
    const trgIdx = filteredCategories.findIndex(c => c.id === targetId);
    if (drgIdx < 0 || trgIdx < 0) return;
    
    const newOrder = [...filteredCategories];
    const [rem] = newOrder.splice(drgIdx, 1);
    newOrder.splice(trgIdx, 0, rem);
    
    dispatch({ type: 'REORDER_CATEGORIES', payload: newOrder });
    try {
      await api.categories.reorder(newOrder);
      // await logAction('CATEGORY', 'REORDER', 'Categories reordered');
    } catch (error) {
      console.error('Reorder failed:', error);
    }
  };

  const toggleFaqSelection = (id: string) => { 
    const n = new Set(selectedFaqIds); 
    n.has(id) ? n.delete(id) : n.add(id); 
    setSelectedFaqIds(n); 
  };
  
  const selectAllFaqs = () => 
    setSelectedFaqIds(selectedFaqIds.size === filteredFaqs.length ? new Set() : new Set(filteredFaqs.map(f => f.id)));

  const handleBulkStatus = async (status: FAQStatus) => {
    const ids = Array.from(selectedFaqIds);
    setIsActionLoading(true);
    try {
      await apiOmniFAQ.bulk_status(ids, status);
      dispatch({ type: 'BULK_UPDATE_STATUS', payload: { ids, status } });
      setSelectedFaqIds(new Set());
      await fetchData()
      // await logAction('FAQ', 'BULK_STATUS', `${ids.length} FAQs set to ${status}`);
    } catch (error) {
      console.error('Bulk status failed:', error);
    } finally { 
      setIsActionLoading(false); 
    }
  };

  const handleBulkMove = async () => {
    const ids = Array.from(selectedFaqIds);
    setIsActionLoading(true);
    try {
      await apiOmniFAQ.bulk_move(ids, bulkMoveTargetId);
      dispatch({ type: 'BULK_MOVE_FAQS', payload: { ids, categoryId: bulkMoveTargetId } });
      setIsBulkMoveOpen(false);
      setSelectedFaqIds(new Set());
      await fetchData()
      // await logAction('FAQ', 'BULK_MOVE', `${ids.length} FAQs moved to category ${bulkMoveTargetId}`);
    } catch (error) {
      console.error('Bulk move failed:', error);
    } finally { 
      setIsActionLoading(false); 
    }
  };
  const handleBulkDelete = async () => {
    console.log('==>hey')
    const ids = Array.from(selectedFaqIds);
    setIsActionLoading(true);
    try {
      await apiOmniFAQ.bulk_delete(ids);
      dispatch({ type: 'BULK_DELETE_FAQS', payload: { ids } });
      setSelectedFaqIds(new Set());
      await fetchData()
      // await logAction('FAQ', 'BULK_MOVE', `${ids.length} FAQs moved to category ${bulkMoveTargetId}`);
    } catch (error) {
      console.error('Bulk delete failed:', error);
    } finally { 
      setIsActionLoading(false); 
    }
  };

  const AudienceCard = ({ audience, icon: Icon, label }: any) => (
    <button onClick={() => handleAudienceChange(audience)} className={`flex flex-col items-center justify-center p-3 rounded-xl transition-all border ${selectedAudience === audience ? 'bg-white text-indigo-600 border-indigo-200 shadow-md scale-105' : 'bg-slate-50 text-slate-500 border-transparent hover:bg-white'}`}>
      <div className={`p-2 rounded-lg mb-1.5 ${selectedAudience === audience ? 'bg-indigo-50 text-indigo-600' : 'bg-slate-100'}`}><Icon className="w-5 h-5" /></div>
      <span className="text-[10px] font-bold uppercase">{label}</span>
    </button>
  );

    if (isLoading) 
    return (
      <div className="flex h-screen items-center justify-center bg-slate-50 flex-col gap-4">
        <Loader2 className="w-10 h-10 animate-spin text-indigo-600" />
        <p className="text-slate-500 animate-pulse">Loading from backend...</p>
      </div>
    );

    return (
      <div className="flex h-screen overflow-hidden bg-white font-sans text-slate-900">
        {isActionLoading && <div className="fixed inset-0 z-[100] bg-white/50 backdrop-blur-[2px] flex items-center justify-center"><Loader2 className="w-6 h-6 animate-spin text-indigo-600" /></div>}
        <aside className="w-80 bg-slate-50 border-r border-slate-200 flex flex-col z-20">
          <div className="p-6">
            <div className="flex items-center gap-3 mb-8"><div className="w-10 h-10 rounded-xl bg-indigo-600 flex items-center justify-center"><LayoutGrid className="w-5 h-5 text-white" /></div><h1 className="font-bold text-xl tracking-tight">OmniFAQ</h1></div>
            <div className="grid grid-cols-4 gap-2 mb-2">
              <AudienceCard audience={Audience.USER} icon={Users} label="User" /><AudienceCard audience={Audience.VENDOR} icon={Store} label="Vendor" /><AudienceCard audience={Audience.WEB} icon={Globe} label="Web" /><AudienceCard audience={Audience.CHATBOT} icon={Bot} label="AI" />
            </div>
          </div>
          <div className="flex-1 overflow-y-auto px-4 space-y-4">
            <div className="flex items-center justify-between px-2 text-xs font-bold text-slate-400 uppercase tracking-widest"><span>Structure</span><button onClick={() => setIsCategoryModalOpen(true)}><Plus className="w-3.5 h-3.5" /></button></div>
            <div className={`p-3 rounded-xl cursor-pointer text-sm font-medium flex items-center gap-3 border ${selectedCategoryId === null ? 'bg-indigo-600 text-white shadow-lg' : 'bg-white hover:bg-slate-50'}`} onClick={() => setSelectedCategoryId(null)}><Home className="w-4 h-4" /><span>All Categories</span></div>
            {filteredCategories.map(cat => (
              <CategoryTreeItem key={cat.id} category={cat} isSelected={selectedCategoryId === cat.id} onClick={() => setSelectedCategoryId(cat.id)} onDelete={() => {handleDeleteCategory(cat.id)}} onEdit={(c) => { setEditingCategory(c); setIsCategoryModalOpen(true); }} onToggle={handleToggleCategory} onDrop={handleCategoryDrop} activeCount={state.faqs.data.filter(f => f.category_id === cat.id && f.status === FAQStatus.LIVE).length} inactiveCount={state.faqs.data.filter(f => f.category_id === cat.id && f.status !== FAQStatus.LIVE).length} />
            ))}
          </div>
        </aside>
  
        <main className="flex-1 flex flex-col bg-slate-50/50">
          <header className="bg-white border-b px-8 h-18 flex items-center justify-between sticky top-0 z-10">
            <div className="relative w-full max-w-sm"><Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" /><input type="text" placeholder="Search..." className="w-full pl-10 pr-4 py-2 rounded-full bg-slate-100 border focus:bg-white text-sm" value={searchQuery} onChange={e => setSearchQuery(e.target.value)} /></div>
            <Button onClick={handleCreateFaq} variant="gradient" icon={<Plus className="w-4 h-4" />}>New FAQ</Button>
          </header>
  
          <div className="px-8 pt-8 overflow-y-auto pb-20">
            <div className="grid grid-cols-4 gap-4 mb-8">
              <StatsCard title="Total" value={stats.total} icon={Layers} colorClass="bg-indigo-600" /><StatsCard title="Live" value={stats.published} icon={CheckCircle2} colorClass="bg-emerald-600" /><StatsCard title="Drafts" value={stats.drafts} icon={FileText} colorClass="bg-amber-500" /><StatsCard title="Archived" value={stats.archived} icon={Archive} colorClass="bg-slate-600" />
            </div>
            <div className="flex items-center justify-between border-b pb-2 mb-4">
              <h2 className="text-xl font-bold">{selectedCategoryId ? filteredCategories.find(c => c.id === selectedCategoryId)?.name : "All Content"}</h2>
              <div className="flex gap-2">
                <TabButton active={viewMode === 'LIVE'} onClick={() => setViewMode('LIVE')} icon={CheckCircle2} label="Live" count={tabCounts.live} /><TabButton active={viewMode === 'DRAFT'} onClick={() => setViewMode('DRAFT')} icon={FileText} label="Drafts" count={tabCounts.drafts} /><TabButton active={viewMode === 'ARCHIVE'} onClick={() => setViewMode('ARCHIVE')} icon={Archive} label="Archive" count={tabCounts.archived} /><TabButton active={viewMode === 'HISTORY'} onClick={() => setViewMode('HISTORY')} icon={History} label="Audit" count={tabCounts.history} />
              </div>
            </div>
  
            {viewMode === 'HISTORY' ? (
              <div className="space-y-4">
                {/* {Object.entries(groupedLogs).map(([date, logs]) => (
                  <div key={date}><h4 className="text-xs font-bold text-slate-400 uppercase mb-2">{date}</h4><div className="bg-white rounded-xl border p-4 space-y-4">{logs.map(log => (<div key={log.id} className="flex gap-4 items-center text-sm"><div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center"><User className="w-4 h-4" /></div><div className="flex-1 font-medium">{log.details}</div><div className="text-slate-400 font-mono text-[10px]">{new Date(log.timestamp).toLocaleTimeString()}</div></div>))}</div></div>
                ))} */}
              </div>
            ) : (
              <div className="space-y-3">
                <div className="flex items-center gap-2 px-1 text-xs font-semibold text-slate-500"><Checkbox checked={selectedFaqIds.size > 0 && selectedFaqIds.size === filteredFaqs.length} onChange={selectAllFaqs} /><span>Select All</span></div>
                {filteredFaqs.map(faq => (
                  <div key={faq.id} className={`bg-white rounded-xl p-5 border flex gap-4 transition-all ${selectedFaqIds.has(faq.id) ? 'border-indigo-500 ring-1 ring-indigo-500 bg-indigo-50/5' : 'hover:shadow-md'}`}>
                    <Checkbox checked={selectedFaqIds.has(faq.id)} onChange={() => toggleFaqSelection(faq.id)} />
                    <div className="flex-1">
                      <div className="flex justify-between items-start"><h3 className="font-bold text-slate-800">{faq.question}</h3><div className="flex gap-1"><button onClick={() => handleToggleFaqStatus(faq)} className="p-1.5 hover:bg-slate-100 rounded"><RefreshCw className="w-3.5 h-3.5" /></button><button onClick={() => handleEditFaq(faq)} className="p-1.5 hover:bg-slate-100 rounded"><Edit2 className="w-3.5 h-3.5" /></button><button onClick={() => handleDeleteFaq(faq.id)} className="p-1.5 hover:bg-red-50 text-red-500 rounded"><Trash2 className="w-3.5 h-3.5" /></button></div></div>
                      <p className="text-sm text-slate-500 mt-1 line-clamp-2">{faq.answer}</p>
                      <div className="flex gap-2 mt-4"><Badge color={faq.status === FAQStatus.LIVE ? 'green' : 'gray'}>{faq.status}</Badge>{faq?.tags?.length > 0 ? faq?.tags?.map(t => <span key={t} className="text-[10px] font-bold text-slate-400">#{t}</span>) : <span className="text-[10px] font-bold text-slate-400">No tags</span>}</div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
  
          {selectedFaqIds.size > 0 && (
            <div className="fixed bottom-8 left-1/2 -translate-x-1/2 bg-slate-900 text-white px-6 py-3 rounded-2xl flex items-center gap-4 shadow-2xl animate-in slide-in-from-bottom-4">
              <span className="text-sm font-bold">{selectedFaqIds.size} selected</span>
              <div className="w-px h-4 bg-white/20"></div>
              <button onClick={() => handleBulkStatus(FAQStatus.LIVE)} className="text-sm font-medium hover:text-indigo-400">Publish</button>
              <button onClick={() => setIsBulkMoveOpen(true)} className="text-sm font-medium hover:text-indigo-400">Move</button>
              <button onClick={() => handleBulkStatus(FAQStatus.ARCHIVED)} className="text-sm font-medium hover:text-amber-400">Archive</button>
              <button onClick={() => {handleBulkDelete()}} className="text-sm font-medium hover:text-red-400">Delete</button>
            </div>
          )}
        </main>
  
        <FAQEditor isOpen={isEditorOpen} onClose={() => setIsEditorOpen(false)} onSave={handleSaveFaq} initialData={editingFaq} categories={filteredCategories} currentAudience={selectedAudience} activeCategoryId={selectedCategoryId} />
        <CategoryModal isOpen={isCategoryModalOpen} onClose={() => setIsCategoryModalOpen(false)} onSave={handleSaveCategory} initialData={editingCategory} currentAudience={selectedAudience} />
        
        <Modal isOpen={isBulkMoveOpen} onClose={() => setIsBulkMoveOpen(false)} title="Move Items" footer={<Button onClick={handleBulkMove}>Apply Move</Button>}>
          <div className="space-y-2">{filteredCategories.map(c => (<label key={c.id} className="flex items-center gap-3 p-3 border rounded-lg cursor-pointer hover:bg-slate-50"><input type="radio" name="bulkCat" checked={bulkMoveTargetId === c.id} onChange={() => setBulkMoveTargetId(c.id)} /><span className="text-sm font-medium">{c.name}</span></label>))}</div>
        </Modal>
  
        <ConfirmModal isOpen={confirmState.isOpen} onClose={() => setConfirmState({...confirmState, isOpen: false})} onConfirm={confirmState.onConfirm} title={confirmState.title} message={confirmState.message} isDestructive={confirmState.isDestructive} />
        <AlertModal isOpen={alertState.isOpen} onClose={() => setAlertState({...alertState, isOpen: false})} title={alertState.title} message={alertState.message} />
      </div>
    );
}

const TabButton = ({ active, onClick, icon: Icon, label, count }: any) => (
  <button onClick={onClick} className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${active ? 'bg-indigo-600 text-white shadow' : 'text-slate-500 hover:bg-white'}`}><Icon className="w-3.5 h-3.5" />{label}<span className="ml-1 opacity-60">({count})</span></button>
);