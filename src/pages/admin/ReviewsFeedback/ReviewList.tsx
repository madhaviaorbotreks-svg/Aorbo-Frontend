import React, { useState, useMemo } from "react";
import {
  Review,
  ReviewStatus,
  TrekHighlight,
  AuditLogEntry,
  AuditAction
} from "../../../Type/ReviewTypes";
import {
  Search, Flag, Star, ChevronDown, CheckCircle, Ban,
  ShieldCheck, UserCheck, Map, Heart,
  AlertTriangle, MapPin, EyeOff, Sparkles, ArrowLeft
} from "lucide-react";
import ReviewDetail from "./ReviewDetail";
import { updateReviewStatus } from "../../../lib/ReviewsFeedbackapi";
interface ReviewListProps {
  reviews: Review[];
  setReviews: React.Dispatch<React.SetStateAction<Review[]>>;
}


const ReviewList: React.FC<ReviewListProps> = ({ reviews, setReviews }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<ReviewStatus | 'ALL'>('ALL');
  const [ratingFilter, setRatingFilter] = useState<number | 'ALL'>('ALL');
  const [destinationFilter, setDestinationFilter] = useState<string | 'ALL'>('ALL');
  const [highlightFilter, setHighlightFilter] = useState<TrekHighlight | 'ALL'>('ALL');
  const [selectedReviewId, setSelectedReviewId] = useState<string | null>(null);
  const [userHistoryFilter, setUserHistoryFilter] = useState<{id: string, name: string, avatar?: string} | null>(null);
  const [returnToReviewId, setReturnToReviewId] = useState<string | null>(null);

  // Extract unique destinations for the filter dropdown
  const uniqueDestinations = useMemo(() => {
    const destinations = new Set(reviews.map(r => r.trekName));
    return Array.from(destinations).sort();
  }, [reviews]);

  // Advanced Search Logic
  const filteredReviews = useMemo(() => {
    return reviews.filter((review) => {
      // 1. User History Filter (Priority)
      if (userHistoryFilter && review.userId !== userHistoryFilter.id) {
          return false;
      }

      // 2. Standard Filters
      const matchesSearch = 
        review.content.toLowerCase().includes(searchTerm.toLowerCase()) ||
        review.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
        review.userId.toLowerCase().includes(searchTerm.toLowerCase()) ||
        review.trekId.toLowerCase().includes(searchTerm.toLowerCase()) ||
        review.vendorId.toLowerCase().includes(searchTerm.toLowerCase()) ||
        review.bookingId.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesStatus = statusFilter === 'ALL' || review.status === statusFilter;
      const matchesRating = ratingFilter === 'ALL' || review.rating === ratingFilter;
      const matchesDestination = destinationFilter === 'ALL' || review.trekName === destinationFilter;
      const matchesHighlight = highlightFilter === 'ALL' || (review.highlights && review.highlights.includes(highlightFilter));

      return matchesSearch && matchesStatus && matchesRating && matchesDestination && matchesHighlight;
    });
  }, [reviews, searchTerm, statusFilter, ratingFilter, destinationFilter, highlightFilter, userHistoryFilter]);

  const mapStatusToAction = (status: ReviewStatus): AuditAction => {
     switch(status) {
         case ReviewStatus.PUBLISHED: return 'FLAG_DISMISSED';
         case ReviewStatus.ADMIN_FLAGGED: return 'FLAGGED';
         case ReviewStatus.REJECTED: return 'REJECTED';
         case ReviewStatus.SUPPRESSED: return 'SUPPRESSED';
         default: return 'PUBLISHED';
     }
  };

  

  const handleUpdateStatus = async (
    id: string,
    status: ReviewStatus,
    reason?: string
  ) => {
    try {
      // 1️⃣ Update backend
      await updateReviewStatus(id, status, reason);

      // 2️⃣ Update UI (optimistic)
      setReviews(prev =>
        prev.map(r =>
          r.id === id
            ? {
                ...r,
                status,
                auditLog: [
                  ...r.auditLog,
                  {
                    id: `log-${Date.now()}`,
                    action: mapStatusToAction(status),
                    performedBy: "Admin [AD-001]",
                    timestamp: new Date().toISOString(),
                    details: reason ?? `Manual status update to ${status}`
                  }
                ]
              }
            : r
        )
      );
    } catch (error) {
      console.error("Failed to update review status:", error);
      alert("Failed to update review. Please try again.");
    }
  };


  const handleUserSearch = (userId: string, fromReviewId?: string) => {
    const review = reviews.find(r => r.userId === userId);
    setUserHistoryFilter({
        id: userId,
        name: review?.user.name || userId,
        avatar: review?.user.avatar
    });
    
    if (fromReviewId) {
        setReturnToReviewId(fromReviewId);
    }

    setSearchTerm(''); // Clear text search to avoid conflict
    setStatusFilter('ALL');
    setRatingFilter('ALL');
    setDestinationFilter('ALL');
    setHighlightFilter('ALL');
  };

  const handleExitHistory = () => {
    setUserHistoryFilter(null);
    if (returnToReviewId) {
        setSelectedReviewId(returnToReviewId);
        setReturnToReviewId(null);
    }
  };

  const getStatusColor = (status: ReviewStatus) => {
    switch (status) {
      case ReviewStatus.PUBLISHED: return 'bg-emerald-500';
      case ReviewStatus.ADMIN_FLAGGED: return 'bg-orange-500';
      case ReviewStatus.VENDOR_FLAGGED: return 'bg-amber-500';
      case ReviewStatus.REJECTED: return 'bg-red-500';
      case ReviewStatus.SUPPRESSED: return 'bg-slate-600';
      default: return 'bg-slate-400';
    }
  };

  const renderHighlightBadge = (highlight: TrekHighlight) => {
    const commonClasses = "inline-flex items-center gap-1 px-2 py-1 rounded-md text-[10px] font-medium bg-blue-50 text-blue-700 border border-blue-100";
    
    switch (highlight) {
        case 'Safety & Security':
            return (
                <span key={highlight} className={commonClasses}>
                    <ShieldCheck className="w-3 h-3" /> Safety
                </span>
            );
        case 'Organizer Manner':
            return (
                <span key={highlight} className={commonClasses}>
                    <UserCheck className="w-3 h-3" /> Organizer
                </span>
            );
        case 'Trek Planning':
            return (
                 <span key={highlight} className={commonClasses}>
                    <Map className="w-3 h-3" /> Planning
                </span>
            );
        case 'Women Safety':
            return (
                 <span key={highlight} className={commonClasses}>
                    <Heart className="w-3 h-3" /> Women Safety
                </span>
            );
        default: return null;
    }
  };

  return (
    <div className="h-full flex flex-col">
       {/* User History Header */}
       {userHistoryFilter && (
        <div className="mb-4 flex items-center justify-between bg-white p-4 rounded-xl border border-indigo-100 shadow-sm animate-in fade-in slide-in-from-top-2">
            <div className="flex items-center gap-4">
                <button 
                    onClick={handleExitHistory}
                    className="p-2 hover:bg-slate-100 rounded-full transition text-slate-500 hover:text-indigo-600"
                    title={returnToReviewId ? "Back to Review Audit" : "Back to All Reviews"}
                >
                    <ArrowLeft className="w-5 h-5" />
                </button>
                <div className="flex items-center gap-3 border-l border-slate-200 pl-4">
                    {userHistoryFilter.avatar && (
                        <img src={userHistoryFilter.avatar} alt={userHistoryFilter.name} className="w-10 h-10 rounded-full bg-slate-200" />
                    )}
                    <div>
                        <h2 className="text-lg font-bold text-slate-800">{userHistoryFilter.name}</h2>
                        <div className="flex items-center gap-2 text-xs font-mono text-slate-500">
                            <span>{userHistoryFilter.id}</span>
                            <span className="w-1 h-1 rounded-full bg-slate-300" />
                            <span className="text-indigo-600 font-bold">User History</span>
                        </div>
                    </div>
                </div>
            </div>
            <button 
                onClick={handleExitHistory}
                className="text-sm font-medium text-slate-500 hover:text-slate-800 px-3 py-1.5 hover:bg-slate-50 rounded-lg transition"
            >
                {returnToReviewId ? "Back to Review Audit" : "Back to All Reviews"}
            </button>
        </div>
      )}

       {/* Toolbar */}
      <div className="mb-6 flex flex-col gap-4">
        
        {/* Search & Filters Group */}
        <div className="flex flex-col xl:flex-row gap-3 w-full">
            {/* Search */}
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
              <input
                type="text"
                placeholder={userHistoryFilter ? `Search in ${userHistoryFilter.name}'s history...` : "Search reviews..."}
                className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 shadow-sm transition-all"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
                {/* Destination Dropdown */}
                <div className="relative min-w-[180px]">
                    <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <select 
                        className="w-full appearance-none pl-10 pr-10 py-3 rounded-xl border border-slate-200 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 shadow-sm cursor-pointer transition-all hover:bg-slate-50 truncate"
                        value={destinationFilter}
                        onChange={(e) => setDestinationFilter(e.target.value)}
                    >
                        <option value="ALL">All Destinations</option>
                        {uniqueDestinations.map(dest => (
                            <option key={dest} value={dest}>{dest}</option>
                        ))}
                    </select>
                    <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                </div>

                {/* Highlights Dropdown */}
                <div className="relative min-w-[180px]">
                    <Sparkles className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <select 
                        className="w-full appearance-none pl-10 pr-10 py-3 rounded-xl border border-slate-200 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 shadow-sm cursor-pointer transition-all hover:bg-slate-50"
                        value={highlightFilter}
                        onChange={(e) => setHighlightFilter(e.target.value as TrekHighlight | 'ALL')}
                    >
                        <option value="ALL">All Highlights</option>
                        <option value="Women Safety">Women Safety</option>
                        <option value="Safety & Security">Safety & Security</option>
                        <option value="Trek Planning">Trek Planning</option>
                        <option value="Organizer Manner">Organizer Manner</option>
                    </select>
                    <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                </div>

                {/* Rating Dropdown */}
                <div className="relative min-w-[140px]">
                    <Star className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <select 
                        className="w-full appearance-none pl-10 pr-10 py-3 rounded-xl border border-slate-200 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 shadow-sm cursor-pointer transition-all hover:bg-slate-50"
                        value={ratingFilter}
                        onChange={(e) => setRatingFilter(e.target.value === 'ALL' ? 'ALL' : Number(e.target.value))}
                    >
                        <option value="ALL">All Ratings</option>
                        <option value="5">5 Stars</option>
                        <option value="4">4 Stars</option>
                        <option value="3">3 Stars</option>
                        <option value="2">2 Stars</option>
                        <option value="1">1 Star</option>
                    </select>
                    <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                </div>
            </div>
        </div>

        {/* Status Filters - Aligned Right */}
        <div className="flex justify-end">
            <div className="flex gap-2 overflow-x-auto pb-1 w-full sm:w-auto no-scrollbar">
              <FilterButton 
                 active={statusFilter === 'ALL'} 
                 onClick={() => setStatusFilter('ALL')} 
                 label="All" 
                 count={filteredReviews.length} 
              />
              <FilterButton 
                 active={statusFilter === ReviewStatus.PUBLISHED} 
                 onClick={() => setStatusFilter(ReviewStatus.PUBLISHED)} 
                 label="Published" 
                 count={reviews.filter(r => r.status === ReviewStatus.PUBLISHED).length}
                 icon={<CheckCircle className="w-3 h-3" />}
              />
              <FilterButton 
                 active={statusFilter === ReviewStatus.VENDOR_FLAGGED} 
                 onClick={() => setStatusFilter(ReviewStatus.VENDOR_FLAGGED)} 
                 label="Vendor Flagged"
                 count={reviews.filter(r => r.status === ReviewStatus.VENDOR_FLAGGED).length}
                 alert
                 icon={<Flag className="w-3 h-3" />}
              />
               <FilterButton 
                 active={statusFilter === ReviewStatus.SUPPRESSED} 
                 onClick={() => setStatusFilter(ReviewStatus.SUPPRESSED)} 
                 label="Suppressed"
                 count={reviews.filter(r => r.status === ReviewStatus.SUPPRESSED).length}
                 icon={<EyeOff className="w-3 h-3" />}
              />
              <FilterButton 
                 active={statusFilter === ReviewStatus.REJECTED} 
                 onClick={() => setStatusFilter(ReviewStatus.REJECTED)} 
                 label="Rejected"
                 count={reviews.filter(r => r.status === ReviewStatus.REJECTED).length}
                 icon={<Ban className="w-3 h-3" />}
              />
            </div>
        </div>
      </div>

      {/* List Feed */}
      <div className="space-y-4 flex-1 overflow-auto pb-10 custom-scrollbar pr-2">
        {filteredReviews.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-64 text-slate-400">
                <Search className="w-12 h-12 mb-2 opacity-20" />
                <p>No reviews match your criteria.</p>
                <button 
                  onClick={() => {
                      setSearchTerm(''); 
                      setStatusFilter('ALL'); 
                      setRatingFilter('ALL'); 
                      setDestinationFilter('ALL'); 
                      setHighlightFilter('ALL');
                      setUserHistoryFilter(null);
                  }}
                  className="mt-4 text-indigo-600 font-medium hover:underline"
                >
                  Clear all filters
                </button>
            </div>
        ) : filteredReviews.map((review) => (
          <div 
            key={review.id}
            onClick={() => setSelectedReviewId(review.id)}
            className="group relative bg-white rounded-xl shadow-sm border border-slate-200 hover:shadow-md hover:border-indigo-300 transition cursor-pointer overflow-hidden"
          >
            {/* Status Strip */}
            <div className={`absolute left-0 top-0 bottom-0 w-1.5 ${getStatusColor(review.status)}`} />

            <div className="p-5 pl-7 flex flex-col md:flex-row gap-6">
              
              {/* Context Column */}
              <div className="md:w-1/3 flex flex-col justify-between shrink-0 border-r border-slate-100 pr-6">
                 <div>
                    <div className="flex justify-between items-start mb-2">
                        <span className="font-mono text-xs font-bold text-slate-500">Review ID: {review.id}</span>
                        <span className="text-xs text-slate-400">
                           {new Date(review.createdAt).toLocaleDateString()} <span className="text-slate-300 mx-1">•</span> {new Date(review.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                    </div>
                    <div className="flex items-center gap-2 mb-3">
                        <img src={review.user.avatar} className="w-6 h-6 rounded-full" alt="" />
                        <div className="flex items-baseline gap-1 truncate">
                             <span className="text-sm font-medium text-slate-900 truncate">{review.user.name}</span>
                             <span className="text-xs text-slate-400 font-mono">({review.userId})</span>
                        </div>
                    </div>
                    <div className="space-y-2">
                        <div className="bg-slate-50 px-3 py-2 rounded border border-slate-100">
                             <p className="text-[10px] uppercase text-slate-400 font-bold">Trek</p>
                             <p className="text-sm font-semibold text-slate-800 truncate">{review.trekName}</p>
                             <p className="text-xs font-mono text-slate-500">{review.trekId}</p>
                        </div>
                         <div className="bg-slate-50 px-3 py-2 rounded border border-slate-100">
                             <p className="text-[10px] uppercase text-slate-400 font-bold">Vendor</p>
                             <p className="text-sm font-semibold text-slate-800 truncate">{review.vendorName}</p>
                             <p className="text-xs font-mono text-slate-500">{review.vendorId}</p>
                        </div>
                    </div>
                 </div>
              </div>

              {/* Content Column */}
              <div className="flex-1">
                 <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                        <div className="flex text-yellow-400">
                            {[...Array(5)].map((_, i) => (
                                <Star key={i} className={`w-4 h-4 ${i < review.rating ? 'fill-current' : 'text-slate-200'}`} />
                            ))}
                        </div>
                        <span className="text-sm font-bold text-slate-700">{review.rating}.0</span>
                    </div>
                 </div>

                 {/* Highlights Badges */}
                 {review.highlights && review.highlights.length > 0 && (
                    <div className="flex flex-wrap gap-2 mb-3">
                        {review.highlights.map(h => renderHighlightBadge(h))}
                    </div>
                 )}
                 
                 <p className="text-slate-600 leading-relaxed text-sm mb-4 line-clamp-3">
                    "{review.content}"
                 </p>

                 {/* Flag Warnings */}
                 {review.status === ReviewStatus.VENDOR_FLAGGED && (
                    <div className="mt-3 bg-amber-50 border border-amber-200 rounded-lg p-3 flex items-start gap-3">
                        <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                        <div className="text-xs text-amber-900">
                             <span className="font-bold">Vendor Report:</span> "{review.flagReason}"
                        </div>
                    </div>
                 )}
                  {review.status === ReviewStatus.SUPPRESSED && (
                    <div className="mt-3 bg-slate-100 border border-slate-200 rounded-lg p-3 flex items-start gap-3">
                        <EyeOff className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" />
                        <div className="text-xs text-slate-600">
                             <span className="font-bold">Suppressed:</span> Hidden from public view.
                        </div>
                    </div>
                 )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Detail Modal */}
      {selectedReviewId && (
        <ReviewDetail 
            review={reviews.find(r => r.id === selectedReviewId)!} 
            allReviews={reviews}
            onClose={() => setSelectedReviewId(null)}
            onUpdateStatus={handleUpdateStatus}
            onSearchUser={handleUserSearch}
        />
      )}
    </div>
  );
};

const FilterButton: React.FC<{ 
  active: boolean; 
  onClick: () => void; 
  label: string; 
  count: number;
  alert?: boolean;
  icon?: React.ReactNode;
}> = ({ active, onClick, label, count, alert, icon }) => (
  <button
    onClick={onClick}
    className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all whitespace-nowrap ${
      active 
        ? 'bg-slate-900 text-white shadow-lg' 
        : 'bg-white text-slate-600 hover:bg-slate-50 border border-slate-200'
    }`}
  >
    {icon}
    {label}
    <span className={`ml-1 text-xs px-1.5 py-0.5 rounded-full ${
        active 
            ? 'bg-white/20 text-white' 
            : alert ? 'bg-amber-100 text-amber-800' : 'bg-slate-100 text-slate-600'
    }`}>
      {count}
    </span>
  </button>
);

export default ReviewList;
