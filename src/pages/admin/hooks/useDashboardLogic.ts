import { useState, useEffect, useMemo } from 'react';
import { Operator, AuditLogEntry, ActionType, ApplicationStatus } from '../../../../types';
import { MOCK_OPERATORS, MOCK_AUDIT_LOGS } from '../data/constants';
import * as api from '../../../lib/vendor';

// Configuration
const USE_LIVE_API = false;

// Date Helpers
const parseCustomDate = (dateStr: string): Date => {
  if (!dateStr) return new Date();
  try {
    const [datePart, timePart] = dateStr.split(' ');
    const [day, month, year] = datePart.split('-').map(Number);
    if (!timePart) return new Date(year, month - 1, day);
    const [hours, minutes] = timePart.split(':').map(Number);
    return new Date(year, month - 1, day, hours, minutes);
  } catch (e) {
    return new Date();
  }
};

const isToday = (someDate: Date) => {
  const today = new Date();
  return someDate.getDate() === today.getDate() &&
    someDate.getMonth() === today.getMonth() &&
    someDate.getFullYear() === today.getFullYear();
};

const isYesterday = (someDate: Date) => {
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  return someDate.getDate() === yesterday.getDate() &&
    someDate.getMonth() === yesterday.getMonth() &&
    someDate.getFullYear() === yesterday.getFullYear();
};

export type Tab = 'NEW' | 'REVERIFICATION' | 'REJECTIONS' | 'KYC_UPDATES' | 'AUDIT_LOGS';

