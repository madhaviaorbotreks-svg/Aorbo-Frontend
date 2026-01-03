
import React, { useState, useMemo } from 'react';
import { Review, ReviewStatus, TrekHighlight, AuditAction } from '../../../Type/ReviewTypes';
import { X, ShieldAlert, Check, User as UserIcon, MapPin, ShieldCheck, UserCheck, Map, Heart, AlertTriangle, EyeOff, History } from 'lucide-react';

interface ReviewDetailProps {
  review: Review;
  allReviews: Review[];
  onClose: () => void;
  onUpdateStatus: (id: string, status: ReviewStatus) => void;
  onSearchUser: (userId: string, fromReviewId?: string) => void;
}

const ReviewDetail: React.FC<ReviewDetailProps> = ({ review, allReviews, onClose, onUpdateStatus, onSearchUser }) => {
  const statusColors = {
    [ReviewStatus.PUBLISHED]: 'bg-emerald-100 text-emerald-800',
    [ReviewStatus.ADMIN_FLAGGED]: 'bg-orange-100 text-orange-800',
    [ReviewStatus.VENDOR_FLAGGED]: 'bg-amber-100 text-amber-800',
    [ReviewStatus.REJECTED]: 'bg-red-100 text-red-800',
    [ReviewStatus.ARCHIVED]: 'bg-slate-100 text-slate-800',
    [ReviewStatus.SUPPRESSED]: 'bg-slate-800 text-slate-200',
  };

  const userStats = useMemo(() => {
    const userReviews = allReviews.filter(r => r.userId === review.userId);
    const total = userReviews.length;
    const flagged = userReviews.filter(r => 
        r.status === ReviewStatus.ADMIN_FLAGGED || 
        r.status === ReviewStatus.VENDOR_FLAGGED || 
        r.status === ReviewStatus.REJECTED
    ).length;
    return { total, flagged };
  }, [allReviews, review.userId]);

  const renderHighlightCard = (highlight: TrekHighlight) => {
    const commonClasses = "flex flex-col items-center justify-center p-3 rounded-lg bg-blue-50 border border-blue-100 text-blue-800";
    
    switch (highlight) {
        case 'Safety & Security':
            return (
                <div key={highlight} className={commonClasses}>
                    <ShieldCheck className="w-5 h-5 mb-1" />
                    <span className="text-[10px] font-bold uppercase text-center">Safety</span>
                </div>
            );
        case 'Organizer Manner':
            return (
                <div key={highlight} className={commonClasses}>
                    <UserCheck className="w-5 h-5 mb-1" />
                     <span className="text-[10px] font-bold uppercase text-center">Organizer</span>
                </div>
            );
        case 'Trek Planning':
            return (
                 <div key={highlight} className={commonClasses}>
                    <Map className="w-5 h-5 mb-1" />
                     <span className="text-[10px] font-bold uppercase text-center">Planning</span>
                </div>
            );
        case 'Women Safety':
            return (
                 <div key={highlight} className={commonClasses}>
                    <Heart className="w-5 h-5 mb-1" />
                     <span className="text-[10px] font-bold uppercase text-center">Women Safety</span>
                </div>
            );
        default: return null;
    }
  };

  const getLogColor = (action: AuditAction) => {
      switch (action) {
          case 'SUBMITTED': return 'border-blue-500 bg-blue-500';
          case 'PUBLISHED': return 'border-emerald-500 bg-emerald-500';
          case 'FLAGGED': return 'border-orange-500 bg-orange-500';
          case 'REJECTED': return 'border-red-500 bg-red-500';
          case 'SUPPRESSED': return 'border-slate-600 bg-slate-600';
          case 'FLAG_DISMISSED': return 'border-emerald-400 bg-emerald-400';
          default: return 'border-slate-300 bg-slate-300';
      }
  };

  const formatAction = (action: AuditAction) => {
      return action.replace('_', ' ');
  };

  const getUserStatusColor = (status: string) => {
      switch (status) {
          case 'ACTIVE': return 'bg-emerald-100 text-emerald-700';
          case 'SUSPENDED': return 'bg-amber-100 text-amber-700';
          case 'BANNED': return 'bg-red-100 text-red-700';
          default: return 'bg-slate-100 text-slate-600';
      }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
      <div className="bg-white w-full max-w-4xl rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="p-6 border-b border-slate-200 flex justify-between items-center bg-slate-50">
          <div>
            <h2 className="text-xl font-bold text-slate-900">Review Audit</h2>
            <div className="flex gap-3 mt-2">
                <span className={`px-2 py-0.5 rounded text-xs font-mono font-bold ${statusColors[review.status]}`}>
                    {review.status}
                </span>
                <span className="text-xs text-slate-500 font-mono self-center">Created: {new Date(review.createdAt).toLocaleString()}</span>
            </div>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-slate-200 rounded-full transition">
            <X className="w-5 h-5 text-slate-500" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-6 bg-slate-100/50">
          
          {/* Audit Trail (Horizontal) - Moved to Top */}
          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm mb-6">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4 flex items-center gap-2">
                  <History className="w-4 h-4" /> Audit Trail
              </h3>
              <div className="flex overflow-x-auto pb-2 custom-scrollbar">
                  {review.auditLog?.map((log, index) => (
                      <div key={log.id} className="relative min-w-[180px] pr-4 first:pl-0 group flex-shrink-0">
                          {/* Connecting Line */}
                          {index !== review.auditLog!.length - 1 && (
                                <div className="absolute top-[5px] left-[6px] w-full h-0.5 bg-slate-200" />
                          )}
                          
                          {/* Dot */}
                          <div className={`relative z-10 w-3 h-3 rounded-full border-2 border-white ${getLogColor(log.action)}`} />
                          
                          {/* Content */}
                          <div className="mt-2 pr-2">
                              <p className="text-xs font-bold text-slate-800 whitespace-nowrap">{formatAction(log.action)}</p>
                              <p className="text-[10px] text-slate-500 font-mono mt-0.5 mb-2">{new Date(log.timestamp).toLocaleString()}</p>
                              
                              <div className="flex items-center gap-1.5 mb-2">
                                  <div className="w-4 h-4 rounded-full bg-slate-100 flex items-center justify-center text-[8px] font-bold text-slate-500 shrink-0">
                                      {log.performedBy.charAt(0)}
                                  </div>
                                  <span className="text-xs font-medium text-slate-700 truncate max-w-[140px]" title={log.performedBy}>{log.performedBy}</span>
                              </div>
                              
                              {log.details && (
                                  <p className="text-[10px] text-slate-500 italic bg-slate-50 p-1.5 rounded border border-slate-100 inline-block max-w-full break-words leading-tight">
                                      "{log.details}"
                                  </p>
                              )}
                          </div>
                      </div>
                  ))}
              </div>
          </div>

          {/* Data Grid */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
             <DataCard label="Review ID" value={review.id} />
             <DataCard label="Booking Ref" value={review.bookingId} />
             <DataCard label="Trek ID" value={review.trekId} highlight />
             <DataCard label="Vendor" value={review.vendorId} />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left Column: Context & History */}
            <div className="space-y-6">
                <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
                    <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4 flex items-center gap-2">
                        <UserIcon className="w-4 h-4" /> User Profile
                    </h3>
                    <div className="flex items-center gap-3 mb-4">
                        <img src={review.user.avatar} alt="Avatar" className="w-10 h-10 rounded-full bg-slate-200" />
                        <div>
                            <p className="font-semibold text-slate-900">{review.user.name}</p>
                            <p className="text-xs text-slate-500 font-mono">{review.user.id}</p>
                        </div>
                    </div>
                    <div className="flex gap-2 mb-4">
                        <span className={`text-xs px-2 py-1 rounded font-bold ${getUserStatusColor(review.user.status)}`}>
                            {review.user.status}
                        </span>
                    </div>

                    {/* User Stats */}
                    <div className="grid grid-cols-2 gap-3 mb-4">
                        <div className="bg-slate-50 p-2 rounded-lg text-center border border-slate-100">
                            <p className="text-[10px] text-slate-500 uppercase font-bold mb-1">Submitted</p>
                            <p className="text-xl font-bold text-slate-800">{userStats.total}</p>
                        </div>
                        <div className="bg-slate-50 p-2 rounded-lg text-center border border-slate-100">
                            <p className="text-[10px] text-slate-500 uppercase font-bold mb-1">Flagged</p>
                            <p className={`text-xl font-bold ${userStats.flagged > 0 ? 'text-red-600' : 'text-slate-800'}`}>
                                {userStats.flagged}
                            </p>
                        </div>
                    </div>

                    <button 
                        onClick={() => {
                            onSearchUser(review.userId, review.id);
                            onClose();
                        }}
                        className="w-full text-sm text-indigo-600 font-medium hover:bg-indigo-50 py-2 rounded transition"
                    >
                        View User History
                    </button>
                </div>

                <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
                    <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4 flex items-center gap-2">
                        <MapPin className="w-4 h-4" /> Destination
                    </h3>
                    <p className="font-bold text-slate-800">{review.trekName}</p>
                    <p className="text-sm text-slate-500 mt-1">Managed by {review.vendorName}</p>
                </div>
            </div>

            {/* Right Column: Content */}
            <div className="lg:col-span-2 space-y-6">
                
                {/* Vendor Flag Alert */}
                {review.status === ReviewStatus.VENDOR_FLAGGED && (
                    <div className="bg-amber-50 border border-amber-200 p-4 rounded-xl flex gap-3 items-start shadow-sm">
                        <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                        <div>
                            <h4 className="font-bold text-amber-900">Vendor Reported Issue</h4>
                            <div className="text-amber-800 text-sm mt-1">
                                <span className="font-semibold block mb-0.5 text-amber-900/80">Reason for flagging:</span>
                                {review.flagReason || "No details provided."}
                            </div>
                        </div>
                    </div>
                )}

                {/* Suppressed Alert */}
                {review.status === ReviewStatus.SUPPRESSED && (
                    <div className="bg-slate-800 border border-slate-700 p-4 rounded-xl flex gap-3 items-start shadow-sm">
                        <EyeOff className="w-5 h-5 text-slate-400 shrink-0 mt-0.5" />
                        <div>
                            <h4 className="font-bold text-slate-200">Review Suppressed</h4>
                            <p className="text-slate-400 text-sm mt-1">This content is currently hidden from public view.</p>
                        </div>
                    </div>
                )}

                {/* Main Content */}
                <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                    <div className="flex items-center gap-1 mb-4">
                        {[1,2,3,4,5].map(star => (
                            <svg key={star} className={`w-5 h-5 ${star <= review.rating ? 'text-yellow-400 fill-yellow-400' : 'text-slate-200'}`} viewBox="0 0 20 20">
                                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                            </svg>
                        ))}
                        <span className="ml-2 text-slate-600 font-medium">({review.rating}.0)</span>
                    </div>
                    <p className="text-slate-800 text-lg leading-relaxed whitespace-pre-wrap">
                        {review.content}
                    </p>
                </div>

                {/* Highlights (Moved from Left Column) */}
                {review.highlights && review.highlights.length > 0 && (
                     <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                        <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4 flex items-center gap-2">
                            <Check className="w-4 h-4" /> Trek Highlights
                        </h3>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                            {review.highlights.map(h => renderHighlightCard(h))}
                        </div>
                    </div>
                )}
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-4 bg-white border-t border-slate-200 flex justify-end gap-3 flex-wrap">
            {review.status !== ReviewStatus.PUBLISHED && (
                 <button 
                    onClick={() => { onUpdateStatus(review.id, ReviewStatus.PUBLISHED); onClose(); }}
                    className="flex items-center gap-2 px-5 py-2.5 rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-50 font-medium transition"
                 >
                    <Check className="w-4 h-4" /> Dismiss Flag & Keep
                 </button>
            )}
            
            <button 
                onClick={() => { onUpdateStatus(review.id, ReviewStatus.SUPPRESSED); onClose(); }}
                className="flex items-center gap-2 px-5 py-2.5 rounded-lg border border-slate-600 text-slate-700 hover:bg-slate-100 font-medium transition"
            >
                <EyeOff className="w-4 h-4" /> Suppress (Hide)
            </button>

            {/* Removed 'Flag for Later' button as admins cannot flag reviews */}

            <button 
                onClick={() => { onUpdateStatus(review.id, ReviewStatus.REJECTED); onClose(); }}
                className="flex items-center gap-2 px-5 py-2.5 rounded-lg bg-red-600 text-white hover:bg-red-700 font-medium shadow-sm shadow-red-200 transition"
            >
                <ShieldAlert className="w-4 h-4" /> Reject (Take Down)
            </button>
        </div>
      </div>
    </div>
  );
};

const DataCard: React.FC<{ label: string; value: string; highlight?: boolean }> = ({ label, value, highlight }) => (
    <div className="bg-white p-3 rounded-lg border border-slate-200 shadow-sm">
        <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wider mb-1">{label}</p>
        <p className={`font-mono text-sm ${highlight ? 'text-indigo-600 font-bold' : 'text-slate-800'}`}>{value}</p>
    </div>
);

export default ReviewDetail;
