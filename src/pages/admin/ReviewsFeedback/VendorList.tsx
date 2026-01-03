
import React, { useState, useMemo } from 'react';
// import { MOCK_VENDORS } from '../constants';
import { Review, Vendor, ReviewStatus } from '../../../Type/ReviewTypes';
import { 
  ShieldCheck, ShieldAlert, BarChart3, Users, ChevronRight, ArrowLeft, Star, 
  MapPin, Calendar, Search, ChevronDown, ChevronUp, X, ExternalLink,
  ArrowDownWideNarrow, ArrowUpNarrowWide, BarChart2, TrendingUp, Clock,
  Layers,
  Map as MapIcon
} from 'lucide-react';

interface VendorListProps {
    reviews: Review[];
}

// Helper component for destination summary card
const DestinationGroupItem: React.FC<{ 
    name: string; 
    group: { trekIds: Set<string>; reviews: Review[] };
    onClick: () => void;
}> = ({ name, group, onClick }) => {
    const flaggedCount = group.reviews.filter(r => 
        r.status === ReviewStatus.ADMIN_FLAGGED || 
        r.status === ReviewStatus.VENDOR_FLAGGED
    ).length;

    const avgRating = useMemo(() => {
        if (group.reviews.length === 0) return "0.0";
        const total = group.reviews.reduce((acc, r) => acc + r.rating, 0);
        return (total / group.reviews.length).toFixed(1);
    }, [group.reviews]);
    
    const ratingNum = parseFloat(avgRating);

    return (
        <div 
            onClick={onClick}
            className="bg-white rounded-xl border border-slate-200 shadow-sm hover:shadow-md hover:border-indigo-200 transition cursor-pointer group flex flex-col justify-between p-5 h-full relative"
        >
            <div className="absolute top-4 right-4">
                <ExternalLink className="w-4 h-4 text-slate-300 group-hover:text-indigo-400 shrink-0" />
            </div>
            
            <div className="mb-4">
                <h4 className="font-bold text-slate-800 text-lg group-hover:text-indigo-600 transition truncate pr-6" title={name}>{name}</h4>
                <div className="flex items-center gap-1.5 mt-1">
                    <Layers className="w-3 h-3 text-slate-400" />
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-tight">{group.trekIds.size} Unique Batches</span>
                </div>
            </div>

            <div className="flex items-center gap-4 mb-4">
                <span className="text-4xl font-bold text-slate-800 leading-none">{avgRating}</span>
                <div className="flex flex-col">
                    <div className="flex text-yellow-400 mb-0.5">
                        {[...Array(5)].map((_, i) => (
                            <Star key={i} className={`w-3.5 h-3.5 ${i < Math.round(ratingNum) ? 'fill-current' : 'text-slate-200'}`} />
                        ))}
                    </div>
                    <span className="text-[10px] text-slate-400 font-bold uppercase tracking-tight">Average Rating</span>
                </div>
            </div>

            <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                 <div className="text-sm text-slate-500">
                    <span className="font-bold text-slate-700">{group.reviews.length}</span> total reviews
                 </div>
                 {flaggedCount > 0 && (
                    <span className="text-[10px] font-bold text-orange-700 bg-orange-100 border border-orange-200 px-2 py-0.5 rounded uppercase">
                        {flaggedCount} Flagged
                    </span>
                )}
            </div>
            
            <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden mt-4">
                <div 
                    className={`h-full rounded-full transition-all duration-500 ${ratingNum >= 4.5 ? 'bg-emerald-500' : ratingNum >= 3.5 ? 'bg-emerald-400' : ratingNum >= 2.5 ? 'bg-amber-500' : 'bg-red-500'}`} 
                    style={{ width: `${(ratingNum / 5) * 100}%` }}
                />
            </div>
        </div>
    );
};