export const useDashboardLogic = () => {
  // State
  const [activeTab, setActiveTab] = useState<Tab>('NEW');
  const [operators, setOperators] = useState<Operator[]>(MOCK_OPERATORS);
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>(MOCK_AUDIT_LOGS);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState(false);

  // Filter State
  const [logFilters, setLogFilters] = useState({
    action: 'ALL',
    admin: 'ALL',
    date: ''
  });

  // --- API Integration ---
  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      setApiError(false);
      try {
        if (activeTab === 'AUDIT_LOGS') {
           const logs = await api.fetchAuditLogs();
           setAuditLogs(logs);
        } else {
           const data = await api.fetchOperators();
           setOperators(data);
        }
      } catch (err) {
        console.error("Failed to connect to backend", err);
        setApiError(true);
        // Keep mocks on error
      } finally {
        setLoading(false);
      }
    };

    if (USE_LIVE_API) {
      fetchData();
    } else {
      // Mock Delay
      setLoading(true);
      const timer = setTimeout(() => {
        setOperators(MOCK_OPERATORS);
        setAuditLogs(MOCK_AUDIT_LOGS);
        setLoading(false);
      }, 600);
      return () => clearTimeout(timer);
    }
  }, [activeTab]);

  // --- Logic: Filter Operators ---
  const filteredOperators = useMemo(() => {
    let filtered = operators;

    if (searchTerm && activeTab !== 'AUDIT_LOGS') {
      const lowerTerm = searchTerm.toLowerCase();
      filtered = filtered.filter(op => 
        op.operatorName.toLowerCase().includes(lowerTerm) ||
        op.businessName.toLowerCase().includes(lowerTerm) ||
        op.email.toLowerCase().includes(lowerTerm)
      );
    }

    switch (activeTab) {
      case 'NEW':
        return filtered.filter(op => op.status === ApplicationStatus.NEW);
      case 'REVERIFICATION':
        return filtered.filter(op => 
          op.status === ApplicationStatus.REVERIFICATION_PENDING || 
          op.status === ApplicationStatus.REVERIFICATION_UPDATED
        );
      case 'REJECTIONS':
        return filtered.filter(op => op.status === ApplicationStatus.REJECTED);
      case 'KYC_UPDATES':
        return filtered.filter(op => op.status === ApplicationStatus.KYC_UPDATE_PENDING);
      default:
        return filtered;
    }
  }, [operators, activeTab, searchTerm]);

  // --- Logic: Filter & Group Logs ---
  const { groupedLogs, stats, uniqueAdmins } = useMemo(() => {
    if (activeTab !== 'AUDIT_LOGS') return { groupedLogs: {}, stats: { total: 0, approved: 0, rejected: 0 }, uniqueAdmins: [] };

    let processedLogs = [...auditLogs];

    // Search
    if (searchTerm) {
      const lower = searchTerm.toLowerCase();
      processedLogs = processedLogs.filter(log => 
         log.targetVendor.toLowerCase().includes(lower) || 
         log.details.toLowerCase().includes(lower) ||
         log.adminName.toLowerCase().includes(lower)
      );
    }

    // Filters
    if (logFilters.action !== 'ALL') {
      processedLogs = processedLogs.filter(log => log.action === logFilters.action);
    }
    if (logFilters.admin !== 'ALL') {
      processedLogs = processedLogs.filter(log => log.adminName === logFilters.admin);
    }
    if (logFilters.date) {
      processedLogs = processedLogs.filter(log => {
        const logDate = parseCustomDate(log.timestamp);
        return logDate.toISOString().split('T')[0] === logFilters.date;
      });
    }

    const stats = {
      total: processedLogs.length,
      approved: processedLogs.filter(l => l.action === 'APPROVE').length,
      rejected: processedLogs.filter(l => l.action === 'REJECT').length
    };

    // Grouping
    const groups: Record<string, AuditLogEntry[]> = {};
    processedLogs.sort((a, b) => parseCustomDate(b.timestamp).getTime() - parseCustomDate(a.timestamp).getTime());

    processedLogs.forEach(log => {
      const dateObj = parseCustomDate(log.timestamp);
      let groupKey = dateObj.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
      if (isToday(dateObj)) groupKey = 'Today';
      else if (isYesterday(dateObj)) groupKey = 'Yesterday';

      if (!groups[groupKey]) groups[groupKey] = [];
      groups[groupKey].push(log);
    });

    const uniqueAdmins = Array.from(new Set(auditLogs.map(l => l.adminName)));

    return { groupedLogs: groups, stats, uniqueAdmins };
  }, [auditLogs, searchTerm, activeTab, logFilters]);

  // --- Actions ---
  const handleAction = async (operatorId: string, type: ActionType, payload: any) => {
    if (USE_LIVE_API && !apiError) {
      try {
        const updatedOperator = await api.performOperatorAction(operatorId, type, payload);
        setOperators(prev => prev.map(op => op.id === updatedOperator.id ? updatedOperator : op));
        return true;
      } catch (err) {
        alert("Action failed. Server might be offline.");
        return false;
      }
    } else {
      // Mock Logic
      const now = new Date().toLocaleString('en-GB', { day: 'numeric', month: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' }).replace(',', '');
      
      // Update Operator State
      setOperators(prev => prev.map(op => {
        if (op.id !== operatorId) return op;
        
        // Clone and modify based on action
        let newOp = { ...op };
        if (type === 'APPROVE') {
           newOp.status = ApplicationStatus.APPROVED;
           if (!newOp.operatorId) newOp.operatorId = `OP-${Math.floor(Math.random() * 10000)}`;
        } else if (type === 'REVERIFY') {
           newOp.status = ApplicationStatus.REVERIFICATION_PENDING;
           newOp.reverificationReason = payload.reason;
           newOp.reverificationSentDate = now;
        } else if (type === 'REJECT') {
           newOp.status = (op.status === ApplicationStatus.KYC_UPDATE_PENDING) ? ApplicationStatus.APPROVED : ApplicationStatus.REJECTED;
           newOp.rejectionReason = payload.reason;
           newOp.rejectionDate = now;
        }
        return newOp;
      }));

      // Add Mock Log
      const op = operators.find(o => o.id === operatorId);
      if (op) {
        const newLog: AuditLogEntry = {
          id: `LOG-${Date.now()}`,
          action: type,
          targetVendor: op.businessName,
          targetId: op.operatorId || op.id,
          adminName: 'Super Admin',
          timestamp: now,
          details: payload.reason || 'Admin Action'
        };
        setAuditLogs(prev => [newLog, ...prev]);
      }
      return true;
    }
  };

  const simulateUpdate = (id: string) => {
    setOperators(prev => prev.map(op => {
      if (op.id === id) {
        return { ...op, status: ApplicationStatus.REVERIFICATION_UPDATED, updatedDate: new Date().toLocaleString() };
      }
      return op;
    }));
  };

  return {
    // State
    activeTab, setActiveTab,
    searchTerm, setSearchTerm,
    loading, apiError, USE_LIVE_API,
    
    // Data
    filteredOperators,
    groupedLogs,
    stats,
    uniqueAdmins,
    
    // Filters
    logFilters, setLogFilters,
    
    // Actions
    handleAction,
    simulateUpdate
  };
};
