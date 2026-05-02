import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const BASE_URL = (import.meta.env.VITE_API_BASE_URL ?? '') + '/api/admin';

async function apiFetch(path) {
    const token = localStorage.getItem('aorboToken') || localStorage.getItem('tempToken');
    const res = await fetch(`${BASE_URL}${path}`, {
        headers: {
            'Content-Type': 'application/json',
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const json = await res.json();
    return json.data;
}

const fmt = (n) => `₹${Number(n ?? 0).toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;

const STATUS_BADGE = {
    financially_locked: 'bg-emerald-100 text-emerald-800',
    completed:          'bg-blue-100 text-blue-800',
    active:             'bg-yellow-100 text-yellow-800',
    cancelled:          'bg-red-100 text-red-800',
};

export default function AdminFinanceTax() {
    const currentYear = new Date().getFullYear();
    const [viewType, setViewType] = useState('tbr'); // 'tbr' | 'yearly'
    const [year,    setYear]    = useState(currentYear);

    const getDefaultWeek = () => {
        const now = new Date();
        const start = new Date(now);
        start.setDate(now.getDate() - now.getDay());
        start.setHours(0,0,0,0);
        const end = new Date(start);
        end.setDate(start.getDate() + 6);
        end.setHours(23,59,59,999);
        return { start, end };
    };

    const [dateRange,   setDateRange]   = useState(getDefaultWeek());
    const [summary,     setSummary]     = useState(null);
    const [totals,      setTotals]      = useState(null);
    const [tbrRecords,  setTbrRecords]  = useState([]);
    const [tbrPagination, setTbrPagination] = useState(null);
    const [tbrPage,     setTbrPage]     = useState(1);
    const [statusFilter, setStatusFilter] = useState('');
    const [loading,     setLoading]     = useState(true);
    const [error,       setError]       = useState('');

    // Yearly summary KPIs
    useEffect(() => {
        if (viewType !== 'yearly') return;
        setLoading(true);
        setError('');
        apiFetch(`/taxes/summary?year=${year}`)
            .then(data => { setSummary(data.summary); setTotals(data.totals); })
            .catch(err => setError(err.message))
            .finally(() => setLoading(false));
    }, [year, viewType]);

    // TBR-level data
    useEffect(() => {
        if (viewType !== 'tbr') return;
        setLoading(true);
        setError('');
        let path = `/taxes/tbr?page=${tbrPage}&limit=20`;
        if (statusFilter) path += `&status=${statusFilter}`;
        apiFetch(path)
            .then(data => { setTbrRecords(data.records); setTbrPagination(data.pagination); })
            .catch(err => setError(err.message))
            .finally(() => setLoading(false));
    }, [viewType, tbrPage, statusFilter]);

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between flex-wrap gap-3">
                <h1 className="text-2xl font-bold">Tax Management</h1>
                <div className="flex gap-3 items-center flex-wrap">
                    <select
                        className="border rounded px-3 py-1 text-sm bg-blue-50 border-blue-200 font-semibold"
                        value={viewType}
                        onChange={e => { setViewType(e.target.value); setTbrPage(1); }}
                    >
                        <option value="tbr">TBR Level (Recommended)</option>
                        <option value="yearly">Yearly Summary</option>
                    </select>

                    {viewType === 'tbr' && (
                        <select
                            className="border rounded px-3 py-1 text-sm"
                            value={statusFilter}
                            onChange={e => { setStatusFilter(e.target.value); setTbrPage(1); }}
                        >
                            <option value="">All Statuses</option>
                            <option value="financially_locked">Financially Locked</option>
                            <option value="completed">Completed</option>
                            <option value="active">Active</option>
                            <option value="cancelled">Cancelled</option>
                        </select>
                    )}

                    {viewType === 'yearly' && (
                        <select
                            className="border rounded px-3 py-1 text-sm"
                            value={year}
                            onChange={e => setYear(Number(e.target.value))}
                        >
                            {[currentYear, currentYear - 1, currentYear - 2].map(y => (
                                <option key={y} value={y}>{y}</option>
                            ))}
                        </select>
                    )}
                </div>
            </div>

            {error && (
                <div className="rounded bg-red-50 border border-red-200 p-3 text-sm text-red-600">
                    Failed to load tax data: {error}
                </div>
            )}

            {/* ── TBR VIEW ──────────────────────────────────────────────────── */}
            {viewType === 'tbr' && (
                <Card>
                    <CardHeader>
                        <CardTitle>TBR Tax Records — Aggregated per Trek Booking Record</CardTitle>
                        <p className="text-xs text-gray-400 mt-1">
                            One row per batch (TBR). Financial fields are immutable once the batch reaches
                            <span className="font-semibold"> financially_locked</span> status (T+72h after end date).
                            TDS 1% is deducted at TBR settlement, not per booking.
                        </p>
                    </CardHeader>
                    <CardContent>
                        {loading ? (
                            <p className="text-gray-400 text-sm py-6 text-center">Loading…</p>
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="w-full text-xs min-w-[1400px]">
                                    <thead>
                                        <tr className="border-b text-left text-gray-500 uppercase tracking-wider">
                                            <th className="pb-3 pr-3 font-semibold">TBR ID</th>
                                            <th className="pb-3 pr-3 font-semibold">Vendor</th>
                                            <th className="pb-3 pr-3 font-semibold">Trek</th>
                                            <th className="pb-3 pr-3 font-semibold">End Date</th>
                                            <th className="pb-3 pr-3 font-semibold">Status</th>
                                            <th className="pb-3 pr-3 font-semibold">Bkgs</th>
                                            <th className="pb-3 pr-3 text-right font-semibold">Base Fare</th>
                                            <th className="pb-3 pr-3 text-right font-semibold">GST 5%</th>
                                            <th className="pb-3 pr-3 text-right font-semibold">Commission</th>
                                            <th className="pb-3 pr-3 text-right font-semibold">Comm GST 18%</th>
                                            <th className="pb-3 pr-3 text-right font-semibold">Plat. Fee</th>
                                            <th className="pb-3 pr-3 text-right font-semibold">TDS 1%</th>
                                            <th className="pb-3 pr-3 text-right font-semibold">CXL Deduction</th>
                                            <th className="pb-3 text-right font-semibold text-emerald-700">Vendor Share</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {tbrRecords.length === 0 ? (
                                            <tr>
                                                <td colSpan={14} className="py-8 text-center text-gray-400">No TBR records found.</td>
                                            </tr>
                                        ) : tbrRecords.map(r => (
                                            <tr key={r.tbr_id} className="border-b last:border-0 hover:bg-gray-50 transition-colors">
                                                <td className="py-3 pr-3 font-mono font-bold text-indigo-600">{r.tbr_id}</td>
                                                <td className="py-3 pr-3">
                                                    <div className="font-semibold text-gray-800">{r.vendor_name}</div>
                                                    <div className="text-gray-400 text-[10px]">ID: {r.vendor_id}</div>
                                                </td>
                                                <td className="py-3 pr-3 text-gray-600 max-w-[160px] truncate" title={r.trek_name}>{r.trek_name}</td>
                                                <td className="py-3 pr-3 text-gray-500 whitespace-nowrap">
                                                    {r.end_date ? new Date(r.end_date).toLocaleDateString('en-IN') : '—'}
                                                </td>
                                                <td className="py-3 pr-3">
                                                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${STATUS_BADGE[r.status] ?? 'bg-gray-100 text-gray-600'}`}>
                                                        {r.status?.replace('_', ' ')}
                                                    </span>
                                                </td>
                                                <td className="py-3 pr-3 text-center font-semibold">
                                                    <span className="text-blue-700">{r.confirmed_bookings}</span>
                                                    {r.cancelled_bookings > 0 && <span className="text-red-400 ml-1">({r.cancelled_bookings} cxl)</span>}
                                                </td>
                                                <td className={`py-3 pr-3 text-right font-semibold ${r.is_locked ? 'text-gray-800' : 'text-gray-400 italic'}`}>
                                                    {r.is_locked ? fmt(r.base_fare_final) : '—'}
                                                </td>
                                                <td className={`py-3 pr-3 text-right text-green-700 ${!r.is_locked && 'text-gray-400 italic'}`}>
                                                    {r.is_locked ? fmt(r.gst_final) : '—'}
                                                </td>
                                                <td className={`py-3 pr-3 text-right text-orange-600 ${!r.is_locked && 'text-gray-400 italic'}`}>
                                                    {r.is_locked ? fmt(r.commission_final) : '—'}
                                                </td>
                                                <td className={`py-3 pr-3 text-right text-amber-600 ${!r.is_locked && 'text-gray-400 italic'}`}>
                                                    {r.is_locked ? fmt(r.commission_gst_final) : '—'}
                                                </td>
                                                <td className={`py-3 pr-3 text-right text-blue-600 ${!r.is_locked && 'text-gray-400 italic'}`}>
                                                    {r.is_locked ? fmt(r.platform_fee_final) : '—'}
                                                </td>
                                                <td className={`py-3 pr-3 text-right text-rose-600 ${!r.is_locked && 'text-gray-400 italic'}`}>
                                                    {r.is_locked ? fmt(r.tds_final) : '—'}
                                                </td>
                                                <td className={`py-3 pr-3 text-right text-red-600 ${!r.is_locked && 'text-gray-400 italic'}`}>
                                                    {r.is_locked ? fmt(r.cancellation_deduction_final) : '—'}
                                                </td>
                                                <td className={`py-3 text-right font-black text-emerald-700 ${!r.is_locked && 'text-gray-400 italic'}`}>
                                                    {r.is_locked ? fmt(r.vendor_share_final) : 'Pending lock'}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}

                        {tbrPagination && tbrPagination.total_pages > 1 && (
                            <div className="flex items-center justify-between mt-4 text-sm">
                                <span className="text-gray-500">
                                    Page {tbrPagination.current_page} of {tbrPagination.total_pages} ({tbrPagination.total_items} TBRs)
                                </span>
                                <div className="flex gap-2">
                                    <button
                                        className="px-3 py-1 border rounded disabled:opacity-40"
                                        disabled={tbrPage <= 1}
                                        onClick={() => setTbrPage(p => p - 1)}
                                    >Prev</button>
                                    <button
                                        className="px-3 py-1 border rounded disabled:opacity-40"
                                        disabled={tbrPage >= tbrPagination.total_pages}
                                        onClick={() => setTbrPage(p => p + 1)}
                                    >Next</button>
                                </div>
                            </div>
                        )}
                    </CardContent>
                </Card>
            )}

            {/* ── YEARLY SUMMARY VIEW ───────────────────────────────────────── */}
            {viewType === 'yearly' && (
                <>
                    {totals && (
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                            {[
                                { label: 'Total GST Collected',   value: fmt(totals.total_gst) },
                                { label: 'Platform Fees',          value: fmt(totals.total_platform_fees) },
                                { label: 'Total Revenue',          value: fmt(totals.total_revenue) },
                                { label: 'Total Bookings',         value: (totals.booking_count ?? 0).toLocaleString() },
                            ].map(kpi => (
                                <Card key={kpi.label}>
                                    <CardContent className="pt-4">
                                        <p className="text-xs text-gray-500 mb-1">{kpi.label}</p>
                                        <p className="text-xl font-bold">{kpi.value}</p>
                                    </CardContent>
                                </Card>
                            ))}
                        </div>
                    )}

                    <Card>
                        <CardHeader>
                            <CardTitle>Monthly GST Summary — {year}</CardTitle>
                        </CardHeader>
                        <CardContent>
                            {loading ? (
                                <p className="text-gray-400 text-sm">Loading…</p>
                            ) : (
                                <div className="overflow-x-auto">
                                    <table className="w-full text-sm">
                                        <thead>
                                            <tr className="border-b text-left text-gray-500 text-xs uppercase">
                                                <th className="pb-2 pr-4">Month</th>
                                                <th className="pb-2 pr-4 text-right">Bookings</th>
                                                <th className="pb-2 pr-4 text-right">Revenue</th>
                                                <th className="pb-2 pr-4 text-right">GST (5%)</th>
                                                <th className="pb-2 text-right">Platform Fees</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {(summary ?? []).map(row => (
                                                <tr key={row.month} className="border-b last:border-0 hover:bg-gray-50">
                                                    <td className="py-2 pr-4 font-medium">{row.month}</td>
                                                    <td className="py-2 pr-4 text-right text-gray-600">{row.booking_count}</td>
                                                    <td className="py-2 pr-4 text-right">{fmt(row.total_revenue)}</td>
                                                    <td className="py-2 pr-4 text-right text-green-600">{fmt(row.total_gst)}</td>
                                                    <td className="py-2 text-right text-blue-600">{fmt(row.total_platform_fees)}</td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </>
            )}
        </div>
    );
}
