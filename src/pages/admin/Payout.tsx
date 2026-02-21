
import React, { useState, useEffect } from 'react';
import PayoutPanel from './Payout/PayoutPanel';
import ManualRequests from './Payout/ManualRequests';
import DisputeManagement from './Payout/DisputeManagement';
import TBRManagement from './Payout/TBRManagement';
import { TBR, ManualWithdrawalRequest, PayoutRecord, Vendor } from '../../Type/PayoutTypes';
import { useSearchParams, useLocation } from "react-router-dom";

const AdminPayout: React.FC = () => {
  const [searchParams] = useSearchParams();
  const currentId = searchParams.get('id');
  const [activeTab, setActiveTab] = useState(currentId ?? 'payout-panel');
  useEffect(() => {
    setActiveTab(currentId ?? 'payout-panel');
  }, [currentId]);
  // Centralized State Management
  const [tbrs, setTbrs] = useState<TBR[]>([]);
  const [manualRequests, setManualRequests] = useState<ManualWithdrawalRequest[]>([]);
  const [payoutHistory, setPayoutHistory] = useState<PayoutRecord[]>([]);
  const [vendors, setVendors] = useState<Vendor[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    try {
      setLoading(true);
      const endPoint = import.meta.env.VITE_API_BASE_URL;

      const [vendorsRes, tbrsRes, payoutsRes, requestsRes] = await Promise.all([
        fetch(`${endPoint}/api/admin/vendors`),
        fetch(`${endPoint}/api/admin/tbrs`),
        fetch(`${endPoint}/api/admin/payouts`),
        fetch(`${endPoint}/api/admin/withdrawals`)
      ]);

      if (vendorsRes.ok) {
        const json = await vendorsRes.json();
        setVendors(Array.isArray(json) ? json : json.data || []);
      }
      if (tbrsRes.ok) {
        const json = await tbrsRes.json();
        setTbrs(Array.isArray(json) ? json : json.data?.tbrs || []);
      }
      if (payoutsRes.ok) {
        const json = await payoutsRes.json();
        setPayoutHistory(Array.isArray(json) ? json : json.data?.batches || []);
      }
      if (requestsRes.ok) {
        const json = await requestsRes.json();
        setManualRequests(Array.isArray(json) ? json : json.data || []);
      }
    } catch (error) {
      console.error("Failed to fetch initial data:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const renderContent = () => {
    if (loading) {
      return (
        <div className="flex items-center justify-center h-full">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-500"></div>
        </div>
      );
    }

    switch (activeTab) {
      case 'payout-panel':
        return <PayoutPanel
          tbrs={tbrs}
          setTbrs={setTbrs}
          payoutHistory={payoutHistory}
          setPayoutHistory={setPayoutHistory}
          vendors={vendors}
          manualRequests={manualRequests}
          reloadData={fetchData}
        />;
      case 'manual':
        return <ManualRequests
          requests={manualRequests}
          setRequests={setManualRequests}
          tbrs={tbrs}
          setTbrs={setTbrs}
          setPayoutHistory={setPayoutHistory}
          vendors={vendors}
          reloadData={fetchData}
        />;
      case 'disputes':
        return <DisputeManagement
          tbrs={tbrs}
          setTbrs={setTbrs}
          setPayoutHistory={setPayoutHistory}
          vendors={vendors}
          reloadData={fetchData}
        />;
      case 'tbrs':
        return <TBRManagement
          tbrs={tbrs}
          vendors={vendors}
          reloadData={fetchData}
        />;
      default:
        return null;
    }
  };

  return (
    <div className="flex h-screen overflow-hidden bg-slate-50">
        <div className="w-full">
          {renderContent()}
        </div>
    </div>
  );
};


export default AdminPayout;
