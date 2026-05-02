import { useState, useEffect, useCallback } from "react";
import {
    Smartphone,
    Monitor,
    CheckCircle,
    XCircle,
    Eye,
    RefreshCw,
    Filter,
    Trash2,
    Calendar,
    AlertCircle,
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
    DialogFooter,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { apiAdmin } from "@/lib/api";
import { toast } from "sonner";

const SEVERITY_COLORS = {
    fatal: "bg-red-100 text-red-700 border-red-200",
    error: "bg-rose-100 text-rose-700 border-rose-200",
    warning: "bg-amber-100 text-amber-700 border-amber-200",
    info: "bg-blue-100 text-blue-700 border-blue-200",
};

const PLATFORM_LABELS = {
    mobile_ios: "iOS App",
    mobile_android: "Android App",
    admin_web: "Admin Panel",
    vendor_web: "Vendor Panel",
};

function PlatformIcon({ platform }) {
    if (platform === "mobile_ios" || platform === "mobile_android") {
        return <Smartphone className="h-4 w-4 inline mr-1 text-slate-500" />;
    }
    return <Monitor className="h-4 w-4 inline mr-1 text-slate-500" />;
}

export default function AdminCrashAnalytics() {
    const [reports, setReports] = useState([]);
    const [stats, setStats] = useState({
        total: 0,
        resolved: 0,
        unresolved: 0,
        fatalCount: 0
    });
    const [pagination, setPagination] = useState({});
    const [loading, setLoading] = useState(true);

    const [severity, setSeverity] = useState("all");
    const [status, setStatus] = useState("all");
    const [platform, setPlatform] = useState("all");
    const [page, setPage] = useState(1);

    const [detailReport, setDetailReport] = useState(null);
    const [detailOpen, setDetailOpen] = useState(false);
    const [processing, setProcessing] = useState(false);

    const fetchStats = async () => {
        try {
            const res = await apiAdmin.get("/api/admin/crash-reports/stats");
            if (res.success) {
                // Map backend field names to frontend state
                setStats({
                    total: res.data.total || 0,
                    resolved: res.data.resolved_count || 0,
                    unresolved: res.data.unresolved_count || 0,
                    fatalCount: res.data.by_severity?.fatal || 0,
                });
            }
        } catch (err) {
            console.error("Failed to fetch crash stats:", err);
        }
    };

    const fetchReports = useCallback(async () => {
        setLoading(true);
        try {
            const params = new URLSearchParams({ page, limit: 15 });
            if (severity !== "all") params.set("severity", severity);
            if (status !== "all") params.set("is_resolved", status === "resolved" ? "true" : "false");
            if (platform !== "all") params.set("platform", platform);

            const res = await apiAdmin.get(`/api/admin/crash-reports?${params.toString()}`);
            if (res.success) {
                setReports(res.data.crash_reports);
                setPagination(res.data.pagination);
            }
        } catch (error) {
            console.error("Failed to fetch crash reports:", error);
            setReports([]);
        } finally {
            setLoading(false);
        }
    }, [page, severity, status, platform]);

    useEffect(() => {
        fetchReports();
        fetchStats();
    }, [fetchReports]);

    const handleResolve = async (id) => {
        setProcessing(true);
        try {
            const res = await apiAdmin.put(`/api/admin/crash-reports/${id}/resolve`);
            if (res.success) {
                toast.success("Crash report marked as resolved");
                setDetailOpen(false);
                fetchReports();
                fetchStats();
            }
        } catch (err) {
            toast.error("Failed to resolve crash report");
        } finally {
            setProcessing(false);
        }
    };

    const handleDelete = async (id) => {
        if (!confirm("Are you sure you want to delete this crash report?")) return;
        
        try {
            const res = await apiAdmin.delete(`/api/admin/crash-reports/${id}`);
            if (res.success) {
                toast.success("Crash report deleted");
                setDetailOpen(false);
                fetchReports();
                fetchStats();
            }
        } catch (err) {
            toast.error("Failed to delete crash report");
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight text-slate-900 font-outfit">Crash Analytics</h1>
                    <p className="text-slate-500 text-sm">Monitor platform stability and system-wide application errors</p>
                </div>
                <div className="flex gap-2">
                    <Button variant="outline" size="sm" onClick={() => { fetchReports(); fetchStats(); }}>
                        <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
                        Refresh Data
                    </Button>
                </div>
            </div>

            {/* Stats Overview */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <Card className="border-none shadow-sm bg-white overflow-hidden group">
                    <div className="h-1 bg-slate-200 group-hover:bg-slate-400 transition-colors" />
                    <CardHeader className="pb-2 flex flex-row items-center justify-between">
                        <CardTitle className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Total Crashes</CardTitle>
                        <AlertCircle className="h-4 w-4 text-slate-400" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-black text-slate-900">{stats.total || 0}</div>
                        <p className="text-[10px] text-slate-400 mt-1 uppercase">All time recorded</p>
                    </CardContent>
                </Card>

                <Card className="border-none shadow-sm bg-white overflow-hidden group">
                    <div className="h-1 bg-red-400 group-hover:bg-red-500 transition-colors" />
                    <CardHeader className="pb-2 flex flex-row items-center justify-between">
                        <CardTitle className="text-xs font-semibold text-red-500 uppercase tracking-wider">Fatal Errors</CardTitle>
                        <XCircle className="h-4 w-4 text-red-400" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-black text-slate-900">{stats.fatalCount || 0}</div>
                        <p className="text-[10px] text-slate-400 mt-1 uppercase">Critical mission-stopping</p>
                    </CardContent>
                </Card>

                <Card className="border-none shadow-sm bg-white overflow-hidden group">
                    <div className="h-1 bg-amber-400 group-hover:bg-amber-500 transition-colors" />
                    <CardHeader className="pb-2 flex flex-row items-center justify-between">
                        <CardTitle className="text-xs font-semibold text-amber-500 uppercase tracking-wider">Pending Action</CardTitle>
                        <RefreshCw className="h-4 w-4 text-amber-400" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-black text-slate-900">{stats.unresolved || 0}</div>
                        <p className="text-[10px] text-slate-400 mt-1 uppercase">Requires investigation</p>
                    </CardContent>
                </Card>

                <Card className="border-none shadow-sm bg-white overflow-hidden group">
                    <div className="h-1 bg-emerald-400 group-hover:bg-emerald-500 transition-colors" />
                    <CardHeader className="pb-2 flex flex-row items-center justify-between">
                        <CardTitle className="text-xs font-semibold text-emerald-500 uppercase tracking-wider">Resolved</CardTitle>
                        <CheckCircle className="h-4 w-4 text-emerald-400" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-black text-slate-900">{stats.resolved || 0}</div>
                        <p className="text-[10px] text-slate-400 mt-1 uppercase">Fixed and closed</p>
                    </CardContent>
                </Card>
            </div>

            {/* Filters */}
            <Card className="border-none shadow-sm">
                <CardContent className="py-4">
                    <div className="flex flex-wrap gap-4 items-center">
                        <div className="flex items-center gap-2">
                            <Filter className="h-4 w-4 text-slate-400" />
                            <span className="text-sm font-semibold text-slate-700">Filters:</span>
                        </div>
                        
                        <Select value={platform} onValueChange={(v) => { setPlatform(v); setPage(1); }}>
                            <SelectTrigger className="w-[140px] h-9 border-slate-200">
                                <SelectValue placeholder="Platform" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">All Platforms</SelectItem>
                                <SelectItem value="mobile_ios">iOS App</SelectItem>
                                <SelectItem value="mobile_android">Android App</SelectItem>
                                <SelectItem value="admin_web">Admin Panel</SelectItem>
                                <SelectItem value="vendor_web">Vendor Panel</SelectItem>
                            </SelectContent>
                        </Select>

                        <Select value={severity} onValueChange={(v) => { setSeverity(v); setPage(1); }}>
                            <SelectTrigger className="w-[140px] h-9 border-slate-200">
                                <SelectValue placeholder="Severity" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">All Severity</SelectItem>
                                <SelectItem value="fatal">Fatal</SelectItem>
                                <SelectItem value="error">Error</SelectItem>
                                <SelectItem value="warning">Warning</SelectItem>
                                <SelectItem value="info">Info</SelectItem>
                            </SelectContent>
                        </Select>

                        <Select value={status} onValueChange={(v) => { setStatus(v); setPage(1); }}>
                            <SelectTrigger className="w-[140px] h-9 border-slate-200">
                                <SelectValue placeholder="Status" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">All Status</SelectItem>
                                <SelectItem value="unresolved">Open / Unresolved</SelectItem>
                                <SelectItem value="resolved">Resolved</SelectItem>
                            </SelectContent>
                        </Select>

                        {(severity !== "all" || status !== "all" || platform !== "all") && (
                            <Button
                                variant="ghost"
                                size="sm"
                                className="text-slate-500 hover:text-slate-900 h-9"
                                onClick={() => { setSeverity("all"); setStatus("all"); setPlatform("all"); setPage(1); }}
                            >
                                Reset Filters
                            </Button>
                        )}
                    </div>
                </CardContent>
            </Card>

            {/* Main Table */}
            <Card className="border-none shadow-sm overflow-hidden">
                <CardContent className="p-0">
                    {loading ? (
                        <div className="py-20 text-center">
                            <RefreshCw className="h-8 w-8 animate-spin mx-auto text-blue-500 mb-2" />
                            <p className="text-slate-500 animate-pulse font-medium">Analyzing diagnostic data...</p>
                        </div>
                    ) : reports.length === 0 ? (
                        <div className="py-20 text-center">
                            <CheckCircle className="h-10 w-10 mx-auto text-emerald-400 mb-2" />
                            <p className="text-slate-500 font-medium font-outfit">Your system is stable. No crash reports found.</p>
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <Table>
                                <TableHeader className="bg-slate-50/50">
                                    <TableRow>
                                        <TableHead className="w-[100px] text-[10px] font-bold uppercase tracking-wider text-slate-400 px-6 py-4">ID</TableHead>
                                        <TableHead className="text-[10px] font-bold uppercase tracking-wider text-slate-400 px-4 py-4">Context</TableHead>
                                        <TableHead className="text-[10px] font-bold uppercase tracking-wider text-slate-400 px-4 py-4 text-center">Platform</TableHead>
                                        <TableHead className="text-[10px] font-bold uppercase tracking-wider text-slate-400 px-4 py-4">Severity</TableHead>
                                        <TableHead className="text-[10px] font-bold uppercase tracking-wider text-slate-400 px-4 py-4 max-w-[300px]">Error Message</TableHead>
                                        <TableHead className="text-[10px] font-bold uppercase tracking-wider text-slate-400 px-4 py-4">Date</TableHead>
                                        <TableHead className="text-[10px] font-bold uppercase tracking-wider text-slate-400 px-4 py-4 text-center">Status</TableHead>
                                        <TableHead className="text-[10px] font-bold uppercase tracking-wider text-slate-400 px-6 py-4 text-right">Action</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {reports.map((r) => (
                                        <TableRow key={r.id} className="hover:bg-slate-50/50 transition-colors border-slate-100">
                                            <TableCell className="font-mono text-[10px] font-bold text-slate-400 px-6">
                                                {r.report_id}
                                            </TableCell>
                                            <TableCell className="px-4">
                                                <div className="space-y-0.5">
                                                    <p className="text-xs font-bold text-slate-700">{r.screen_name}</p>
                                                    <p className="text-[10px] text-slate-400">
                                                        {r.vendor ? `Vendor: ${r.vendor.business_name}` : r.customer ? `Customer: ${r.customer.name}` : 'Session Level'}
                                                    </p>
                                                </div>
                                            </TableCell>
                                            <TableCell className="px-4 text-center">
                                                <div className="flex items-center justify-center" title={PLATFORM_LABELS[r.platform]}>
                                                    <PlatformIcon platform={r.platform} />
                                                    <span className="text-[10px] font-medium text-slate-500 uppercase tracking-tighter">
                                                        {r.platform.split('_')[1]}
                                                    </span>
                                                </div>
                                            </TableCell>
                                            <TableCell className="px-4">
                                                <Badge variant="outline" className={`px-2 py-0 h-5 border-none shadow-none text-[10px] font-bold uppercase ${SEVERITY_COLORS[r.severity] || "bg-gray-100 text-gray-700"}`}>
                                                    {r.severity}
                                                </Badge>
                                            </TableCell>
                                            <TableCell className="px-4 max-w-[300px]">
                                                <p className="text-xs text-slate-600 truncate font-mono" title={r.error_message}>
                                                    {r.error_message}
                                                </p>
                                            </TableCell>
                                            <TableCell className="px-4">
                                                <div className="flex items-center gap-1.5 text-slate-500">
                                                    <Calendar className="h-3 w-3" />
                                                    <span className="text-[10px] font-medium font-outfit">
                                                        {new Date(r.created_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                                                    </span>
                                                </div>
                                            </TableCell>
                                            <TableCell className="px-4 text-center">
                                                {r.is_resolved ? (
                                                    <div className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-600 uppercase tracking-wider">
                                                        <CheckCircle className="h-3 w-3" />
                                                        Resolved
                                                    </div>
                                                ) : (
                                                    <div className="inline-flex items-center gap-1 text-[10px] font-bold text-rose-500 uppercase tracking-wider">
                                                        <AlertCircle className="h-3 w-3" />
                                                        Open
                                                    </div>
                                                )}
                                            </TableCell>
                                            <TableCell className="px-6 text-right">
                                                <Button
                                                    size="icon"
                                                    variant="ghost"
                                                    className="h-8 w-8 text-slate-400 hover:text-blue-600 hover:bg-blue-50"
                                                    onClick={() => { setDetailReport(r); setDetailOpen(true); }}
                                                >
                                                    <Eye className="h-4 w-4" />
                                                </Button>
                                            </TableCell>
                                        </TableRow>                                    ))}
                                </TableBody>
                            </Table>

                            {/* Pagination */}
                            {pagination.total_pages > 1 && (
                                <div className="flex items-center justify-between px-6 py-4 bg-slate-50/50 border-t border-slate-100">
                                    <p className="text-xs text-slate-500 font-medium uppercase tracking-wider font-outfit">
                                        Showing <span className="font-bold text-slate-900">{reports.length}</span> of <span className="font-bold text-slate-900">{pagination.total_count}</span> incidents
                                    </p>
                                    <div className="flex gap-2">
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            className="h-8 border-slate-200"
                                            disabled={!pagination.has_prev}
                                            onClick={() => setPage((p) => p - 1)}
                                        >
                                            Prev
                                        </Button>
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            className="h-8 border-slate-200"
                                            disabled={!pagination.has_next}
                                            onClick={() => setPage((p) => p + 1)}
                                        >
                                            Next
                                        </Button>
                                    </div>
                                </div>
                            )}
                        </div>
                    )}
                </CardContent>
            </Card>

            {/* Detailed View Modal */}
            <Dialog open={detailOpen} onOpenChange={setDetailOpen}>
                <DialogContent className="max-w-3xl max-h-[90vh] overflow-hidden flex flex-col p-0 border-none rounded-xl">
                    <DialogHeader className="p-6 bg-slate-900 text-white rounded-t-xl">
                        <div className="flex items-center justify-between">
                            <div className="space-y-1">
                                <DialogTitle className="text-xl font-black font-outfit uppercase tracking-wider flex items-center gap-3">
                                    <AlertCircle className="h-5 w-5 text-red-500" />
                                    Incident Analysis
                                </DialogTitle>
                                <p className="text-slate-400 text-xs font-mono uppercase tracking-widest">{detailReport?.report_id}</p>
                            </div>
                            <div className="text-right">
                                <Badge variant="outline" className={`border-none px-3 py-1 font-black uppercase text-[10px] tracking-widest ${SEVERITY_COLORS[detailReport?.severity] || "bg-slate-800 text-slate-400"}`}>
                                    {detailReport?.severity}
                                </Badge>
                            </div>
                        </div>
                    </DialogHeader>

                    {detailReport && (
                        <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-white">
                            <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 pb-6 border-b border-slate-100">
                                <div className="space-y-1">
                                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Platform</p>
                                    <div className="flex items-center gap-2">
                                        <PlatformIcon platform={detailReport.platform} />
                                        <p className="text-sm font-bold text-slate-800">{PLATFORM_LABELS[detailReport.platform] || detailReport.platform}</p>
                                    </div>
                                </div>
                                <div className="space-y-1">
                                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Primary Context</p>
                                    <p className="text-sm font-bold text-slate-800">{detailReport.screen_name}</p>
                                </div>
                                <div className="space-y-1">
                                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Timestamp</p>
                                    <p className="text-sm font-bold text-slate-800 font-outfit">{new Date(detailReport.created_at).toLocaleString()}</p>
                                </div>
                                <div className="space-y-1">
                                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Status</p>
                                    <Badge variant="outline" className={`h-6 border-none px-2 uppercase text-[10px] font-black ${detailReport.is_resolved ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-500'}`}>
                                        {detailReport.is_resolved ? 'Resolved' : 'Active'}
                                    </Badge>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-2">
                                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Affected Stakeholder</p>
                                    <div className="p-3 bg-slate-50 rounded-lg border border-slate-100">
                                        {detailReport.vendor ? (
                                            <div className="space-y-1">
                                                <p className="text-xs font-bold text-slate-900">{detailReport.vendor.business_name}</p>
                                                <p className="text-[10px] text-slate-500 tracking-wider">VENDOR LEVEL ACCOUNT</p>
                                            </div>
                                        ) : detailReport.customer ? (
                                            <div className="space-y-1">
                                                <p className="text-xs font-bold text-slate-900">{detailReport.customer.name}</p>
                                                <p className="text-[10px] text-slate-500 tracking-wider">END CUSTOMER MOBILE</p>
                                            </div>
                                        ) : (
                                            <p className="text-xs font-bold text-slate-500 tracking-wider italic">SYSTEM LEVEL / UNAUTHENTICATED SESSION</p>
                                        )}
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Session Key</p>
                                    <div className="p-3 bg-slate-50 rounded-lg border border-slate-100 flex items-center justify-between">
                                        <code className="text-[10px] font-mono font-bold text-slate-700">{detailReport.session_id || 'N/A'}</code>
                                        <RefreshCw className="h-3 w-3 text-slate-300" />
                                    </div>
                                </div>
                            </div>

                            <Card className="border-rose-100 bg-rose-50/30 overflow-hidden shadow-none">
                                <CardHeader className="py-3 px-4 bg-rose-50 border-b border-rose-100">
                                    <p className="text-[10px] font-bold text-rose-700 uppercase tracking-widest">Captured Exception Message</p>
                                </CardHeader>
                                <CardContent className="p-4">
                                    <p className="text-sm font-mono font-bold text-rose-900 leading-relaxed whitespace-pre-wrap break-words">
                                        {detailReport.error_message}
                                    </p>
                                </CardContent>
                            </Card>

                            {detailReport.stack_trace && (
                                <div className="space-y-2">
                                    <div className="flex items-center justify-between">
                                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">System Stack Trace</p>
                                        <Badge className="bg-slate-900 text-emerald-400 border-none text-[8px] tracking-widest">DEBUG MODE</Badge>
                                    </div>
                                    <div className="relative group">
                                        <pre className="bg-slate-900 text-slate-300 p-5 rounded-xl text-xs font-mono overflow-x-auto whitespace-pre-wrap leading-6 border border-slate-800 max-h-60 shadow-inner">
                                            {detailReport.stack_trace}
                                        </pre>
                                        <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                            <Button size="icon" variant="secondary" className="h-7 w-7 bg-slate-800 border-slate-700 hover:bg-slate-700" onClick={() => { navigator.clipboard.writeText(detailReport.stack_trace); toast.info('Stack trace copied to clipboard'); }}>
                                                <FileClock className="h-3 w-3 text-slate-300" />
                                            </Button>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {detailReport.device_info && (
                                <div className="space-y-2">
                                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Environment & Device Specification</p>
                                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                                        {Object.entries(detailReport.device_info).map(([key, value]) => (
                                            <div key={key} className="bg-slate-50 p-3 rounded-lg border border-slate-100 text-center">
                                                <p className="text-[8px] font-bold text-slate-400 uppercase tracking-widest mb-1">{key.replace('_', ' ')}</p>
                                                <p className="text-xs font-black text-slate-700 font-outfit uppercase truncate">{String(value)}</p>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                    )}

                    <DialogFooter className="p-6 bg-slate-50 border-t border-slate-100 flex-row justify-between gap-4">
                        <Button 
                            variant="destructive" 
                            size="sm"
                            className="bg-rose-50 text-rose-600 hover:bg-rose-100 hover:text-rose-700 border-none px-6 font-bold uppercase tracking-widest text-[10px]"
                            onClick={() => handleDelete(detailReport?.id)}
                        >
                            <Trash2 className="h-4 w-4 mr-2" />
                            Purge Report
                        </Button>
                        <div className="flex gap-3">
                            {!detailReport?.is_resolved && (
                                <Button 
                                    size="sm"
                                    className="bg-emerald-600 text-white hover:bg-emerald-700 shadow-lg shadow-emerald-200 px-6 font-bold uppercase tracking-widest text-[10px]"
                                    disabled={processing}
                                    onClick={() => handleResolve(detailReport?.id)}
                                >
                                    <CheckCircle className="h-4 w-4 mr-2" />
                                    {processing ? 'Processing...' : 'Mark Resolved'}
                                </Button>
                            )}
                            <Button 
                                variant="outline" 
                                size="sm" 
                                className="px-6 font-bold uppercase tracking-widest text-[10px]"
                                onClick={() => setDetailOpen(false)}
                            >
                                Close Modal
                            </Button>
                        </div>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}
