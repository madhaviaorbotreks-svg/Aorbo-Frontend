import React, { useMemo, useState } from 'react';
import { TBR, Booking, CancellationPolicy } from '../../../Type/inventoryTypes';
import { bookingService } from '../../../lib/inventaryServices/bookingService';
import { tbrService } from '../../../lib/inventaryServices/tbrService';

interface BookingsPageProps {
  tbr: TBR;
  onBack: () => void;
  onCancelBooking: (
    tbrId: string,
    payload: {
      bookingId: string;
      refundAmount: number;
      deductionAmount: number;
      reason: string;
      mode: 'STANDARD' | 'MANUAL';
      vendorShare: number;
    }
  ) => Promise<void>;
  onCancelBatch: (tbrId: string, reason: string) => Promise<void>;
}

interface CancellationModalData {
  booking: Booking;
  mode: 'STANDARD' | 'MANUAL';
  userRefund: number;
  deduction: number;
  nonRefundableHold: number;
  vendorCredit: number;
  reason: string;
  isCustomReason: boolean;
}

const BookingsPage: React.FC<BookingsPageProps> = ({ tbr, onBack, onCancelBooking, onCancelBatch }) => {
  if (!tbr) return <div className="p-10 text-center font-bold text-slate-500">Loading booking details...</div>;

  console.log('BookingsPage Received TBR:', tbr);
  console.log('Bookings Array:', tbr?.bookings);
  console.log('Bookings Count:', tbr?.bookings?.length);
  const [modalData, setModalData] = useState<CancellationModalData | null>(null);
  const [showBatchCancel, setShowBatchCancel] = useState(false);
  const [batchCancelReason, setBatchCancelReason] = useState("");

  const handleBatchCancel = async () => {
    if (!batchCancelReason) return alert("Please provide a reason.");
    if (!confirm("Are you sure you want to cancel the ENTIRE batch? This action is irreversible and will process refunds for ALL active bookings.")) return;

    try {
      const idToUse = tbr.tbrId || tbr.id;
      await onCancelBatch(idToUse, batchCancelReason);
      alert("Batch Cancelled Successfully.");
      setShowBatchCancel(false);
      onBack();
    } catch (err) {
      console.error(err);
      alert("Failed to cancel batch.");
    }
  };

  const activeBookings = useMemo(() => {
    if (!tbr.bookings) return [];
    const filtered = tbr.bookings.filter(b => b.status === 'Active');
    console.log('Active Bookings Filtered:', filtered.length, filtered);
    return filtered;
  }, [tbr.bookings]);

  const cancelledBookings = useMemo(() => {
    if (!tbr.bookings) return [];
    const filtered = tbr.bookings.filter(b => b.status === 'Cancelled');
    console.log('Cancelled Bookings Filtered:', filtered.length, filtered);
    return filtered;
  }, [tbr.bookings]);

  // ... (stats calc omitted, assuming it handles safe access or we update it too if needed, but tbr safe guard covers it) ...

  // ...

  const handleConfirmAction = async () => {
    if (!modalData) return;

    const vendorShare = Math.round(Math.max(0, (modalData.booking.availableAmount || 0) - modalData.userRefund));

    console.log("Processing Cancellation:", {
      tbrId: tbr.tbrId,
      bookingId: modalData.booking.id,
      amount: modalData.userRefund,
      vendorShare,
      mode: modalData.mode
    });

    try {
      await onCancelBooking(tbr.tbrId || tbr.id, {
        bookingId: modalData.booking.id,
        refundAmount: modalData.userRefund,
        deductionAmount: modalData.deduction,
        vendorShare: vendorShare,
        reason: modalData.reason,
        mode: modalData.mode
      });
      console.log("Cancellation Successful");
      setModalData(null);
    } catch (err) {
      console.error("Cancellation Failed:", err);
      alert("Failed to cancel booking. Please try again.");
    }
  };

  /* --------------------------------------------------
   * LIVE STATS (Prioritize Backend-Calculated Summary)
   * -------------------------------------------------- */
  const stats = useMemo(() => {
    // If backend provided a summary, use it
    if (tbr.financeSummary) {
      const fs = tbr.financeSummary;
      return {
        ...fs,
        activePaid: Number(fs.activePaid) || 0,
        cancelledPaid: Number(fs.cancelledPaid) || 0,
        refundsIssued: Number(fs.refundsIssued) || 0,
        activePayout: Number(fs.vendorShare) || 0,
        cancelledPayout: Number(fs.cancelledVendorShare) || 0,
        totalComm: Number(fs.totalComm) || 0,
        totalPF: Number(fs.totalPF) || 0,
        gstComm: Number(fs.gstComm) || 0,
        gstPF: Number(fs.gstPF) || 0,
        gstBase: Number(fs.gstBase) || 0,
        tcs: Number(fs.tcs) || 0,
        tds: Number(fs.tds) || 0,
        totalTaxes: (Number(fs.gstComm) || 0) + (Number(fs.gstPF) || 0) + (Number(fs.gstBase) || 0) + (Number(fs.tcs) || 0) + (Number(fs.tds) || 0),
      };
    }

    const s = {
      activePaid: 0, activeSlots: 0,
      cancelledPaid: 0, cancelledSlots: 0,
      activePlatShare: 0, cancelledPlatShare: 0,
      gstComm: 0, gstPF: 0, tcs: 0, tds: 0, totalTaxes: 0, gstBase: 0,
      activePayout: 0, cancelledPayout: 0,
      refundsIssued: 0,
      totalComm: 0, totalPF: 0,
      totalBookings: tbr.bookings?.length || 0,
      pendingPayments: 0,
      vendorShare: 0,
      activeAvailable: 0,
      cancelledAvailable: 0
    };

    if (!tbr.bookings) return s;

    tbr.bookings.forEach(b => {
      const isCancelled = b.status === 'Cancelled';
      // Use realizedTotalPaid for KPIs so they reflect full collection (e.g. 15k)
      const amtPaid = Number(b.realizedTotalPaid || b.totalPaid || 0);
      const slots = Number(b.slots || 0);
      const comm = Number(b.comm10 || 0);
      const pf = Number(b.pf || 0);
      const gComm = Number(b.getComm18 || 0);
      const gPF = Number(b.getPF5 || 0);
      const gBase = Number(b.gst5 || 0);
      const tcs = Number(b.tcs1 || 0);
      const tds = Number(b.tds1 || 0);
      const avail = Number(b.availableAmount || 0);

      if (!isCancelled) {
        s.activePaid += amtPaid;
        s.activeSlots += slots;

        s.totalComm += comm;
        s.totalPF += pf;

        s.gstComm += gComm;
        s.gstPF += gPF;
        s.gstBase += gBase;
        s.tcs += tcs;
        s.tds += tds;
        s.activePayout += Number(b.vendorShare || 0);
        s.vendorShare += Number(b.vendorShare || 0);
        s.pendingPayments += Number(b.pendingAmount || 0);
        s.activeAvailable += avail;
      } else {
        s.cancelledPaid += amtPaid;
        s.cancelledSlots += slots;
        s.refundsIssued += Number(b.refundAmount || 0);

        s.totalComm += comm;
        s.totalPF += pf;

        s.gstComm += gComm;
        s.gstPF += gPF;
        s.gstBase += gBase;
        s.tcs += tcs;
        s.tds += tds;
        s.cancelledPayout += Number(b.vendorShare || 0);
        s.cancelledAvailable += avail;
      }
    });

    s.totalTaxes = s.gstComm + s.gstPF + s.gstBase + s.tcs + s.tds;

    return s;
  }, [tbr.bookings]);

  /* --------------------------------------------------
   * STATE
   -------------------------------------------------- */
  const now = new Date();
  const trekDeparture = new Date(tbr.departureTime);
  const trekArrival = new Date(tbr.arrivalTime);

  console.log('BookingsPage Dates:', {
    now: now.toISOString(),
    departureRaw: tbr.departureTime,
    departureParsed: trekDeparture.toString(),
    arrivalRaw: tbr.arrivalTime,
    arrivalParsed: trekArrival.toString(),
    isUpcoming: now < trekDeparture,
    isOngoing: now >= trekDeparture && now < trekArrival,
    showActionButtons: (now < trekDeparture) || (now >= trekDeparture && now < trekArrival) || (now >= trekArrival && (now.getTime() - trekArrival.getTime()) <= (5 * 24 * 60 * 60 * 1000))
  });

  const isUpcoming = now < trekDeparture;
  const isOngoing = now >= trekDeparture && now < trekArrival;
  const isRecentlyCompleted = now >= trekArrival && (now.getTime() - trekArrival.getTime()) <= (5 * 24 * 60 * 60 * 1000);
  const showActionButtons = isUpcoming || isOngoing || isRecentlyCompleted;

  const initiateCancel = async (booking: Booking) => {
    let previewData: any = { refundAmount: 0, deductionAmount: 0 };
    try {
      // Use tbrId string if available, else numeric id
      const idToUse = tbr.tbrId || tbr.id;
      const res = await bookingService.previewCancellation(idToUse, booking.id);
      console.log("Preview Response:", res);

      if (res) {
        previewData = res;
      }
    } catch (e) {
      console.error("Failed to preview cancellation", e);
    }

    const mode = isUpcoming ? 'STANDARD' : 'MANUAL';
    // Use realizedTotalPaid (total collected) instead of just the display totalPaid (advance)
    const totalPaid = (booking as any).realizedTotalPaid || booking.totalPaid || 0;
    const initialRefund = Number(previewData.refundAmount) || 0;

    // For Manual Mode, Deduction = Total Paid - Refund (initially 0)
    // For Standard Mode, use Policy Deduction
    const initialDeduction = mode === 'MANUAL'
      ? totalPaid - initialRefund
      : (Number(previewData.deductionAmount) || 0);

    setModalData({
      booking,
      mode,
      userRefund: initialRefund,
      deduction: initialDeduction,
      nonRefundableHold: 0,
      vendorCredit: booking.vendorShare || 0,
      reason: 'User Request',
      isCustomReason: false
    });
  };


  const handleRefundChange = (val: string) => {
    if (!modalData) return;
    const newRefund = val === '' ? 0 : parseFloat(val);
    const appPaid = (modalData.booking as any).appPaidTotal || modalData.booking.totalPaid || 0;
    const leverage = modalData.booking.availableAmount || 0;

    // Enforce cap: cannot refund more than leverage
    const safeRefund = Math.min(newRefund, leverage);

    setModalData({
      ...modalData,
      userRefund: safeRefund,
      // Total Audit Deduction = App Paid + (potentially Vendor Paid if we tracked it) - Refund
      // User said "Deduction" box is just platform charges, but "Overall Retained" is the final audit.
      // I'll keep deduction state as (AppPaid - safeRefund) for consistency with modal logic
      deduction: appPaid - safeRefund
    });
  };



  const renderMoney = (val: number | undefined) => (val === undefined || val === 0 ? "₹0" : `₹${val.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`);

  return (
    <div className="w-full min-h-screen space-y-8 animate-in fade-in duration-500">
      {modalData && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-md">
          <div className="bg-white rounded-[2.5rem] shadow-2xl max-w-lg w-full overflow-hidden border border-slate-200 flex flex-col">
            <div className={`px-10 py-8 flex justify-between items-center text-white ${modalData.mode === 'STANDARD' ? 'bg-indigo-600' : 'bg-rose-600'}`}>
              <div className="flex items-center gap-4">
                <i className={`fa-solid ${modalData.mode === 'STANDARD' ? 'fa-bolt-lightning' : 'fa-hand-holding-dollar'} text-xl`}></i>
                <div>
                  <h3 className="font-black uppercase tracking-[0.15em] text-xs">Governance Action</h3>
                  <p className="text-[10px] font-bold opacity-80 uppercase tracking-widest">{modalData.mode} Cancellation</p>
                </div>
              </div>
              <button onClick={() => setModalData(null)} className="hover:rotate-90 transition-transform w-8 h-8 flex items-center justify-center bg-white/10 rounded-full">
                <i className="fa-solid fa-xmark"></i>
              </button>
            </div>

            <div className="p-10 space-y-8 flex-1 overflow-y-auto">
              <div className="bg-slate-50 p-6 rounded-[1.5rem] border border-slate-100 flex justify-between items-center">
                <div>
                  <span className="text-[10px] font-black text-slate-400 uppercase block mb-1">Booking ID</span>
                  <span className="font-black text-indigo-600 text-lg tracking-tight">{modalData.booking.id}</span>
                </div>
                <div className="text-right">
                  <span className="text-[10px] font-black text-slate-400 uppercase block mb-1">Primary Ledger</span>
                  <span className="font-black text-slate-800 truncate block max-w-[150px]">{modalData.booking.travellerName}</span>
                </div>
              </div>

              <div className="space-y-5">
                {/* Total Paid (App Context) */}
                <div className="bg-emerald-50 p-6 rounded-[1.5rem] border-2 border-emerald-100 flex justify-between items-center">
                  <div>
                    <label className="text-[10px] font-black text-emerald-600 uppercase tracking-widest block mb-1">Total Paid (App)</label>
                    <div className="text-[9px] text-emerald-400 font-bold uppercase">Advance + App Payments</div>
                  </div>
                  <div className="text-4xl font-black text-emerald-700 tracking-tighter">₹{((modalData.booking as any).appPaidTotal || modalData.booking.totalPaid || 0).toLocaleString()}</div>
                </div>

                <div className="grid grid-cols-2 gap-5">
                  {/* Deductions (Static Platform Costs) */}
                  <div className="p-5 bg-slate-50 border border-slate-200 rounded-[1.5rem] shadow-sm">
                    <span className="text-[10px] font-black text-slate-500 uppercase block mb-1">Deductions</span>
                    <span className="font-black text-slate-700 text-xl tracking-tight">₹{(modalData.booking.platformFixedCharges || 0).toLocaleString()}</span>
                    <div className="text-[8px] text-slate-400 font-bold uppercase mt-1">Comm + PF + GST + Taxes</div>
                  </div>

                  {/* Available Leverage */}
                  <div className="p-5 bg-rose-50 border border-rose-100 rounded-[1.5rem] shadow-sm">
                    <span className="text-[10px] font-black text-rose-500 uppercase block mb-1">Available Leverage</span>
                    <span className="font-black text-rose-700 text-xl tracking-tight">₹{(modalData.booking.availableAmount || 0).toLocaleString()}</span>
                    <div className="text-[8px] text-rose-400 font-bold uppercase mt-1">Funds available to Refund</div>
                  </div>
                </div>

                <div className="p-8 bg-purple-50 border border-purple-100 rounded-[1.5rem] shadow-sm relative">
                  <div className="flex justify-between items-center">
                    <div>
                      <span className="text-[10px] font-black text-purple-500 uppercase block mb-1">Refund to Customer</span>
                      <div className="text-[9px] text-purple-400 font-bold uppercase">Must be ≤ Available Leverage</div>
                    </div>
                    {modalData.mode === 'MANUAL' ? (
                      <div className="relative w-40">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-purple-600 font-black text-lg">₹</span>
                        <input
                          autoFocus
                          type="number"
                          className="w-full bg-white border border-purple-200 rounded-xl pl-8 pr-4 py-3 text-2xl font-black text-purple-700 focus:ring-4 focus:ring-purple-100 outline-none"
                          placeholder="0"
                          value={modalData.userRefund === 0 ? '' : modalData.userRefund}
                          onChange={(e) => handleRefundChange(e.target.value)}
                        />
                      </div>
                    ) : (
                      <span className="font-black text-purple-700 text-3xl tracking-tight">₹{modalData.userRefund.toLocaleString()}</span>
                    )}
                  </div>
                </div>

                {/* Overall Retained */}
                <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 flex justify-between items-center opacity-70">
                  <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Total Overall Retained (Platform + Vendor)</span>
                  <span className="text-sm font-black text-slate-600">₹{modalData.deduction.toLocaleString()}</span>
                </div>
              </div>

              <div className="space-y-3">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Governance Reason</label>
                <div className="relative">
                  {modalData.isCustomReason ? (
                    <input
                      autoFocus
                      className="w-full bg-slate-50 border border-indigo-200 rounded-[1.2rem] px-6 py-4 text-sm font-bold focus:ring-8 focus:ring-indigo-100 outline-none"
                      placeholder="Type custom reason..."
                      value={modalData.reason}
                      onChange={(e) => setModalData({ ...modalData, reason: e.target.value })}
                    />
                  ) : (
                    <>
                      <select
                        className="w-full bg-slate-50 border border-slate-200 rounded-[1.2rem] px-6 py-4 text-sm font-bold focus:ring-8 focus:ring-indigo-100 outline-none appearance-none cursor-pointer"
                        value={modalData.reason}
                        onChange={(e) => {
                          const val = e.target.value;
                          if (val === "OTHER") {
                            setModalData({ ...modalData, isCustomReason: true, reason: "" });
                          } else {
                            setModalData({ ...modalData, isCustomReason: false, reason: val });
                          }
                        }}
                      >
                        <option value="User Request">User Request</option>
                        <option value="Force Majeure">Force Majeure</option>
                        <option value="Admin Adjustment">Admin Adjustment</option>
                        <option value="OTHER">Other / Custom Notes</option>
                      </select>
                      <i className="fa-solid fa-chevron-down absolute right-6 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none text-xs"></i>
                    </>
                  )}
                </div>
              </div>
            </div>

            <div className="px-10 py-10 bg-slate-50 border-t border-slate-100 flex gap-5">
              <button
                onClick={() => setModalData(null)}
                className="flex-1 py-5 bg-white border border-slate-200 text-slate-600 font-black uppercase text-xs tracking-widest rounded-2xl hover:bg-slate-100 transition-colors shadow-sm"
              >
                Go Back
              </button>
              <button
                onClick={handleConfirmAction}
                className={`flex-1 py-5 text-white font-black uppercase text-xs tracking-[0.2em] rounded-2xl shadow-xl transition-all active:scale-95 ${modalData.mode === 'STANDARD' ? 'bg-indigo-600 shadow-indigo-600/30 hover:bg-indigo-700' : 'bg-rose-600 shadow-rose-600/30 hover:bg-rose-700'}`}
              >
                Process Cancellation
              </button>
            </div>
          </div>
        </div>
      )}

      {showBatchCancel && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-5">
          <div className="bg-white rounded-[2rem] shadow-2xl w-full max-w-lg overflow-hidden border border-slate-100">
            <div className="p-8 border-b border-slate-100 bg-rose-50/50">
              <h3 className="text-xl font-black text-slate-800">Cancel Entire Batch</h3>
              <p className="text-xs font-bold text-slate-400 mt-2 uppercase tracking-widest">Irreversible Action</p>
            </div>
            <div className="p-8">
              <label className="block text-[10px] font-black uppercase text-slate-400 mb-3 tracking-widest">Reason for Cancellation</label>
              <textarea
                className="w-full bg-slate-50 border border-slate-200 rounded-2xl p-4 text-sm font-bold focus:ring-4 focus:ring-rose-100 outline-none h-32 resize-none"
                placeholder="Enter reason..."
                value={batchCancelReason}
                onChange={(e) => setBatchCancelReason(e.target.value)}
              />
              <div className="mt-6 flex gap-4">
                <button onClick={() => setShowBatchCancel(false)} className="flex-1 py-4 bg-white border border-slate-200 text-slate-500 font-bold rounded-xl hover:bg-slate-50">Back</button>
                <button onClick={handleBatchCancel} className="flex-1 py-4 bg-rose-600 text-white font-bold rounded-xl shadow-lg shadow-rose-600/20 hover:bg-rose-700">Confirm Cancel</button>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="flex items-center justify-between">
        <div className="flex items-center gap-5">
          <button onClick={onBack} className="w-12 h-12 rounded-2xl bg-white border border-slate-200 flex items-center justify-center text-slate-400 hover:text-indigo-600 transition-all shadow-sm">
            <i className="fa-solid fa-arrow-left"></i>
          </button>
          <div>
            <h2 className="text-2xl font-black text-slate-800 tracking-tight">Ledger Operations</h2>
            <div className="text-[10px] text-slate-400 font-black uppercase tracking-[0.2em] mt-2 flex items-center gap-2">
              <span className="text-indigo-600">{tbr.id}</span>
              <span className="w-1 h-1 rounded-full bg-slate-300"></span>
              <span>{tbr.trekName}</span>
            </div>
          </div>
        </div>

        {showActionButtons && (
          <button
            onClick={() => setShowBatchCancel(true)}
            className="bg-rose-50 border border-rose-100 text-rose-600 hover:bg-rose-600 hover:text-white px-6 py-3 rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] transition-all"
          >
            Cancel Trek
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white border-2 border-indigo-50 rounded-[2rem] p-8 shadow-sm">
          <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] border-b border-slate-50 pb-5 mb-6">Customer Payments</h4>
          <div className="space-y-6">
            <div>
              <span className="text-[9px] font-black text-slate-500 uppercase">Total Gross (All Bookings)</span>
              <div className="text-3xl font-black text-slate-900 mt-1">₹{(stats.activePaid + stats.cancelledPaid).toLocaleString()}</div>
            </div>
            <div className="pt-5 border-t border-slate-100">
              <div className="flex justify-between items-center mb-1">
                <span className="text-[9px] font-black text-indigo-600 uppercase">Active Bookings Gross</span>
                <span className="text-[10px] font-black text-indigo-500">Slots: {stats.activeSlots}</span>
              </div>
              <div className="text-2xl font-black text-indigo-700">₹{stats.activePaid.toLocaleString()}</div>
            </div>
            <div className="pt-5 border-t border-dashed border-slate-200">
              <span className="text-[9px] font-black text-emerald-600 uppercase">Refunds Issued</span>
              <div className="text-2xl font-black text-emerald-700">₹{stats.refundsIssued.toLocaleString()}</div>
            </div>
          </div>
        </div>

        <div className="bg-white border-2 border-emerald-50 rounded-[2rem] p-8 shadow-sm">
          <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] border-b border-slate-50 pb-5 mb-2">Platform Share</h4>
          <span className="text-[8px] font-black text-emerald-500 uppercase tracking-widest block mb-6">Commission + Platform Fee</span>
          <div className="space-y-4">
            <div className="flex justify-between items-center text-[11px] font-bold">
              <span className="text-slate-700">Commission</span>
              <span className="text-emerald-600 font-black">₹{stats.totalComm.toLocaleString()}</span>
            </div>
            <div className="flex justify-between items-center text-[11px] font-bold">
              <span className="text-slate-700">Platform Fee</span>
              <span className="text-emerald-600 font-black">₹{stats.totalPF.toLocaleString()}</span>
            </div>
            <div className="pt-5 border-t border-slate-100 flex justify-between items-center text-[13px] font-black mt-4">
              <span className="text-emerald-800 uppercase tracking-widest">Total Platform Share</span>
              <span className="text-emerald-800 text-xl tracking-tighter">₹{(stats.totalComm + stats.totalPF).toLocaleString()}</span>
            </div>
          </div>
        </div>

        <div className="bg-white border-2 border-amber-50 rounded-[2rem] p-8 shadow-sm">
          <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] border-b border-slate-50 pb-5 mb-6">Tax and Compliances</h4>
          <div className="space-y-2.5">
            <div className="flex justify-between text-[11px] font-bold text-slate-600">
              <span>GST Comm (18%)</span>
              <span className="font-black">₹{stats.gstComm.toLocaleString()}</span>
            </div>
            <div className="flex justify-between text-[11px] font-bold text-slate-600">
              <span>GST 5% (Base Fare)</span>
              <span className="font-black">₹{stats.gstBase.toLocaleString()}</span>
            </div>
            <div className="flex justify-between text-[11px] font-bold text-slate-600">
              <span>GST PF (5%)</span>
              <span className="font-black">₹{stats.gstPF.toLocaleString()}</span>
            </div>
            <div className="flex justify-between text-[11px] font-bold text-slate-600">
              <span>TCS (1%)</span>
              <span className="font-black">₹{stats.tcs.toLocaleString()}</span>
            </div>
            <div className="flex justify-between text-[11px] font-bold text-slate-600">
              <span>TDS (1%)</span>
              <span className="font-black">₹{stats.tds.toLocaleString()}</span>
            </div>
          </div>
          <div className="pt-5 border-t border-dashed border-slate-200 flex justify-between items-center mt-6">
            <span className="text-[11px] font-black text-amber-700 uppercase tracking-widest">Total Taxes</span>
            <span className="text-xl font-black text-amber-700">₹{stats.totalTaxes.toLocaleString(undefined, { maximumFractionDigits: 0 })}</span>
          </div>
        </div>

        <div className="bg-white border-2 border-rose-50 rounded-[2rem] p-8 shadow-sm">
          <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] border-b border-slate-50 pb-5 mb-6">Vendor Payouts</h4>
          <div className="space-y-4">
            <div className="flex justify-between items-center text-[11px] font-bold">
              <span className="text-slate-700">Active Vendor Share</span>
              <span className="text-rose-600 font-black">₹{stats.activePayout.toLocaleString()}</span>
            </div>
            <div className="flex justify-between items-center text-[11px] font-bold">
              <span className="text-slate-700">Cancelled Vendor Share</span>
              <span className="text-rose-600 font-black">₹{stats.cancelledPayout.toLocaleString()}</span>
            </div>
            <div className="pt-6 mt-2 border-t border-slate-100">
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] block mb-2 text-rose-800">Net Estimated Payout</span>
              <div className="text-3xl font-black text-rose-800 tracking-tighter">₹{(stats.activePayout + stats.cancelledPayout).toLocaleString()}</div>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-[2rem] shadow-sm overflow-hidden">
        <div className="px-8 py-5 border-b border-slate-100 bg-emerald-50/10">
          <h3 className="text-[11px] font-black text-emerald-800 uppercase tracking-[0.2em]">Active Bookings ({activeBookings.length})</h3>
        </div>
        <div className="overflow-x-auto custom-scrollbar">
          <table className="w-full text-left border-collapse min-w-[3400px]">
            <thead className="bg-slate-50/50 border-b border-slate-200">
              <tr className="text-[10px] font-black text-slate-400 uppercase tracking-tighter">
                <th className="px-5 py-5 sticky left-0 bg-slate-50 z-10 border-r border-slate-100">Booking ID / Time</th>
                <th className="px-5 py-5">Transaction ID</th>
                <th className="px-5 py-5">Traveller Details</th>
                <th className="px-5 py-5">Sub-Traveller Details</th>
                <th className="px-5 py-5">Slots</th>
                <th className="px-5 py-5">Coupon Details</th>
                <th className="px-5 py-5 text-right">Final Base Fare (₹)</th>
                <th className="px-5 py-5 text-right">GST 5% (₹)</th>
                <th className="px-5 py-5 text-right">PF (₹)</th>
                <th className="px-5 py-5 text-right">TI (₹)</th>
                <th className="px-5 py-5">TI Policy ID</th>
                <th className="px-5 py-5 text-right">FC (₹)</th>
                <th className="px-5 py-5">FC Policy ID</th>

                <th className="px-5 py-5 text-right font-black">Total Amount (₹)</th>
                <th className="px-5 py-5 text-right font-black bg-indigo-50/20">Total Paid (₹)</th>
                {tbr.cancellationPolicy === CancellationPolicy.FLEXIBLE && (
                  <th className="px-5 py-5 text-right font-black text-rose-600 bg-rose-50/10">Pending Amount (₹)</th>
                )}
                <th className="px-5 py-5 text-right">Comm 10% (₹)</th>

                <th className="px-5 py-5 text-right">GST Comm 18%</th>
                <th className="px-5 py-5 text-right">GST PF 5%</th>
                <th className="px-5 py-5 text-right">TCS 1%</th>
                <th className="px-5 py-5 text-right">TDS 1%</th>
                <th className="px-5 py-5 text-right font-black">Taxes (₹)</th>
                <th className="px-5 py-5 text-right font-black text-rose-600">Vendor Share (₹)</th>
                <th className="px-5 py-5">Support Ticket</th>
                <th className="px-5 py-5 min-w-[200px]">Reason</th>
                <th className="px-5 py-5 text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {activeBookings.map(b => (
                <tr key={b.id} className="hover:bg-slate-50 transition-colors group text-[11px] font-bold">
                  <td className="px-5 py-6 sticky left-0 z-10 bg-white border-r border-slate-100 group-hover:bg-slate-50 min-w-[180px]">
                    <div className="text-indigo-600 font-black tracking-tight text-sm">{b.id}</div>
                    <div className="text-[10px] text-slate-400 font-medium mt-1 leading-tight">{b.date}</div>
                  </td>
                  <td className="px-5 py-6 font-mono text-[10px] text-slate-500 whitespace-pre-wrap">{b.transactionIds || '-'}</td>
                  <td className="px-5 py-6">
                    <div className="text-slate-800">{b.travellerName}</div>
                    <div className="text-[10px] text-emerald-600 font-black">{b.travellerId}</div>
                    <div className="text-[10px] text-slate-400 font-medium mt-0.5">{b.travellerDetails}</div>
                  </td>
                  <td className="px-5 py-6 italic text-slate-500 font-medium whitespace-pre-wrap max-w-xs">{b.subTravellerDetails || '-'}</td>
                  <td className="px-5 py-6 font-black text-slate-700">{b.slots}</td>
                  <td className="px-5 py-6 text-slate-400 font-medium">{b.couponDetails || '-'}</td>
                  <td className="px-5 py-6 text-right font-bold text-slate-800">{renderMoney(b.finalBaseFare)}</td>
                  <td className="px-5 py-6 text-right text-slate-600">{renderMoney(b.gst5)}</td>
                  <td className="px-5 py-6 text-right text-slate-600">{renderMoney(b.pf)}</td>
                  <td className="px-5 py-6 text-right text-slate-600">{renderMoney(b.ti)}</td>
                  <td className="px-5 py-6 text-[9px] uppercase text-slate-400 font-black">{b.tiPolicyId || '-'}</td>
                  <td className="px-5 py-6 text-right text-slate-500">{renderMoney(b.fc)}</td>
                  <td className="px-5 py-6 text-[9px] font-black uppercase text-slate-300">{b.fcPolicyId || '-'}</td>

                  <td className="px-5 py-6 text-right text-slate-500">{renderMoney(b.totalAmount)}</td>
                  <td className="px-5 py-6 text-right font-black bg-indigo-50/10 text-indigo-800 text-xs">{renderMoney(b.totalPaid)}</td>
                  {tbr.cancellationPolicy === CancellationPolicy.FLEXIBLE && (
                    <td className={`px-5 py-6 text-right font-black bg-rose-50/10 ${b.pendingAmount && b.pendingAmount > 0 ? 'text-rose-600' : 'text-slate-300'}`}>
                      {renderMoney(b.pendingAmount)}
                    </td>
                  )}
                  <td className="px-5 py-6 text-right text-emerald-600">{renderMoney(b.comm10)}</td>

                  <td className="px-5 py-6 text-right text-amber-600">₹{(b.getComm18 || 0).toFixed(2)}</td>
                  <td className="px-5 py-6 text-right text-amber-600">₹{(b.getPF5 || 0).toFixed(2)}</td>
                  <td className="px-5 py-6 text-right text-indigo-500">₹{(b.tcs1 || 0).toFixed(2)}</td>
                  <td className="px-5 py-6 text-right text-indigo-500">₹{(b.tds1 || 0).toFixed(2)}</td>
                  <td className="px-5 py-6 text-right font-black text-amber-800">{renderMoney(b.taxes)}</td>
                  <td className="px-5 py-6 text-right font-black text-rose-600">{renderMoney(b.vendorShare)}</td>
                  <td className="px-5 py-6">
                    {b.supportTicketId ? (
                      <>
                        <div className="text-rose-600 font-black text-xs">{b.supportTicketId}</div>
                        <div className="text-[9px] text-slate-400 mt-0.5">{b.supportTicketDate}</div>
                      </>
                    ) : <span className="text-slate-300">-</span>}
                  </td>
                  <td className="px-5 py-6">
                    {b.reason && <div className="text-slate-800 font-bold leading-tight">{b.reason}</div>}
                    {b.remarks && <div className="text-[9px] text-slate-400 italic mt-1.5 leading-tight">"{b.remarks}"</div>}
                    {!b.reason && !b.remarks && <span className="text-slate-300">-</span>}
                  </td>
                  <td className="px-5 py-6 text-center">
                    {showActionButtons ? (
                      <button
                        onClick={() => initiateCancel(b)}
                        className="px-4 py-2 bg-rose-50 text-rose-600 text-[10px] font-black uppercase tracking-widest rounded-xl border border-rose-100 hover:bg-rose-100 shadow-sm"
                      >
                        Cancel
                      </button>
                    ) : "-"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-[2rem] shadow-sm overflow-hidden">
        <div className="px-8 py-5 border-b border-slate-100 bg-rose-50/20">
          <h3 className="text-[11px] font-black text-rose-800 uppercase tracking-[0.2em]">Cancelled Bookings ({cancelledBookings.length})</h3>
        </div>
        <div className="overflow-x-auto custom-scrollbar">
          <table className="w-full text-left border-collapse min-w-[4200px]">
            <thead className="bg-rose-50/10 border-b border-slate-200">
              <tr className="text-[10px] font-black text-slate-400 uppercase tracking-tighter">
                <th className="px-5 py-5 sticky left-0 bg-white z-10 border-r border-slate-100">CXL ID / Time</th>
                <th className="px-5 py-5">Booking ID / Time</th>
                <th className="px-5 py-5">Transaction ID</th>
                <th className="px-5 py-5">Traveller Details</th>
                <th className="px-5 py-5">Sub Traveller</th>
                <th className="px-5 py-5">Slots</th>
                <th className="px-5 py-5">Coupon Details</th>
                <th className="px-5 py-5 text-right">Final Base Fare (₹)</th>
                <th className="px-5 py-5 text-right">GST (₹)</th>
                <th className="px-5 py-5 text-right">PF (₹)</th>
                <th className="px-5 py-5 text-right">TI (₹)</th>
                <th className="px-5 py-5">TI Policy ID</th>
                {tbr.cancellationPolicy === CancellationPolicy.STANDARD && (
                  <>
                    <th className="px-5 py-5 text-right">FC (₹)</th>
                    <th className="px-5 py-5">FC Policy ID</th>
                  </>
                )}
                <th className="px-5 py-5 text-right font-black text-rose-800">Total Amount (₹)</th>
                <th className="px-5 py-5 text-right font-black text-rose-800">Pending Amount (₹)</th>
                <th className="px-5 py-5 text-right font-black">Total Paid (₹)</th>
                <th className="px-5 py-5">CXL Time / Slab</th>
                <th className="px-5 py-5 text-right font-black text-emerald-700 bg-emerald-50/40">Refund Amount (₹)</th>
                <th className="px-5 py-5 text-right font-black text-rose-700 bg-rose-50/40">Deduction Amount (₹)</th>
                <th className="px-5 py-5 text-right">Comm 10% (₹)</th>
                <th className="px-5 py-5 text-right text-amber-600">GST Comm 18%</th>
                <th className="px-5 py-5 text-right text-amber-600">GST PF 5%</th>
                <th className="px-5 py-5 text-center">TCS</th>
                <th className="px-5 py-5 text-center">TDS</th>
                <th className="px-5 py-5 text-right font-black">Taxes (₹)</th>
                <th className="px-5 py-5 text-right font-black text-rose-900">Vendor Share (₹)</th>
                <th className="px-5 py-5">Support Ticket</th>
                <th className="px-5 py-5 min-w-[250px]">Reason</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-rose-50 text-sm">
              {cancelledBookings.map(b => (
                <tr key={b.cxlId || `cancelled-${b.id}`} className="hover:bg-rose-50/10 transition-colors group text-[11px] font-bold">
                  <td className="px-5 py-6 sticky left-0 z-10 bg-white border-r border-rose-100 group-hover:bg-rose-50/20 text-rose-700 font-black min-w-[180px]">
                    <div className="text-sm">{b.cxlId}</div>
                    <div className="text-[10px] text-slate-400 font-medium mt-1 leading-tight">{b.date}</div>
                  </td>
                  <td className="px-5 py-6 text-slate-500 font-black min-w-[180px]">
                    <div className="text-sm">{b.id}</div>
                    <div className="text-[10px] mt-1 font-medium leading-tight">{b.date}</div>
                  </td>
                  <td className="px-5 py-6 font-mono text-[10px] text-slate-500 whitespace-pre-wrap">{b.transactionIds || '-'}</td>
                  <td className="px-5 py-6 text-slate-800">
                    <div>{b.travellerName}</div>
                    <div className="text-[10px] text-emerald-600 font-black">{b.travellerId}</div>
                    <div className="text-[9px] text-slate-400 mt-0.5">{b.travellerDetails}</div>
                  </td>
                  <td className="px-5 py-6 italic text-slate-400 font-medium whitespace-pre-wrap max-w-xs">{b.subTravellerDetails || '-'}</td>
                  <td className="px-5 py-6 font-black text-slate-600">{b.slots}</td>
                  <td className="px-5 py-6 text-slate-300 font-medium">{b.couponDetails || '-'}</td>
                  <td className="px-5 py-6 text-right font-bold text-slate-800">{renderMoney(b.finalBaseFare)}</td>
                  <td className="px-5 py-6 text-right text-slate-500">{renderMoney(b.gst5)}</td>
                  <td className="px-5 py-6 text-right text-slate-500">{renderMoney(b.pf)}</td>
                  <td className="px-5 py-6 text-right text-slate-500">{renderMoney(b.ti)}</td>
                  <td className="px-5 py-6 text-[9px] font-black uppercase text-slate-300">{b.tiPolicyId || '-'}</td>

                  {tbr.cancellationPolicy === CancellationPolicy.STANDARD && (
                    <>
                      <td className="px-5 py-6 text-right text-slate-500">{renderMoney(b.fc)}</td>
                      <td className="px-5 py-6 text-[9px] font-black uppercase text-slate-300">{b.fcPolicyId || '-'}</td>
                    </>
                  )}

                  <td className="px-5 py-6 text-right text-slate-500">{renderMoney(b.totalAmount)}</td>
                  <td className="px-5 py-6 text-right font-black text-rose-800 bg-rose-50/5 text-xs">{renderMoney(b.pendingAmount)}</td>
                  <td className="px-5 py-6 text-right font-black text-slate-800 text-xs">{renderMoney(b.totalPaid)}</td>
                  <td className="px-5 py-6 text-[10px] font-black uppercase text-slate-400 tracking-tighter">{b.cxlTimeSlab || 'N/A'}</td>
                  <td className="px-5 py-6 text-right font-black bg-emerald-50/20 text-emerald-800 text-xs">{renderMoney(b.refundAmount)}</td>
                  <td className="px-5 py-6 text-right font-black bg-rose-50/20 text-rose-800 text-xs">{renderMoney(b.deductionAmount)}</td>

                  <td className="px-5 py-6 text-right font-bold text-slate-600">{renderMoney(b.comm10)}</td>
                  <td className="px-5 py-6 text-right font-black text-amber-600">₹{(b.getComm18 || 0).toFixed(2)}</td>
                  <td className="px-5 py-6 text-right text-amber-600">₹{(b.getPF5 || 0).toFixed(2)}</td>
                  <td className="px-5 py-6 text-right text-indigo-500">₹{(b.tcs1 || 0).toFixed(2)}</td>
                  <td className="px-5 py-6 text-right text-indigo-500">₹{(b.tds1 || 0).toFixed(2)}</td>

                  <td className="px-5 py-6 text-right font-black text-amber-800">{renderMoney(b.taxes)}</td>
                  <td className="px-5 py-6 text-right font-black text-rose-900 text-xs">{renderMoney(b.vendorShare)}</td>
                  <td className="px-5 py-6">
                    {b.supportTicketId ? (
                      <>
                        <div className="text-rose-600 font-black">{b.supportTicketId}</div>
                        <div className="text-[9px] text-slate-400 mt-0.5">{b.supportTicketDate}</div>
                      </>
                    ) : <span className="text-slate-300">-</span>}
                  </td>
                  <td className="px-5 py-6">
                    <div className="text-[10px] font-black uppercase text-rose-900 leading-none">{b.cxlReason}</div>
                    <div className="text-[9px] text-slate-400 italic mt-1.5 leading-tight">"{b.remarks}"</div>
                  </td>
                </tr>
              ))}

            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};


export default BookingsPage;
