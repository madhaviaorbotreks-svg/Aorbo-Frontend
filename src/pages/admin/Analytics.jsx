import { useState, useEffect, useCallback } from "react";
import {
    Smartphone,
    Monitor,
    AlertTriangle,
    CheckCircle,
    XCircle,
    Eye,
    Trash2,
    RefreshCw,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { apiAdmin } from "@/lib/api";

const SEVERITY_COLORS = {
    fatal: "bg-red-100 text-red-700",
    error: "bg-rose-100 text-rose-700",
    warning: "bg-amber-100 text-amber-700",
    info: "bg-blue-100 text-blue-700",
};

const PLATFORM_LABELS = {
    mobile_ios: "iOS",
    mobile_android: "Android",
    admin_web: "Admin Web",
    vendor_web: "Vendor Web",
};

function PlatformIcon({ platform }) {
    if (platform === "mobile_ios" || platform === "mobile_android") {
        return <Smartphone className="h-4 w-4 inline mr-1" />;
    }
    return <Monitor className="h-4 w-4 inline mr-1" />;
}

export default function AdminAnalytics() {
    const [stats, setStats] = useState(null);
    const [reports, setReports] = useState([]);
    const [pagination, setPagination] = useState({});
    const [loading, setLoading] = useState(true);
    const [statsLoading, setStatsLoading] = useState(true);

    const [platform, setPlatform] = useState("all");
    const [severity, setSeverity] = useState("all");
    const [status, setStatus] = useState("all");
    const [dateFrom, setDateFrom] = useState("");
    const [dateTo, setDateTo] = useState("");
    const [page, setPage] = useState(1);

    const [detailReport, setDetailReport] = useState(null);
    const [detailOpen, setDetailOpen] = useState(false);

    const fetchStats = useCallback(async () => {
        setStatsLoading(true);
        try {
            const res = await apiAdmin.get("/api/admin/crash-reports/stats");
            if (res.success) setStats(res.data);
        } catch {
            // silently fail stats
        } finally {
            setStatsLoading(false);
        }
    }, []);

    const fetchReports = useCallback(async () => {
        setLoading(true);
        try {
            const params = new URLSearchParams({ page, limit: 20 });
            if (platform !== "all") params.set("platform", platform);
            if (severity !== "all") params.set("severity", severity);
            if (status !== "all") params.set("is_resolved", status === "resolved" ? "true" : "false");
            if (dateFrom) params.set("date_from", dateFrom);
            if (dateTo) params.set("date_to", dateTo);

            const res = await apiAdmin.get(`/api/admin/crash-reports?${params.toString()}`);
            if (res.success) {
                setReports(res.data.crash_reports);
                setPagination(res.data.pagination);
            }
        } catch {
            setReports([]);
        } finally {
            setLoading(false);
        }
    }, [page, platform, severity, status, dateFrom, dateTo]);

    useEffect(() => {
        fetchStats();
    }, [fetchStats]);

    useEffect(() => {
        fetchReports();
    }, [fetchReports]);

    const handleResolve = async (id) => {
        try {
            await apiAdmin.put(`/api/admin/crash-reports/${id}/resolve`, {});
            fetchReports();
            fetchStats();
            if (detailReport?.id === id) setDetailOpen(false);
        } catch {
            // no-op
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm("Delete this crash report?")) return;
        try {
            await apiAdmin.delete(`/api/admin/crash-reports/${id}`);
            fetchReports();
            fetchStats();
        } catch {
            // no-op
        }
    };

    const handleViewDetail = async (id) => {
        try {
            const res = await apiAdmin.get(`/api/admin/crash-reports/${id}`);
            if (res.success) {
                setDetailReport(res.data.crash_report);
                setDetailOpen(true);
            }
        } catch {
            // no-op
        }
    };

    const totalMobile = stats
        ? (stats.by_platform?.mobile_ios || 0) + (stats.by_platform?.mobile_android || 0)
        : 0;
    const totalWeb = stats
        ? (stats.by_platform?.admin_web || 0) + (stats.by_platform?.vendor_web || 0)
        : 0;

    return (
        <div>
            <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between mb-8">
                <div>
                    <h1 className="text-2xl font-bold">Crash Analytics</h1>
                    <p className="text-gray-500">Monitor and resolve platform crash reports</p>
                </div>
                <Button
                    variant="outline"
                    className="mt-4 lg:mt-0"
                    onClick={() => { fetchStats(); fetchReports(); }}
                >
                    <RefreshCw className="h-4 w-4 mr-2" />
                    Refresh
                </Button>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm font-medium">Total Crashes</CardTitle>
                        <AlertTriangle className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">
                            {statsLoading ? "—" : stats?.total ?? 0}
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm font-medium">Unresolved</CardTitle>
                        <XCircle className="h-4 w-4 text-rose-500" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-rose-600">
                            {statsLoading ? "—" : stats?.unresolved_count ?? 0}
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm font-medium">Mobile Crashes</CardTitle>
                        <Smartphone className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">
                            {statsLoading ? "—" : totalMobile}
                        </div>
                        {!statsLoading && stats && (
                            <p className="text-xs text-gray-500 mt-1">
                                iOS: {stats.by_platform?.mobile_ios || 0} · Android: {stats.by_platform?.mobile_android || 0}
                            </p>
                        )}
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm font-medium">Web Crashes</CardTitle>
                        <Monitor className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">
                            {statsLoading ? "—" : totalWeb}
                        </div>
                        {!statsLoading && stats && (
                            <p className="text-xs text-gray-500 mt-1">
                                Admin: {stats.by_platform?.admin_web || 0} · Vendor: {stats.by_platform?.vendor_web || 0}
                            </p>
                        )}
                    </CardContent>
                </Card>
            </div>

            {/* Filters */}
            <Card className="mb-6">
                <CardContent className="pt-4">
                    <div className="flex flex-wrap gap-3 items-end">
                        <div>
                            <p className="text-xs text-gray-500 mb-1">Platform</p>
                            <Select value={platform} onValueChange={(v) => { setPlatform(v); setPage(1); }}>
                                <SelectTrigger className="w-[150px]">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">All Platforms</SelectItem>
                                    <SelectItem value="mobile_ios">Mobile iOS</SelectItem>
                                    <SelectItem value="mobile_android">Mobile Android</SelectItem>
                                    <SelectItem value="admin_web">Admin Web</SelectItem>
                                    <SelectItem value="vendor_web">Vendor Web</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <div>
                            <p className="text-xs text-gray-500 mb-1">Severity</p>
                            <Select value={severity} onValueChange={(v) => { setSeverity(v); setPage(1); }}>
                                <SelectTrigger className="w-[130px]">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">All Severity</SelectItem>
                                    <SelectItem value="fatal">Fatal</SelectItem>
                                    <SelectItem value="error">Error</SelectItem>
                                    <SelectItem value="warning">Warning</SelectItem>
                                    <SelectItem value="info">Info</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <div>
                            <p className="text-xs text-gray-500 mb-1">Status</p>
                            <Select value={status} onValueChange={(v) => { setStatus(v); setPage(1); }}>
                                <SelectTrigger className="w-[130px]">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">All Status</SelectItem>
                                    <SelectItem value="unresolved">Unresolved</SelectItem>
                                    <SelectItem value="resolved">Resolved</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <div>
                            <p className="text-xs text-gray-500 mb-1">From</p>
                            <input
                                type="date"
                                value={dateFrom}
                                onChange={(e) => { setDateFrom(e.target.value); setPage(1); }}
                                className="border rounded-md px-3 py-2 text-sm h-10"
                            />
                        </div>
                        <div>
                            <p className="text-xs text-gray-500 mb-1">To</p>
                            <input
                                type="date"
                                value={dateTo}
                                onChange={(e) => { setDateTo(e.target.value); setPage(1); }}
                                className="border rounded-md px-3 py-2 text-sm h-10"
                            />
                        </div>
                        {(platform !== "all" || severity !== "all" || status !== "all" || dateFrom || dateTo) && (
                            <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => {
                                    setPlatform("all");
                                    setSeverity("all");
                                    setStatus("all");
                                    setDateFrom("");
                                    setDateTo("");
                                    setPage(1);
                                }}
                            >
                                Clear filters
                            </Button>
                        )}
                    </div>
                </CardContent>
            </Card>

            {/* Reports Table */}
            <Card>
                <CardHeader>
                    <CardTitle>Crash Reports</CardTitle>
                </CardHeader>
                <CardContent>
                    {loading ? (
                        <div className="py-12 text-center text-gray-500">Loading...</div>
                    ) : reports.length === 0 ? (
                        <div className="py-12 text-center text-gray-500">No crash reports found</div>
                    ) : (
                        <>
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Report ID</TableHead>
                                        <TableHead>Platform</TableHead>
                                        <TableHead>Screen</TableHead>
                                        <TableHead>Severity</TableHead>
                                        <TableHead className="max-w-[240px]">Error</TableHead>
                                        <TableHead>User</TableHead>
                                        <TableHead>Time</TableHead>
                                        <TableHead>Status</TableHead>
                                        <TableHead>Actions</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {reports.map((r) => (
                                        <TableRow key={r.id}>
                                            <TableCell className="font-mono text-xs">
                                                {r.report_id}
                                            </TableCell>
                                            <TableCell className="whitespace-nowrap">
                                                <PlatformIcon platform={r.platform} />
                                                {PLATFORM_LABELS[r.platform] || r.platform}
                                            </TableCell>
                                            <TableCell className="text-sm">{r.screen_name}</TableCell>
                                            <TableCell>
                                                <span className={`px-2 py-1 rounded-full text-xs font-medium ${SEVERITY_COLORS[r.severity] || "bg-gray-100 text-gray-700"}`}>
                                                    {r.severity}
                                                </span>
                                            </TableCell>
                                            <TableCell className="max-w-[240px]">
                                                <span className="text-sm text-gray-700 truncate block" title={r.error_message}>
                                                    {r.error_message?.slice(0, 80)}{r.error_message?.length > 80 ? "…" : ""}
                                                </span>
                                            </TableCell>
                                            <TableCell className="text-sm">
                                                {r.customer?.name || r.vendor?.business_name || "—"}
                                            </TableCell>
                                            <TableCell className="text-xs text-gray-500 whitespace-nowrap">
                                                {new Date(r.created_at).toLocaleDateString()}
                                            </TableCell>
                                            <TableCell>
                                                {r.is_resolved ? (
                                                    <span className="flex items-center gap-1 text-xs text-green-700">
                                                        <CheckCircle className="h-3 w-3" /> Resolved
                                                    </span>
                                                ) : (
                                                    <span className="flex items-center gap-1 text-xs text-rose-600">
                                                        <XCircle className="h-3 w-3" /> Open
                                                    </span>
                                                )}
                                            </TableCell>
                                            <TableCell>
                                                <div className="flex items-center gap-1">
                                                    <Button
                                                        size="icon"
                                                        variant="ghost"
                                                        title="View details"
                                                        onClick={() => handleViewDetail(r.id)}
                                                    >
                                                        <Eye className="h-4 w-4" />
                                                    </Button>
                                                    {!r.is_resolved && (
                                                        <Button
                                                            size="icon"
                                                            variant="ghost"
                                                            title="Mark resolved"
                                                            onClick={() => handleResolve(r.id)}
                                                        >
                                                            <CheckCircle className="h-4 w-4 text-green-600" />
                                                        </Button>
                                                    )}
                                                    <Button
                                                        size="icon"
                                                        variant="ghost"
                                                        title="Delete"
                                                        onClick={() => handleDelete(r.id)}
                                                    >
                                                        <Trash2 className="h-4 w-4 text-rose-500" />
                                                    </Button>
                                                </div>
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>

                            {/* Pagination */}
                            {pagination.total_pages > 1 && (
                                <div className="flex items-center justify-between mt-4">
                                    <p className="text-sm text-gray-500">
                                        Page {pagination.current_page} of {pagination.total_pages} ({pagination.total_count} total)
                                    </p>
                                    <div className="flex gap-2">
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            disabled={!pagination.has_prev}
                                            onClick={() => setPage((p) => p - 1)}
                                        >
                                            Previous
                                        </Button>
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            disabled={!pagination.has_next}
                                            onClick={() => setPage((p) => p + 1)}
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

            {/* Detail Modal */}
            <Dialog open={detailOpen} onOpenChange={setDetailOpen}>
                <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
                    <DialogHeader>
                        <DialogTitle>
                            Crash Report — {detailReport?.report_id}
                        </DialogTitle>
                    </DialogHeader>
                    {detailReport && (
                        <div className="space-y-4 text-sm">
                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <p className="text-xs text-gray-500">Platform</p>
                                    <p className="font-medium">{PLATFORM_LABELS[detailReport.platform] || detailReport.platform}</p>
                                </div>
                                <div>
                                    <p className="text-xs text-gray-500">Severity</p>
                                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${SEVERITY_COLORS[detailReport.severity]}`}>
                                        {detailReport.severity}
                                    </span>
                                </div>
                                <div>
                                    <p className="text-xs text-gray-500">Screen</p>
                                    <p className="font-medium">{detailReport.screen_name}</p>
                                </div>
                                <div>
                                    <p className="text-xs text-gray-500">Time</p>
                                    <p>{new Date(detailReport.created_at).toLocaleString()}</p>
                                </div>
                                {detailReport.customer && (
                                    <div>
                                        <p className="text-xs text-gray-500">Customer</p>
                                        <p>{detailReport.customer.name} ({detailReport.customer.phone})</p>
                                    </div>
                                )}
                                {detailReport.vendor && (
                                    <div>
                                        <p className="text-xs text-gray-500">Vendor</p>
                                        <p>{detailReport.vendor.business_name}</p>
                                    </div>
                                )}
                            </div>

                            <div>
                                <p className="text-xs text-gray-500 mb-1">Error Message</p>
                                <p className="bg-rose-50 text-rose-800 p-3 rounded-lg text-sm break-words">
                                    {detailReport.error_message}
                                </p>
                            </div>

                            {detailReport.stack_trace && (
                                <div>
                                    <p className="text-xs text-gray-500 mb-1">Stack Trace</p>
                                    <pre className="bg-gray-900 text-green-400 p-3 rounded-lg text-xs overflow-x-auto whitespace-pre-wrap break-words max-h-48">
                                        {detailReport.stack_trace}
                                    </pre>
                                </div>
                            )}

                            {detailReport.device_info && (
                                <div>
                                    <p className="text-xs text-gray-500 mb-1">Device Info</p>
                                    <pre className="bg-gray-100 p-3 rounded-lg text-xs overflow-x-auto">
                                        {JSON.stringify(detailReport.device_info, null, 2)}
                                    </pre>
                                </div>
                            )}

                            {detailReport.metadata && (
                                <div>
                                    <p className="text-xs text-gray-500 mb-1">Metadata</p>
                                    <pre className="bg-gray-100 p-3 rounded-lg text-xs overflow-x-auto">
                                        {JSON.stringify(detailReport.metadata, null, 2)}
                                    </pre>
                                </div>
                            )}

                            <div className="flex gap-2 pt-2">
                                {!detailReport.is_resolved && (
                                    <Button
                                        onClick={() => handleResolve(detailReport.id)}
                                        size="sm"
                                        className="bg-green-600 hover:bg-green-700 text-white"
                                    >
                                        <CheckCircle className="h-4 w-4 mr-1" />
                                        Mark Resolved
                                    </Button>
                                )}
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => handleDelete(detailReport.id)}
                                    className="text-rose-600 border-rose-300 hover:bg-rose-50"
                                >
                                    <Trash2 className="h-4 w-4 mr-1" />
                                    Delete
                                </Button>
                            </div>
                        </div>
                    )}
                </DialogContent>
            </Dialog>
        </div>
    );
}
