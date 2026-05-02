import React, { useState, useEffect } from 'react';
import PayoutPanel from './Payout/PayoutPanel';
import ManualRequests from './Payout/ManualRequests';
import DisputeManagement from './Payout/DisputeManagement';
import TBRManagement from './Payout/TBRManagement';
import { TBR, ManualWithdrawalRequest, PayoutRecord, Vendor } from '../../Type/PayoutTypes';
import { useSearchParams } from "react-router-dom";
import { apiAdmin } from '../../lib/api';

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

      const [vendorsRes, tbrsRes, payoutsRes, requestsRes] = await Promise.allSettled([
        apiAdmin.getVendors(),
        apiAdmin.getTBRs(),
        apiAdmin.getPayouts(),
        apiAdmin.getWithdrawals(),
      ]);

      if (vendorsRes.status === 'fulfilled') {
        const json = vendorsRes.value;
        const vendorsData = Array.isArray(json) ? json : (json.data?.vendors || json.data || []);
        setVendors(Array.isArray(vendorsData) ? vendorsData : []);
      } else {
        console.error("❌ Failed to fetch vendors:", vendorsRes.reason);
        setVendors([]);
      }

      if (tbrsRes.status === 'fulfilled') {
        const json = tbrsRes.value;
        const tbrsData = json.data?.tbrs || json.data || json;
        setTbrs(Array.isArray(tbrsData) ? tbrsData : []);
      } else {
        console.error("❌ Failed to fetch TBRs:", tbrsRes.reason);
        setTbrs([]);
      }

      if (payoutsRes.status === 'fulfilled') {
        const json = payoutsRes.value;
        const payoutsData = json.data?.batches || json.data || json;
        setPayoutHistory(Array.isArray(payoutsData) ? payoutsData : []);
      } else {
        console.error("❌ Failed to fetch payouts:", payoutsRes.reason);
        setPayoutHistory([]);
      }

      if (requestsRes.status === 'fulfilled') {
        const json = requestsRes.value;
        const withdrawalsData = json.data?.withdrawals || json.data || json;
        setManualRequests(Array.isArray(withdrawalsData) ? withdrawalsData : []);
      } else {
        console.error("❌ Failed to fetch withdrawals:", requestsRes.reason);
        setManualRequests([]);
      }
    } catch (error) {
      console.error("Failed to fetch initial data:", error);
      // Ensure all states are arrays even on error
      setVendors([]);
      setTbrs([]);
      setPayoutHistory([]);
      setManualRequests([]);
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
