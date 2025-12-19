import { useState, useEffect, useMemo } from 'react';
import { Operator, AuditLogEntry, ActionType, ApplicationStatus } from '../../../../types';
import * as api from '../../../lib/vendor';
import { mapVendorToOperator } from '../../../lib/mappers/operatorMapper';

export type Tab =
  | 'NEW'
  | 'REVERIFICATION'
  | 'REJECTIONS'
  | 'KYC_UPDATES'
  | 'AUDIT_LOGS';

/* ---------------- Helpers ---------------- */

const statusByTab: Record<Tab, string | null> = {
  NEW: ApplicationStatus.NEW,
  REVERIFICATION: 'REVERIFY', // backend handles combined logic
  REJECTIONS: ApplicationStatus.REJECTED,
  KYC_UPDATES: ApplicationStatus.KYC_UPDATE_PENDING,
  AUDIT_LOGS: null
};

/* ---------------- Hook ---------------- */

export const useDashboardLogic = () => {
  const [activeTab, setActiveTab] = useState<Tab>('NEW');
  const [operators, setOperators] = useState<Operator[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState(false);

  const [logFilters, setLogFilters] = useState({
    action: 'ALL',
    admin: 'ALL',
    date: ''
  });

  /* ---------------- Fetch Data ---------------- */

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      setApiError(false);

      try {
        if (activeTab === 'AUDIT_LOGS') {
          const logs = await api.fetchAuditLogs();
          setAuditLogs(logs);
        } else {
          const status = statusByTab[activeTab] ?? undefined;
          const data = await api.fetchOperators(status, searchTerm);
          setOperators(data.map(mapVendorToOperator));
        }
      } catch (e) {
        console.error(e);
        setApiError(true);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [activeTab, searchTerm]);

  /* ---------------- Operators (already filtered by API) ---------------- */

  const filteredOperators = useMemo(() => operators, [operators]);

  /* ---------------- Audit Logs Logic ---------------- */

  const { groupedLogs, stats, uniqueAdmins } = useMemo(() => {
    if (activeTab !== 'AUDIT_LOGS') {
      return {
        groupedLogs: {},
        stats: { total: 0, approved: 0, rejected: 0 },
        uniqueAdmins: []
      };
    }

    let logs = [...auditLogs];

    if (searchTerm) {
      const lower = searchTerm.toLowerCase();
      logs = logs.filter(l =>
        l.targetVendor.toLowerCase().includes(lower) ||
        l.details.toLowerCase().includes(lower) ||
        l.adminName.toLowerCase().includes(lower)
      );
    }

    if (logFilters.action !== 'ALL') {
      logs = logs.filter(l => l.action === logFilters.action);
    }

    if (logFilters.admin !== 'ALL') {
      logs = logs.filter(l => l.adminName === logFilters.admin);
    }

    if (logFilters.date) {
      logs = logs.filter(l =>
        l.timestamp.startsWith(logFilters.date)
      );
    }

    const stats = {
      total: logs.length,
      approved: logs.filter(l => l.action === 'APPROVE').length,
      rejected: logs.filter(l => l.action === 'REJECT').length
    };

    const groupedLogs: Record<string, AuditLogEntry[]> = {};
    logs.forEach(log => {
      const key = log.timestamp.split(' ')[0];
      groupedLogs[key] = groupedLogs[key] || [];
      groupedLogs[key].push(log);
    });

    const uniqueAdmins = [...new Set(auditLogs.map(l => l.adminName))];

    return { groupedLogs, stats, uniqueAdmins };
  }, [auditLogs, searchTerm, logFilters, activeTab]);

  /* ---------------- Actions ---------------- */

  const handleAction = async ( operatorId: string, type: ActionType, payload: any) => {
  try {
    const updated = await api.performOperatorAction(operatorId, type, payload);
    setOperators(prev =>
      prev.map(op => (op.id === updated.id ? updated : op))
    );
    return true;
  } catch {
    alert('Action failed');
    return false;
  }
};

  return {
    activeTab,
    setActiveTab,
    searchTerm,
    setSearchTerm,
    loading,
    apiError,
    filteredOperators,
    groupedLogs,
    stats,
    uniqueAdmins,
    logFilters,
    setLogFilters,
    handleAction
  };
};
