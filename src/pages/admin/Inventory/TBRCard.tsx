import React, { useState, useMemo } from 'react';
import {
  X,
  Eye,
  ListCheck,
  CheckCircle2,
  XCircle,
  RefreshCw,
  Lock,
  Unlock,
  ExternalLink,
  MapPin,
  Shield,
  Star,
  Check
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

  const isPending =
    tbr?.vendorRequestBadge === 'CANCELLATION REQUEST' &&
    !isApproved &&
    !isRejected;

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
  const handleApprove = async () => {
    setIsProcessing(true);
    try {
      await onApproveCancellation();
    } finally {
      setIsProcessing(false);
    }
  };

  const handleRejectSubmit = async () => {
    if (!rejectReason.trim()) return;
    setIsProcessing(true);
    try {
      await onRejectCancellation(rejectReason.trim());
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
      <div className="bg-white border rounded-[1.5rem] p-6 mb-8 border-slate-100 shadow-sm hover:shadow-2xl hover:-translate-y-1 transition-all duration-300 ease-out cursor-pointer group hover:border-indigo-100/50 relative overflow-hidden">
        {/* Decorative Gradient Background on Hover */}
        <div className="absolute inset-0 bg-gradient-to-r from-indigo-50/0 via-indigo-50/30 to-purple-50/0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />

        <div className="flex flex-col xl:flex-row gap-8 relative z-10">

          {/* 1. LEFT COLUMN: STATUS & REFERENCE */}
          <div className="min-w-[200px] xl:w-[220px] flex flex-col space-y-6 border-r border-slate-50 pr-6">

            {/* Status Pill */}
            <div className={`self-start text-[10px] font-black uppercase text-white px-4 py-1.5 rounded-full tracking-wide ${getStatusColor(status)}`}>
              {status}
            </div>

            {/* Reference */}
            <div>
              <p className="text-[9px] uppercase font-black text-slate-400 tracking-widest mb-1">TBR ID</p>
              <p className="text-sm font-black text-slate-800">#{tbr?.tbrId ?? '—'}</p>
            </div>

            {/* Bookings Status */}
            <div>
              {!isLocked ? (
                <div className="flex items-center space-x-2 text-emerald-600">
                  <Unlock size={12} />
                  <span className="text-[10px] font-black uppercase tracking-wide">Open For Bookings</span>
                </div>
              ) : (
                <div className="flex items-center space-x-2 text-rose-500">
                  <Lock size={12} />
                  <span className="text-[10px] font-black uppercase tracking-wide">Bookings Locked</span>
                </div>
              )}
            </div>

            {/* Approval Info */}
            <div className="pt-4 border-t border-slate-50">
              <p className="text-[9px] uppercase font-bold text-slate-400 mb-0.5">Approved By</p>
              <p className="text-[10px] font-bold text-slate-600">
                {tbr?.approvedBy?.name || 'Admin User'} <span className="text-slate-400 font-normal">({tbr?.approvedBy?.id || 'ADM-001'})</span>
              </p>
              <p className="text-[9px] uppercase font-bold text-slate-400 mt-2 mb-0.5">Approved On</p>
              <p className="text-[10px] font-bold text-slate-600">{formatDate(tbr?.createdAt) || 'Jan 30 2026, 10:29 AM'}</p>
            </div>

          </div>

          {/* 2. MIDDLE COLUMN: DETAILS */}
          <div className="flex-1 flex flex-col justify-between">

            {/* Header */}
            <div>
              <div className="flex items-center flex-wrap gap-3 mb-2">
                <h3 className="text-xl font-black text-slate-900">{tbr?.trekName}</h3>

                {/* Badges - Limit to 1 */}
                {tbr?.badges && tbr.badges.length > 0 && tbr.badges.slice(0, 1).map((badge: any, idx: number) => {
                  const name = typeof badge === 'string' ? badge : badge.name;
                  const color = typeof badge === 'string' ? '#3B82F6' : (badge.color || '#3B82F6');
                  return (
                    <span key={idx} className="text-[9px] font-black text-white px-2 py-0.5 rounded uppercase" style={{ backgroundColor: color }}>
                      {name}
                    </span>
                  );
                })}

                {/* Request Badges */}
                {tbr?.vendorRequestBadge === 'CANCELLATION REQUEST' && (
                  <span className="bg-rose-500 text-white text-[9px] font-black px-2 py-0.5 rounded uppercase">CANCELLATION REQUEST</span>
                )}
                {tbr?.vendorRequestBadge === 'EDIT REQUEST' && (
                  <span className="bg-amber-500 text-white text-[9px] font-black px-2 py-0.5 rounded uppercase">EDIT REQUEST</span>
                )}
              </div>

              {/* Location */}
              <div className="flex items-center text-xs font-bold text-slate-500 mb-6">
                <MapPin size={14} className="text-indigo-500 mr-1" />
                <span>{tbr?.destination || 'Destination'}</span>
                <span className="mx-2 text-slate-300">•</span>
                <span className="text-slate-400 uppercase">SOURCE: {sourceLocation || 'Not Specified'}</span>
              </div>
            </div>

            {/* Timings & Policies Row */}
            <div className="flex items-start gap-12 bg-slate-50/50 p-5 rounded-2xl border border-slate-100">
              {/* Dates */}
              <div className="flex items-center gap-8">
                <div>
                  <p className="text-[9px] uppercase font-black text-slate-400 mb-1">Departure</p>
                  <p className="text-xs font-bold text-slate-800">{formatJustDate(tbr?.departureTime)}, <span className="text-slate-500">{formatJustTime(tbr?.departureTime)}</span></p>
                </div>
                <div className="text-right">
                  <p className="text-[9px] uppercase font-black text-slate-400 mb-1">Arrival</p>
                  <p className="text-xs font-bold text-slate-800">{formatJustDate(tbr?.arrivalTime)}, <span className="text-slate-500">{formatJustTime(tbr?.arrivalTime)}</span></p>
                </div>

                {/* Slots Indicator */}
                <div className="hidden xl:block text-right">
                  <p className="text-[9px] uppercase font-black text-slate-400 mb-1">Slots</p>
                  <p className="text-xs font-black text-slate-800">
                    <span className="text-emerald-600">{tbr?.availableSlots ?? '-'}</span> <span className="text-slate-300">/</span> {tbr?.totalSlots ?? '-'}
                  </p>
                </div>
              </div>

              {/* Policy */}
              <div className="pl-8 border-l border-slate-200">
                <p className="text-[9px] uppercase font-black text-slate-400 mb-1">Policy</p>
                <div className="flex items-center font-bold text-xs">
                  <Shield size={14} className="mr-1.5 text-indigo-500" />
                  <span className={(tbr?.cancellationPolicy || '').toUpperCase().includes('FLEXIBLE') ? 'text-indigo-600' : 'text-blue-600'}>
                    {tbr?.cancellationPolicy || 'STANDARD'}
                  </span>
                </div>
              </div>
            </div>

            {/* Operator Info */}
            <div className="mt-6 flex items-center space-x-3">
              {/* Trek Thumbnail / Operator Logo Area - Using Trek Image as primary visual */}
              <div className="w-10 h-10 rounded-lg bg-slate-200 overflow-hidden shrink-0">
                {tbr?.operator?.logo ? (
                <img
                  src={normalizeImagePath(tbr?.operator?.logo)}
                  className="w-full h-full object-cover"
                  alt="Operator Logo"
                  onError={(e) => {
                    e.currentTarget.style.display = 'none';
                  }}
                />
              ) : null}
              <div className="w-10 h-10 rounded-lg bg-slate-200 overflow-hidden shrink-0 flex items-center justify-center">
                {!tbr?.operator?.logo && (
                  <span className="text-sm font-bold text-slate-600">
                    {(tbr?.operator?.name || 'Unknown Operator').charAt(0).toUpperCase()}
                  </span>
                )}
              </div>
              </div>
              <div>
                <p className="text-[10px] font-black uppercase text-slate-900">{tbr?.operator?.name || 'Unknown Operator'}</p>
                <div className="flex items-center space-x-1 bg-amber-100 text-amber-700 px-1.5 py-0.5 rounded text-[9px] font-bold w-fit mt-0.5">
                  <Star size={10} fill="currentColor" />
                  <span>4.1</span>
                </div>
              </div>
            </div>

          </div>

          {/* 3. RIGHT COLUMN: PRICE & ACTIONS */}
          <div className="min-w-[180px] xl:w-[220px] flex flex-col justify-between border-l border-slate-50 pl-6 h-full">

            {/* Price */}
            <div className="mb-8">
              <p className="text-[9px] uppercase font-black text-slate-400 mb-1">PRICE</p>
              {hasDiscount && <span className="text-[11px] font-black text-emerald-600 uppercase tracking-tight mb-2 inline-block leading-none">{discountLabel}</span>}
              <div className="flex items-center space-x-3">
                <span className="text-2xl font-black text-slate-900 tracking-tighter">₹{discountedPrice.toLocaleString()}</span>
                {hasDiscount && (
                  <span className="text-sm font-bold text-slate-400 line-through decoration-slate-300/80">
                    ₹{originalPrice.toLocaleString()}
                  </span>
                )}
              </div>
            </div>

            {/* Actions */}
            <div className="flex flex-col gap-3">
              <button onClick={onViewDetails} className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs flex items-center justify-center space-x-2 shadow-sm transition-all focus:ring-4 focus:ring-indigo-100">
                <Eye size={14} /> <span>DETAILS</span>
              </button>
              <button onClick={onViewBookings} className="w-full py-2.5 rounded-xl bg-slate-800 hover:bg-slate-900 text-white font-bold text-xs flex items-center justify-center space-x-2 shadow-sm transition-all focus:ring-4 focus:ring-slate-100">
                <ListCheck size={14} /> <span>BOOKINGS</span>
              </button>

              {/* Cancel Trek - Only if not cancelled/completed */}
              {!isLocked && (status === TrekStatus.UPCOMING || status === TrekStatus.ONGOING) && (
                <button
                  onClick={() => setShowCancelModal(true)}
                  className="w-full py-2.5 rounded-xl bg-rose-50 border border-rose-100 hover:bg-rose-600 hover:text-white text-rose-600 font-bold text-xs flex items-center justify-center space-x-2 transition-all"
                >
                  <XCircle size={14} /> <span>CANCEL TREK</span>
                </button>
              )}

              {/* View Request - Only if badge exists */}
              {(tbr?.vendorRequestBadge === 'CANCELLATION REQUEST' || tbr?.vendorRequestBadge === 'EDIT REQUEST') && (
                <button onClick={onViewRequest} className="w-full py-2.5 rounded-xl bg-indigo-500 hover:bg-indigo-600 text-white font-bold text-xs flex items-center justify-center space-x-2 shadow-sm transition-all">
                  <ExternalLink size={14} /> <span>VIEW REQUEST</span>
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