// Modal Component for viewing Reviews
const DestinationModal: React.FC<{
    name: string;
    reviews: Review[];
    onClose: () => void;
}> = ({ name, reviews, onClose }) => {
    const [searchQuery, setSearchQuery] = useState('');

    const filteredReviews = useMemo(() => {
        if (!searchQuery.trim()) return reviews;
        const lowerQuery = searchQuery.toLowerCase();
        return reviews.filter(r => 
            r.user.name.toLowerCase().includes(lowerQuery) || 
            r.userId.toLowerCase().includes(lowerQuery)
        );
    }, [reviews, searchQuery]);

    const avgRating = reviews.length > 0
        ? (reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length).toFixed(1)
        : "0.0";

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
            <div className="bg-white w-full max-w-4xl rounded-2xl shadow-2xl flex flex-col max-h-[85vh] animate-in zoom-in-95 duration-200">
                <div className="p-5 border-b border-slate-200 flex flex-col sm:flex-row justify-between items-start sm:items-center bg-slate-50 rounded-t-2xl gap-4">
                    <div>
                         <div className="flex items-center gap-3">
                            <h3 className="text-xl font-bold text-slate-900">{name}</h3>
                            <div className="flex items-center gap-1 bg-white px-2 py-0.5 rounded border border-slate-200 shadow-sm">
                                <Star className="w-3.5 h-3.5 text-yellow-500 fill-yellow-500" />
                                <span className="text-sm font-bold text-slate-800">{avgRating}</span>
                            </div>
                         </div>
                         <p className="text-sm text-slate-500 mt-1">Showing all reviews for this destination</p>
                    </div>
                    <div className="flex items-center gap-3 w-full sm:w-auto">
                        <div className="relative flex-1 sm:w-64">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                            <input 
                                type="text" 
                                placeholder="Search User ID or Name" 
                                className="w-full pl-9 pr-4 py-2 rounded-lg border border-slate-200 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 shadow-sm"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                autoFocus
                            />
                        </div>
                        <button onClick={onClose} className="p-2 hover:bg-slate-200 rounded-full transition shrink-0">
                            <X className="w-5 h-5 text-slate-500" />
                        </button>
                    </div>
                </div>
                <div className="overflow-y-auto p-6 bg-slate-50/50 rounded-b-2xl">
                     <div className="space-y-4">
                        {filteredReviews.length === 0 ? (
                            <div className="text-center py-10 text-slate-400">
                                No reviews found matching "{searchQuery}"
                            </div>
                        ) : (
                            filteredReviews.map(review => {
                                 const isFlagged = review.status === ReviewStatus.ADMIN_FLAGGED || review.status === ReviewStatus.VENDOR_FLAGGED;
                                 return (
                                    <div key={review.id} className={`p-5 rounded-xl border shadow-sm transition ${isFlagged ? 'bg-orange-50 border-orange-200' : 'bg-white border-slate-200'}`}>
                                        <div className="flex flex-col sm:flex-row gap-4 justify-between mb-3">
                                            <div className="flex items-center gap-3">
                                                <div className="flex text-yellow-400">
                                                    {[...Array(5)].map((_, i) => (
                                                        <Star key={i} className={`w-4 h-4 ${i < review.rating ? 'fill-current' : 'text-slate-200'}`} />
                                                    ))}
                                                </div>
                                                <span className="text-sm font-bold text-slate-700">{review.rating}.0</span>
                                                <span className="text-xs text-slate-300">|</span>
                                                <div className="flex items-baseline gap-1">
                                                    <span className="text-sm font-medium text-slate-900">{review.user.name}</span>
                                                    <span className="text-xs text-slate-400 font-mono">({review.userId})</span>
                                                </div>
                                                {isFlagged && (
                                                    <span className="ml-2 text-[10px] font-bold uppercase tracking-wide text-orange-700 bg-orange-100 border border-orange-200 px-1.5 py-0.5 rounded">
                                                        {review.status === ReviewStatus.VENDOR_FLAGGED ? 'Vendor Flagged' : 'Flagged'}
                                                    </span>
                                                )}
                                            </div>
                                            <div className="flex items-center gap-3 text-xs font-mono text-slate-400">
                                                <span className="bg-slate-100 px-1.5 py-0.5 rounded border border-slate-200 font-bold text-[10px]">{review.trekId}</span>
                                                <span>{review.bookingId}</span>
                                                <span>{new Date(review.createdAt).toLocaleString()}</span>
                                            </div>
                                        </div>
                                        <p className="text-slate-600 text-sm leading-relaxed">"{review.content}"</p>
                                        {isFlagged && review.flagReason && (
                                            <div className="mt-3 text-xs text-orange-800 bg-orange-100/50 p-2.5 rounded border border-orange-100 inline-block">
                                                <span className="font-bold">Flag Reason:</span> {review.flagReason}
                                            </div>
                                        )}
                                    </div>
                                 )
                            })
                        )}
                     </div>
                </div>
            </div>
        </div>
    )
};

