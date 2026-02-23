import { useState, useEffect, useMemo } from 'react';
import { Operator, AuditLogEntry, ActionType, ApplicationStatus } from '../../../../types';
import * as api from '../../../lib/vendor';
import { mapVendorToOperator } from '../../../lib/mappers/operatorMapper';

export type Tab =
  | 'NEW'
  | 'REVERIFICATION'
  | 'REJECTIONS'
  | 'KYC_UPDATES'
  | 'VERIFICATION'
  | 'AUDIT_LOGS';

/* ---------------- Helpers ---------------- */

const statusByTab: Record<Tab, string | null> = {
  NEW: ApplicationStatus.NEW,
  REVERIFICATION: 'REVERIFY',
  VERIFICATION: 'APPROVED',
  REJECTIONS: ApplicationStatus.REJECTED,
  KYC_UPDATES: ApplicationStatus.KYC_UPDATE_PENDING,
  AUDIT_LOGS: null
};

/* ---------------- Hook ---------------- */

export const useDashboardLogic = () => {
  const [activeTab, setActiveTab] = useState<Tab>('NEW');
  const [operators, setOperators] = useState<Operator[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState(false);
  const [groupedLogs, setGroupedLogs] = useState<Record<string, any[]>>({});
  const [stats, setStats] = useState({
    total: 0,
    approved: 0,
    rejected: 0,
  });
  const [uniqueAdmins, setUniqueAdmins] = useState<string[]>([]);

  const [logFilters, setLogFilters] = useState({
    action: 'ALL',
    admin: 'ALL',
    date: ''
  });

  /* ---------------- Fetch Data ---------------- */

  useEffect(() => {
    fetchData();
  }, [activeTab, searchTerm]);

  const fetchData = async () => {
    setLoading(true);
    setApiError(false);

    try {
      if (activeTab === 'AUDIT_LOGS') {
        const res:any = await api.fetchAuditLogs();
        setGroupedLogs(res.slots || []);
        setStats({
          total: res.total_actions ?? 0,
          approved:  res.total_approved ?? 0,
          rejected: res.total_rejected ?? 0,
        });
        const admins = new Set<string>();
        Object.values(res.slots || {}).forEach((logs: any[]) => {
          logs.forEach(log => {
            if (log.user?.name) admins.add(log.user.name);
          });
        });
        setUniqueAdmins([...admins]);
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
  /* ---------------- Actions ---------------- */

  const handleAction = async ( operatorId: string, type: ActionType, payload: any) => {
  try {
    const updated = await api.performOperatorAction(operatorId, type, payload);
    setOperators(prev =>
      prev.map(op => (op.id === updated.vendor_id ? updated : op))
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
    filteredOperators: operators,
    groupedLogs,
    stats,
    uniqueAdmins,
    logFilters,
    setLogFilters,
    refetch: fetchData,
    handleAction
  };
};
