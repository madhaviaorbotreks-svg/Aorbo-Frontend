import React, { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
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
} from "lucide-react";
import { apiVendor } from "@/lib/api";
import { format } from "date-fns";
import { DashboardHeader } from "@/components/ui/dashboard-header";
import { StatCard } from "@/components/ui/stat-card";

const Reviews = () => {
    const [reviews, setReviews] = useState([]);
    const [analytics, setAnalytics] = useState(null);
    const [loading, setLoading] = useState(true);
    const [analyticsLoading, setAnalyticsLoading] = useState(true);
    const [selectedReview, setSelectedReview] = useState(null);
    const [isReviewDialogOpen, setIsReviewDialogOpen] = useState(false);
    const [searchTerm, setSearchTerm] = useState("");
    const [statusFilter, setStatusFilter] = useState("all");
    const [trekFilter, setTrekFilter] = useState("all");
    const [treks, setTreks] = useState([]);
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [totalCount, setTotalCount] = useState(0);

    // Fetch reviews
    const fetchReviews = async (
        page = 1,
        search = "",
        status = "all",
        trekId = "all"
    ) => {
        try {
            setLoading(true);
            const params = {
                page,
                limit: 10,
                ...(search && search.trim() && { search }),
                ...(status !== "all" && { status }),
                ...(trekId !== "all" && { trekId }),
            };

            console.log("🔍 Fetching reviews with params:", params);
            const response = await apiVendor.getReviews(params);
            console.log("📊 Reviews API response:", response);

            if (response && response.success) {
                console.log(
                    "✅ Reviews fetched successfully:",
                    response.reviews?.length || 0,
                    "reviews"
                );
                setReviews(response.reviews || []);
                setCurrentPage(response.currentPage || 1);
                setTotalPages(response.totalPages || 1);
                setTotalCount(response.totalCount || 0);
            } else {
                console.log("❌ Reviews API returned error:", response);
            }
        } catch (error) {
            console.error("Error fetching reviews:", error);
        } finally {
            setLoading(false);
        }
    };

    // Fetch analytics
    const fetchAnalytics = async () => {
        try {
            setAnalyticsLoading(true);
            console.log("🔍 Fetching review analytics...");
            const response = await apiVendor.getReviewAnalytics();
            console.log("📊 Analytics API response:", response);

            if (response && response.success && response.data) {
                console.log("✅ Analytics fetched successfully");
                setAnalytics(response.data);
            } else {
                console.log("❌ Analytics API returned error:", response);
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
            const response = await apiVendor.getTreks();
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
            const response = await apiVendor.updateReviewStatus(
                reviewId,
                newStatus
            );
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
        fetchReviews(1, searchTerm, statusFilter, trekFilter);
    };

    const handleStatusFilterChange = (value) => {
        setStatusFilter(value);
        setCurrentPage(1);
        fetchReviews(1, searchTerm, value, trekFilter);
    };

    const handleTrekFilterChange = (value) => {
        setTrekFilter(value);
        setCurrentPage(1);
        fetchReviews(1, searchTerm, statusFilter, value);
    };

    const handlePageChange = (newPage) => {
        setCurrentPage(newPage);
        fetchReviews(newPage, searchTerm, statusFilter, trekFilter);
    };

    // View review details
    const viewReview = (review) => {
        setSelectedReview(review);
        setIsReviewDialogOpen(true);
    };

    // Get rating badge variant
    const getRatingBadgeVariant = (rating) => {
        const numRating = parseFloat(rating) || 0;
        if (numRating >= 4) return "default";
        if (numRating >= 3) return "secondary";
        return "destructive";
    };

    // Get status badge variant
    const getStatusBadgeVariant = (status) => {
        switch (status) {
            case "approved":
                return "default";
            case "pending":
                return "secondary";
            case "rejected":
                return "destructive";
            case "spam":
                return "outline";
            default:
                return "secondary";
        }
    };

    // Format date
    const formatDate = (dateString) => {
        try {
            return format(new Date(dateString), "MMM dd, yyyy");
        } catch (error) {
            return "Invalid date";
        }
    };

    // Render stars
    const renderStars = (rating) => {
        const stars = [];
        for (let i = 1; i <= 5; i++) {
            stars.push(
                <Star
                    key={i}
                    className={`h-4 w-4 ${
                        i <= rating
                            ? "fill-yellow-400 text-yellow-400"
                            : "text-gray-300"
                    }`}
                />
            );
        }
        return stars;
    };

    useEffect(() => {
        fetchReviews();
        fetchAnalytics();
        fetchTreks();
    }, []);

    // Calculate analytics for display
    const getAnalyticsData = () => {
        if (!analytics) return {};

        const totalReviews = analytics.recentReviews?.length || 0;
        const averageRating =
            analytics.ratingSummary?.reduce(
                (sum, item) => sum + parseFloat(item.averageRating),
                0
            ) / (analytics.ratingSummary?.length || 1) || 0;
        const pendingReviews =
            analytics.recentReviews?.filter((r) => r.status === "pending")
                .length || 0;
        const totalRatings =
            analytics.ratingSummary?.reduce(
                (sum, item) => sum + item.totalRatings,
                0
            ) || 0;

        return {
            totalReviews,
            averageRating: averageRating.toFixed(1),
            pendingReviews,
            totalRatings,
        };
    };

    const analyticsData = getAnalyticsData();

    return (
        <div className="space-y-6">
            <DashboardHeader
                title="Reviews & Feedback"
                description="Manage customer reviews and track rating performance"
                actions={
                    <div className="flex items-center gap-2">
                        <Button variant="outline" size="sm">
                            <TrendingUp className="h-4 w-4 mr-2" /> Analytics
                        </Button>
                        <Button variant="outline" size="sm">
                            <MessageSquare className="h-4 w-4 mr-2" /> Export
                        </Button>
                    </div>
                }
            />

            {/* Statistics Cards */}
            {analyticsLoading ? (
                <div className="grid gap-4 md:grid-cols-4">
                    {[1, 2, 3, 4].map((i) => (
                        <Card key={i} className="animate-pulse">
                            <CardContent className="p-6">
                                <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                                <div className="h-8 bg-gray-200 rounded w-1/2"></div>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            ) : (
                <div className="grid gap-4 md:grid-cols-4">
                    <StatCard
                        title="Total Reviews"
                        value={analyticsData.totalReviews}
                        description="All time"
                        icon={MessageSquare}
                        trend={{ value: 8, isPositive: true }}
                    />
                    <StatCard
                        title="Average Rating"
                        value={`${analyticsData.averageRating} ⭐`}
                        description="Overall score"
                        icon={Star}
                        trend={{ value: 5, isPositive: true }}
                    />
                    <StatCard
                        title="Pending Reviews"
                        value={analyticsData.pendingReviews}
                        description="Awaiting approval"
                        icon={AlertTriangle}
                    />
                    <StatCard
                        title="Total Ratings"
                        value={analyticsData.totalRatings}
                        description="Category ratings"
                        icon={Users}
                        trend={{ value: 12, isPositive: true }}
                    />
                </div>
            )}

            {/* Rating Summary Per Trek */}
            {analytics &&
                analytics.ratingSummary &&
                analytics.ratingSummary.length > 0 && (
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-lg font-semibold">
                                Rating Summary Per Trek
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <Table>
                                <TableHeader>
                                    <TableRow className="bg-muted/50">
                                        <TableHead className="font-semibold">
                                            Trek Name
                                        </TableHead>
                                        <TableHead className="font-semibold">
                                            Average Rating
                                        </TableHead>
                                        <TableHead className="font-semibold">
                                            Total Reviews
                                        </TableHead>
                                        <TableHead className="font-semibold">
                                            Unique Customers
                                        </TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {analytics.ratingSummary.map((trek) => (
                                        <TableRow
                                            key={trek.trekId}
                                            className="hover:bg-muted/30 transition-colors"
                                        >
                                            <TableCell className="font-medium">
                                                {trek.trekName}
                                            </TableCell>
                                            <TableCell className="flex items-center gap-1">
                                                <Badge
                                                    variant="secondary"
                                                    className="font-medium"
                                                >
                                                    {trek.averageRating}{" "}
                                                    <Star className="h-3 w-3 fill-yellow-400 text-yellow-400 ml-1" />
                                                </Badge>
                                            </TableCell>
                                            <TableCell>
                                                {trek.totalRatings}
                                            </TableCell>
                                            <TableCell>
                                                {trek.uniqueCustomers}
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </CardContent>
                    </Card>
                )}

            {/* Rating Drop Alert */}
            {analytics &&
                analytics.ratingSummary &&
                analytics.ratingSummary.some(
                    (trek) => parseFloat(trek.averageRating) < 3.5
                ) && (
                    <Alert variant="destructive">
                        <AlertTriangle className="h-4 w-4" />
                        <AlertTitle>Rating Drop Alert!</AlertTitle>
                        <AlertDescription>
                            Some treks have average ratings below 3.5. Please
                            investigate recent feedback and take action to
                            improve customer satisfaction.
                        </AlertDescription>
                    </Alert>
                )}

            {/* Reviews Table */}
            <Card>
                <CardHeader>
                    <CardTitle className="text-lg font-semibold">
                        Customer Reviews
                    </CardTitle>
                    <div className="flex flex-col sm:flex-row gap-4">
                        <div className="flex-1">
                            <Input
                                placeholder="Search reviews..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                onKeyPress={(e) =>
                                    e.key === "Enter" && handleSearch()
                                }
                            />
                        </div>
                        <div className="flex gap-2">
                            <Select
                                value={statusFilter}
                                onValueChange={handleStatusFilterChange}
                            >
                                <SelectTrigger className="w-[140px]">
                                    <SelectValue placeholder="Status" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">
                                        All Status
                                    </SelectItem>
                                    <SelectItem value="approved">
                                        Approved
                                    </SelectItem>
                                    <SelectItem value="pending">
                                        Pending
                                    </SelectItem>
                                    <SelectItem value="rejected">
                                        Rejected
                                    </SelectItem>
                                    <SelectItem value="spam">Spam</SelectItem>
                                </SelectContent>
                            </Select>
                            <Select
                                value={trekFilter}
                                onValueChange={handleTrekFilterChange}
                            >
                                <SelectTrigger className="w-[140px]">
                                    <SelectValue placeholder="Trek" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">
                                        All Treks
                                    </SelectItem>
                                    {treks.map((trek) => (
                                        <SelectItem
                                            key={trek.id}
                                            value={trek.id.toString()}
                                        >
                                            {trek.title || trek.name}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            <Button onClick={handleSearch} size="sm">
                                Search
                            </Button>
                        </div>
                    </div>
                </CardHeader>
                <CardContent>
                    {loading ? (
                        <div className="space-y-3">
                            {[1, 2, 3].map((i) => (
                                <div key={i} className="animate-pulse">
                                    <div className="h-16 bg-gray-200 rounded"></div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <>
                            <Table>
                                <TableHeader>
                                    <TableRow className="bg-muted/50">
                                        <TableHead className="font-semibold">
                                            Trek Name
                                        </TableHead>
                                        <TableHead className="font-semibold">
                                            Rating
                                        </TableHead>
                                        <TableHead className="font-semibold">
                                            Comment
                                        </TableHead>
                                        <TableHead className="font-semibold">
                                            Customer
                                        </TableHead>
                                        <TableHead className="font-semibold">
                                            Status
                                        </TableHead>
                                        <TableHead className="font-semibold">
                                            Date
                                        </TableHead>
                                        <TableHead className="w-[100px] text-right font-semibold">
                                            Actions
                                        </TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {reviews.map((review) => (
                                        <TableRow
                                            key={review.id}
                                            className="hover:bg-muted/30 transition-colors"
                                        >
                                            <TableCell className="font-medium">
                                                {review.trek?.title ||
                                                    review.trek?.name ||
                                                    "Unknown Trek"}
                                            </TableCell>
                                            <TableCell>
                                                <div className="flex items-center gap-2">
                                                    <div className="flex items-center gap-1">
                                                        {renderStars(
                                                            parseFloat(
                                                                review.averageRating
                                                            ) || 0
                                                        )}
                                                    </div>
                                                    <Badge
                                                        variant={getRatingBadgeVariant(
                                                            parseFloat(
                                                                review.averageRating
                                                            ) || 0
                                                        )}
                                                        className="font-medium"
                                                    >
                                                        {parseFloat(
                                                            review.averageRating ||
                                                                0
                                                        ).toFixed(1)}
                                                    </Badge>
                                                </div>
                                            </TableCell>
                                            <TableCell className="max-w-[300px] truncate">
                                                {review.title && (
                                                    <div className="font-medium mb-1">
                                                        {review.title}
                                                    </div>
                                                )}
                                                <div className="text-sm text-muted-foreground">
                                                    {review.content}
                                                </div>
                                            </TableCell>
                                            <TableCell>
                                                <div>
                                                    <div className="font-medium">
                                                        {review.customer
                                                            ?.name ||
                                                            "Anonymous"}
                                                    </div>
                                                    <div className="text-sm text-muted-foreground">
                                                        {review.customer?.email}
                                                    </div>
                                                </div>
                                            </TableCell>
                                            <TableCell>
                                                <Badge
                                                    variant={getStatusBadgeVariant(
                                                        review.status
                                                    )}
                                                >
                                                    {review.status}
                                                </Badge>
                                            </TableCell>
                                            <TableCell>
                                                {formatDate(review.created_at)}
                                            </TableCell>
                                            <TableCell className="text-right">
                                                <div className="flex items-center gap-1">
                                                    <Button
                                                        variant="ghost"
                                                        size="icon"
                                                        onClick={() =>
                                                            viewReview(review)
                                                        }
                                                        title="View Review"
                                                        className="h-8 w-8"
                                                    >
                                                        <Eye className="h-4 w-4" />
                                                    </Button>
                                                    {review.status ===
                                                        "pending" && (
                                                        <>
                                                            <Button
                                                                variant="ghost"
                                                                size="icon"
                                                                onClick={() =>
                                                                    updateReviewStatus(
                                                                        review.id,
                                                                        "approved"
                                                                    )
                                                                }
                                                                title="Approve Review"
                                                                className="h-8 w-8 text-green-600"
                                                            >
                                                                <ThumbsUp className="h-4 w-4" />
                                                            </Button>
                                                            <Button
                                                                variant="ghost"
                                                                size="icon"
                                                                onClick={() =>
                                                                    updateReviewStatus(
                                                                        review.id,
                                                                        "rejected"
                                                                    )
                                                                }
                                                                title="Reject Review"
                                                                className="h-8 w-8 text-red-600"
                                                            >
                                                                <Flag className="h-4 w-4" />
                                                            </Button>
                                                        </>
                                                    )}
                                                </div>
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>

                            {/* Pagination */}
                            {totalPages > 1 && (
                                <div className="flex items-center justify-between mt-4">
                                    <div className="text-sm text-muted-foreground">
                                        Showing {(currentPage - 1) * 10 + 1} to{" "}
                                        {Math.min(currentPage * 10, totalCount)}{" "}
                                        of {totalCount} reviews
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={() =>
                                                handlePageChange(
                                                    currentPage - 1
                                                )
                                            }
                                            disabled={currentPage === 1}
                                        >
                                            Previous
                                        </Button>
                                        <span className="text-sm">
                                            Page {currentPage} of {totalPages}
                                        </span>
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={() =>
                                                handlePageChange(
                                                    currentPage + 1
                                                )
                                            }
                                            disabled={
                                                currentPage === totalPages
                                            }
                                        >
                                            Next
                                        </Button>
                                    </div>
                                </div>
                            )}
                        </>
                    )}
                </CardContent>
            </Card>

            {/* Review Details Dialog */}
            <Dialog
                open={isReviewDialogOpen}
                onOpenChange={setIsReviewDialogOpen}
            >
                <DialogContent className="max-w-2xl">
                    <DialogHeader>
                        <DialogTitle>Review Details</DialogTitle>
                        <DialogDescription>
                            Detailed information about this customer review
                        </DialogDescription>
                    </DialogHeader>
                    {selectedReview && (
                        <div className="space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="text-sm font-medium text-muted-foreground">
                                        Trek
                                    </label>
                                    <p className="font-medium">
                                        {selectedReview.trek?.title ||
                                            selectedReview.trek?.name ||
                                            "Unknown Trek"}
                                    </p>
                                </div>
                                <div>
                                    <label className="text-sm font-medium text-muted-foreground">
                                        Customer
                                    </label>
                                    <p className="font-medium">
                                        {selectedReview.customer?.name ||
                                            "Anonymous"}
                                    </p>
                                </div>
                                <div>
                                    <label className="text-sm font-medium text-muted-foreground">
                                        Email
                                    </label>
                                    <p className="text-sm">
                                        {selectedReview.customer?.email ||
                                            "Not provided"}
                                    </p>
                                </div>
                                <div>
                                    <label className="text-sm font-medium text-muted-foreground">
                                        Date
                                    </label>
                                    <p className="text-sm">
                                        {formatDate(selectedReview.created_at)}
                                    </p>
                                </div>
                                <div>
                                    <label className="text-sm font-medium text-muted-foreground">
                                        Status
                                    </label>
                                    <Badge
                                        variant={getStatusBadgeVariant(
                                            selectedReview.status
                                        )}
                                    >
                                        {selectedReview.status}
                                    </Badge>
                                </div>
                                <div>
                                    <label className="text-sm font-medium text-muted-foreground">
                                        Verified
                                    </label>
                                    <p className="text-sm">
                                        {selectedReview.is_verified
                                            ? "Yes"
                                            : "No"}
                                    </p>
                                </div>
                            </div>

                            {selectedReview.title && (
                                <div>
                                    <label className="text-sm font-medium text-muted-foreground">
                                        Title
                                    </label>
                                    <p className="font-medium">
                                        {selectedReview.title}
                                    </p>
                                </div>
                            )}

                            <div>
                                <label className="text-sm font-medium text-muted-foreground">
                                    Review Content
                                </label>
                                <p className="mt-1 text-sm leading-relaxed">
                                    {selectedReview.content}
                                </p>
                            </div>

                            {selectedReview.booking && (
                                <div>
                                    <label className="text-sm font-medium text-muted-foreground">
                                        Booking Reference
                                    </label>
                                    <p className="text-sm">
                                        #{selectedReview.booking.id} -{" "}
                                        {formatDate(
                                            selectedReview.booking.booking_date
                                        )}
                                    </p>
                                </div>
                            )}

                            <div className="flex items-center justify-between pt-4 border-t">
                                <div className="flex items-center gap-2">
                                    <span className="text-sm font-medium">
                                        Helpful:
                                    </span>
                                    <span className="text-sm text-muted-foreground">
                                        {selectedReview.is_helpful || 0} people
                                    </span>
                                </div>
                                {selectedReview.status === "pending" && (
                                    <div className="flex items-center gap-2">
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={() => {
                                                updateReviewStatus(
                                                    selectedReview.id,
                                                    "approved"
                                                );
                                                setIsReviewDialogOpen(false);
                                            }}
                                            className="text-green-600"
                                        >
                                            <ThumbsUp className="h-4 w-4 mr-1" />
                                            Approve
                                        </Button>
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={() => {
                                                updateReviewStatus(
                                                    selectedReview.id,
                                                    "rejected"
                                                );
                                                setIsReviewDialogOpen(false);
                                            }}
                                            className="text-red-600"
                                        >
                                            <Flag className="h-4 w-4 mr-1" />
                                            Reject
                                        </Button>
                                    </div>
                                )}
                            </div>
                        </div>
                    )}
                </DialogContent>
            </Dialog>
        </div>
    );
};

export default Reviews;
