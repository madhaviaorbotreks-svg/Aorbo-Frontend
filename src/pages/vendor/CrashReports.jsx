import { useState, useEffect, useCallback } from "react";
import {
    Smartphone,
    Monitor,
    CheckCircle,
    XCircle,
    Eye,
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
import { apiVendor } from "@/lib/api";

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

export default function VendorCrashReports() {
    const [reports, setReports] = useState([]);
    const [pagination, setPagination] = useState({});
    const [loading, setLoading] = useState(true);

    const [severity, setSeverity] = useState("all");
    const [status, setStatus] = useState("all");
    const [page, setPage] = useState(1);

    const [detailReport, setDetailReport] = useState(null);
    const [detailOpen, setDetailOpen] = useState(false);

    const fetchReports = useCallback(async () => {
        setLoading(true);
        try {
            const params = new URLSearchParams({ page, limit: 20 });
            if (severity !== "all") params.set("severity", severity);
            if (status !== "all") params.set("is_resolved", status === "resolved" ? "true" : "false");

            const res = await apiVendor.get(`/api/vendor/crash-reports?${params.toString()}`);
            if (res.success) {
                setReports(res.data.crash_reports);
                setPagination(res.data.pagination);
            }
        } catch {
            setReports([]);
        } finally {
            setLoading(false);
        }
    }, [page, severity, status]);

    useEffect(() => {
        fetchReports();
    }, [fetchReports]);

    return (
        <div>
            <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between mb-8">
                <div>
                    <h1 className="text-2xl font-bold">Crash Reports</h1>
                    <p className="text-gray-500">View session crash reports for your account</p>
                </div>
                <Button variant="outline" className="mt-4 lg:mt-0" onClick={fetchReports}>
                    <RefreshCw className="h-4 w-4 mr-2" />
                    Refresh
                </Button>
            </div>

            {/* Filters */}
            <Card className="mb-6">
                <CardContent className="pt-4">
                    <div className="flex flex-wrap gap-3 items-end">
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
                        {(severity !== "all" || status !== "all") && (
                            <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => { setSeverity("all"); setStatus("all"); setPage(1); }}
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
                    <CardTitle>Session Crash Reports</CardTitle>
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
                                        <TableHead>Screen</TableHead>
                                        <TableHead>Severity</TableHead>
                                        <TableHead className="max-w-[240px]">Error</TableHead>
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
                                                <Button
                                                    size="icon"
                                                    variant="ghost"
                                                    title="View details"
                                                    onClick={() => { setDetailReport(r); setDetailOpen(true); }}
                                                >
                                                    <Eye className="h-4 w-4" />
                                                </Button>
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

            {/* Detail Modal (read-only) */}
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
                                    <p className="font-medium flex items-center">
                                        <PlatformIcon platform={detailReport.platform} />
                                        {PLATFORM_LABELS[detailReport.platform] || detailReport.platform}
                                    </p>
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
                                        <p>{detailReport.customer.name}</p>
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

                            <p className="text-xs text-gray-400 italic">
                                Crash resolution is handled by the admin team.
                            </p>
                        </div>
                    )}
                </DialogContent>
            </Dialog>
        </div>
    );
}
