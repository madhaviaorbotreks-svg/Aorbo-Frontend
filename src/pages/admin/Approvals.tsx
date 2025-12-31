import React, { useState, useEffect } from 'react';
import { Trek, Vendor, AgentAction } from '../../../types';
// import { Sidebar } from './components/Sidebar';
import { Dashboard } from './Approval/Dashboard';
import { Approvals } from './Approval/Approvals';
import { GlobalAuditLogs } from './Approval/GlobalAuditLogs';
import { fetchTreks, fetchVendors, fetchAudits } from './../../lib/approval';
import { Loader2 } from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';

const AdminApprovals = () => {
  const [currentView, setCurrentView] = useState('dashboard');
  const [treks, setTreks] = useState<Trek[]>([]);
  const [vendors, setVendors] = useState<Record<string, Vendor>>({});
  const [logs, setLogs] = useState<AgentAction[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const PATH_VIEW_MAP: Record<string, string> = {
    '/admin/dashboardApprovals': 'dashboard',
    '/admin/approvals': 'approvals',
    '/admin/auditApprovals': 'audit',
  };

  const location = useLocation();

  useEffect(() => {
    const view = PATH_VIEW_MAP[location.pathname];
    if (view) {
      setCurrentView(view);
    }
  }, [location.pathname]);

  const renderContent = () => {
    switch (currentView) {
      case 'dashboard':
        return <Dashboard treks={treks} vendors={vendors} auditLogs={logs} onChangeView={setCurrentView} setIsLoading={setIsLoading} />;
      case 'approvals':
        return <Approvals setIsLoading={setIsLoading} />;
      case 'audit':
        return <GlobalAuditLogs setIsLoading={setIsLoading} />;
      default:
        return <Dashboard treks={treks} vendors={vendors} auditLogs={logs} onChangeView={setCurrentView} />;
    }
  };

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
         <div className="flex flex-col items-center">
             <Loader2 size={40} className="text-indigo-600 animate-spin mb-4" />
             <h2 className="text-xl font-black text-slate-800 tracking-tight">TrekAdmin<span className="text-indigo-500">.</span></h2>
             <p className="text-slate-400 text-sm mt-2">Loading resources...</p>
         </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-slate-50">
      <main className="flex-1 relative">
        {renderContent()}
      </main>
    </div>
  );
}

export default AdminApprovals