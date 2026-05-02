import { useState, useEffect } from 'react';
import { Operator, ActionType, ApplicationStatus } from '../../../../types';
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

const statusByTab: Record<Tab, string | string[] | null> = {
  NEW: ApplicationStatus.NEW,
  // BUGFIX [AV-26]: Query for both REVERIFY and REVERIFICATION_UPDATED.
  REVERIFICATION: [ApplicationStatus.REVERIFICATION, ApplicationStatus.REVERIFICATION_UPDATED, ApplicationStatus.REVERIFICATION_PENDING],
  VERIFICATION: ApplicationStatus.APPROVED,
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

  // BUG FIX #7: Add pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [pagination, setPagination] = useState({
    current_page: 1,
    total_pages: 1,
    total_count: 0,
    per_page: 10,
    has_next: false,
    has_prev: false
  });

  // BUG FIX #8.3: Add tab counts state to store counts for all tabs
  const [tabCounts, setTabCounts] = useState<Record<Tab, number>>({
    NEW: 0,
    REVERIFICATION: 0,
    VERIFICATION: 0,
    REJECTIONS: 0,
    KYC_UPDATES: 0,
    AUDIT_LOGS: 0
  });

  /* ---------------- Fetch Data ---------------- */

  // BUG FIX #8.3: Fetch counts for all tabs on mount and after actions
  useEffect(() => {
    fetchAllTabCounts();
  }, []);

  const fetchAllTabCounts = async () => {
    try {
      const counts: Record<Tab, number> = {
        NEW: 0,
        REVERIFICATION: 0,
        VERIFICATION: 0,
        REJECTIONS: 0,
        KYC_UPDATES: 0,
        AUDIT_LOGS: 0
      };

      // Fetch count for each tab (except AUDIT_LOGS which has its own stats)
      for (const tab of Object.keys(statusByTab) as Tab[]) {
        if (tab !== 'AUDIT_LOGS') {
          const status = statusByTab[tab];
          const result = await api.fetchOperators(status, '', 1, 1); // Fetch only 1 item to get count
          counts[tab] = result.pagination.total_count;
        }
      }

      // AUDIT_LOGS count comes from stats
      const auditRes: any = await api.fetchAuditLogs();
      counts.AUDIT_LOGS = auditRes.total_actions ?? 0;

      setTabCounts(counts);
    } catch (error) {
      console.error('Error fetching tab counts:', error);
    }
  };

  useEffect(() => {
    // BUG FIX #7: Reset to page 1 when tab or search changes
    setCurrentPage(1);
    fetchData();
  }, [activeTab, searchTerm]);

  // BUG FIX #7: Fetch data when page changes
  useEffect(() => {
    fetchData();
  }, [currentPage, itemsPerPage]);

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
        Object.values(res.slots || {}).forEach((logs: unknown) => {
          if (Array.isArray(logs)) {
            logs.forEach((log: any) => {
              if (log.user?.name) admins.add(log.user.name);
            });
          }
        });
        setUniqueAdmins([...admins]);
      } else {
        const status = statusByTab[activeTab as Tab] ?? undefined;
        // BUG FIX #7: Pass pagination parameters to fetchOperators
        const result = await api.fetchOperators(status, searchTerm, currentPage, itemsPerPage);
        setOperators(result.operators.map(mapVendorToOperator));
        setPagination(result.pagination);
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
    setOperators((prev: Operator[]) =>
      // BUGFIX [AV-23]: Normalized ID comparison to strings on both sides.
      prev.map((op: Operator) => (String(op.userId) === String(updated.vendor_id) ? updated : op))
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
    handleAction,
    // BUG FIX #7: Export pagination state and controls
    currentPage,
    setCurrentPage,
    itemsPerPage,
    setItemsPerPage,
    pagination,
    // BUG FIX #8.3: Export tab counts
    tabCounts,
    fetchAllTabCounts
  };
};
