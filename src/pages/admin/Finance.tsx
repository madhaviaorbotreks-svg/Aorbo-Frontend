import React from 'react';
import Header from './finance/Header';
import StatCard from './finance/StatCard';
import TrekCard from './finance/TrekCard';
import { LayoutDashboard, CheckCircle, Wallet, Briefcase, CalendarDays, RotateCcw, ArrowUpDown, ChevronLeft, ChevronRight } from 'lucide-react';
import { QuickRange, useBookings } from '../../hooks/useBookings';

const AdminFinance = () => {
    const {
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
        loading,
        error,
        paginatedTreks,
        filteredTreks,
        totalPages,
        kpis,
        destinations,
        operators,
        months,
        resetAllFilters
    } = useBookings();

    // Show loading state
    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-[#F0F4F8]">
                <div className="text-center">
                    <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                    <p className="text-slate-600 font-bold text-lg">Loading trek bookings...</p>
                </div>
            </div>
        );
    }

    // Show error state
    if (error) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-[#F0F4F8]">
                <div className="text-center max-w-md">
                    <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                        <LayoutDashboard className="text-red-600" size={32} />
                    </div>
                    <h2 className="text-2xl font-black text-slate-900 mb-2">Connection Error</h2>
                    <p className="text-slate-600 mb-4">{error}</p>
                    <button
                        onClick={() => window.location.reload()}
                        className="bg-blue-600 text-white px-6 py-2 rounded-lg font-bold hover:bg-blue-700 transition-colors"
                    >
                        Retry
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#F0F4F8] text-slate-900 pb-20 relative overflow-x-hidden selection:bg-blue-500/30 font-medium">
            {/* Abstract Background Elements */}
            <div className="fixed top-0 left-0 w-full h-[600px] bg-gradient-to-b from-blue-100/60 to-transparent pointer-events-none" />
            <div className="fixed top-[-10%] right-[-5%] w-[800px] h-[800px] bg-purple-200/20 rounded-full blur-[120px] pointer-events-none" />
            <div className="fixed top-[20%] left-[-10%] w-[600px] h-[600px] bg-blue-200/20 rounded-full blur-[120px] pointer-events-none" />

            <Header searchQuery={searchQuery} setSearchQuery={setSearchQuery} />

            <main className="max-w-[1920px] mx-auto p-6 lg:p-10 space-y-10 relative z-10 mt-6">

                {/* KPI SECTION */}
                <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
                    <StatCard label="Total Platform Share" value={`₹${kpis.totalPlatformShare.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`} icon={<LayoutDashboard size={24} />} />
                    <StatCard label="Total Platform Fee" value={`₹${kpis.totalFee.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`} icon={<CheckCircle size={24} />} />
                    <StatCard label="Total Commission" value={`₹${kpis.totalComm.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`} icon={<Wallet size={24} />} />
                    <StatCard label="Treks Completed" value={kpis.completedCount} icon={<Briefcase size={24} />} />
                </section>

                {/* CONTROLS SECTION */}
                <div className="flex flex-col 2xl:flex-row gap-8 items-start">

                    {/* Main Filters Panel */}
                    <section className="flex-1 bg-white/90 backdrop-blur-xl p-8 rounded-[2rem] border border-white/50 shadow-sm w-full">
                        <div className="flex flex-wrap items-center justify-between gap-8 mb-8">
                            <div className="flex items-center gap-5">
                                <div className="w-16 h-16 bg-slate-900 text-white rounded-3xl flex items-center justify-center shadow-2xl shadow-slate-900/20">
                                    <Wallet size={28} />
                                </div>
                                <div>
                                    <h2 className="text-2xl font-black text-slate-900 uppercase tracking-tight">Financial Audit</h2>
                                    <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mt-1">Manage & Track Bookings</p>
                                </div>
                            </div>

                            <div className="flex items-center p-2 bg-slate-100 rounded-2xl overflow-x-auto no-scrollbar gap-1">
                                {(['Today', 'This Week', 'This Month', 'This Year', 'All Time'] as QuickRange[]).map((range) => (
                                    <button
                                        key={range}
                                        onClick={() => applyQuickRange(range)}
                                        className={`px-5 py-2.5 text-xs font-bold rounded-xl transition-all whitespace-nowrap ${quickRange === range ? 'bg-white text-blue-700 shadow-md shadow-slate-200 scale-100' : 'text-slate-500 hover:text-slate-900 hover:bg-slate-200/50'}`}
                                    >
                                        {range}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 xl:grid-cols-6 gap-5">
                            {/* Larger Input Styles */}
                            <div className="space-y-2 col-span-1">
                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest pl-2">From Date</label>
                                <input type="date" value={fromDate} onChange={(e) => { setFromDate(e.target.value); setQuickRange('Custom'); setMonthFilter('All'); }} className="w-full px-4 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl text-xs font-bold outline-none focus:ring-4 focus:ring-blue-500/10 transition-all hover:border-slate-300" />
                            </div>
                            <div className="space-y-2 col-span-1">
                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest pl-2">To Date</label>
                                <input type="date" value={toDate} onChange={(e) => { setToDate(e.target.value); setQuickRange('Custom'); setMonthFilter('All'); }} className="w-full px-4 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl text-xs font-bold outline-none focus:ring-4 focus:ring-blue-500/10 transition-all hover:border-slate-300" />
                            </div>

                            <div className="space-y-2 col-span-1">
                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest pl-2">Month</label>
                                <div className="relative">
                                    <select value={monthFilter} onChange={(e) => handleMonthChange(e.target.value)} className="w-full pl-4 pr-10 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl text-xs font-bold outline-none appearance-none cursor-pointer focus:ring-4 focus:ring-blue-500/10 hover:border-slate-300">
                                        {months.map(m => <option key={m} value={m}>{m}</option>)}
                                    </select>
                                    <CalendarDays size={16} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                                </div>
                            </div>

                            <div className="space-y-2 col-span-1">
                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest pl-2">Status</label>
                                <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value as any)} className="w-full px-4 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl text-xs font-bold outline-none cursor-pointer focus:ring-4 focus:ring-blue-500/10 hover:border-slate-300">
                                    <option value="All">All Statuses</option>
                                    <option value="Upcoming">Upcoming</option>
                                    <option value="Ongoing">Ongoing</option>
                                    <option value="Completed">Completed</option>
                                    <option value="Cancelled">Cancelled</option>
                                </select>
                            </div>

                            <div className="space-y-2 col-span-1">
                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest pl-2">Operator</label>
                                <select value={operatorFilter} onChange={(e) => setOperatorFilter(e.target.value)} className="w-full px-4 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl text-xs font-bold outline-none cursor-pointer focus:ring-4 focus:ring-blue-500/10 hover:border-slate-300">
                                    {operators.map(op => <option key={op} value={op}>{op}</option>)}
                                </select>
                            </div>

                            <div className="space-y-2 col-span-1">
                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest pl-2">Policy</label>
                                <select value={policyFilter} onChange={(e) => setPolicyFilter(e.target.value as any)} className="w-full px-4 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl text-xs font-bold outline-none cursor-pointer focus:ring-4 focus:ring-blue-500/10 hover:border-slate-300">
                                    <option value="All">All Policies</option>
                                    <option value="Flexible">Flexible</option>
                                    <option value="Standard">Standard</option>
                                </select>
                            </div>

                            <div className="space-y-2 col-span-1">
                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest pl-2">Destination</label>
                                <select value={destinationFilter} onChange={(e) => setDestinationFilter(e.target.value)} className="w-full px-4 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl text-xs font-bold outline-none cursor-pointer focus:ring-4 focus:ring-blue-500/10 hover:border-slate-300">
                                    {destinations.map(dest => <option key={dest} value={dest}>{dest}</option>)}
                                </select>
                            </div>

                            <div className="md:col-span-2 xl:col-span-6 pt-4 flex justify-end">
                                <button onClick={resetAllFilters} className="px-8 py-3 text-xs font-black text-slate-600 uppercase flex items-center gap-3 rounded-2xl bg-slate-100 hover:bg-slate-200 hover:text-slate-900 transition-all active:scale-95">
                                    <RotateCcw size={16} /> Reset Filters
                                </button>
                            </div>
                        </div>
                    </section>
                </div>

                {/* LIST SECTION */}
                <section className="space-y-8">
                    <div className="flex items-end justify-between px-2">
                        <div>
                            <h3 className="text-2xl font-black text-slate-900 tracking-tight">Booking Records</h3>
                            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-2">
                                Displaying {paginatedTreks.length} of {filteredTreks.length} available records
                            </p>
                        </div>

                        <div className="flex items-center gap-3 bg-white p-1.5 rounded-2xl border border-slate-200 shadow-sm">
                            <button onClick={() => toggleSort('arrival')} className={`px-5 py-2.5 text-xs font-bold rounded-xl transition-all flex items-center gap-2 ${sortBy === 'arrival' ? 'bg-slate-900 text-white shadow-lg shadow-slate-900/20' : 'text-slate-500 hover:bg-slate-50'}`}>
                                <ArrowUpDown size={14} /> Arrival {sortBy === 'arrival' && (sortOrder === 'asc' ? '↑' : '↓')}
                            </button>
                            <button onClick={() => toggleSort('departure')} className={`px-5 py-2.5 text-xs font-bold rounded-xl transition-all flex items-center gap-2 ${sortBy === 'departure' ? 'bg-slate-900 text-white shadow-lg shadow-slate-900/20' : 'text-slate-500 hover:bg-slate-50'}`}>
                                <ArrowUpDown size={14} /> Departure {sortBy === 'departure' && (sortOrder === 'asc' ? '↑' : '↓')}
                            </button>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 gap-5">
                        {paginatedTreks.map((trek) => (
                            <TrekCard key={trek.id} trek={trek} />
                        ))}

                        {paginatedTreks.length === 0 && (
                            <div className="bg-white/60 border-2 border-dashed border-slate-300 rounded-[2rem] py-40 text-center backdrop-blur-sm">
                                <div className="w-20 h-20 bg-slate-100 text-slate-400 rounded-full flex items-center justify-center mx-auto mb-6">
                                    <LayoutDashboard size={40} />
                                </div>
                                <h4 className="text-xl font-black text-slate-900 uppercase tracking-tight">No records found</h4>
                                <p className="text-slate-400 text-sm font-bold uppercase tracking-widest mt-2">Try adjusting your date or status filters</p>
                            </div>
                        )}
                    </div>

                    {/* PAGINATION */}
                    {totalPages > 1 && (
                        <div className="flex justify-center mt-16">
                            <div className="bg-white px-3 py-3 rounded-[1.25rem] border border-slate-200 shadow-xl shadow-slate-200/50 flex items-center gap-3">
                                <button
                                    onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                                    disabled={currentPage === 1}
                                    className="w-12 h-12 flex items-center justify-center rounded-xl bg-slate-50 text-slate-600 hover:bg-slate-100 disabled:opacity-30 disabled:hover:bg-slate-50 transition-all font-bold group"
                                >
                                    <ChevronLeft size={20} className="group-hover:-translate-x-0.5 transition-transform" />
                                </button>

                                <div className="flex items-center px-6">
                                    <span className="text-xs font-black text-slate-400 uppercase tracking-widest">
                                        Page <span className="text-slate-900 text-base mx-1">{currentPage}</span> / <span className="mx-1">{totalPages}</span>
                                    </span>
                                </div>

                                <button
                                    onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                                    disabled={currentPage === totalPages}
                                    className="w-12 h-12 flex items-center justify-center rounded-xl bg-slate-50 text-slate-600 hover:bg-slate-100 disabled:opacity-30 disabled:hover:bg-slate-50 transition-all font-bold group"
                                >
                                    <ChevronRight size={20} className="group-hover:translate-x-0.5 transition-transform" />
                                </button>
                            </div>
                        </div>
                    )}
                </section>
            </main>

            <footer className="text-center py-16 mt-16 opacity-40">
                <p className="text-xs text-slate-500 font-black tracking-[0.4em] uppercase">SummitFinance v4.1 • Enterprise Terminal</p>
            </footer>
        </div>
    );
};

export default AdminFinance;
