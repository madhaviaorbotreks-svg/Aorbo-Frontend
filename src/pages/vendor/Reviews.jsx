import React, { useState, useEffect, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { Search, Info } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import {
    Star,
    Flag,
    AlertTriangle,
    Eye,
    MessageSquare,
    TrendingUp,
    Users,
    ThumbsUp,
    ListOrdered,
    ChevronLeft,
    ChevronRight,
} from "lucide-react";
import { apiCall } from "@/lib/api";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { DashboardHeader } from "@/components/ui/dashboard-header";

const Reviews = () => {
    const [reviews, setReviews] = useState([]);
    const [analytics, setAnalytics] = useState(null);
    const [loading, setLoading] = useState(true);
    const [analyticsLoading, setAnalyticsLoading] = useState(true);
    const [selectedReview, setSelectedReview] = useState(null);
    const [isReviewDialogOpen, setIsReviewDialogOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState("");
    const [selectedService, setSelectedService] = useState("All Services");
    const [ratingFilter, setRatingFilter] = useState("All Ratings");
    const [sortOrder, setSortOrder] = useState("Newest First");
    const [treks, setTreks] = useState([]);
    const [currentPage, setCurrentPage] = useState(1);
    const [totalCount, setTotalCount] = useState(0);
    const [expandedReviews, setExpandedReviews] = useState(new Set());
    const [flaggedReviews, setFlaggedReviews] = useState(new Set());
    const [expandedPlaces, setExpandedPlaces] = useState(new Set());
    const [reportDialogOpen, setReportDialogOpen] = useState(false);
    const [reviewToReport, setReviewToReport] = useState(null);
    const [placesSortBy, setPlacesSortBy] = useState('rating');

    const reviewsPerPage = 10;

    // Mock data for demonstration (matching the images)
    const mockReviews = [
        {
            id: "REV-001",
            booking: { id: "BOOK-1234" },
            trek: { id: "PLACE-EBC", title: "Everest Base Camp Trek", name: "Everest Base Camp Trek" },
            customer: { name: "John D." },
            created_at: "2024-01-15",
            averageRating: 5,
            rating_value: 5,
            total_traveller: 2,
            content: "Absolutely incredible experience! The guide was knowledgeable and the views were breathtaking. Highly recommend this trek to anyone looking for adventure.",
            status: "approved",
            flagged: false,
            category_endorsements: { safety: true, organizer: true, planning: true, women_safety: false }
        },
        {
            id: "REV-002",
            booking: { id: "BOOK-1235" },
            trek: { id: "PLACE-ANN", title: "Annapurna Circuit Trek", name: "Annapurna Circuit Trek" },
            customer: { name: "Sarah M." },
            created_at: "2024-01-12",
            averageRating: 4,
            rating_value: 4,
            total_traveller: 1,
            content: "Great trek with stunning mountain views. The accommodation was good and food was delicious. Only minor issue was some delays in the schedule.",
            status: "approved",
            flagged: false,
            category_endorsements: { safety: true, organizer: true, planning: false, women_safety: false }
        },
        {
            id: "REV-003",
            booking: { id: "BOOK-1236" },
            trek: { id: "PLACE-LGT", title: "Langtang Valley Trek", name: "Langtang Valley Trek" },
            customer: { name: "Mike R." },
            created_at: "2024-01-10",
            averageRating: 2,
            rating_value: 2,
            total_traveller: 3,
            content: "The trek was okay but not as advertised. Guide seemed inexperienced and we faced several issues with logistics.",
            status: "approved",
            flagged: false,
            category_endorsements: { safety: false, organizer: false, planning: false, women_safety: false }
        },
        {
            id: "REV-004",
            booking: { id: "BOOK-1237" },
            trek: { id: "PLACE-EBC", title: "Everest Base Camp Trek", name: "Everest Base Camp Trek" },
            customer: { name: "Emma L." },
            created_at: "2024-01-08",
            averageRating: 5,
            rating_value: 5,
            total_traveller: 4,
            content: "Life-changing experience! Everything was perfectly organized. The team was professional and caring throughout the journey.",
            status: "approved",
            flagged: false,
            category_endorsements: { safety: true, organizer: true, planning: true, women_safety: true }
        },
        {
            id: "REV-005",
            booking: { id: "BOOK-1238" },
            trek: { id: "PLACE-MNL", title: "Manaslu Circuit Trek", name: "Manaslu Circuit Trek" },
            customer: { name: "David K." },
            created_at: "2024-01-05",
            averageRating: 4,
            rating_value: 4,
            total_traveller: 2,
            content: "Excellent trek through remote areas. Loved the cultural interactions and pristine nature. Would definitely book again.",
            status: "approved",
            flagged: false,
            category_endorsements: { safety: true, organizer: false, planning: true, women_safety: false }
        },
        {
            id: "REV-006",
            booking: { id: "BOOK-1239" },
            trek: { id: "PLACE-ANN", title: "Annapurna Circuit Trek", name: "Annapurna Circuit Trek" },
            customer: { name: "Lisa P." },
            created_at: "2024-01-03",
            averageRating: 3,
            rating_value: 3,
            total_traveller: 1,
            content: "Average experience. The trek itself was beautiful but service could be improved. Food quality was inconsistent.",
            status: "approved",
            flagged: false,
            category_endorsements: { safety: false, organizer: false, planning: false, women_safety: false }
        },
        {
            id: "REV-007",
            booking: { id: "BOOK-1240" },
            trek: { id: "PLACE-EBC", title: "Everest Base Camp Trek", name: "Everest Base Camp Trek" },
            customer: { name: "Olivia H." },
            created_at: "2024-01-20",
            averageRating: 4,
            rating_value: 4,
            total_traveller: 2,
            content: "Great trip overall, some minor delays but the guide handled it well.",
            status: "approved",
            flagged: false,
            category_endorsements: { safety: true, organizer: false, planning: true, women_safety: true }
        },
        {
            id: "REV-008",
            booking: { id: "BOOK-1241" },
            trek: { id: "PLACE-EBC", title: "Everest Base Camp Trek", name: "Everest Base Camp Trek" },
            customer: { name: "Liam S." },
            created_at: "2024-02-02",
            averageRating: 4,
            rating_value: 4,
            total_traveller: 1,
            content: "Amazing scenery and supportive team. Food could be better.",
            status: "approved",
            flagged: false,
            category_endorsements: { safety: true, organizer: true, planning: false, women_safety: false }
        },
        {
            id: "REV-009",
            booking: { id: "BOOK-1242" },
            trek: { id: "PLACE-EBC", title: "Everest Base Camp Trek", name: "Everest Base Camp Trek" },
            customer: { name: "Sophia K." },
            created_at: "2024-02-10",
            averageRating: 3,
            rating_value: 3,
            total_traveller: 3,
            content: "Good experience but some logistics could improve.",
            status: "approved",
            flagged: false,
            category_endorsements: { safety: false, organizer: true, planning: false, women_safety: true }
        }
    ];


    // Precompute place-level aggregations
    const placeStats = useMemo(() => {
        const map = {};

        // Process actual reviews from API
        for (const r of reviews) {
            const pid = r.trek?.id || r.trek?.title || r.trek?.name || "Unknown";
            if (!map[pid]) {
                map[pid] = { 
                    count: 0, 
                    sum: 0, 
                    avg: 0, 
                    totalTravelers: 0,
                    endorsements: { 
                        safety: 0, 
                        organizer: 0, 
                        planning: 0, 
                        women_safety: 0 
                    },
                    name: r.trek?.title || r.trek?.name || pid
                };
            }
            map[pid].count += 1;
            map[pid].sum += parseFloat(r.rating_value) || 0;
            map[pid].totalTravelers += parseInt(r.total_traveller) || 1;
            
            // Use actual endorsements if available, otherwise mock based on rating
            if (r.category_endorsements) {
                if (r.category_endorsements.safety) map[pid].endorsements.safety += 1;
                if (r.category_endorsements.organizer) map[pid].endorsements.organizer += 1;
                if (r.category_endorsements.planning) map[pid].endorsements.planning += 1;
                if (r.category_endorsements.women_safety) map[pid].endorsements.women_safety += 1;
            } else {
                const rating = parseFloat(r.rating_value) || 0;
                if (rating >= 4) {
                    map[pid].endorsements.safety += 1;
                    map[pid].endorsements.organizer += 1;
                    map[pid].endorsements.planning += 1;
                } else if (rating >= 3) {
                    map[pid].endorsements.safety += 1;
                    map[pid].endorsements.organizer += 1;
                } else {
                    map[pid].endorsements.safety += 1;
                }
            }
        }

        for (const pid of Object.keys(map)) {
            const s = map[pid];
            s.avg = s.count ? s.sum / s.count : 0;
        }

        return map;
    }, [reviews]);

    // Sort places based on selected criteria
    const sortedPlaces = useMemo(() => {
        const entries = Object.entries(placeStats);
        
        switch (placesSortBy) {
            case 'rating':
                return entries.sort(([, a], [, b]) => b.avg - a.avg);
            case 'travelers':
                return entries.sort(([, a], [, b]) => (b.totalTravelers || b.count) - (a.totalTravelers || a.count));
            case 'reviews':
                return entries.sort(([, a], [, b]) => b.count - a.count);
            default:
                return entries.sort(([, a], [, b]) => b.avg - a.avg);
        }
    }, [placeStats, placesSortBy]);

    // Fetch reviews (dynamic table data)
    const fetchReviews = async (
        page = 1,
        search = "",
        status = "all",
        trekId = "all"
    ) => {
        try {
            setLoading(true);
            const params = {
                ...(search && search.trim() && { search }),
                ...(status !== "all" && { status }),
                ...(trekId !== "all" && { trekId }),
            };
            const queryString = new URLSearchParams(params).toString();
            const response = await apiCall(`/api/vendor/reviews/ratings/unlimited${queryString ? `?${queryString}` : ""}`);

            if (response && response.success) {
                // Map the new review layout to what the frontend expects
                setReviews(response.data || []);
                setTotalCount(response.totalCount || response.data?.length || 0);
            }
        } catch (error) {
            console.error("Error fetching vendor ratings:", error);
        } finally {
            setLoading(false);
        }
    };

    // Fetch analytics
    const fetchAnalytics = async () => {
        try {
            setAnalyticsLoading(true);
            const response = await apiCall("/api/vendor/reviews/analytics");

            if (response && response.success && response.data) {
                setAnalytics(response.data);
            }
        } catch (error) {
            console.error("Error fetching analytics:", error);
        } finally {
            setAnalyticsLoading(false);
        }
    };

    // Fetch treks for filter
    const fetchTreks = async () => {
        try {
            const response = await apiCall("/api/vendor/treks");
            if (response && response.success) {
                setTreks(response.treks || []);
            }
        } catch (error) {
            console.error("Error fetching treks:", error);
        }
    };

    // Update review status
    const updateReviewStatus = async (reviewId, newStatus) => {
        try {
            const response = await apiCall(`/api/vendor/reviews/${reviewId}/status`, {
                method: "PATCH",
                body: JSON.stringify({ status: newStatus }),
            });
            if (response && response.success) {
                // Refresh reviews
                fetchReviews(currentPage, searchTerm, statusFilter, trekFilter);
                // Refresh analytics
                fetchAnalytics();
            }
        } catch (error) {
            console.error("Error updating review status:", error);
        }
    };


    // Handle search and filters
    const handleSearch = () => {
        setCurrentPage(1);
    };

    const handleServiceFilterChange = (value) => {
        setSelectedService(value);
        setCurrentPage(1);
    };

    const handleRatingFilterChange = (value) => {
        setRatingFilter(value);
        setCurrentPage(1);
    };

    const handleSortOrderChange = (value) => {
        setSortOrder(value);
        setCurrentPage(1);
    };

    const handlePageChange = (newPage) => {
        setCurrentPage(newPage);
    };

    // View review details
    const viewReview = (review) => {
        setSelectedReview(review);
        setIsReviewDialogOpen(true);
    };

    // Helper functions
    const getRatingColor = (rating) => {
        if (rating >= 4) return "text-green-600 bg-green-50";
        if (rating >= 3) return "text-yellow-600 bg-yellow-50";
        return "text-red-600 bg-red-50";
    };

    const getRatingBadgeColor = (rating) => {
        if (rating >= 4) return "bg-green-100 text-green-800 border-green-200";
        if (rating >= 3) return "bg-yellow-100 text-yellow-800 border-yellow-200";
        return "bg-red-100 text-red-800 border-red-200";
    };

    // Render rating badge with rectangle shape and rounded corners
    const renderRatingBadge = (rating, showStar = true) => {
        return (
            <div className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg border min-w-[60px] justify-center ${getRatingBadgeColor(rating)}`}>
                <span className="font-bold text-sm whitespace-nowrap">{rating.toFixed(1)}</span>
                {showStar && <Star className="h-3 w-3 fill-yellow-400 text-yellow-400 flex-shrink-0" />}
            </div>
        );
    };

    const toggleExpandReview = (reviewId) => {
        const newExpanded = new Set(expandedReviews);
        if (newExpanded.has(reviewId)) {
            newExpanded.delete(reviewId);
        } else {
            newExpanded.add(reviewId);
        }
        setExpandedReviews(newExpanded);
    };

    const togglePlaceDetails = (placeId) => {
        const next = new Set(expandedPlaces);
        if (next.has(placeId)) next.delete(placeId); else next.add(placeId);
        setExpandedPlaces(next);
    };

    const handleFlagReview = (reviewId) => {
        setReviewToReport(reviewId);
        setReportDialogOpen(true);
    };

    const confirmReportReview = async () => {
        if (!reviewToReport) return;
        
        try {
            // Extract the actual rating ID from the formatted ID (REV-123 -> 123)
            const actualRatingId = reviewToReport.replace('REV-', '');
            
            const response = await apiCall(`/api/vendor/reviews/${actualRatingId}/report`, {
                method: "POST"
            });
            if (response && response.success) {
                const next = new Set(flaggedReviews);
                next.add(reviewToReport);
                setFlaggedReviews(next);
                
                // Close dialog
                setReportDialogOpen(false);
                setReviewToReport(null);
                
                // Show success message (optional)
                // You can add a toast notification here if you have one
            } else {
                console.error("Failed to report rating:", response);
                // You can add error handling here
            }
        } catch (error) {
            console.error("Error reporting rating:", error);
            // You can add error handling here
        }
    };

    const cancelReportReview = () => {
        setReportDialogOpen(false);
        setReviewToReport(null);
    };

    const renderStars = (rating) => {
        return (
            <div className="flex items-center gap-1">
                {Array.from({ length: 5 }).map((_, i) => (
                <Star
                    key={i}
                        className={cn(
                            "h-4 w-4",
                            i < rating ? "fill-yellow-400 text-yellow-400" : "text-gray-300"
                        )}
                    />
                ))}
            </div>
        );
    };

    const truncateText = (text, maxLength = 100) => {
        if (text.length <= maxLength) return text;
        return text.substring(0, maxLength) + "...";
    };

    const getPlaceStat = (placeId) => {
        return placeStats[placeId] || { count: 0, sum: 0, avg: 0, endorsements: { safety: 0, organizer: 0, planning: 0, women_safety: 0 } };
    };

    const renderEndorsements = (placeId) => {
        const stats = getPlaceStat(placeId);
        if (stats.count === 0) return null;
        const { endorsements } = stats;
        const format = (label, count) => {
            const percent = Math.round((count / stats.count) * 100);
            return (
                <div key={label} className="flex items-center justify-between bg-gray-50 border rounded-lg px-2 py-1.5 text-xs text-gray-700 min-h-[32px]">
                    <span className="font-medium truncate text-xs">{label}</span>
                    <div className="flex items-center gap-1 ml-1">
                        <span className="text-gray-500 text-xs">{percent}%</span>
                        <span className="text-gray-400 text-xs">({count}/{stats.count})</span>
                    </div>
                </div>
            );
        };

        return (
            <div className="grid grid-cols-2 gap-1.5">
                {format("Safety & Security", endorsements.safety)}
                {format("Organizer Manner", endorsements.organizer)}
                {format("Trek Planning", endorsements.planning)}
                {format("Women Safety", endorsements.women_safety)}
            </div>
        );
    };

    // Format date
    const formatDate = (dateString) => {
        try {
            return format(new Date(dateString), "MMM dd, yyyy");
        } catch (error) {
            return "Invalid date";
        }
    };

    useEffect(() => {
        fetchReviews();
        fetchAnalytics();
        fetchTreks();
    }, []);

    // Calculate analytics for display - use mock data if no reviews
    const displayReviews = reviews.length > 0 ? reviews : mockReviews;
    const totalReviews = displayReviews.length;
    const averageRating = displayReviews.reduce((sum, review) => sum + (parseFloat(review.rating_value || review.averageRating) || 0), 0) / Math.max(1, totalReviews);
    const ratingDistribution = {
        5: displayReviews.filter(r => Math.round(parseFloat(r.rating_value || r.averageRating) || 0) === 5).length,
        4: displayReviews.filter(r => Math.round(parseFloat(r.rating_value || r.averageRating) || 0) === 4).length,
        3: displayReviews.filter(r => Math.round(parseFloat(r.rating_value || r.averageRating) || 0) === 3).length,
        2: displayReviews.filter(r => Math.round(parseFloat(r.rating_value || r.averageRating) || 0) === 2).length,
        1: displayReviews.filter(r => Math.round(parseFloat(r.rating_value || r.averageRating) || 0) === 1).length,
    };

    // Get services for filter
    const services = ["All Services", ...Array.from(new Set(displayReviews.map(r => r.trek?.title || r.trek?.name).filter(Boolean)))];

    // Filter and sort reviews
    const filteredReviews = useMemo(() => {
        let filtered = displayReviews.filter(review => {
            const matchesSearch = (review.content || "").toLowerCase().includes(searchQuery.toLowerCase()) ||
                                 (review.customer?.name || "").toLowerCase().includes(searchQuery.toLowerCase()) ||
                                 (review.trek?.title || review.trek?.name || "").toLowerCase().includes(searchQuery.toLowerCase());
            const matchesService = selectedService === "All Services" || (review.trek?.title || review.trek?.name) === selectedService;
            const rating = parseFloat(review.rating_value || review.averageRating) || 0;
            const matchesRating = ratingFilter === "All Ratings" ||
                                 (ratingFilter === "High (4-5 stars)" && rating >= 4) ||
                                 (ratingFilter === "Medium (3-3.9 stars)" && rating >= 3 && rating < 4) ||
                                 (ratingFilter === "Low (below 3 stars)" && rating < 3);
            return matchesSearch && matchesService && matchesRating;
        });

        if (sortOrder === "Newest First") {
            filtered.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
        } else {
            filtered.sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());
        }

        return filtered;
    }, [displayReviews, searchQuery, selectedService, ratingFilter, sortOrder]);

    // Pagination - now using frontend pagination since we get all data
    const totalPages = Math.ceil(filteredReviews.length / reviewsPerPage);
    const paginatedReviews = filteredReviews.slice(
        (currentPage - 1) * reviewsPerPage,
        currentPage * reviewsPerPage
    );

    return (
        <div className="space-y-6">
            <DashboardHeader
                title="Reviews & Feedback"
                description="Manage and analyze customer reviews and feedback"
            />
            

            <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
                <div className="max-w-full mx-auto px-2 sm:px-4 lg:px-6 py-8">
                {/* Summary Cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                    <Card>
                        <CardHeader className="pb-3">
                            <CardTitle className="text-sm font-medium text-gray-600">Average Rating (All Places)</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="flex items-center space-x-3">
                                <div className={cn("inline-flex items-center justify-center w-16 h-10 rounded-lg border-2", getRatingColor(averageRating))}>
                                    <span className="text-xl font-bold">{averageRating.toFixed(1)}</span>
                                </div>
                                <div className="flex">
                                    {renderStars(Math.round(averageRating))}
                                </div>
                            </div>
                            <div className={`flex items-center text-sm mt-2 ${analytics?.trend30d?.averageDelta >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                                <TrendingUp className="h-4 w-4 mr-1" />
                                {(analytics?.trend30d?.averageDelta >= 0 ? '+' : '') + (analytics?.trend30d?.averageDelta ?? 0)} this month
                            </div>
                        </CardContent>
                        </Card>

                    <Card>
                        <CardHeader className="pb-3">
                            <CardTitle className="text-sm font-medium text-gray-600">Total Reviews</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold text-gray-900">{totalReviews}</div>
                            <div className={`flex items-center text-sm mt-2 ${analytics?.trend30d?.reviewsChangePercentage >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                                <TrendingUp className="h-4 w-4 mr-1" />
                                {(analytics?.trend30d?.reviewsChangePercentage >= 0 ? '+' : '') + (analytics?.trend30d?.reviewsChangePercentage ?? 0) + '%'} this month
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="pb-3">
                            <CardTitle className="text-sm font-medium text-gray-600">30-Day Trend</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className={`text-2xl font-bold ${analytics?.trend30d?.deltaPercentage >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                                {(analytics?.trend30d?.deltaPercentage >= 0 ? '+' : '') + (analytics?.trend30d?.deltaPercentage ?? 0) + '%'}
                            </div>
                            <div className={`flex items-center text-sm mt-2 ${analytics?.trend30d?.deltaPercentage >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                                <TrendingUp className="h-4 w-4 mr-1" />
                                {analytics?.trend30d?.direction === 'positive' ? 'Positive trend' : 'Negative trend'}
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="pb-3">
                            <CardTitle className="text-sm font-medium text-gray-600">Rating Distribution</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-2">
                            {Object.entries(ratingDistribution).reverse().map(([rating, count]) => (
                                <div key={rating} className="flex items-center text-sm">
                                    <span className="w-8">{rating}★</span>
                                    <div className="flex-1 bg-gray-200 rounded-full h-2 mx-2">
                                        <div 
                                            className="bg-blue-600 h-2 rounded-full" 
                                            style={{ width: `${(count / totalReviews) * 100}%` }}
                                        />
                                    </div>
                                    <span className="w-8 text-right">{count}</span>
                                </div>
                            ))}
                        </CardContent>
                    </Card>
                </div>

                {/* Places Overview */}
                <Card className="mb-6">
                    <CardHeader className="pb-3 px-6">
                        <CardTitle className="text-sm font-medium text-gray-600 text-left">Places Overview</CardTitle>
                    </CardHeader>
                    <CardContent className="pt-0 px-6 pb-6">
                        <p className="text-sm text-gray-600 mb-4 text-left">At a glance: see place averages and what people liked most. "New" means fewer than 5 reviews.</p>
                        
                        {/* Sorting Options */}
                        <div className="flex flex-wrap gap-2 mb-4">
                            <Button 
                                variant="outline" 
                                size="sm" 
                                onClick={() => setPlacesSortBy('rating')}
                                className={placesSortBy === 'rating' ? 'bg-blue-50 border-blue-200' : ''}
                            >
                                <Star className="h-4 w-4 mr-1" />
                                Sort by Rating
                            </Button>
                            <Button 
                                variant="outline" 
                                size="sm" 
                                onClick={() => setPlacesSortBy('travelers')}
                                className={placesSortBy === 'travelers' ? 'bg-blue-50 border-blue-200' : ''}
                            >
                                <Users className="h-4 w-4 mr-1" />
                                Sort by Most Travelers
                            </Button>
                            <Button 
                                variant="outline" 
                                size="sm" 
                                onClick={() => setPlacesSortBy('reviews')}
                                className={placesSortBy === 'reviews' ? 'bg-blue-50 border-blue-200' : ''}
                            >
                                <MessageSquare className="h-4 w-4 mr-1" />
                                Sort by Most Reviews
                            </Button>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                            {sortedPlaces.map(([placeId, stats]) => (
                                <div key={placeId} className="border rounded-lg p-4 bg-white min-h-[280px] w-full hover:shadow-md transition-shadow">
                                    <div className="flex items-start justify-between mb-3">
                                        <div className="flex-1 min-w-0">
                                            {/* Show trek name first (smaller size) */}
                                            <div className="text-lg md:text-xl font-bold text-gray-900 mb-2 leading-tight break-words">
                                                {stats.name || placeId}
                                            </div>
                                            {/* Show average rating below (even smaller) */}
                                            <div className="text-sm md:text-base font-semibold text-gray-700">
                                                {stats.avg > 0 ? `${stats.avg.toFixed(1)}⭐` : 'No Rating'}
                                            </div>
                                        </div>
                                        <div className="flex flex-col items-end gap-1 ml-2">
                                            {stats.count >= 5 ? (
                                                <>
                                                    <Badge className="bg-green-100 text-green-800 border-green-200 text-xs px-2 py-1">Established</Badge>
                                                    <div className="text-xs text-gray-500 whitespace-nowrap">{stats.count} reviews</div>
                                                    <div className="text-xs text-gray-500 whitespace-nowrap">{stats.totalTravelers || stats.count} travelers</div>
                                                </>
                                            ) : (
                                                <>
                                                    <Badge className="bg-blue-50 text-blue-700 border-blue-100 text-xs px-2 py-1">New</Badge>
                                                    <div className="text-xs text-gray-500 whitespace-nowrap">{stats.count} reviews</div>
                                                    <div className="text-xs text-gray-500 whitespace-nowrap">{stats.totalTravelers || stats.count} travelers</div>
                                                </>
                                            )}
                                        </div>
                                    </div>

                                    <div className="mt-3">
                                        <div className="space-y-1.5">
                                            {['safety','organizer','planning','women_safety'].map((key) => {
                                                const label = key === 'women_safety' ? 'Women Safety' : key === 'safety' ? 'Safety & Security' : key === 'organizer' ? 'Organizer Manner' : key === 'planning' ? 'Trek Planning' : key.charAt(0).toUpperCase() + key.slice(1);
                                                const count = stats.endorsements[key];
                                                const percent = stats.count ? Math.round((count / stats.count) * 100) : 0;
                                                return (
                                                    <div key={key} className="bg-gray-50 border rounded-lg px-3 py-2">
                                                        <div className="flex items-center justify-between">
                                                            <span className="font-medium text-xs text-gray-800">{label}</span>
                                                            <div className="flex items-center gap-2">
                                                                <span className="text-xs font-semibold text-gray-600">{percent}%</span>
                                                                <span className="text-xs text-gray-500">({count}/{stats.count})</span>
                                                            </div>
                                                        </div>
                                                    </div>
                                                );
                                            })}
                                        </div>

                                        <div className="mt-3 flex items-center justify-between">
                                            <div className="text-xs text-gray-500">
                                                {stats.count >= 5 ? 
                                                    `Avg: ${stats.avg.toFixed(1)}⭐ • ${stats.totalTravelers || stats.count} travelers` : 
                                                    `New place • ${stats.totalTravelers || stats.count} travelers`
                                                }
                                            </div>
                                            <Button variant="ghost" size="sm" onClick={() => togglePlaceDetails(placeId)}>Details</Button>
                                        </div>

                                        {expandedPlaces.has(placeId) && (
                                            <div className="mt-3 p-3 bg-gray-50 rounded-md">
                                                <div className="text-sm font-medium mb-2">Place endorsements</div>
                                                {renderEndorsements(placeId)}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>

                {/* Filters and Search */}
                <Card className="mb-6">
                    <CardContent className="pt-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">Service Name</label>
                                <Select value={selectedService} onValueChange={handleServiceFilterChange}>
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {services.map(service => (
                                            <SelectItem key={service} value={service}>{service}</SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                        </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">Rating Filter</label>
                                <Select value={ratingFilter} onValueChange={handleRatingFilterChange}>
                                    <SelectTrigger>
                                        <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                        <SelectItem value="All Ratings">All Ratings</SelectItem>
                                        <SelectItem value="High (4-5 stars)">High (4-5 stars)</SelectItem>
                                        <SelectItem value="Medium (3-3.9 stars)">Medium (3-3.9 stars)</SelectItem>
                                        <SelectItem value="Low (below 3 stars)">Low (below 3 stars)</SelectItem>
                                </SelectContent>
                            </Select>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">Date Sort</label>
                                <Select value={sortOrder} onValueChange={handleSortOrderChange}>
                                    <SelectTrigger>
                                        <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                        <SelectItem value="Newest First">Newest First</SelectItem>
                                        <SelectItem value="Oldest First">Oldest First</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">Search Reviews</label>
                                <div className="relative">
                                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                                    <Input
                                        placeholder="Search reviews..."
                                        value={searchQuery}
                                        onChange={(e) => setSearchQuery(e.target.value)}
                                        className="pl-10"
                                    />
                    </div>
                                </div>
                        </div>
                        <div className="mt-4 flex flex-col sm:flex-row items-start sm:items-center gap-3 text-xs text-gray-600">
                            <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-green-50 text-green-700 border border-green-200">
                                <span className="font-medium">High</span>
                                <span>(4–5 stars)</span>
                            </div>
                            <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-yellow-50 text-yellow-700 border border-yellow-200">
                                <span className="font-medium">Medium</span>
                                <span>(3–3.9 stars)</span>
                            </div>
                            <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-red-50 text-red-700 border border-red-200">
                                <span className="font-medium">Low</span>
                                <span>(below 3 stars)</span>
                            </div>
                            <div className="inline-flex items-center gap-1 text-gray-500">
                                <Info className="h-4 w-4" />
                                Tip: Use filters to focus on services or keywords.
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Reviews Table */}
                {paginatedReviews.length === 0 ? (
                    <Card className="p-8 text-center">
                        <div className="max-w-md mx-auto space-y-2">
                            <h3 className="text-lg font-semibold">No reviews match your filters</h3>
                            <p className="text-sm text-gray-600">Try adjusting filters or clearing the search to see more reviews.</p>
                        </div>
                    </Card>
                ) : (
                    <Card className="hidden md:block">
                        <CardContent className="p-0">
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead className="bg-white sticky top-0 z-10">Review</TableHead>
                                        <TableHead className="bg-white sticky top-0 z-10">Booking</TableHead>
                                        <TableHead className="bg-white sticky top-0 z-10">Service</TableHead>
                                        <TableHead className="bg-white sticky top-0 z-10">Customer</TableHead>
                                        <TableHead className="bg-white sticky top-0 z-10">Date</TableHead>
                                        <TableHead className="bg-white sticky top-0 z-10">User Rating</TableHead>{/* FIX: was "Place Rating" — renamed to "User Rating" as per requirement */}
                                        <TableHead className="bg-white sticky top-0 z-10 min-w-[300px]">Feedback</TableHead>
                                        <TableHead className="bg-white sticky top-0 z-10">Status</TableHead>
                                        <TableHead className="bg-white sticky top-0 z-10">Actions</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {paginatedReviews.map((review) => {
                                        const placeId = review.trek?.id?.toString() || review.trek?.title || review.trek?.name || "Unknown";
                                        const uniquePlaceId = `${placeId}-${review.id}`; // Create unique ID for each review's place details
                                        const stats = getPlaceStat(placeId);
                                        const showPlaceRating = stats.count >= 5;

                                        return (
                                        <TableRow
                                            key={review.id}
                                            className={cn(
                                                (flaggedReviews.has(review.id) || review.flagged) &&
                                                    "bg-red-50/70 hover:bg-red-50 border-l-4 border-red-300"
                                            )}
                                        >
                                            <TableCell className="font-mono text-sm">{String(review.id)}</TableCell>
                                            <TableCell className="font-mono text-sm">{String(review.booking?.id || review.booking || "N/A")}</TableCell>{/* FIX: review.booking is an object {id:"BOOK-1234"}, String({...}) was rendering "[object Object]" — now correctly extracts .id property */}
                                            <TableCell>
                                                <div className="flex items-center gap-2">
                                                    <span className="font-medium">{String(review.trek?.title || "Unknown Trek")}</span>
                                                    <Button variant="ghost" size="sm" className="p-0" onClick={() => togglePlaceDetails(uniquePlaceId)}>
                                                        <Info className="h-4 w-4 text-gray-400" />
                                                    </Button>
                                                </div>
                                            </TableCell>
                                            <TableCell>{String(review.customer?.name || "Anonymous")}</TableCell>
                                            <TableCell>{String(formatDate(review.created_at))}</TableCell>
                                            <TableCell>
                                                <div className="flex items-center gap-3">
                                                    {(() => {
                                                        const individualRating = parseFloat(review.rating_value || review.averageRating) || 0;
                                                        return (
                                                            <>
                                                                <Badge className={getRatingBadgeColor(individualRating)}>
                                                                    <span className="text-base font-semibold">{String(individualRating.toFixed(1))}</span>
                                                                    <span className="ml-1 text-yellow-400">⭐</span>
                                                                </Badge>
                                                                <div className="text-sm text-gray-500">{String(review.total_traveller || 1)} Reviews</div>
                                                            </>
                                                        );
                                                    })()}
                                                </div>
                                            </TableCell>
                                            <TableCell>
                                                <div className="max-w-xs">
                                                    <p className="text-sm">
                                                        {expandedReviews.has(review.id)
                                                            ? String(review.content || "")
                                                            : String(truncateText(review.content || ""))
                                                        }
                                                    </p>
                                                    {review.content && review.content.length > 100 && (
                                                        <Button
                                                            variant="ghost"
                                                            size="sm"
                                                            onClick={() => toggleExpandReview(review.id)}
                                                            className="mt-1 p-0 h-auto text-blue-600 hover:text-blue-800"
                                                        >
                                                            {expandedReviews.has(review.id) ? "Show less" : "Read more"}
                                                        </Button>
                                                    )}

                                                    {/* Place-level endorsement breakdown */}
                                                    {expandedPlaces.has(uniquePlaceId) && (
                                                        <div className="mt-3 p-3 bg-gray-50 rounded-md">
                                                            <div className="text-sm font-medium mb-2">Place endorsements</div>
                                                            <div className="grid grid-cols-2 gap-2">
                                                                <div className="bg-gray-100 rounded px-2 py-1 text-xs">
                                                                    Safety & Security {review.safety_security_rated ? '100%' : '0%'}
                                                                </div>
                                                                <div className="bg-gray-100 rounded px-2 py-1 text-xs">
                                                                    Organizer Manner {review.organizer_manner_rated ? '100%' : '0%'}
                                                                </div>
                                                                <div className="bg-gray-100 rounded px-2 py-1 text-xs">
                                                                    Trek Planning {review.trek_planning_rated ? '100%' : '0%'}
                                                                </div>
                                                                <div className="bg-gray-100 rounded px-2 py-1 text-xs">
                                                                    Women Safety {review.women_safety_rated ? '100%' : '0%'}
                                                                </div>
                                                            </div>
                                                        </div>
                                                    )}
                                                </div>
                                            </TableCell>
                                            <TableCell>
                                                {(flaggedReviews.has(review.id) || review.flagged) ? (
                                                    <Badge className="bg-red-100 text-red-800 border-red-200">Flagged</Badge>
                                                ) : (
                                                    // FIX: was hardcoded "OK" — not reading review.status at all, so all non-flagged rows showed "OK"
                                                    // Now shows the actual status value from the data (e.g. approved, pending, rejected)
                                                    <Badge className={
                                                        review.status === "approved" ? "bg-emerald-100 text-emerald-800 border-emerald-200" :
                                                        review.status === "pending"  ? "bg-yellow-100 text-yellow-800 border-yellow-200" :
                                                        review.status === "rejected" ? "bg-red-100 text-red-800 border-red-200" :
                                                        "bg-gray-100 text-gray-800 border-gray-200" // FIX: fallback for any other status value
                                                    }>
                                                        {review.status || "Unknown"}{/* FIX: show actual status, fallback to "Unknown" if missing */}
                                                    </Badge>
                                                )}
                                            </TableCell>
                                            <TableCell>
                                                {(flaggedReviews.has(review.id) || review.flagged) ? (
                                                    <Button
                                                        variant="destructive"
                                                        size="sm"
                                                        disabled
                                                        className="cursor-default"
                                                    >
                                                        <Flag className="h-4 w-4 mr-1" />
                                                        Flagged
                                                    </Button>
                                                ) : (
                                                    <Button
                                                        variant="outline"
                                                        size="sm"
                                                        onClick={() => handleFlagReview(review.id)}
                                                        className="text-red-600 hover:text-red-800 hover:bg-red-50"
                                                    >
                                                        <Flag className="h-4 w-4 mr-1" />
                                                        Report to Admin
                                                    </Button>
                                                )}
                                            </TableCell>
                                        </TableRow>
                                        );
                                    })}
                                </TableBody>
                            </Table>
                        </CardContent>
                    </Card>
                )}

                {/* Reviews Cards - Mobile */}
                <div className="md:hidden space-y-4">
                    {paginatedReviews.map((review) => {
                        const placeId = review.trek?.id?.toString() || review.trek?.title || review.trek?.name || "Unknown";
                        const uniquePlaceId = `${placeId}-${review.id}`; // Create unique ID for each review's place details
                        const stats = getPlaceStat(placeId);
                        const showPlaceRating = stats.count >= 5;

                        return (
                        <Card
                            key={review.id}
                            className={cn(
                                (flaggedReviews.has(review.id) || review.flagged) &&
                                    "border-red-300 bg-red-50 ring-1 ring-red-200"
                            )}
                        >
                            <CardContent className="p-4">
                                <div className="flex justify-between items-start mb-3">
                                    <div>
                                        <div className="flex items-center gap-2">
                                            {(() => {
                                                const individualRating = parseFloat(review.rating_value || review.averageRating) || 0;
                                                return (
                                                    <Badge className={getRatingBadgeColor(individualRating)}>
                                                        <span className="text-base font-semibold">{String(individualRating.toFixed(1))}</span>
                                                        <span className="ml-1 text-yellow-400">⭐</span>
                                                    </Badge>
                                                );
                                            })()}

                                            {(flaggedReviews.has(review.id) || review.flagged) ? (
                                                <Badge className="bg-red-100 text-red-800 border-red-200">Flagged</Badge>
                                            ) : (
                                                <Badge className="bg-emerald-100 text-emerald-800 border-emerald-200">OK</Badge>
                                            )}
                                        </div>
                                        <p className="text-sm text-gray-500 mt-1">{String(formatDate(review.created_at))}</p>
                                    </div>
                                    {(flaggedReviews.has(review.id) || review.flagged) ? (
                                        <Button
                                            variant="destructive"
                                            size="sm"
                                            disabled
                                            className="cursor-default"
                                        >
                                            <Flag className="h-4 w-4" />
                                            <span className="ml-1">Flagged</span>
                                        </Button>
                                    ) : (
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={() => handleFlagReview(review.id)}
                                            className="text-red-600 hover:text-red-800 hover:bg-red-50"
                                        >
                                            <Flag className="h-4 w-4" />
                                        </Button>
                                    )}
                                </div>

                                <div className="space-y-2">
                                    <p className="font-medium">{String(review.trek?.title || "Unknown Trek")}</p>
                                    <p className="text-sm text-gray-600">Customer: {String(review.customer?.name || "Anonymous")}</p>
                                    <p className="text-sm text-gray-600">Booking: {String(review.booking || "N/A")}</p>
                                    <div className="pt-2">
                                        <p className="text-sm">
                                            {expandedReviews.has(review.id)
                                                ? String(review.content || "")
                                                : String(truncateText(review.content || ""))
                                            }
                                        </p>
                                        {review.content && review.content.length > 100 && (
                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                onClick={() => toggleExpandReview(review.id)}
                                                className="mt-1 p-0 h-auto text-blue-600 hover:text-blue-800"
                                            >
                                                {expandedReviews.has(review.id) ? "Show less" : "Read more"}
                                            </Button>
                                        )}

                                        {/* Mobile place details toggle */}
                                        <div className="mt-3">
                                            <Button variant="ghost" size="sm" onClick={() => togglePlaceDetails(uniquePlaceId)}>
                                                Place details
                                            </Button>
                                            {expandedPlaces.has(uniquePlaceId) && (
                                                <div className="mt-2 p-3 bg-gray-50 rounded-md">
                                                    <div className="text-sm font-medium mb-2">Place endorsements</div>
                                                    <div className="grid grid-cols-2 gap-2">
                                                        <div className="bg-gray-100 rounded px-2 py-1 text-xs">
                                                            Safety & Security {review.safety_security_rated ? '100%' : '0%'}
                                                        </div>
                                                        <div className="bg-gray-100 rounded px-2 py-1 text-xs">
                                                            Organizer Manner {review.organizer_manner_rated ? '100%' : '0%'}
                                                        </div>
                                                        <div className="bg-gray-100 rounded px-2 py-1 text-xs">
                                                            Trek Planning {review.trek_planning_rated ? '100%' : '0%'}
                                                        </div>
                                                        <div className="bg-gray-100 rounded px-2 py-1 text-xs">
                                                            Women Safety {review.women_safety_rated ? '100%' : '0%'}
                                                        </div>
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                        );
                    })}
                </div>

                {/* Pagination */}
                {totalPages > 1 && (
                    <div className="flex items-center justify-between mt-6">
                        <p className="text-sm text-gray-600">
                            Showing {((currentPage - 1) * reviewsPerPage) + 1} to {Math.min(currentPage * reviewsPerPage, filteredReviews.length)} of {filteredReviews.length} reviews
                        </p>

                        <div className="flex items-center space-x-2">
                                        <Button
                                            variant="outline"
                                            size="sm"
                                onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                                disabled={currentPage === 1}
                            >
                                <ChevronLeft className="h-4 w-4" />
                                Previous
                                        </Button>

                            <div className="flex space-x-1">
                                {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
                                    <Button
                                        key={page}
                                        variant={currentPage === page ? "default" : "outline"}
                                        size="sm"
                                        onClick={() => setCurrentPage(page)}
                                        className="w-8 h-8"
                                    >
                                        {page}
                                    </Button>
                                ))}
                            </div>

                                        <Button
                                            variant="outline"
                                            size="sm"
                                onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                                disabled={currentPage === totalPages}
                            >
                                Next
                                <ChevronRight className="h-4 w-4" />
                                        </Button>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* Report Confirmation Dialog */}
            <Dialog open={reportDialogOpen} onOpenChange={setReportDialogOpen}>
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>Report Review to Admin</DialogTitle>
                        <DialogDescription>
                            Are you sure you want to report this review to the admin? This action will flag the review for administrative review.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="flex justify-end space-x-2 mt-4">
                        <Button
                            variant="outline"
                            onClick={cancelReportReview}
                        >
                            Cancel
                        </Button>
                        <Button
                            variant="destructive"
                            onClick={confirmReportReview}
                        >
                            Report
                        </Button>
                    </div>
                </DialogContent>
            </Dialog>
        </div>
    );
};

export default Reviews;


