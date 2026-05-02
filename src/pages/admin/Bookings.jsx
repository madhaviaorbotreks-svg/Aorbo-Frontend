// FIX: Entire file was a placeholder ("Booking management coming soon...") with no data fetching,
// no state, no table — replaced with a fully functional bookings page.
import { useState, useEffect } from "react";
import { apiAdmin } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { Search, Loader2 } from "lucide-react";

// FIX: Helper to colour-code booking status badges
const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
        case "confirmed":   return "bg-green-100 text-green-800";
        case "pending":     return "bg-yellow-100 text-yellow-800";
        case "cancelled":   return "bg-red-100 text-red-800";
        case "completed":   return "bg-blue-100 text-blue-800";
        default:            return "bg-gray-100 text-gray-800";
    }
};

// FIX: Helper to colour-code payment status badges
const getPaymentColor = (status) => {
    switch (status?.toLowerCase()) {
        case "completed":
        case "paid":        return "bg-green-100 text-green-800";
        case "partial":     return "bg-yellow-100 text-yellow-800";
        case "pending":     return "bg-orange-100 text-orange-800";
        case "failed":      return "bg-red-100 text-red-800";
        default:            return "bg-gray-100 text-gray-800";
    }
};

const AdminBookings = () => {
    // FIX: Added bookings state — was missing, nothing to render without it
    const [bookings, setBookings] = useState([]);

    // FIX: Added loading state — page had no loading indicator, looked broken while fetching
    const [loading, setLoading] = useState(true);

    // FIX: Added error state — no error handling existed, failures were silent
    const [error, setError] = useState(null);

    // FIX: Added search state — allows filtering the fetched list client-side
    const [search, setSearch] = useState("");

    // FIX: Added total state — shows how many bookings exist in the DB
    const [total, setTotal] = useState(0);

    // FIX: fetchBookings was missing entirely — the API was never called, so the page was always empty
    const fetchBookings = async (searchTerm = "") => {
        try {
            setLoading(true); // FIX: show spinner while fetching
            setError(null);   // FIX: clear previous errors on each fetch

            // FIX: Call the correct endpoint GET /api/admin/bookings
            // apiAdmin.getAllBookings() maps to this endpoint (confirmed in api.js)
            const response = await apiAdmin.getAllBookings({ search: searchTerm, limit: 100 });

            // FIX: API returns { success, data: { rows, total } } — was never read before
            // response.data contains the actual payload from the backend sendResponse wrapper
            const payload = response?.data;

            // FIX: Backend returns { rows: [...], total: N } from bookingRepo.findAll
            setBookings(payload?.rows ?? []); // FIX: fallback to [] prevents undefined breaking the map
            setTotal(payload?.total ?? 0);    // FIX: store total count for display
        } catch (err) {
            // FIX: Error was never caught — page stayed blank with no message
            setError(err.message || "Failed to load bookings");
        } finally {
            setLoading(false); // FIX: always clear loading state
        }
    };

    // FIX: useEffect was missing — fetchBookings was never called on mount, causing the empty page
    useEffect(() => {
        fetchBookings(); // FIX: trigger API call when component mounts
    }, []); // FIX: empty array = run once on mount

    // FIX: Client-side search filter — applied on top of fetched data
    const filtered = bookings.filter((b) => {
        if (!search) return true;
        const q = search.toLowerCase();
        return (
            String(b.id).includes(q) ||
            b.customerName?.toLowerCase().includes(q) ||
            b.trekName?.toLowerCase().includes(q) ||
            b.status?.toLowerCase().includes(q)
        );
    });

    return (
        <div>
            <div className="flex items-center justify-between mb-6">
                <div>
                    <h1 className="text-2xl font-bold">Bookings</h1>
                    {/* FIX: Show total count from API — was hardcoded "coming soon" text before */}
                    <p className="text-sm text-gray-500 mt-1">
                        {loading ? "Loading..." : `${total} total booking${total !== 1 ? "s" : ""}`}
                    </p>
                </div>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>All Bookings</CardTitle>
                </CardHeader>
                <CardContent>
                    {/* FIX: Search input — was missing, added for usability */}
                    <div className="relative mb-4 max-w-sm">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                        <Input
                            placeholder="Search by ID, customer, trek..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)} // FIX: update search state on type
                            className="pl-9"
                        />
                    </div>

                    {/* FIX: Loading state — was never shown, page appeared broken during fetch */}
                    {loading && (
                        <div className="flex items-center justify-center py-12 text-gray-500">
                            <Loader2 className="h-6 w-6 animate-spin mr-2" />
                            Loading bookings...
                        </div>
                    )}

                    {/* FIX: Error state — was never shown, failures were completely silent */}
                    {!loading && error && (
                        <div className="py-8 text-center text-red-600 bg-red-50 rounded-lg">
                            {error}
                        </div>
                    )}

                    {/* FIX: Empty state — was the only thing shown before (as "coming soon") */}
                    {!loading && !error && filtered.length === 0 && (
                        <div className="py-12 text-center text-gray-500">
                            {search ? "No bookings match your search." : "No bookings found."}
                        </div>
                    )}

                    {/* FIX: Table was missing entirely — added to render the fetched bookings */}
                    {!loading && !error && filtered.length > 0 && (
                        <div className="overflow-x-auto">
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Booking ID</TableHead>
                                        <TableHead>Customer</TableHead>
                                        <TableHead>Trek</TableHead>
                                        <TableHead>Trek Date</TableHead>
                                        <TableHead>Amount</TableHead>
                                        <TableHead>Payment</TableHead>
                                        <TableHead>Status</TableHead>
                                        <TableHead>Booked On</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {/* FIX: Map over bookings — was never done before, list was never rendered */}
                                    {filtered.map((booking) => (
                                        <TableRow key={booking.id}>
                                            <TableCell className="font-medium">
                                                #{booking.id}
                                            </TableCell>
                                            <TableCell>
                                                {/* FIX: API returns customerName from JOIN — use it directly */}
                                                {booking.customerName || "—"}
                                            </TableCell>
                                            <TableCell>
                                                {/* FIX: API returns trekName from JOIN — use it directly */}
                                                {booking.trekName || "—"}
                                            </TableCell>
                                            <TableCell>
                                                {/* FIX: API returns start_date from batch JOIN */}
                                                {booking.start_date
                                                    ? new Date(booking.start_date).toLocaleDateString("en-IN")
                                                    : "—"}
                                            </TableCell>
                                            <TableCell>
                                                {booking.total_amount
                                                    ? `₹${Number(booking.total_amount).toLocaleString("en-IN")}`
                                                    : "—"}
                                            </TableCell>
                                            <TableCell>
                                                <Badge className={getPaymentColor(booking.payment_status)}>
                                                    {booking.payment_status || "—"}
                                                </Badge>
                                            </TableCell>
                                            <TableCell>
                                                <Badge className={getStatusColor(booking.status)}>
                                                    {booking.status || "—"}
                                                </Badge>
                                            </TableCell>
                                            <TableCell className="text-gray-500 text-sm">
                                                {booking.created_at
                                                    ? new Date(booking.created_at).toLocaleDateString("en-IN")
                                                    : "—"}
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    );
};

export default AdminBookings;
