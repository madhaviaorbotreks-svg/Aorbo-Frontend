import React, { useState, useMemo } from 'react';
import {
  X,
  Eye,
  ListCheck,
  XCircle,
  RefreshCw,
  Lock,
  Unlock,
  ExternalLink,
  MapPin,
  Shield,
  Star
} from 'lucide-react';
import { normalizeImagePath } from '../../../lib/mappers/operatorMapper';

/* -------------------------------------------------- */
/* STATUS HELPERS */
/* -------------------------------------------------- */
const TrekStatus = {
  UPCOMING: 'UPCOMING',
  ONGOING: 'ONGOING',
  COMPLETED: 'COMPLETED',
  CANCELLED: 'CANCELLED'
};

const CancellationRequestStatus = {
  NONE: 'NONE',
  REQUESTED: 'REQUESTED',
  APPROVED: 'APPROVED',
  REJECTED: 'REJECTED'
};

const deriveTrekStatus = (tbr: any) => {
  if (tbr?.isCancelled) return TrekStatus.CANCELLED;

  if (!tbr?.departureTime || !tbr?.arrivalTime) {
    return TrekStatus.UPCOMING;
  }

  const now = new Date();
  const departure = new Date(tbr.departureTime);
  const arrival = new Date(tbr.arrivalTime);

  if (now < departure) return TrekStatus.UPCOMING;
  if (now >= departure && now <= arrival) return TrekStatus.ONGOING;
  return TrekStatus.COMPLETED;
};

/* -------------------------------------------------- */
/* PROPS */
/* -------------------------------------------------- */
interface TBRCardProps {
  tbr: any;
  onApproveCancellation: () => void;
  onRejectCancellation: (reason: string) => void;
  onViewDetails: () => void;
  onViewBookings: () => void;
  onViewRequest: () => void;
  onCancelBatch: (reason: string) => Promise<void>;
}

