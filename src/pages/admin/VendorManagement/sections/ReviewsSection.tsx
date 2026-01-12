
import React, { useState, useMemo, useEffect } from 'react';
import { Vendor, ReviewSummary, RatingSummary } from  '../../../../Type/vendorManagementTypes';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card';
import { StarIcon, SearchIcon, EyeIcon, ListIcon, ArrowUpIcon, ArrowDownIcon } from '../icons';
import { apiVendorManagement } from '../../../../lib/vendorManaService';

interface ReviewsSectionProps {
    userId: string;
    vendor: Vendor;
}
const mapRatingCategory = ( category: 'All' | 'Excellent' | 'Good' | 'Average' | 'Poor') => {
  switch (category) {
    case 'Excellent':
      return 'excellent';
    case 'Good':
      return 'good';
    case 'Average':
      return 'average';
    case 'Poor':
      return 'poor';
    default:
      return undefined;
  }
};

const mapSort = (sort: 'high' | 'low' | 'most') => {
  if (sort === 'most') return 'mostReviews';
  return sort;
};

export const ReviewsSection: React.FC<ReviewsSectionProps> = ({userId}) => {
    const [searchTerm, setSearchTerm] = useState('');
    const [ratingCategory, setRatingCategory] = useState<'All' | 'Excellent' | 'Good' | 'Average' | 'Poor'>('All');
    const [sortBy, setSortBy] = useState<'high' | 'low' | 'most'>('high');

    const [dashboard, setDashboard]=useState({totalDestinations: 0, totalReviews: 0, goodReviews: 0, badReviews:0});

    const [ratings, setRatings] = useState<RatingSummary[]>([]);
    const [showClearButton, setShowClearButton] = useState(false);

    useEffect(() => {
      if (userId) {fetchReviewList();}
    }, [userId, searchTerm, ratingCategory, sortBy]);

    useEffect(() => {
      const isFilterActive = searchTerm !== '' || ratingCategory !== 'All' || sortBy !== 'high';
      setShowClearButton(isFilterActive);
    }, [searchTerm, ratingCategory, sortBy]);

    const [debouncedSearch, setDebouncedSearch] = useState(searchTerm);
    useEffect(() => {
        const timer = setTimeout(() => { setDebouncedSearch(searchTerm); }, 400);
        return () => clearTimeout(timer);
    }, [searchTerm]);

    const fetchReviewList = async () => {
        const queryParams: Record<string, any> = {
            vendorId: '1', page: 1, limit: 1000,
        };
        if (searchTerm) {
            queryParams.search = searchTerm;
        }
        if (ratingCategory !== 'All') {
            queryParams.ratingCategory = mapRatingCategory(ratingCategory);
        }
        if (sortBy) {
            queryParams.sort = mapSort(sortBy);
        }
        const response = await apiVendorManagement.reviewAnalytics(queryParams);
        if(response?.success){
            setRatings(response?.data?.ratingSummary);
            setDashboard(response?.data?.dashboard);
        };
    };

    const handleClearFilters = () => {
        setSearchTerm('');
        setRatingCategory('All');
        setSortBy('high');
    };

    const getProgressColor = (rating: number) => {
        if (rating >= 4.5) return 'bg-emerald-500';
        if (rating >= 3.75) return 'bg-amber-500';
        return 'bg-rose-500';
    };

    const renderStars = (rating: number) => {
        const fullStars = Math.floor(rating);
        return (
            <div className="flex items-center space-x-0.5">
                {[...Array(5)].map((_, i) => (
                    <StarIcon 
                        key={i} 
                        className={`h-4 w-4 ${i < fullStars ? 'text-amber-400 fill-current' : 'text-slate-200'}`} 
                    />
                ))}
            </div>
        );
    };

    return (
        <div className="space-y-8 pb-20">
            {/* Header Title */}
            <div>
                <h2 className="text-xl font-black text-slate-900 tracking-tight flex items-center gap-2">
                    <ListIcon className="h-6 w-6 text-indigo-600" />
                    Reviews by Trek Destination
                </h2>
                <p className="text-sm text-slate-500 font-medium">Customer feedback aggregated by destination</p>
            </div>

            {/* Summary Boxes */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Card className="bg-white border-l-4 border-l-indigo-600">
                    <CardContent className="p-6">
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Total Destinations</p>
                        <p className="text-3xl font-black text-slate-900">{ dashboard?.totalDestinations }</p>
                    </CardContent>
                </Card>
                <Card className="bg-white border-l-4 border-l-teal-600">
                    <CardContent className="p-6">
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Total Reviews</p>
                        <p className="text-3xl font-black text-slate-900">{ dashboard?.totalReviews }</p>
                    </CardContent>
                </Card>
            </div>

            {/* Filters Bar */}
            <Card className="p-5 bg-white border border-slate-200">
                <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 items-end">
                    <div className="relative">
                        <label className="block text-[10px] font-black text-slate-400 uppercase mb-1 ml-1">Search Destination</label>
                        <SearchIcon className="absolute left-3 bottom-3 h-4 w-4 text-slate-300" />
                        <input 
                            type="text" 
                            placeholder="e.g. Inca Trail..." 
                            value={searchTerm} 
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="pl-9 pr-4 py-2 w-full border border-slate-200 rounded-xl text-xs outline-none focus:ring-2 focus:ring-indigo-500" 
                        />
                    </div>
                    <div>
                        <label className="block text-[10px] font-black text-slate-400 uppercase mb-1 ml-1">Rating Category</label>
                        <select 
                            value={ratingCategory} 
                            onChange={(e) => setRatingCategory(e.target.value as any)}
                            className="px-4 py-2 w-full border border-slate-200 rounded-xl text-xs outline-none focus:ring-2 focus:ring-indigo-500 bg-white font-medium"
                        >
                            <option value="All">All Ratings</option>
                            <option value="Excellent">Excellent (4.5+)</option>
                            <option value="Good">Good (3.75 - 4.5)</option>
                            <option value="Average">Average (2.25 - 3.75)</option>
                            <option value="Poor">Poor (Below 2.25)</option>
                        </select>
                    </div>
                    <div>
                        <label className="block text-[10px] font-black text-slate-400 uppercase mb-1 ml-1">Sort By</label>
                        <div className="flex bg-slate-100 p-1 rounded-xl">
                            <button 
                                onClick={() => setSortBy('high')} 
                                className={`flex-1 flex items-center justify-center py-1.5 text-[10px] font-black rounded-lg transition-all ${sortBy === 'high' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500'}`}
                            >
                                <ArrowUpIcon className="h-3 w-3 mr-1" /> HIGH
                            </button>
                            <button 
                                onClick={() => setSortBy('low')} 
                                className={`flex-1 flex items-center justify-center py-1.5 text-[10px] font-black rounded-lg transition-all ${sortBy === 'low' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500'}`}
                            >
                                <ArrowDownIcon className="h-3 w-3 mr-1" /> LOW
                            </button>
                            <button 
                                onClick={() => setSortBy('most')} 
                                className={`flex-1 flex items-center justify-center py-1.5 text-[10px] font-black rounded-lg transition-all ${sortBy === 'most' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500'}`}
                            >
                                MOST REVIEWS
                            </button>
                        </div>
                    </div>
                    <button onClick={handleClearFilters} disabled={!showClearButton}
                        className={`flex items-center justify-center gap-2 px-4 py-2.5 border rounded-xl text-xs font-black uppercase tracking-widest transition-all ${
                            showClearButton ? 'border-slate-300 text-slate-600 hover:bg-slate-50 hover:border-slate-400 hover:text-slate-800 active:bg-slate-100' : 'border-slate-200 text-slate-300 cursor-not-allowed'
                        }`}
                    >Clear
                    </button>
                </div>
            </Card>

            {/* Grid of Destination Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {ratings.map((rating, idx) => (
                    <Card key={idx} className="group hover:border-indigo-300 transition-all cursor-pointer bg-white">
                        <CardContent className="p-6 relative">                            
                            <div className="space-y-1">
                                <h4 className="text-xl font-black text-slate-800 tracking-tight">{rating?.trekName}</h4>
                                <div className="flex items-center gap-1.5 text-[10px] font-black text-slate-400 uppercase tracking-widest">
                                    <ListIcon className="h-3.5 w-3.5" /> {rating?.totalBatches} Unique Batches
                                </div>
                            </div>

                            <div className="mt-6 flex items-end gap-3">
                                <span className="text-5xl font-black text-slate-900 leading-none">{rating.averageRating.toFixed(1)}</span>
                                <div className="space-y-1 pb-1">
                                    {renderStars(rating?.averageRating)}
                                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Average Rating</p>
                                </div>
                            </div>

                            <div className="mt-8 space-y-4">
                                <div className="flex justify-between items-center text-xs font-black text-slate-500">
                                    <span>{rating?.totalRatings} total reviews</span>
                                </div>
                                <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                                    <div 
                                        className={`h-full transition-all duration-1000 ${getProgressColor(rating.averageRating)}`}
                                        style={{ width: `${(rating?.averageRating / 5) * 100}%` }}
                                    />
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                ))}
            </div>

            {ratings.length === 0 && (
                <div className="py-20 text-center">
                    <p className="text-xs font-black text-slate-300 uppercase tracking-widest">No matching reviews found in your destination hub</p>
                </div>
            )}
        </div>
    );
};