const VendorList: React.FC<VendorListProps> = ({ reviews }) => {
  const [selectedVendorId, setSelectedVendorId] = useState<string | null>(null);
  const [selectedDestination, setSelectedDestination] = useState<{ name: string; reviews: Review[] } | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [detailSearchTerm, setDetailSearchTerm] = useState('');
  
  const [destSort, setDestSort] = useState<'HIGH_TO_LOW' | 'LOW_TO_HIGH' | 'MOST_REVIEWED' | 'LATEST'>('HIGH_TO_LOW');

  // Calculate dynamic metrics for all vendors based on actual reviews
  const vendorMetrics = useMemo(() => {
    const metrics: Record<string, { count: number; uniqueTreks: Set<string> }> = {};
    reviews.forEach(r => {
        if (!metrics[r.vendorId]) {
            metrics[r.vendorId] = { count: 0, uniqueTreks: new Set() };
        }
        metrics[r.vendorId].count++;
        metrics[r.vendorId].uniqueTreks.add(r.trekId);
    });
    return metrics;
  }, [reviews]);
  const vendors = useMemo(() => {
    const map = new Map<string, {
        id: string;
        name: string;
        totalReviews: number;
        avgRating: number;
    }>();

    reviews.forEach(r => {
        if (!map.has(r.vendorId)) {
        map.set(r.vendorId, {
            id: r.vendorId,
            name: r.vendorName,
            totalReviews: 0,
            avgRating: 0
        });
        }

        const v = map.get(r.vendorId)!;
        v.totalReviews += 1;
        v.avgRating += r.rating;
    });

    return Array.from(map.values()).map(v => ({
        ...v,
        avgRating: Number((v.avgRating / v.totalReviews).toFixed(1))
    }));
    }, [reviews]);

  const selectedVendor = useMemo(() => 
    vendors.find(v => v.id === selectedVendorId),
    [vendors, selectedVendorId]);


//   const filteredVendors = useMemo(() => {
//     if (!searchTerm.trim()) return MOCK_VENDORS;
//     const lowerTerm = searchTerm.toLowerCase();
//     const matchingReviews = reviews.filter(r => 
//         r.userId.toLowerCase().includes(lowerTerm) ||
//         r.user.name.toLowerCase().includes(lowerTerm) ||
//         r.bookingId.toLowerCase().includes(lowerTerm)
//     );
//     const vendorIdsFromReviews = new Set(matchingReviews.map(r => r.vendorId));
//     return MOCK_VENDORS.filter(v => 
//         v.name.toLowerCase().includes(lowerTerm) || 
//         v.id.toLowerCase().includes(lowerTerm) ||
//         vendorIdsFromReviews.has(v.id)
//     );
//   }, [searchTerm, reviews]);
     
   const filteredVendors = useMemo(() => {
    if (!searchTerm.trim()) return vendors;

    const lowerTerm = searchTerm.toLowerCase();

    const matchingReviews = reviews.filter(r =>
        r.userId.toLowerCase().includes(lowerTerm) ||
        r.user.name.toLowerCase().includes(lowerTerm) ||
        r.bookingId.toLowerCase().includes(lowerTerm)
    );

    const vendorIdsFromReviews = new Set(matchingReviews.map(r => r.vendorId));

    return vendors.filter(v =>
        v.name.toLowerCase().includes(lowerTerm) ||
        v.id.toLowerCase().includes(lowerTerm) ||
        vendorIdsFromReviews.has(v.id)
    );
    }, [searchTerm, reviews, vendors]);

  // Aggregate by Destination Name strictly for this vendor
  const destinationGroups = useMemo<Record<string, { trekIds: Set<string>; reviews: Review[] }>>(() => {
    if (!selectedVendorId) return {};
    let vendorReviews = reviews.filter(r => r.vendorId === selectedVendorId);
    
    if (detailSearchTerm.trim()) {
        const lowerTerm = detailSearchTerm.toLowerCase();
        vendorReviews = vendorReviews.filter(r => 
            r.content.toLowerCase().includes(lowerTerm) ||
            r.userId.toLowerCase().includes(lowerTerm) ||
            r.user.name.toLowerCase().includes(lowerTerm) ||
            r.bookingId.toLowerCase().includes(lowerTerm)
        );
    }
    
    const groups: Record<string, { trekIds: Set<string>; reviews: Review[] }> = {};
    vendorReviews.forEach(r => {
        if (!groups[r.trekName]) {
            groups[r.trekName] = { trekIds: new Set(), reviews: [] };
        }
        groups[r.trekName].trekIds.add(r.trekId);
        groups[r.trekName].reviews.push(r);
    });
    return groups;
  }, [reviews, selectedVendorId, detailSearchTerm]);

  const sortedDestinationGroups = useMemo(() => {
    const entries = Object.entries(destinationGroups) as [string, { trekIds: Set<string>; reviews: Review[] }][];
    const groupsArray = entries.map(([name, group]) => {
        const totalRating = group.reviews.reduce((acc, r) => acc + r.rating, 0);
        const avg = group.reviews.length > 0 ? totalRating / group.reviews.length : 0;
        const latestDate = group.reviews.reduce((max, r) => Math.max(max, new Date(r.createdAt).getTime()), 0);
        return { name, group, avgRating: avg, count: group.reviews.length, latestDate };
    });
    return groupsArray.sort((a, b) => {
        if (destSort === 'HIGH_TO_LOW') return b.avgRating - a.avgRating;
        if (destSort === 'LOW_TO_HIGH') return a.avgRating - b.avgRating;
        if (destSort === 'MOST_REVIEWED') return b.count - a.count;
        if (destSort === 'LATEST') return b.latestDate - a.latestDate;
        return 0;
    });
  }, [destinationGroups, destSort]);

  if (selectedVendorId && selectedVendor) {
      const metrics = vendorMetrics[selectedVendorId] || { count: 0, uniqueTreks: new Set() };
      return (
          <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
              <button onClick={() => { setSelectedVendorId(null); setDetailSearchTerm(''); }} className="flex items-center gap-2 text-slate-500 hover:text-indigo-600 transition group">
                  <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition" />
                  Back to Directory
              </button>

              {/* Vendor Detail Header */}
              <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                    <div>
                        <div className="flex items-center gap-3">
                            <h2 className="text-2xl font-bold text-slate-900">{selectedVendor.name}</h2>
                        </div>
                        <p className="text-sm font-mono text-slate-400 mt-1">Vendor ID: {selectedVendor.id}</p>
                    </div>
                    <div className="flex gap-8 text-center">
                        <div>
                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Credibility</p>
                            <p className="text-2xl font-bold text-slate-800 flex items-baseline justify-center gap-1">
                                {selectedVendor.avgRating}

                                <span className="text-sm text-slate-400 font-normal">/ 5</span>
                            </p>
                        </div>
                        <div>
                             <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Total Reviews</p>
                             <p className="text-2xl font-bold text-slate-800">{metrics.count}</p>
                        </div>
                        <div>
                             <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Treks Completed</p>
                             <p className="text-2xl font-bold text-slate-800">{metrics.uniqueTreks.size}</p>
                        </div>
                    </div>
                </div>
              </div>

              {/* Destination-wise Reviews Section */}
              <div className="space-y-4">
                  <div className="flex flex-col gap-4 border-b border-slate-200 pb-4">
                      <div className="flex flex-col md:flex-row justify-between items-end gap-4">
                          <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                            <MapPin className="w-5 h-5 text-indigo-500" />
                            Reviews by Trek Destination
                          </h3>
                          <div className="flex items-center gap-3">
                            <div className="flex items-center gap-1.5">
                                <button onClick={() => setDestSort('HIGH_TO_LOW')} className={`p-1.5 rounded-lg border transition ${destSort === 'HIGH_TO_LOW' ? 'bg-indigo-50 border-indigo-200 text-indigo-600 shadow-sm' : 'bg-white border-slate-200 text-slate-400 hover:text-slate-600'}`}>
                                    <ArrowDownWideNarrow className="w-4 h-4" />
                                </button>
                                <button onClick={() => setDestSort('LOW_TO_HIGH')} className={`p-1.5 rounded-lg border transition ${destSort === 'LOW_TO_HIGH' ? 'bg-indigo-50 border-indigo-200 text-indigo-600 shadow-sm' : 'bg-white border-slate-200 text-slate-400 hover:text-slate-600'}`}>
                                    <ArrowUpNarrowWide className="w-4 h-4" />
                                </button>
                                <button onClick={() => setDestSort('MOST_REVIEWED')} className={`p-1.5 rounded-lg border transition ${destSort === 'MOST_REVIEWED' ? 'bg-indigo-50 border-indigo-200 text-indigo-600 shadow-sm' : 'bg-white border-slate-200 text-slate-400 hover:text-slate-600'}`}>
                                    <BarChart2 className="w-4 h-4" />
                                </button>
                                <button onClick={() => setDestSort('LATEST')} className={`p-1.5 rounded-lg border transition ${destSort === 'LATEST' ? 'bg-indigo-50 border-indigo-200 text-indigo-600 shadow-sm' : 'bg-white border-slate-200 text-slate-400 hover:text-slate-600'}`}>
                                    <Clock className="w-4 h-4" />
                                </button>
                            </div>
                        </div>
                      </div>
                      
                      <div className="relative w-full">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                        <input 
                            type="text" 
                            placeholder="Search destination reviews..." 
                            className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 shadow-sm transition-all"
                            value={detailSearchTerm}
                            onChange={(e) => setDetailSearchTerm(e.target.value)}
                        />
                     </div>
                  </div>
                  
                  {sortedDestinationGroups.length === 0 ? (
                      <div className="text-center py-12 text-slate-400 bg-white rounded-xl border border-slate-200 border-dashed">
                          {detailSearchTerm ? 'No destinations match your search.' : 'No destination data found for this vendor.'}
                      </div>
                  ) : (
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 pb-6">
                          {sortedDestinationGroups.map((entry) => (
                              <DestinationGroupItem 
                                key={entry.name} 
                                name={entry.name} 
                                group={entry.group} 
                                onClick={() => setSelectedDestination({ name: entry.name, reviews: entry.group.reviews })}
                              />
                          ))}
                      </div>
                  )}
              </div>

              {selectedDestination && (
                  <DestinationModal 
                      name={selectedDestination.name}
                      reviews={selectedDestination.reviews}
                      onClose={() => setSelectedDestination(null)}
                  />
              )}
          </div>
      );
  }

  // Directory View (Default)
  return (
    <div className="space-y-6">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
             <h2 className="text-2xl font-bold text-slate-800">Vendor Directory</h2>
             <div className="relative w-full md:w-96">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input 
                    type="text" 
                    placeholder="Search by Vendor, User ID, Name..." 
                    className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 shadow-sm transition-all"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />
             </div>
        </div>
        
        {filteredVendors.length === 0 ? (
            <div className="text-center py-20 bg-white rounded-xl border border-slate-200 border-dashed">
                <p className="text-slate-500">No vendors found matching your search.</p>
            </div>
        ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredVendors.map(vendor => {
                    const metrics = vendorMetrics[vendor.id] || { count: 0, uniqueTreks: new Set() };
                    return (
                        <div 
                            key={vendor.id} 
                            className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 flex flex-col relative overflow-hidden group hover:border-indigo-300 transition cursor-pointer"
                            onClick={() => setSelectedVendorId(vendor.id)}
                        >
                            <div className="flex justify-between items-start mb-4">
                                <div>
                                    <h3 className="text-lg font-bold text-slate-900 group-hover:text-indigo-600 transition">{vendor.name}</h3>
                                    <p className="text-xs font-mono text-slate-400">ID: {vendor.id}</p>
                                </div>
                            </div>
                            <div className="space-y-4">
                                {/* 
                                    <div className="flex justify-between text-xs font-bold uppercase tracking-tight mb-1">
                                        <span className="text-slate-400">Credibility Score</span>
                                        <span className="text-slate-800 flex items-center gap-1">
                                            <Star className="w-3.5 h-3.5 fill-slate-800 text-slate-800" />
                                            {vendor.credibilityScore}
                                        </span>
                                    </div>
                                    <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                                        <div 
                                            className={`h-full rounded-full ${vendor.credibilityScore > 4 ? 'bg-emerald-500' : vendor.credibilityScore > 2.5 ? 'bg-amber-500' : 'bg-red-500'}`} 
                                            style={{ width: `${(vendor.credibilityScore / 5) * 100}%` }}
                                        />
                                    </div>
                                 */}
                                <div>
                                    <div className="flex justify-between text-xs font-bold uppercase tracking-tight mb-1">
                                        <span className="text-slate-400">Avg Rating</span>
                                        <span className="text-slate-800 flex items-center gap-1">
                                        <Star className="w-3.5 h-3.5 fill-yellow-400 text-yellow-400" />
                                        {vendor.avgRating}
                                        </span>
                                    </div>
                                    <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                                        <div
                                        className={`h-full rounded-full ${
                                            vendor.avgRating >= 4 ? 'bg-emerald-500'
                                            : vendor.avgRating >= 3 ? 'bg-amber-500'
                                            : 'bg-red-500'
                                        }`}
                                        style={{ width: `${(vendor.avgRating / 5) * 100}%` }}
                                        />
                                    </div>
                                    </div>

                                                                    <div className="pt-2 border-t border-slate-100 grid grid-cols-2 gap-4">
                                    <div>
                                        <div className="flex items-center gap-2 text-slate-400 mb-1">
                                            <Users className="w-3.5 h-3.5" />
                                            <span className="text-[10px] font-bold uppercase tracking-tight">Reviews</span>
                                        </div>
                                        <p className="font-mono font-bold text-xl text-slate-800">{metrics.count}</p>
                                    </div>
                                    <div>
                                        <div className="flex items-center gap-2 text-slate-400 mb-1">
                                            <MapIcon className="w-3.5 h-3.5" />
                                            <span className="text-[10px] font-bold uppercase tracking-tight">Treks</span>
                                        </div>
                                        <p className="font-mono font-bold text-xl text-slate-800">{metrics.uniqueTreks.size}</p>
                                    </div>
                                </div>
                                <button className="w-full mt-2 flex items-center justify-center gap-2 text-sm font-medium text-indigo-600 bg-indigo-50 py-2.5 rounded-xl group-hover:bg-indigo-600 group-hover:text-white transition shadow-sm">
                                    View Reviews <ChevronRight className="w-4 h-4" />
                                </button>
                            </div>
                        </div>
                    );
                })}
            </div>
        )}
    </div>
  );
};

export default VendorList;