/* -------------------------------------------------- */
/* COMPONENT */
/* -------------------------------------------------- */
const TBRCard: React.FC<TBRCardProps> = ({
  tbr,
  onApproveCancellation,
  onRejectCancellation,
  onViewDetails,
  onViewBookings,
  onViewRequest,
  onCancelBatch
}) => {
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [rejectReason, setRejectReason] = useState('');
  const [cancelReason, setCancelReason] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);

  const handleBatchCancel = async () => {
    console.log('handleBatchCancel triggered!', { cancelReason, onCancelBatchType: typeof onCancelBatch });
    if (!cancelReason.trim()) return;
    if (typeof onCancelBatch !== 'function') {
      console.error('CRITICAL: onCancelBatch is NOT a function in handleBatchCancel!');
      alert("Internal Error: Cancellation function missing.");
      return;
    }
    setIsProcessing(true);
    try {
      console.log('Calling onCancelBatch prop with reason:', cancelReason.trim());
      await onCancelBatch(cancelReason.trim());
      console.log('onCancelBatch successfully returned');
      setShowCancelModal(false);
      setCancelReason('');
    } catch (err: any) {
      console.error('onCancelBatch FAILED:', err);
      alert("Cancellation Failed: " + (err.message || "Unknown Error"));
    } finally {
      setIsProcessing(false);
    }
  };

  const status = useMemo(() => deriveTrekStatus(tbr), [tbr]);

  const isApproved =
    tbr?.cancellationRequestStatus === CancellationRequestStatus.APPROVED;

  const isRejected =
    tbr?.cancellationRequestStatus === CancellationRequestStatus.REJECTED;

  const isLocked =
    Boolean(tbr?.isCancelled) ||
    isApproved ||
    status === TrekStatus.COMPLETED;

  /* -------------------------------------------------- */
  /* HELPERS */
  /* -------------------------------------------------- */
  const getStatusColor = (s: string) => {
    switch (s) {
      case TrekStatus.UPCOMING:
        return 'bg-blue-600';
      case TrekStatus.ONGOING:
        return 'bg-emerald-600';
      case TrekStatus.COMPLETED:
        return 'bg-slate-500';
      case TrekStatus.CANCELLED:
        return 'bg-rose-600';
      default:
        return 'bg-slate-400';
    }
  };

  const formatDate = (d?: string) => {
    if (!d) return '—';
    const date = new Date(d);
    if (isNaN(date.getTime())) return '—';

    return date.toLocaleString('en-IN', {
      day: 'numeric',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    }).replace(',', '');
  };

  // Extract Date Only
  const formatJustDate = (d?: string) => {
    if (!d) return '—';
    const date = new Date(d);
    return date.toLocaleString('en-IN', { month: 'short', day: 'numeric' });
  }

  // Extract Time Only
  const formatJustTime = (d?: string) => {
    if (!d) return '—';
    const date = new Date(d);
    return date.toLocaleString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true });
  }


  const originalPrice = Number(tbr?.originalPrice ?? 0);
  const discountedPrice = Number(tbr?.discountedPrice ?? originalPrice);
  const discountType = tbr?.discountType; // 'percentage' or 'fixed'
  const discountValue = Number(tbr?.discountValue ?? 0);
  const hasDiscount = discountValue > 0;

  const discountLabel = discountType === 'fixed'
    ? `FLAT ₹${discountValue.toLocaleString()} OFF`
    : `FLAT ${discountValue}% OFF`;

  // Derive source from destination (Mock logic or use destination field)
  // Derive source from destination (Mock logic or use destination field)
  const sourceLocation = tbr?.sourceLocation || "Kathmandu"; // Fallback to DB value or default

  /* -------------------------------------------------- */
  /* ACTIONS */
  /* -------------------------------------------------- */
  const handleRejectSubmit = async () => {
    if (!rejectReason.trim()) return;
    setIsProcessing(true);
    try {
      onRejectCancellation(rejectReason.trim());
      setShowRejectModal(false);
      setRejectReason('');
    } finally {
      setIsProcessing(false);
    }
  };

  /* -------------------------------------------------- */
  /* RENDER */
  /* -------------------------------------------------- */
  return (
    <>
      <div className="bg-white border rounded-xl p-5 mb-5 border-slate-100 shadow-sm hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200 ease-out cursor-pointer group hover:border-indigo-100/50 relative overflow-hidden">
        {/* Decorative Gradient Background on Hover */}
        <div className="absolute inset-0 bg-gradient-to-r from-indigo-50/0 via-indigo-50/20 to-purple-50/0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />

        <div className="flex flex-col lg:flex-row gap-5 relative z-10">

          {/* 1. LEFT COLUMN: STATUS & REFERENCE */}
          <div className="min-w-[160px] lg:w-[180px] flex flex-col space-y-3 border-r border-slate-50 pr-5">

            {/* Status Pill */}
            <div className={`self-start text-[10px] font-bold uppercase text-white px-3 py-1 rounded-full tracking-wide ${getStatusColor(status)}`}>
              {status}
            </div>

            {/* Reference */}
            <div>
              <p className="text-[9px] uppercase font-bold text-slate-400 tracking-widest mb-1">TBR ID</p>
              <p className="text-sm font-bold text-slate-800">#{tbr?.tbrId ?? '—'}</p>
            </div>

            {/* Bookings Status */}
            <div>
              {!isLocked ? (
                <div className="flex items-center space-x-2 text-emerald-600">
                  <Unlock size={12} />
                  <span className="text-[10px] font-bold uppercase tracking-wide">Open</span>
                </div>
              ) : (
                <div className="flex items-center space-x-2 text-rose-500">
                  <Lock size={12} />
                  <span className="text-[10px] font-bold uppercase tracking-wide">Locked</span>
                </div>
              )}
            </div>

            {/* Approval Info */}
            <div className="pt-3 border-t border-slate-50">
              <p className="text-[9px] uppercase font-bold text-slate-400 mb-1">Approved By</p>
              <p className="text-[10px] font-medium text-slate-600">
                {tbr?.approvedBy?.name || tbr?.approved_by_name || 'Admin'} <span className="text-slate-400 font-normal">({tbr?.approvedBy?.id || tbr?.approved_by_id || 'ADM-001'})</span>
              </p>
              <p className="text-[9px] uppercase font-bold text-slate-400 mt-2 mb-1">Approved On</p>
              <p className="text-[10px] font-medium text-slate-600">{formatDate(tbr?.approved_at || tbr?.approvedAt || tbr?.createdAt || tbr?.created_at) || 'N/A'}</p>
            </div>

          </div>

          {/* 2. MIDDLE COLUMN: DETAILS */}
          <div className="flex-1 flex flex-col justify-between">

            {/* Header */}
            <div>
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center flex-wrap gap-2.5">
                  <h3 className="text-xl font-bold text-slate-900 leading-tight">{tbr?.trekName}</h3>
                  
                  {/* CTA Badge */}
                  {tbr?.badge && (
                    <span 
                      className="text-[9px] font-bold text-white px-2.5 py-1 rounded uppercase tracking-wide shadow-sm"
                      style={{ backgroundColor: tbr.badge.color || '#3B82F6' }}
                      title={tbr.badge.description}
                    >
                      {tbr.badge.name}
                    </span>
                  )}
                </div>
                
                {/* Request Status Badges */}
                <div className="flex flex-col gap-1.5">
                  {tbr?.vendorRequestBadge === 'CANCELLATION REQUEST' && (
                    <span className="bg-rose-500 text-white text-[9px] font-bold px-2.5 py-1 rounded uppercase tracking-wide">
                      CANCEL REQ
                    </span>
                  )}
                  {tbr?.vendorRequestBadge === 'EDIT REQUEST' && (
                    <span className="bg-amber-500 text-white text-[9px] font-bold px-2.5 py-1 rounded uppercase tracking-wide">
                      EDIT REQ
                    </span>
                  )}
                </div>
              </div>

              {/* Location */}
              <div className="flex items-center text-sm font-medium text-slate-600 mb-4">
                <MapPin size={14} className="text-indigo-500 mr-2" />
                <span className="font-medium">{tbr?.destination || 'Destination'}</span>
                <span className="mx-2 text-slate-300">•</span>
                <span className="text-slate-500 text-xs">From {sourceLocation || 'Multiple Cities'}</span>
              </div>
            </div>

            {/* Timings & Policies Row */}
            <div className="flex items-start gap-6 bg-slate-50/50 p-4 rounded-lg border border-slate-100">
              {/* Dates */}
              <div className="flex items-center gap-5">
                <div>
                  <p className="text-[9px] uppercase font-bold text-slate-400 mb-1">Departure</p>
                  <p className="text-[11px] font-medium text-slate-800">{formatJustDate(tbr?.departureTime)}, <span className="text-slate-500">{formatJustTime(tbr?.departureTime)}</span></p>
                </div>
                <div className="text-right">
                  <p className="text-[9px] uppercase font-bold text-slate-400 mb-1">Arrival</p>
                  <p className="text-[11px] font-medium text-slate-800">{formatJustDate(tbr?.arrivalTime)}, <span className="text-slate-500">{formatJustTime(tbr?.arrivalTime)}</span></p>
                </div>

                {/* Slots Indicator */}
                <div className="text-right">
                  <p className="text-[9px] uppercase font-bold text-slate-400 mb-1">Slots</p>
                  <p className="text-[11px] font-bold text-slate-800">
                    <span className="text-emerald-600">{tbr?.booked_slots ?? tbr?.bookedSlots ?? 0}</span> <span className="text-slate-300">/</span> {tbr?.capacity ?? tbr?.totalSlots ?? 0}
                  </p>
                </div>
              </div>

              {/* Policy */}
              <div className="pl-5 border-l border-slate-200">
                <p className="text-[9px] uppercase font-bold text-slate-400 mb-1">Policy</p>
                <div className="flex items-center font-medium text-[11px]">
                  <Shield size={14} className="mr-1.5 text-indigo-500" />
                  <span className={(tbr?.cancellationPolicy || '').toUpperCase().includes('FLEXIBLE') ? 'text-indigo-600' : 'text-blue-600'}>
                    {tbr?.cancellationPolicy || 'STANDARD'}
                  </span>
                </div>
              </div>
            </div>

            {/* Operator Info */}
            <div className="mt-4 flex items-center space-x-3">
              {/* Operator Logo */}
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-100 to-purple-100 overflow-hidden shrink-0 flex items-center justify-center border border-white shadow-sm">
                {tbr?.operator?.logo ? (
                  <img
                    src={normalizeImagePath(tbr?.operator?.logo) || ''}
                    className="w-full h-full object-cover"
                    alt="Operator Logo"
                    onError={(e) => {
                      e.currentTarget.style.display = 'none';
                      const nextEl = e.currentTarget.nextElementSibling as HTMLElement;
                      if (nextEl) nextEl.style.display = 'flex';
                    }}
                  />
                ) : null}
                <div className={`w-full h-full flex items-center justify-center ${tbr?.operator?.logo ? 'hidden' : 'flex'}`}>
                  <span className="text-sm font-bold text-indigo-600">
                    {(tbr?.operator?.name || tbr?.vendor?.user?.name || 'Unknown').charAt(0).toUpperCase()}
                  </span>
                </div>
              </div>
              
              {/* Operator Details */}
              <div className="flex-1">
                <div className="flex items-center gap-2.5 mb-1">
                  <p className="text-sm font-bold text-slate-900">
                    {tbr?.operator?.businessName || tbr?.vendor?.business_name || tbr?.operator?.name || tbr?.vendor?.user?.name || 'Unknown Operator'}
                  </p>
                  <div className="flex items-center space-x-1 bg-amber-100 text-amber-700 px-2 py-1 rounded text-[9px] font-bold">
                    <Star size={9} fill="currentColor" />
                    <span>{tbr?.operator?.credibilityScore || tbr?.operator?.score || '4.1'}</span>
                  </div>
                </div>
                <div className="flex items-center gap-3 text-[10px] text-slate-500">
                  <span className="font-medium">
                    {tbr?.operator?.name || tbr?.vendor?.user?.name || 'N/A'}
                  </span>
                  <span className="font-mono bg-slate-100 px-2 py-1 rounded text-[9px] font-bold text-slate-700">
                    {tbr?.operator?.vin_id || tbr?.vendor?.vin_id || tbr?.operator?.id || tbr?.vendor?.id || 'N/A'}
                  </span>
                </div>
              </div>
            </div>

          </div>

          {/* 3. RIGHT COLUMN: PRICE & ACTIONS */}
          <div className="min-w-[150px] lg:w-[170px] flex flex-col justify-between border-l border-slate-50 pl-5 h-full">

            {/* Price */}
            <div className="mb-4">
              <p className="text-[9px] uppercase font-bold text-slate-400 mb-1">PRICE</p>
              {hasDiscount && <span className="text-[10px] font-bold text-emerald-600 uppercase tracking-tight mb-1.5 inline-block leading-none">{discountLabel}</span>}
              <div className="flex items-center space-x-2.5">
                <span className="text-xl font-bold text-slate-900 tracking-tight">₹{discountedPrice.toLocaleString()}</span>
                {hasDiscount && (
                  <span className="text-sm font-medium text-slate-400 line-through decoration-slate-300/80">
                    ₹{originalPrice.toLocaleString()}
                  </span>
                )}
              </div>
            </div>

            {/* Actions */}
            <div className="flex flex-col gap-2.5">
              <button onClick={onViewDetails} className="w-full py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-[11px] flex items-center justify-center space-x-2 shadow-sm transition-all focus:ring-2 focus:ring-indigo-100">
                <Eye size={14} /> <span>DETAILS</span>
              </button>
              <button onClick={onViewBookings} className="w-full py-2.5 rounded-lg bg-slate-800 hover:bg-slate-900 text-white font-bold text-[11px] flex items-center justify-center space-x-2 shadow-sm transition-all focus:ring-2 focus:ring-slate-100">
                <ListCheck size={14} /> <span>BOOKINGS</span>
              </button>

              {/* Cancel Trek - Only if not cancelled/completed */}
              {!isLocked && (status === TrekStatus.UPCOMING || status === TrekStatus.ONGOING) && (
                <button
                  onClick={() => setShowCancelModal(true)}
                  className="w-full py-2.5 rounded-lg bg-rose-50 border border-rose-100 hover:bg-rose-600 hover:text-white text-rose-600 font-bold text-[11px] flex items-center justify-center space-x-2 transition-all"
                >
                  <XCircle size={14} /> <span>CANCEL</span>
                </button>
              )}

              {/* View Request - Only if badge exists */}
              {(tbr?.vendorRequestBadge === 'CANCELLATION REQUEST' || tbr?.vendorRequestBadge === 'EDIT REQUEST') && (
                <button onClick={onViewRequest} className="w-full py-2.5 rounded-lg bg-indigo-500 hover:bg-indigo-600 text-white font-bold text-[11px] flex items-center justify-center space-x-2 shadow-sm transition-all">
                  <ExternalLink size={14} /> <span>VIEW REQ</span>
                </button>
              )}

            </div>

          </div>

        </div>
      </div>

      {/* CANCEL MODAL */}
      {showCancelModal && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl w-full max-w-md overflow-hidden shadow-2xl animate-in fade-in zoom-in-95 duration-200">
            <div className="bg-rose-600 text-white p-4 flex justify-between items-center">
              <h3 className="font-black text-xs uppercase tracking-wider">
                Cancel Entire Batch
              </h3>
              <button onClick={() => setShowCancelModal(false)} className="hover:bg-rose-700 p-1 rounded-full text-white/80 hover:text-white transition-colors">
                <X size={18} />
              </button>
            </div>

            <div className="p-6">
              <div className="bg-rose-50 border border-rose-100 rounded-xl p-4 mb-6">
                <p className="text-[10px] font-black text-rose-600 uppercase tracking-widest mb-1">Warning</p>
                <p className="text-xs font-bold text-rose-500">This will automatically cancel ALL active bookings and process full/partial refunds based on trek timing. This action is irreversible.</p>
              </div>

              <label className="text-xs font-bold text-slate-700 mb-2 block uppercase">Reason for Cancellation</label>
              <textarea
                value={cancelReason}
                onChange={e => setCancelReason(e.target.value)}
                className="w-full border border-slate-200 rounded-xl p-4 text-sm font-medium focus:ring-2 focus:ring-rose-500 focus:border-rose-500 outline-none transition-all placeholder:text-slate-300 min-h-[100px]"
                placeholder="Explain why this batch is being cancelled..."
              />

              <div className="flex gap-3 mt-6">
                <button
                  onClick={() => setShowCancelModal(false)}
                  className="flex-1 px-4 py-3 rounded-xl bg-slate-50 text-slate-600 font-black text-xs uppercase hover:bg-slate-100 transition-colors"
                  disabled={isProcessing}
                >
                  Go Back
                </button>
                <button
                  onClick={handleBatchCancel}
                  className="flex-1 px-4 py-3 rounded-xl bg-rose-600 text-white font-black text-xs uppercase hover:bg-rose-700 transition-colors shadow-lg shadow-rose-200 flex items-center justify-center gap-2"
                  disabled={isProcessing || !cancelReason.trim()}
                >
                  {isProcessing && <RefreshCw size={14} className="animate-spin" />}
                  <span>Confirm Cancel</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* REJECT MODAL */}
      {showRejectModal && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl w-full max-w-md overflow-hidden shadow-2xl animate-in fade-in zoom-in-95 duration-200">
            <div className="bg-rose-600 text-white p-4 flex justify-between items-center">
              <h3 className="font-black text-xs uppercase tracking-wider">
                Reject Cancellation
              </h3>
              <button onClick={() => setShowRejectModal(false)} className="hover:bg-rose-700 p-1 rounded-full text-white/80 hover:text-white transition-colors">
                <X size={18} />
              </button>
            </div>

            <div className="p-6">
              <label className="text-xs font-bold text-slate-700 mb-2 block uppercase">Reason for Rejection</label>
              <textarea
                value={rejectReason}
                onChange={e => setRejectReason(e.target.value)}
                className="w-full border border-slate-200 rounded-xl p-4 text-sm font-medium focus:ring-2 focus:ring-rose-500 focus:border-rose-500 outline-none transition-all placeholder:text-slate-300 min-h-[100px]"
                placeholder="Please explicitly state why this request is being rejected..."
              />

              <div className="flex gap-3 mt-6">
                <button
                  onClick={() => setShowRejectModal(false)}
                  className="flex-1 px-4 py-3 rounded-xl bg-slate-50 text-slate-600 font-black text-xs uppercase hover:bg-slate-100 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleRejectSubmit}
                  className="flex-1 px-4 py-3 rounded-xl bg-rose-600 text-white font-black text-xs uppercase hover:bg-rose-700 transition-colors shadow-lg shadow-rose-200"
                >
                  Reject Request
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default TBRCard;
