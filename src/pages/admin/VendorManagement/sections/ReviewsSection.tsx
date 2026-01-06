
import React, { useState, useMemo } from 'react';
import { Vendor, ReviewSummary } from  '../../../../Type/vendorManagementTypes';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card';
import { StarIcon, SearchIcon, EyeIcon, ListIcon, ArrowUpIcon, ArrowDownIcon } from '../icons';

interface ReviewsSectionProps {
    vendor: Vendor;
}

export const ReviewsSection: React.FC<ReviewsSectionProps> = ({ vendor }) => {
    const [searchTerm, setSearchTerm] = useState('');
    const [ratingCategory, setRatingCategory] = useState<'All' | 'Excellent' | 'Good' | 'Average' | 'Poor'>('All');
    const [sortBy, setSortBy] = useState<'high' | 'low' | 'most'>('high');

    const summaries = vendor.reviewSummaries || [];

    const filteredSummaries = useMemo(() => {
        return summaries
            .filter(s => {
                const matchesSearch = s.destination.toLowerCase().includes(searchTerm.toLowerCase());
                const rating = s.averageRating;
                if (ratingCategory === 'All') return matchesSearch;
                if (ratingCategory === 'Excellent') return matchesSearch && rating >= 4.5;
                if (ratingCategory === 'Good') return matchesSearch && rating >= 3.75 && rating < 4.5;
                if (ratingCategory === 'Average') return matchesSearch && rating >= 2.25 && rating < 3.75;
                if (ratingCategory === 'Poor') return matchesSearch && rating < 2.25;
                return matchesSearch;
            })
            .sort((a, b) => {
                if (sortBy === 'high') return b.averageRating - a.averageRating;
                if (sortBy === 'low') return a.averageRating - b.averageRating;
                if (sortBy === 'most') return b.totalReviews - a.totalReviews;
                return 0;
            });
    }, [summaries, searchTerm, ratingCategory, sortBy]);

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
                        <p className="text-3xl font-black text-slate-900">{summaries.length}</p>
                    </CardContent>
                </Card>
                <Card className="bg-white border-l-4 border-l-teal-600">
                    <CardContent className="p-6">
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Total Reviews</p>
                        <p className="text-3xl font-black text-slate-900">{summaries.reduce((acc, curr) => acc + curr.totalReviews, 0).toLocaleString()}</p>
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
                </div>
            </Card>

            {/* Grid of Destination Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredSummaries.map((summary, idx) => (
                    <Card key={idx} className="group hover:border-indigo-300 transition-all cursor-pointer bg-white">
                        <CardContent className="p-6 relative">
                            <button 
                                onClick={() => console.log('Ideal behavior: Navigating to Reviews detail page for', summary.destination)}
                                className="absolute top-6 right-6 p-2 text-slate-300 group-hover:text-indigo-600 group-hover:bg-indigo-50 rounded-lg transition-all"
                            >
                                <EyeIcon className="h-5 w-5" />
                            </button>
                            
                            <div className="space-y-1">
                                <h4 className="text-xl font-black text-slate-800 tracking-tight">{summary.destination}</h4>
                                <div className="flex items-center gap-1.5 text-[10px] font-black text-slate-400 uppercase tracking-widest">
                                    <ListIcon className="h-3.5 w-3.5" /> {summary.uniqueBatches} Unique Batches
                                </div>
                            </div>

                            <div className="mt-6 flex items-end gap-3">
                                <span className="text-5xl font-black text-slate-900 leading-none">{summary.averageRating.toFixed(1)}</span>
                                <div className="space-y-1 pb-1">
                                    {renderStars(summary.averageRating)}
                                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Average Rating</p>
                                </div>
                            </div>

                            <div className="mt-8 space-y-4">
                                <div className="flex justify-between items-center text-xs font-black text-slate-500">
                                    <span>{summary.totalReviews} total reviews</span>
                                </div>
                                <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                                    <div 
                                        className={`h-full transition-all duration-1000 ${getProgressColor(summary.averageRating)}`}
                                        style={{ width: `${(summary.averageRating / 5) * 100}%` }}
                                    />
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                ))}
            </div>

            {filteredSummaries.length === 0 && (
                <div className="py-20 text-center">
                    <p className="text-xs font-black text-slate-300 uppercase tracking-widest">No matching reviews found in your destination hub</p>
                </div>
            )}
        </div>
    );
};
