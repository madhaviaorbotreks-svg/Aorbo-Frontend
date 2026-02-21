import React, { useState, useMemo, useEffect } from 'react';
import { TBRStatus, TBR, Vendor, PayoutStatus, PayoutRecord, ManualWithdrawalRequest } from '../../../Type/PayoutTypes';
import {
  formatFullTimestamp,
  getStartOfCycle,
  getEndOfCycle,
  getNextWednesday
} from '../../../lib/util/formatters';

interface PayoutPanelProps {
  tbrs: TBR[];
  setTbrs: React.Dispatch<React.SetStateAction<TBR[]>>;
  payoutHistory: PayoutRecord[];
  setPayoutHistory: React.Dispatch<React.SetStateAction<PayoutRecord[]>>;
  vendors: Vendor[];
  manualRequests: ManualWithdrawalRequest[];
  reloadData: () => Promise<void>;
}

const PayoutPanel: React.FC<PayoutPanelProps> = ({
  tbrs,
  setTbrs,
  payoutHistory,
  setPayoutHistory,
  vendors,
  manualRequests,
  reloadData
}) => {
  const [activeHistoryTab, setActiveHistoryTab] = useState<'UPCOMING' | 'HISTORY'>('UPCOMING');
  const [payoutLogFilter, setPayoutLogFilter] = useState<'ALL' | 'SUCCESS' | 'FAILED' | 'PROCESSING'>('ALL');
  const [pendingFilter, setPendingFilter] = useState<'ALL' | 'READY' | 'PROCESSING' | 'FAILED' | 'DISPUTED'>('ALL');
  const [isProcessing, setIsProcessing] = useState(false);
  const [selectedPreview, setSelectedPreview] = useState<string | null>(null);
  const [instantPayoutPopup, setInstantPayoutPopup] = useState<{
    isOpen: boolean;
    tbrId: string;
    vendorName: string;
    amount: number;
  }>({
    isOpen: false,
    tbrId: '',
    vendorName: '',
    amount: 0
  });
  const [instantPayoutReason, setInstantPayoutReason] = useState('');
  const [adminUser, setAdminUser] = useState('Admin User'); // In real app, get from auth context

  const now = new Date();
  const cycleStart = useMemo(() => getStartOfCycle(now), [now]);
  const cycleEnd = useMemo(() => getEndOfCycle(cycleStart), [cycleStart]);
  const nextPayout = useMemo(() => getNextWednesday(now), [now]);

  const stats = useMemo(() => {
    return {
      locked: tbrs.filter(t => t.booking_status === TBRStatus.FINANCIALLY_LOCKED).reduce((s, t) => s + t.vendor_share_final, 0),
      available: tbrs.filter(t => t.booking_status === TBRStatus.SETTLEMENT_READY || t.booking_status === TBRStatus.SETTLEMENT_FAILED).reduce((s, t) => s + (t.vendor_share_final - t.tds_final), 0),
      disputed: tbrs.filter(t => t.booking_status === TBRStatus.DISPUTED).reduce((s, t) => s + t.vendor_share_final, 0),
      processing: tbrs.filter(t => t.booking_status === TBRStatus.SETTLEMENT_PROCESSING).reduce((s, t) => s + (t.vendor_share_final - t.tds_final), 0),
    };
  }, [tbrs]);

  const upcomingAggregated = useMemo(() => {
    const pool = tbrs.filter(t =>
      t.booking_status === TBRStatus.SETTLEMENT_READY ||
      t.booking_status === TBRStatus.DISPUTED ||
      t.booking_status === TBRStatus.SETTLEMENT_FAILED ||
      t.booking_status === TBRStatus.SETTLEMENT_PROCESSING
    );

    const data: Record<string, {
      vendor: Vendor;
      readyTbrs: TBR[];
      disputedTbrs: TBR[];
      failedTbrs: TBR[];
      processingTbrs: TBR[];
      netReady: number;
      grossReady: number;
      fareGstReady: number;
      tdsReady: number;
      tcsReady: number;
      commissionReady: number;
      platformFeeReady: number;
    }> = {};

    pool.forEach(tbr => {
      if (!data[tbr.vendor_id]) {
        const vendor = vendors.find(v => v.id === tbr.vendor_id);
        if (vendor) {
          data[tbr.vendor_id] = {
            vendor,
            readyTbrs: [],
            disputedTbrs: [],
            failedTbrs: [],
            processingTbrs: [],
            netReady: 0,
            grossReady: 0,
            fareGstReady: 0,
            tdsReady: 0,
            tcsReady: 0,
            commissionReady: 0,
            platformFeeReady: 0
          };
        }
      }

      const vData = data[tbr.vendor_id];
      if (!vData) return;

      const share = (tbr.vendor_share_final - tbr.tds_final);

      if (tbr.booking_status === TBRStatus.SETTLEMENT_READY) {
        vData.readyTbrs.push(tbr);
        vData.grossReady += tbr.base_fare_final;
        vData.fareGstReady += tbr.gst_final;
        vData.tdsReady += tbr.tds_final;
        vData.tcsReady += tbr.tcs_final;
        vData.commissionReady += tbr.commission_final;
        vData.platformFeeReady += tbr.platform_fee_final;
        vData.netReady += share;
      } else if (tbr.booking_status === TBRStatus.SETTLEMENT_FAILED) {
        vData.failedTbrs.push(tbr);
        vData.netReady += share;
      } else if (tbr.booking_status === TBRStatus.SETTLEMENT_PROCESSING) {
        vData.processingTbrs.push(tbr);
        vData.netReady += share;
      } else if (tbr.booking_status === TBRStatus.DISPUTED) {
        vData.disputedTbrs.push(tbr);
      }
    });

    const list = Object.values(data);

    if (pendingFilter === 'ALL') return list;
    return list.filter(item => {
      if (pendingFilter === 'READY') return item.readyTbrs.length > 0;
      if (pendingFilter === 'PROCESSING') return item.processingTbrs.length > 0;
      if (pendingFilter === 'FAILED') return item.failedTbrs.length > 0;
      if (pendingFilter === 'DISPUTED') return item.disputedTbrs.length > 0;
      return true;
    });
  }, [tbrs, vendors, pendingFilter]);

  const filteredPayoutHistory = useMemo(() => {
    if (payoutLogFilter === 'ALL') return payoutHistory;
    return payoutHistory.filter(p => {
      if (payoutLogFilter === 'SUCCESS') return p.status === PayoutStatus.SUCCESS;
      if (payoutLogFilter === 'FAILED') return p.status === PayoutStatus.FAILED;
      if (payoutLogFilter === 'PROCESSING') return p.status === PayoutStatus.PENDING;
      return true;
    });
  }, [payoutHistory, payoutLogFilter]);

  const handleExecuteBatch = async () => {
    const readyVendors = upcomingAggregated.filter(v => v.readyTbrs.length > 0);
    if (readyVendors.length === 0) return;
    setIsProcessing(true);

    try {
      // Updated by Krishna - Use correct admin API endpoint
      const response = await fetch('/api/admin/payouts/run-cycle', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      });

      const result = await response.json();
      if (result.success) {
        alert("Payout cycle executed successfully!");
        await reloadData();
        setActiveHistoryTab('HISTORY');
        setPayoutLogFilter('ALL');
      } else {
        alert(`Payout cycle failed: ${result.message || result.error}`);
      }
    } catch (error) {
      console.error("Payout cycle error:", error);
      alert("An error occurred while executing the payout cycle. Please check the backend connectivity.");
    } finally {
      setIsProcessing(false);
    }
  };

  const resolveDispute = (tbrId: string, resolution: 'APPROVE' | 'REJECT', immediate: boolean = false) => {
    const targetTbr = tbrs.find(t => t.id === tbrId);
    if (!targetTbr) return;

    if (resolution === 'APPROVE') {
      if (immediate) {
        // Show popup for instant payout reason
        setInstantPayoutPopup({
          isOpen: true,
          tbrId: tbrId,
          vendorName: targetTbr.vendor_name,
          amount: targetTbr.vendor_share_final - targetTbr.tds_final
        });
        return;
      } else {
        setTbrs(prev => prev.map(t => t.id === tbrId ? { ...t, booking_status: TBRStatus.SETTLEMENT_READY } : t));
      }
    } else {
      setTbrs(prev => prev.map(t => t.id === tbrId ? { ...t, booking_status: TBRStatus.FINANCIALLY_LOCKED } : t));
    }
  };

  const processInstantPayout = () => {
    if (!instantPayoutReason.trim()) {
      alert('Please provide a reason for instant payout');
      return;
    }

    const targetTbr = tbrs.find(t => t.id === instantPayoutPopup.tbrId);
    if (!targetTbr) return;

    const newPayout: PayoutRecord = {
      id: `PAY-INSTANT-${Date.now()}`,
      vendor_id: targetTbr.vendor_id,
      vendor_name: targetTbr.vendor_name,
      payout_cycle_start: new Date().toISOString(),
      payout_cycle_end: new Date().toISOString(),
      gross_amount: targetTbr.base_fare_final + targetTbr.gst_final,
      tds_total: targetTbr.tds_final + targetTbr.tcs_final,
      net_amount: targetTbr.vendor_share_final - targetTbr.tds_final,
      payout_reference_id: `BANK-INSTANT-${Math.floor(100000 + Math.random() * 900000)}`,
      status: PayoutStatus.SUCCESS,
      created_at: new Date().toISOString(),
      // Add audit trail information
      error_message: `INSTANT PAYOUT - Reason: ${instantPayoutReason} | Approved by: ${adminUser} | Date: ${new Date().toLocaleString()}`
    };

    setPayoutHistory(prev => [newPayout, ...prev]);

    // Update TBR with audit trail information
    setTbrs(prev => prev.map(t => t.id === instantPayoutPopup.tbrId ? {
      ...t,
      booking_status: TBRStatus.PAID_OUT,
      instant_payout_reason: instantPayoutReason,
      instant_payout_authorized_by: adminUser,
      instant_payout_date: new Date().toISOString()
    } : t));

    // Close popup and reset
    setInstantPayoutPopup({ isOpen: false, tbrId: '', vendorName: '', amount: 0 });
    setInstantPayoutReason('');

    alert(`Instant payout of ₹${newPayout.net_amount.toLocaleString()} processed for ${targetTbr.vendor_name}`);
  };

  const cancelInstantPayout = () => {
    setInstantPayoutPopup({ isOpen: false, tbrId: '', vendorName: '', amount: 0 });
    setInstantPayoutReason('');
  };

  const handleRetryPayout = (vendorId: string, payoutId: string) => {
    setTbrs(prev => prev.map(t => (t.vendor_id === vendorId && t.booking_status === TBRStatus.SETTLEMENT_FAILED) ? { ...t, booking_status: TBRStatus.SETTLEMENT_READY, failure_reason: undefined } : t));
    setPayoutHistory(prev => prev.filter(p => p.id !== payoutId));
    setActiveHistoryTab('UPCOMING');
  };

  const selectedVendorData = useMemo(() =>
    upcomingAggregated.find(v => v.vendor.id === selectedPreview),
    [selectedPreview, upcomingAggregated]);

  return (
    <div className="space-y-6 animate-in fade-in duration-300 w-full mx-auto pb-10">
      <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Payout Control</h1>
          <div className="flex items-center space-x-2 text-xs font-semibold text-slate-400 mt-1 uppercase tracking-wider">
            <span>Cycle: {formatFullTimestamp(cycleStart)} — {formatFullTimestamp(cycleEnd)}</span>
            <span className="w-1 h-1 bg-slate-200 rounded-full"></span>
            <span className="text-indigo-500">Maturity: Departure + 3 Days</span>
          </div>
        </div>

        <div className="flex items-center space-x-3">
          <div className="bg-white px-4 py-2 rounded-xl border border-slate-200 shadow-sm flex items-center space-x-3">
            <div className="w-2 h-2 bg-indigo-500 rounded-full animate-pulse"></div>
            <p className="text-[11px] font-bold text-slate-600">Next Run: {formatFullTimestamp(nextPayout)}</p>
          </div>
          {activeHistoryTab === 'UPCOMING' && stats.available > 0 && (
            <button
              onClick={handleExecuteBatch}
              disabled={isProcessing}
              className="px-6 py-2.5 bg-indigo-600 text-white rounded-xl text-xs font-bold hover:bg-indigo-700 disabled:opacity-50 transition-all flex items-center shadow-md active:scale-95"
            >
              {isProcessing ? <i className="fa-solid fa-spinner animate-spin mr-2"></i> : <i className="fa-solid fa-play-circle mr-2"></i>}
              Execute Batch
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Settlement Ready', value: stats.available, color: 'text-indigo-600', sub: 'Matured bookings' },
          { label: 'Processing', value: stats.processing, color: 'text-amber-600', sub: 'In-flight txns' },
          { label: 'Disputed (Held)', value: stats.disputed, color: 'text-rose-500', sub: 'Blocked for audit' },
          { label: 'Locked/Future', value: stats.locked, color: 'text-slate-400', sub: 'Upcoming treks' },
        ].map((kpi, i) => (
          <div key={i} className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">{kpi.label}</p>
            <p className={`text-2xl font-bold tracking-tight ${kpi.color}`}>
              ₹{kpi.value.toLocaleString()}
            </p>
            <p className="text-[10px] text-slate-400 font-medium mt-1">{kpi.sub}</p>
          </div>
        ))}
      </div>

      <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex flex-col xl:flex-row xl:items-center justify-between bg-slate-50/50 gap-4">
          <div className="flex p-1 bg-slate-200/50 rounded-xl w-fit">
            <button
              onClick={() => setActiveHistoryTab('UPCOMING')}
              className={`px-6 py-2 rounded-lg text-xs font-bold transition-all ${activeHistoryTab === 'UPCOMING' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
            >
              Pending Settlement
            </button>
            <button
              onClick={() => setActiveHistoryTab('HISTORY')}
              className={`px-6 py-2 rounded-lg text-xs font-bold transition-all ${activeHistoryTab === 'HISTORY' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
            >
              Payout Log (Archived)
            </button>
          </div>

          <div className="flex p-1 bg-slate-200/50 rounded-xl w-fit">
            {activeHistoryTab === 'UPCOMING' ? (
              ['ALL', 'READY', 'PROCESSING', 'FAILED', 'DISPUTED'].map((status) => (
                <button
                  key={status}
                  onClick={() => setPendingFilter(status as any)}
                  className={`px-4 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all ${pendingFilter === status ? 'bg-white text-indigo-700 shadow-sm' : 'text-slate-500 hover:text-slate-700'
                    }`}
                >
                  {status}
                </button>
              ))
            ) : (
              ['ALL', 'SUCCESS', 'FAILED', 'PROCESSING'].map((status) => (
                <button
                  key={status}
                  onClick={() => setPayoutLogFilter(status as any)}
                  className={`px-4 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all ${payoutLogFilter === status ? 'bg-white text-indigo-700 shadow-sm' : 'text-slate-500 hover:text-slate-700'
                    }`}
                >
                  {status}
                </button>
              ))
            )}
          </div>
        </div>

        <div className="overflow-x-auto min-h-[400px]">
          <table className="w-full text-left whitespace-nowrap">
            <thead>
              <tr className="text-[10px] font-bold text-slate-400 uppercase tracking-widest border-b border-slate-100">
                <th className="px-6 py-4">Vendor & Identity</th>
                <th className="px-6 py-4">Bank Profile</th>
                <th className="px-6 py-4 text-center">Breakdown</th>
                <th className="px-6 py-4 text-right">Accounting</th>
                <th className="px-6 py-4 text-right font-bold text-slate-900">Aggregate Net</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {activeHistoryTab === 'UPCOMING' ? (
                upcomingAggregated.length === 0 ? (
                  <tr><td colSpan={7} className="px-6 py-20 text-center text-slate-400 italic">No pending items for selected filter.</td></tr>
                ) : (
                  upcomingAggregated.map(item => (
                    <tr key={item.vendor.id} className="hover:bg-slate-50 transition-colors group">
                      <td className="px-6 py-6">
                        <p className="font-bold text-slate-900 leading-none mb-1">{item.vendor.name}</p>
                        <p className="text-[9px] text-slate-400 font-bold uppercase tracking-tighter">
                          ID: {item.vendor.id} <span className="mx-1">•</span> {item.vendor.contact_number}
                        </p>
                        <p className="text-[9px] text-slate-400 font-medium lowercase">{item.vendor.email}</p>
                      </td>
                      <td className="px-6 py-6">
                        <div className="bg-indigo-50/50 border border-indigo-100/50 rounded-xl p-3 space-y-1.5 min-w-[200px]">
                          <div className="flex items-center space-x-2">
                            <i className="fa-solid fa-user-check text-[9px] text-indigo-400"></i>
                            <p className="text-[10px] font-black text-slate-700 truncate">{item.vendor.bank_details.account_holder_name}</p>
                          </div>
                          <div className="flex items-center space-x-2">
                            <i className="fa-solid fa-building-columns text-[9px] text-indigo-400"></i>
                            <p className="text-[10px] font-bold text-slate-600 truncate">{item.vendor.bank_details.bank_name} • {item.vendor.bank_details.account_type}</p>
                          </div>
                          <div className="flex items-center justify-between pt-1 border-t border-indigo-100/30">
                            <p className="text-[10px] font-mono font-black text-slate-900">{item.vendor.bank_details.account_number}</p>
                            <span className="text-[9px] font-bold text-indigo-600 bg-white px-1.5 rounded shadow-sm border border-indigo-50">{item.vendor.bank_details.ifsc_code}</span>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-6 text-center">
                        <div className="flex flex-wrap justify-center gap-1">
                          {item.readyTbrs.length > 0 && <span className="px-2 py-0.5 bg-emerald-50 text-emerald-600 rounded-md text-[9px] font-bold border border-emerald-100 uppercase">{item.readyTbrs.length} Ready</span>}
                          {item.processingTbrs.length > 0 && <span className="px-2 py-0.5 bg-amber-50 text-amber-600 rounded-md text-[9px] font-bold border border-amber-100 uppercase animate-pulse">{item.processingTbrs.length} In-Flight</span>}
                          {item.failedTbrs.length > 0 && <span className="px-2 py-0.5 bg-rose-50 text-rose-600 rounded-md text-[9px] font-bold border border-rose-100 uppercase">{item.failedTbrs.length} Failed</span>}
                          {item.disputedTbrs.length > 0 && <span className="px-2 py-0.5 bg-slate-100 text-slate-400 rounded-md text-[9px] font-bold border border-slate-200 uppercase">{item.disputedTbrs.length} Held</span>}
                        </div>
                      </td>
                      <td className="px-6 py-6 text-right">
                        <p className="text-[10px] font-bold text-slate-600">₹{item.grossReady.toLocaleString()} Gross</p>
                        <p className="text-[9px] text-rose-400 font-medium">-₹{(item.tdsReady + item.tcsReady).toLocaleString()} Tax Pool</p>
                        <p className="text-[9px] text-indigo-400 font-medium">-₹{(item.commissionReady + item.platformFeeReady).toLocaleString()} Platform</p>
                      </td>
                      <td className="px-6 py-6 text-right">
                        <p className="text-lg font-bold text-slate-900 tracking-tight">₹{item.netReady.toLocaleString()}</p>
                        <p className="text-[9px] text-indigo-500 font-bold uppercase tracking-widest">Vendor Share</p>
                      </td>
                      <td className="px-6 py-6 text-right">
                        <button onClick={() => setSelectedPreview(item.vendor.id)} className="px-4 py-2 bg-white border border-slate-200 text-[10px] font-bold text-slate-500 rounded-lg hover:border-indigo-300 hover:text-indigo-600 transition-all shadow-sm uppercase tracking-widest">Audit Details</button>
                      </td>
                    </tr>
                  ))
                )
              ) : (
                filteredPayoutHistory.map(p => (
                  <tr key={p.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-6">
                      <p className="font-bold text-slate-900">{p.vendor_name}</p>
                      <p className="text-[9px] text-slate-400 font-bold uppercase tracking-tighter">REF: {p.id}</p>
                    </td>
                    <td colSpan={2} className="px-6 py-6 text-xs text-slate-500 font-mono italic">
                      {p.status === PayoutStatus.FAILED ? (
                        <span className="text-rose-500 font-bold"><i className="fa-solid fa-circle-exclamation mr-1"></i> {p.error_message}</span>
                      ) : p.status === PayoutStatus.PENDING ? (
                        <span className="text-amber-600 font-bold flex items-center animate-pulse"><i className="fa-solid fa-spinner animate-spin mr-2"></i> Bank Processing...</span>
                      ) : (
                        `REF: ${p.payout_reference_id}`
                      )}
                    </td>
                    <td className="px-6 py-6 text-right text-slate-400">₹{(p.gross_amount || 0).toLocaleString()}</td>
                    <td className="px-6 py-6 text-right text-lg font-bold text-slate-900">₹{(p.net_amount || 0).toLocaleString()}</td>
                    <td className="px-6 py-6 text-right">
                      {p.status === PayoutStatus.FAILED ? (
                        <div className="flex items-center justify-end space-x-2">
                          <span className="px-3 py-1 bg-rose-50 text-rose-600 rounded-full text-[9px] font-bold uppercase border border-rose-100">Failed</span>
                          <button onClick={() => handleRetryPayout(p.vendor_id, p.id)} className="w-8 h-8 rounded-full bg-slate-900 text-white flex items-center justify-center hover:bg-slate-800 transition-all shadow-sm"><i className="fa-solid fa-rotate-left text-[10px]"></i></button>
                        </div>
                      ) : p.status === PayoutStatus.PENDING ? (
                        <span className="px-3 py-1 bg-amber-50 text-amber-600 rounded-full text-[9px] font-bold uppercase border border-amber-100">Processing</span>
                      ) : (
                        <span className="px-3 py-1 bg-emerald-50 text-emerald-600 rounded-full text-[9px] font-bold uppercase border border-emerald-100">Paid</span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {selectedPreview && selectedVendorData && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-sm p-4 lg:p-12 animate-in fade-in duration-200">
          <div className="bg-white w-full max-w-6xl rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
            <div className="px-8 py-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/80">
              <div className="flex items-center space-x-6">
                <div className="w-16 h-16 bg-white border border-slate-200 rounded-2xl flex items-center justify-center shadow-sm text-indigo-600 font-black text-2xl">{selectedVendorData.vendor.name[0]}</div>
                <div>
                  <h3 className="text-xl font-bold text-slate-900 tracking-tight">{selectedVendorData.vendor.name}</h3>
                  <div className="flex items-center space-x-4 mt-1">
                    <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">ID: {selectedVendorData.vendor.id}</p>
                    <span className="w-1 h-1 bg-slate-300 rounded-full"></span>
                    <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">{selectedVendorData.vendor.contact_number}</p>
                    <span className="w-1 h-1 bg-slate-300 rounded-full"></span>
                    <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">{selectedVendorData.vendor.email}</p>
                  </div>
                </div>
              </div>
              <button onClick={() => setSelectedPreview(null)} className="w-10 h-10 rounded-full bg-slate-100 text-slate-400 hover:text-slate-900 flex items-center justify-center transition-colors"><i className="fa-solid fa-xmark"></i></button>
            </div>

            <div className="flex-1 overflow-y-auto p-8 bg-slate-50/40">
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-1 space-y-6">
                  <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm">
                    <div className="flex items-center space-x-2 mb-6">
                      <div className="w-8 h-8 bg-slate-900 text-white rounded-lg flex items-center justify-center">
                        <i className="fa-solid fa-building-columns text-xs"></i>
                      </div>
                      <h4 className="text-xs font-black text-slate-900 uppercase tracking-widest">Settlement Destination</h4>
                    </div>
                    <div className="space-y-4">
                      <div>
                        <p className="text-[9px] font-bold text-slate-400 uppercase mb-1">Account Holder Name</p>
                        <p className="text-xs font-black text-slate-900">{selectedVendorData.vendor.bank_details.account_holder_name}</p>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <p className="text-[9px] font-bold text-slate-400 uppercase mb-1">Account Number</p>
                          <p className="text-xs font-mono font-bold text-slate-900">{selectedVendorData.vendor.bank_details.account_number}</p>
                        </div>
                        <div>
                          <p className="text-[9px] font-bold text-slate-400 uppercase mb-1">IFSC Code</p>
                          <p className="text-xs font-mono font-bold text-indigo-600">{selectedVendorData.vendor.bank_details.ifsc_code}</p>
                        </div>
                      </div>
                      <div>
                        <p className="text-[9px] font-bold text-slate-400 uppercase mb-1">Bank Name</p>
                        <p className="text-xs font-bold text-slate-900">{selectedVendorData.vendor.bank_details.bank_name}</p>
                      </div>
                      <div className="inline-block px-3 py-1 bg-slate-50 border border-slate-100 rounded-lg">
                        <p className="text-[9px] font-bold text-slate-400 uppercase mb-0.5">Account Type</p>
                        <p className="text-[10px] font-black text-slate-600">{selectedVendorData.vendor.bank_details.account_type}</p>
                      </div>
                    </div>
                  </div>
                  <div className="bg-indigo-600 rounded-2xl p-6 text-white shadow-lg">
                    <p className="text-[10px] font-black uppercase tracking-widest opacity-60 mb-1">Batch Ready Net</p>
                    <p className="text-3xl font-black">₹{selectedVendorData.netReady.toLocaleString()}</p>
                    <div className="mt-6 pt-6 border-t border-white/10 space-y-3">
                      <div className="flex justify-between items-center text-[11px]">
                        <span className="opacity-60">Base Fare (Matured)</span>
                        <span className="font-bold text-white">₹{selectedVendorData.grossReady.toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between items-center text-[11px]">
                        <span className="opacity-60">Taxes (Deducted)</span>
                        <span className="font-bold text-rose-300">-₹{(selectedVendorData.tdsReady + selectedVendorData.tcsReady).toLocaleString()}</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="lg:col-span-2 space-y-8">
                  <div>
                    <h4 className="text-xs font-black text-slate-900 uppercase tracking-[0.2em] mb-4">Transaction Queue (Settlement Pool)</h4>
                    <div className="space-y-3">
                      {[...selectedVendorData.readyTbrs, ...selectedVendorData.processingTbrs, ...selectedVendorData.failedTbrs].length === 0 ? (
                        <div className="bg-white p-6 rounded-2xl border border-dashed border-slate-200 text-center">
                          <p className="text-xs text-slate-400 italic">No standard settlements pending in pool.</p>
                        </div>
                      ) : (
                        [...selectedVendorData.readyTbrs, ...selectedVendorData.processingTbrs, ...selectedVendorData.failedTbrs].map(tbr => (
                          <div key={tbr.id} className={`bg-white rounded-2xl border p-5 shadow-sm ${tbr.booking_status === TBRStatus.SETTLEMENT_FAILED ? 'border-rose-100 border-l-4 border-l-rose-500' : tbr.booking_status === TBRStatus.SETTLEMENT_PROCESSING ? 'border-amber-100 border-l-4 border-l-amber-500 animate-pulse' : 'border-slate-100'}`}>
                            <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4 mb-4">
                              <div className="flex-1">
                                <div className="flex items-start space-x-3 mb-3">
                                  <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-black text-sm shrink-0">
                                    {selectedVendorData.vendor.name[0]}
                                  </div>
                                  <div className="flex-1">
                                    <div className="flex items-center space-x-2 mb-1">
                                      <p className="font-black text-slate-900 text-base leading-tight">{tbr.trek_name}</p>
                                      {tbr.booking_status === TBRStatus.SETTLEMENT_FAILED && (
                                        <span className="bg-rose-500 text-white px-2 py-0.5 rounded text-[8px] font-black uppercase tracking-widest">Re-Audit Required</span>
                                      )}
                                    </div>
                                    <p className="text-[9px] text-indigo-600 font-black uppercase tracking-tighter">
                                      {tbr.vendor_name} <span className="mx-1 text-slate-300">•</span> {tbr.id}
                                    </p>
                                    <p className="text-[8px] text-slate-400 font-bold uppercase tracking-widest mt-0.5">
                                      {selectedVendorData.vendor.bank_details.bank_name} ({selectedVendorData.vendor.bank_details.ifsc_code})
                                    </p>
                                  </div>
                                </div>
                                <div className="bg-slate-50 rounded-xl p-3 border border-slate-100">
                                  <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-2">Timeline (Departure → Matures → Arrival)</p>
                                  <div className="space-y-1.5">
                                    <p className="text-slate-600 font-bold text-xs leading-none flex items-center">
                                      <i className="fa-solid fa-plane-departure mr-2 text-[10px] text-slate-300"></i>
                                      Departure: {formatFullTimestamp(tbr.departure_datetime)}
                                    </p>
                                    <p className="text-[10px] text-indigo-600 font-black uppercase flex items-center tracking-widest">
                                      <i className="fa-solid fa-calendar-check mr-2"></i>
                                      Matures: {formatFullTimestamp(tbr.settlement_ready_date)}
                                    </p>
                                    <p className="text-[10px] text-slate-600 font-black uppercase flex items-center tracking-widest">
                                      <i className="fa-solid fa-plane-arrival mr-2"></i>
                                      Arrival: {formatFullTimestamp(tbr.arrival_datetime)}
                                    </p>
                                  </div>
                                </div>
                              </div>
                              <div className="flex flex-col items-end space-y-2">
                                <span className={`px-2 py-0.5 rounded text-[9px] font-black uppercase tracking-widest border ${tbr.booking_status === TBRStatus.SETTLEMENT_FAILED
                                  ? 'bg-rose-50 text-rose-600 border-rose-100'
                                  : tbr.booking_status === TBRStatus.SETTLEMENT_PROCESSING
                                    ? 'bg-amber-50 text-amber-600 border-amber-100'
                                    : 'bg-indigo-50 text-indigo-600 border-indigo-100'
                                  }`}>
                                  {tbr.booking_status === TBRStatus.SETTLEMENT_FAILED ? 'System Failure Flag' : 'Audit Verified'}
                                </span>
                              </div>
                            </div>
                            {tbr.failure_reason && (
                              <div className="mb-4 p-3 bg-rose-50 text-rose-600 text-[11px] font-bold rounded-xl border border-rose-100">
                                <i className="fa-solid fa-triangle-exclamation mr-2"></i> {tbr.failure_reason}
                              </div>
                            )}
                            <div className="pt-4 border-t border-slate-50">
                              <div className="bg-indigo-600/5 p-4 rounded-2xl border border-indigo-100 flex items-center justify-between">
                                <div>
                                  <p className="text-[10px] text-indigo-600 font-black uppercase mb-1 tracking-widest">Vendor Share</p>
                                  <p className="text-[11px] text-slate-500 font-medium">After platform charges & tax deductions</p>
                                </div>
                                <div className="text-right">
                                  <span className="text-2xl font-black text-indigo-700 tracking-tighter">₹{(tbr.vendor_share_final - tbr.tds_final).toLocaleString()}</span>
                                  <p className="text-[9px] text-indigo-400 font-bold uppercase mt-0.5">Payable</p>
                                </div>
                              </div>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>

                  <div>
                    <h4 className="text-xs font-black text-rose-600 uppercase tracking-[0.2em] mb-4">Held Transactions (Governance Lock)</h4>
                    <div className="space-y-3">
                      {selectedVendorData.disputedTbrs.length === 0 ? (
                        <div className="bg-white p-6 rounded-2xl border border-dashed border-slate-200 text-center">
                          <p className="text-xs text-slate-400 italic">Queue clear. No governance blocks active.</p>
                        </div>
                      ) : (
                        selectedVendorData.disputedTbrs.map(tbr => (
                          <div key={tbr.id} className="bg-white rounded-2xl border-2 border-dashed border-rose-100 shadow-sm overflow-hidden flex flex-col md:flex-row">
                            <div className="md:w-64 bg-rose-50/30 p-6 flex flex-col justify-between border-b md:border-b-0 md:border-r border-rose-50">
                              <div>
                                <div className="flex items-center space-x-2 mb-2">
                                  <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse"></span>
                                  <p className="text-[10px] font-black text-rose-600 uppercase tracking-widest">Under Review</p>
                                </div>
                                <p className="text-[9px] font-bold text-slate-400 uppercase">Held Share</p>
                                <p className="text-3xl font-black text-slate-900 tracking-tighter">₹{(tbr.vendor_share_final - tbr.tds_final).toLocaleString()}</p>
                              </div>
                              <div className="mt-6 pt-4 border-t border-rose-100/50">
                                <p className="text-[9px] font-bold text-slate-400 uppercase mb-1">Audit Link</p>
                                <p className="text-[10px] font-black text-indigo-600">Ticket #{tbr.dispute_ticket_id || 'TKT-PENDING'}</p>
                              </div>
                            </div>
                            <div className="flex-1 p-6 flex flex-col justify-between">
                              <div>
                                <div className="flex items-start space-x-3 mb-4">
                                  <div className="w-10 h-10 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center font-black text-sm shrink-0">
                                    {selectedVendorData.vendor.name[0]}
                                  </div>
                                  <div className="flex-1">
                                    <div className="flex items-start justify-between">
                                      <div>
                                        <h5 className="font-black text-slate-900 text-lg leading-tight">{tbr.trek_name}</h5>
                                        <p className="text-[9px] text-indigo-600 font-black uppercase tracking-tighter mt-1">
                                          {tbr.vendor_name} <span className="mx-1 text-slate-300">•</span> {tbr.id}
                                        </p>
                                        <p className="text-[8px] text-slate-400 font-bold uppercase tracking-widest mt-0.5">
                                          {selectedVendorData.vendor.bank_details.bank_name} ({selectedVendorData.vendor.bank_details.ifsc_code})
                                        </p>
                                      </div>
                                      <span className="px-2 py-0.5 bg-rose-600 text-white rounded text-[8px] font-black uppercase tracking-[0.2em]">Locked</span>
                                    </div>
                                  </div>
                                </div>
                                <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 mb-4">
                                  <p className="text-[9px] font-black text-slate-400 uppercase mb-2">Timeline & Support Logs</p>
                                  <div className="space-y-2 mb-3">
                                    <p className="text-slate-600 font-bold text-xs leading-none flex items-center">
                                      <i className="fa-solid fa-plane-departure mr-2 text-[10px] text-slate-300"></i>
                                      Departure: {formatFullTimestamp(tbr.departure_datetime)}
                                    </p>
                                    <p className="text-[10px] text-indigo-600 font-black uppercase flex items-center tracking-widest">
                                      <i className="fa-solid fa-calendar-check mr-2"></i>
                                      Matures: {formatFullTimestamp(tbr.settlement_ready_date)}
                                    </p>
                                    <p className="text-[10px] text-slate-600 font-black uppercase flex items-center tracking-widest">
                                      <i className="fa-solid fa-plane-arrival mr-2"></i>
                                      Arrival: {formatFullTimestamp(tbr.arrival_datetime)}
                                    </p>
                                  </div>
                                  <p className="text-[11px] text-slate-600 font-medium italic leading-relaxed">
                                    "Manual flag raised for Departure on {formatFullTimestamp(tbr.departure_datetime)}. Awaiting support verification of trek completion standards and customer safety feedback."
                                  </p>
                                </div>
                              </div>
                              <div className="flex justify-center">
                                <div className="grid grid-cols-2 gap-2 w-full max-w-md">
                                  <button onClick={() => resolveDispute(tbr.id, 'APPROVE', false)} className="py-3 bg-indigo-50 text-indigo-600 border border-indigo-100 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-indigo-100 transition-all shadow-sm">Release to Queue</button>
                                  <button onClick={() => resolveDispute(tbr.id, 'APPROVE', true)} className="py-3 bg-indigo-600 text-white rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-indigo-700 transition-all shadow-md">Instant Payout</button>
                                </div>
                              </div>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="px-12 py-10 bg-white border-t border-slate-100">
              <div className="flex flex-col md:flex-row items-center justify-between gap-12">
                <div className="flex items-center space-x-12">
                  <div>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Maturity Pool Total</p>
                    <p className="text-4xl font-black text-slate-900 tracking-tighter">₹{selectedVendorData.netReady.toLocaleString()}</p>
                  </div>
                  <div className="h-10 w-px bg-slate-100"></div>
                  <div>
                    <p className="text-[10px] font-bold text-rose-400 uppercase tracking-widest mb-1">Total Held</p>
                    <p className="text-3xl font-bold text-rose-300 tracking-tight">₹{selectedVendorData.disputedTbrs.reduce((s, t) => s + (t.vendor_share_final - t.tds_final), 0).toLocaleString()}</p>
                  </div>
                </div>
                <button onClick={() => setSelectedPreview(null)} className="w-full md:w-auto px-16 py-5 bg-slate-900 text-white rounded-2xl font-black text-xs uppercase tracking-[0.2em] shadow-xl hover:bg-black transition-all active:scale-95">Authorize & Exit Audit</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Instant Payout Popup */}
      {instantPayoutPopup.isOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl p-8 max-w-md w-full mx-4 shadow-2xl">
            <div className="text-center mb-6">
              <div className="w-16 h-16 bg-amber-100 text-amber-600 rounded-full flex items-center justify-center mx-auto mb-4">
                <i className="fa-solid fa-exclamation-triangle text-2xl"></i>
              </div>
              <h2 className="text-xl font-bold text-slate-900 mb-2">Instant Payout Authorization</h2>
              <p className="text-sm text-slate-600">
                You are about to process an instant payout of <span className="font-bold text-slate-900">₹{instantPayoutPopup.amount.toLocaleString()}</span> for <span className="font-bold text-slate-900">{instantPayoutPopup.vendorName}</span>
              </p>
            </div>

            <div className="mb-6">
              <label className="block text-sm font-bold text-slate-700 mb-2">
                Reason for Instant Payout <span className="text-rose-500">*</span>
              </label>
              <textarea
                value={instantPayoutReason}
                onChange={(e) => setInstantPayoutReason(e.target.value)}
                placeholder="Please provide a detailed reason for this instant payout..."
                className="w-full p-3 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 resize-none"
                rows={4}
                required
              />
            </div>

            <div className="mb-6 p-3 bg-slate-50 rounded-lg border border-slate-200">
              <p className="text-xs text-slate-600 mb-1">
                <span className="font-bold">Authorized by:</span> {adminUser}
              </p>
              <p className="text-xs text-slate-600">
                <span className="font-bold">Date & Time:</span> {new Date().toLocaleString()}
              </p>
            </div>

            <div className="flex space-x-3">
              <button
                onClick={cancelInstantPayout}
                className="flex-1 py-3 bg-slate-200 text-slate-700 rounded-lg font-bold text-sm hover:bg-slate-300 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={processInstantPayout}
                className="flex-1 py-3 bg-indigo-600 text-white rounded-lg font-bold text-sm hover:bg-indigo-700 transition-colors"
              >
                Authorize Payout
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PayoutPanel;