import { useState, useMemo, useEffect } from 'react';
import { TrekStatus, PolicyType } from '../Type/FinanceTypes';

export type QuickRange = 'Today' | 'This Week' | 'This Month' | 'This Year' | 'All Time' | 'Custom';
export type SortField = 'departure' | 'arrival' | 'approval';

export const useBookings = () => {
    const [searchQuery, setSearchQuery] = useState('');
    const [statusFilter, setStatusFilter] = useState<TrekStatus | 'All'>('All');
    const [policyFilter, setPolicyFilter] = useState<PolicyType | 'All'>('All');
    const [destinationFilter, setDestinationFilter] = useState('All');
    const [operatorFilter, setOperatorFilter] = useState('All');
    const [monthFilter, setMonthFilter] = useState<string>('All');

    // Dates
    const [fromDate, setFromDate] = useState('');
    const [toDate, setToDate] = useState('');
    const [quickRange, setQuickRange] = useState<QuickRange>('All Time');//'This Month'

    // Sorting & Pagination
    const [sortBy, setSortBy] = useState<SortField>('arrival');
    const [sortOrder, setSortOrder] = useState<'desc' | 'asc'>('desc');
    const [currentPage, setCurrentPage] = useState(1);

    useEffect(() => {
        setCurrentPage(1);
    }, [searchQuery, statusFilter, policyFilter, destinationFilter, operatorFilter, fromDate, toDate]);

    const applyQuickRange = (range: QuickRange) => {
        const now = new Date();
        let start = '';
        let end = '';

        const formatDate = (date: Date) => {
            const year = date.getFullYear();
            const month = String(date.getMonth() + 1).padStart(2, '0');
            const day = String(date.getDate()).padStart(2, '0');
            return `${year}-${month}-${day}`;
        };

        switch (range) {
            case 'Today':
                start = formatDate(now);
                end = formatDate(now);
                break;
            case 'This Week': {
                const current = new Date(now);
                const diff = current.getDate() - current.getDay(); // Sunday as 0
                const first = new Date(current.setDate(diff));
                const last = new Date(current.setDate(diff + 6));
                start = formatDate(first);
                end = formatDate(last);
                break;
            }
            case 'This Month': {
                const first = new Date(now.getFullYear(), now.getMonth(), 1);
                const last = new Date(now.getFullYear(), now.getMonth() + 1, 0);
                start = formatDate(first);
                end = formatDate(last);
                break;
            }
            case 'This Year': {
                const first = new Date(now.getFullYear(), 0, 1);
                const last = new Date(now.getFullYear(), 11, 31);
                start = formatDate(first);
                end = formatDate(last);
                break;
            }
            case 'All Time':
                start = '';
                end = '';
                break;
            default:
                return;
        }
        setFromDate(start);
        setToDate(end);
        setQuickRange(range);
        setMonthFilter('All');
    };

    const months = [
        "All", "January", "February", "March", "April", "May", "June",
        "July", "August", "September", "October", "November", "December"
    ];

    const handleMonthChange = (selectedMonth: string) => {
        setMonthFilter(selectedMonth);
        if (selectedMonth === 'All') {
            applyQuickRange('All Time');
            return;
        }

        const monthIndex = months.indexOf(selectedMonth) - 1;
        const year = new Date().getFullYear();
        const start = new Date(year, monthIndex, 1);
        const end = new Date(year, monthIndex + 1, 0);

        const formatDate = (date: Date) => {
            const year = date.getFullYear();
            const month = String(date.getMonth() + 1).padStart(2, '0');
            const day = String(date.getDate()).padStart(2, '0');
            return `${year}-${month}-${day}`;
        };

        setFromDate(formatDate(start));
        setToDate(formatDate(end));
        setQuickRange('Custom');
    };

    // Set default "This Month" (Full Month) on load
    useEffect(() => {
        applyQuickRange('All Time');// 'This Month'
    }, []);

    const [treks, setTreks] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    // Fetch from API
    useEffect(() => {
        const fetchTreks = async () => {
            try {
                setLoading(true);
                setError(null);

                const token = localStorage.getItem('aorboToken') || localStorage.getItem('tempToken');
                const response = await fetch(`${import.meta.env.VITE_API_BASE_URL}/api/admin/tbrs`, {
                    headers: {
                        'Authorization': `Bearer ${token}`
                    }
                });

                if (!response.ok) {
                    throw new Error(`HTTP error! status: ${response.status}`);
                }

                const data = await response.json();

                // Handle response format: { success: true, data: { tbrs: [...], pagination: {...} } }
                let treksData = [];
                
                if (data.success && data.data && Array.isArray(data.data.tbrs)) {
                    treksData = data.data.tbrs;
                } else if (data.success && Array.isArray(data.data)) {
                    treksData = data.data;
                } else if (Array.isArray(data)) {
                    treksData = data;
                } else {
                    console.error("Expected array from API but got:", data);
                    treksData = [];
                }

                setTreks(treksData);
                console.log('✅ Trek bookings loaded from backend:', treksData.length);
            } catch (err: any) {
                console.error("❌ Failed to fetch treks:", err);
                setError(err.message || 'Failed to load trek bookings');
                setTreks([]);
            } finally {
                setLoading(false);
            }
        };

        fetchTreks();
    }, []);

    const destinations = useMemo(() => {
        const sets = new Set(treks.map(t => t.destination).filter(Boolean));
        return ['All', ...Array.from(sets)].sort();
    }, [treks]);

    const operators = useMemo(() => {
        const sets = new Set(treks.map(t => t.vendor?.name).filter(Boolean));
        return ['All', ...Array.from(sets)].sort();
    }, [treks]);

    const filteredTreks = useMemo(() => {
        let result = treks.filter(t => {
            const searchStr = searchQuery.toLowerCase();
            const matchesSearch =
                (t.serviceName?.toLowerCase() || "").includes(searchStr) ||
                (t.vendor?.name?.toLowerCase() || "").includes(searchStr) ||
                (String(t.vendor?.id || "").toLowerCase()).includes(searchStr) ||
                (t.vendor?.email?.toLowerCase() || "").includes(searchStr) ||
                (t.vendor?.contact?.toLowerCase() || "").includes(searchStr) ||
                (String(t.id || "").toLowerCase()).includes(searchStr) ||
                (String(t.id || "").toLowerCase()).includes(searchStr.replace('tbr-', ''));

            const matchesStatus = statusFilter === 'All' || t.status === statusFilter;
            const matchesPolicy = policyFilter === 'All' || t.policy === policyFilter;
            const matchesDest = destinationFilter === 'All' || t.destination === destinationFilter;
            const matchesOperator = operatorFilter === 'All' || t.vendor?.name === operatorFilter;

            const arrivalDate = new Date(t.arrival);
            const matchesFrom = !fromDate || arrivalDate >= new Date(fromDate + "T00:00:00");
            const matchesTo = !toDate || arrivalDate <= new Date(toDate + "T23:59:59");

            return matchesSearch && matchesStatus && matchesPolicy && matchesDest && matchesOperator && matchesFrom && matchesTo;
        });

        // List by latest Arrival time first
        result.sort((a, b) => {
            const dateA = new Date(sortBy === 'approval' ? a.approval.time : (sortBy === 'departure' ? a.departure : a.arrival));
            const dateB = new Date(sortBy === 'approval' ? b.approval.time : (sortBy === 'departure' ? b.departure : b.arrival));

            const val = dateB.getTime() - dateA.getTime();
            return sortOrder === 'desc' ? val : -val;
        });

        return result;
    }, [treks, searchQuery, statusFilter, policyFilter, destinationFilter, operatorFilter, fromDate, toDate, sortBy, sortOrder]);

    const itemsPerPage = 10;
    const totalPages = Math.ceil(filteredTreks.length / itemsPerPage);
    const paginatedTreks = useMemo(() => {
        const start = (currentPage - 1) * itemsPerPage;
        return filteredTreks.slice(start, start + itemsPerPage);
    }, [filteredTreks, currentPage]);

    const kpis = useMemo(() => {
        return filteredTreks.reduce((acc, curr) => {
            acc.totalFee += curr.financials.totalPlatformFee;
            acc.totalComm += curr.financials.totalCommission;
            acc.totalPlatformShare += curr.financials.totalPlatformShare;
            if (curr.status === 'Completed') acc.completedCount++;
            return acc;
        }, { totalFee: 0, totalComm: 0, totalPlatformShare: 0, completedCount: 0 });
    }, [filteredTreks]);

    const toggleSort = (field: SortField) => {
        if (sortBy === field) setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
        else {
            setSortBy(field);
            setSortOrder('desc');
        }
    };

    const resetAllFilters = () => {
        setSearchQuery('');
        setStatusFilter('All');
        setPolicyFilter('All');
        setDestinationFilter('All');
        setOperatorFilter('All');
        setMonthFilter('All');
        applyQuickRange('All Time');// 'This Month'
        setSortBy('arrival');
        setSortOrder('desc');
        setCurrentPage(1);
    };

    return {
        // State
        searchQuery, setSearchQuery,
        statusFilter, setStatusFilter,
        policyFilter, setPolicyFilter,
        destinationFilter, setDestinationFilter,
        operatorFilter, setOperatorFilter,
        monthFilter, setMonthFilter, handleMonthChange,
        fromDate, setFromDate,
        toDate, setToDate,
        quickRange, setQuickRange, applyQuickRange,
        sortBy, toggleSort, sortOrder,
        currentPage, setCurrentPage,

        // Loading & Error
        loading,
        error,

        // Derived
        filteredTreks,
        paginatedTreks,
        totalPages,
        kpis,
        destinations,
        operators,
        months,

        // Actions
        resetAllFilters
    };
};
