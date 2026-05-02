import React, { useState, useEffect, useCallback } from 'react';
import { Trek, Vendor, AgentAction } from '../../../types';
import { Dashboard } from './Approval/Dashboard';
import { Approvals } from './Approval/Approvals';
import { GlobalAuditLogs } from './Approval/GlobalAuditLogs';
import { fetchTreks, fetchVendors, fetchAudits } from './../../lib/approval';
import { Loader2 } from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';

const AdminApprovals = () => {
  const getInitialView = () => {
    const queryParams = new URLSearchParams(window.location.search);
    const id = queryParams.get('id');
    return ['dashboard', 'approvals', 'audit'].includes(id || '')
      ? id
      : 'dashboard';
  };
  const [currentView, setCurrentView] = useState(getInitialView);
  const [treks, setTreks] = useState<Trek[]>([]);
  const [vendors, setVendors] = useState<Record<string, Vendor>>({});
  const [logs, setLogs] = useState<AgentAction[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const location = useLocation();

  useEffect(() => {
    const queryParams = new URLSearchParams(location.search);
    const id = queryParams.get('id');
    if (id && ['dashboard', 'approvals', 'audit'].includes(id)) {
      setCurrentView(id);
    } else {
      setCurrentView('dashboard');
    }
  }, [location.search]);

  // Memoize setIsLoading to prevent unnecessary re-renders
  const handleSetIsLoading = useCallback((loading: boolean | ((prev: boolean) => boolean)) => {
    setIsLoading(loading);
  }, []);

  return (
    <div className="flex min-h-screen bg-slate-50">
      <main className="flex-1 relative">
        {currentView === 'dashboard' && (
          <Dashboard treks={treks} vendors={vendors} auditLogs={logs} onChangeView={setCurrentView} setIsLoading={handleSetIsLoading} />
        )}
        {currentView === 'approvals' && (
          <Approvals setIsLoading={handleSetIsLoading} />
        )}
        {currentView === 'audit' && (
          <GlobalAuditLogs setIsLoading={handleSetIsLoading} />
        )}
      </main>
    </div>
  );
}

export default AdminApprovals;