
import React, { useState, useMemo, useRef, useEffect } from 'react';
import Modal from './Modal';
import { Sector, Vendor, VendorStatus, SectorName } from '../../../Type/vendorCommissionTypes';

interface VendorsListModalProps {
  sectors: Sector[];
  initialSectorName: SectorName;
  onClose: () => void;
}

type SortKey = 'credibilityScore' | 'lastLogin' | 'totalRevenue' | 'riskScore';

const VendorsListModal: React.FC<VendorsListModalProps> = ({ sectors, initialSectorName, onClose }) => {
  const [activeSectorName, setActiveSectorName] = useState<SectorName>(initialSectorName);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<VendorStatus | 'All'>('All');
  const [sortKey, setSortKey] = useState<SortKey>('credibilityScore');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  
  // Tooltip state
  const [tooltipVendorId, setTooltipVendorId] = useState<string | null>(null);

  const activeSector = useMemo(() => 
    sectors.find(s => s.name === activeSectorName) || sectors[0]
  , [sectors, activeSectorName]);

  const filteredVendors = useMemo(() => {
    return activeSector.vendors.filter(vendor => {
      const matchesSearch = 
        vendor.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
        vendor.id.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesStatus = statusFilter === 'All' || vendor.status === statusFilter;
      return matchesSearch && matchesStatus;
    }).sort((a, b) => {
      let valA = a[sortKey];
      let valB = b[sortKey];
      
      // Handle Date sorting
      if (valA instanceof Date) valA = valA.getTime();
      if (valB instanceof Date) valB = valB.getTime();

      if (sortOrder === 'asc') {
        return valA > valB ? 1 : -1;
      } else {
        return valA < valB ? 1 : -1;
      }
    });
  }, [activeSector, searchQuery, statusFilter, sortKey, sortOrder]);

  const handleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortOrder(prev => prev === 'asc' ? 'desc' : 'asc');
    } else {
      setSortKey(key);
      setSortOrder('desc');
    }
  };

  const getTheme = () => {
    switch (activeSectorName) {
      case SectorName.High: return 'bg-indigo-50 text-indigo-700 ring-indigo-500/30';
      case SectorName.Medium: return 'bg-teal-50 text-teal-700 ring-teal-500/30';
      case SectorName.Low: return 'bg-rose-50 text-rose-700 ring-rose-500/30';
      default: return 'bg-slate-50 text-slate-700 ring-slate-500/30';
    }
  };

  const themeClass = getTheme();

  // Metrics Calculation
  const projectedFees = activeSector.vendors.reduce((acc, v) => acc + (v.totalRevenue * activeSector.currentCommission / 100), 0);
  const avgScore = (activeSector.vendors.reduce((acc, v) => acc + v.credibilityScore, 0) / activeSector.vendors.length).toFixed(2);
  const suspiciousCount = activeSector.vendors.filter(v => v.disputesCount > 0 || v.cancellationsCount > 2).length;

  const formatMoney = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        maximumFractionDigits: 0
    }).format(amount);
  };

  return (
    <Modal onClose={onClose} title="Vendor Analysis Dashboard" size="full">
      <div id="vendor-modal-content" className="flex flex-col space-y-6">
        
        {/* Top Stats Cards */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-6 flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6">
          <div className="flex-1">
             <div className="flex items-center justify-between mb-2">
                <div>
                    <h2 className="text-xl font-bold text-slate-800">Sector Performance</h2>
                    <p className="text-sm text-slate-500">Overview for {activeSectorName}</p>
                </div>
                {/* Sector Tabs */}
                <div className="flex bg-slate-100 p-1 rounded-lg">
                    {[SectorName.High, SectorName.Medium, SectorName.Low].map(name => (
                        <button
                            key={name}
                            onClick={() => setActiveSectorName(name)}
                            className={`px-3 py-1.5 text-xs font-bold rounded-md transition-all ${activeSectorName === name ? 'bg-white shadow text-indigo-600' : 'text-slate-500 hover:text-slate-700'}`}
                        >
                            {name.replace(' Credibility', '')}
                        </button>
                    ))}
                </div>
             </div>

             <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 mt-4">
                <div className={`p-4 rounded-xl ${themeClass} bg-opacity-50`}>
                    <div className="flex items-center gap-1.5 mb-1">
                        <span className="text-[10px] uppercase font-bold tracking-wider opacity-70">Projected Fees</span>
                        <span className="w-1.5 h-1.5 rounded-full bg-current"></span>
                    </div>
                    <p className="text-2xl font-extrabold tracking-tight">₹{(projectedFees/100000).toFixed(2)}L</p>
                    <p className="text-[10px] font-medium opacity-60 mt-1">Based on live {activeSector.currentCommission}% rate</p>
                </div>

                <div className="p-4 rounded-xl border border-slate-200 bg-white">
                    <p className="text-[10px] text-slate-400 uppercase font-bold tracking-wider mb-1">Avg. Score</p>
                    <p className="text-3xl font-bold text-slate-800">{avgScore}</p>
                </div>
                
                <div className="p-4 rounded-xl border border-slate-200 bg-white">
                    <p className="text-[10px] text-slate-400 uppercase font-bold tracking-wider mb-1">Total Vendors</p>
                    <p className="text-3xl font-bold text-slate-800">{activeSector.vendors.length}</p>
                </div>

                <div className="p-4 rounded-xl border border-slate-200 bg-white">
                    <p className="text-[10px] text-slate-400 uppercase font-bold tracking-wider mb-1">Risk Count</p>
                    <div className="flex items-baseline gap-1">
                        <p className="text-3xl font-bold text-amber-600">{suspiciousCount}</p>
                        <span className="text-xs font-bold text-slate-400">susp.</span>
                    </div>
                </div>
             </div>
          </div>
        </div>

        {/* Filters & Search */}
        <div className="flex flex-col sm:flex-row gap-4 justify-between bg-slate-50 p-4 rounded-xl border border-slate-200">
          <div className="relative flex-1 max-w-md">
            <input
              type="text"
              placeholder="Search vendors by name or ID..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-sm shadow-sm"
            />
            <svg className="w-5 h-5 text-slate-400 absolute left-3 top-2.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
          </div>
          
          <div className="flex items-center gap-2" id="vendor-status-filter">
             <label className="text-sm font-medium text-slate-500 whitespace-nowrap">Filter Status:</label>
             <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as any)}
                className="bg-white border border-slate-300 rounded-lg text-sm px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500 shadow-sm"
             >
                <option value="All">All Statuses</option>
                <option value={VendorStatus.Active}>Active</option>
                <option value={VendorStatus.Suspended}>Suspended</option>
                <option value={VendorStatus.Banned}>Banned</option>
             </select>
          </div>
        </div>

        {/* Table Container - Fixed Height for Scrolling */}
        <div className="bg-white rounded-xl shadow border border-slate-200 flex flex-col h-[600px] overflow-hidden">
            {/* Table Header */}
            <div id="vendor-table-header" className="grid grid-cols-12 gap-4 px-6 py-4 bg-slate-50 border-b border-slate-200 text-xs font-bold text-slate-400 uppercase tracking-wider shrink-0">
                <div className="col-span-3">Vendor Identity</div>
                <div className="col-span-2">Contact Details</div>
                <div 
                    className="col-span-2 cursor-pointer hover:text-indigo-600 flex items-center gap-1"
                    onClick={() => handleSort('credibilityScore')}
                >
                    Credibility 
                    {sortKey === 'credibilityScore' && (sortOrder === 'asc' ? '↑' : '↓')}
                </div>
                <div className="col-span-2 flex items-center gap-1 cursor-pointer hover:text-indigo-600">
                    Revenue Distribution
                    <span className="text-[10px] text-indigo-500">ℹ</span>
                </div>
                <div className="col-span-1 text-center cursor-pointer hover:text-indigo-600" onClick={() => handleSort('totalRevenue')}>
                    Comp. Treks
                    {sortKey === 'totalRevenue' && (sortOrder === 'asc' ? '↑' : '↓')}
                </div>
                <div 
                    className="col-span-2 text-right cursor-pointer hover:text-indigo-600"
                    onClick={() => handleSort('riskScore')}
                >
                    Risk Factors
                    {sortKey === 'riskScore' && (sortOrder === 'asc' ? '↑' : '↓')}
                </div>
            </div>

            {/* Scrollable Body */}
            <div className="overflow-y-auto custom-scrollbar flex-1 p-0">
                {filteredVendors.length > 0 ? (
                    <div className="divide-y divide-slate-100">
                        {filteredVendors.map((vendor, index) => {
                            // Calculate live financial impact for this vendor
                            const fee = (vendor.totalRevenue * activeSector.currentCommission / 100);
                            const net = vendor.totalRevenue - fee;

                            // Calculate Rating Score (R) for display
                            let ratingScore = 1;
                            if (vendor.avgRating >= 4.6) ratingScore = 5;
                            else if (vendor.avgRating >= 4.1) ratingScore = 4;
                            else if (vendor.avgRating >= 3.6) ratingScore = 3;
                            else if (vendor.avgRating >= 3.0) ratingScore = 2;

                            // Calculate Dispute Score (D) for display
                            const disputeScoreRaw = 5 - (vendor.avgResolutionDays * 0.35);
                            const disputeScore = Math.max(1, disputeScoreRaw).toFixed(1);

                            // Calculate Cancellation Score (C) for display
                            const cancelScoreRaw = 5 - (vendor.vendorFaultCancellations * 0.5);
                            const cancelScore = Math.max(1, cancelScoreRaw).toFixed(1);

                            return (
                            <div key={vendor.id} className="grid grid-cols-12 gap-4 px-6 py-4 hover:bg-slate-50 transition-colors items-center group relative">
                                {/* Vendor Identity */}
                                <div className="col-span-3">
                                    <div className="flex items-center">
                                        <div className={`h-10 w-10 rounded-full flex items-center justify-center text-sm font-bold mr-3 ${
                                            vendor.status === 'Active' ? 'bg-indigo-100 text-indigo-700' : 'bg-slate-200 text-slate-600'
                                        }`}>
                                            {vendor.name.substring(0, 2).toUpperCase()}
                                        </div>
                                        <div>
                                            <p className="text-sm font-bold text-slate-900">{vendor.name}</p>
                                            <p className="text-xs text-slate-400 font-mono">{vendor.id}</p>
                                        </div>
                                    </div>
                                </div>

                                {/* Contact */}
                                <div className="col-span-2">
                                    <p className="text-xs text-slate-600 flex items-center gap-1 mb-1">
                                        <svg className="w-3 h-3 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>
                                        <span className="truncate max-w-[120px]" title={vendor.contactEmail}>{vendor.contactEmail}</span>
                                    </p>
                                    <p className="text-xs text-slate-600 flex items-center gap-1">
                                        <svg className="w-3 h-3 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" /></svg>
                                        {vendor.contactPhone}
                                    </p>
                                </div>

                                {/* Credibility Score */}
                                <div className="col-span-2 relative" id={`credibility-cell-${index}`}>
                                    <button 
                                        className="bg-indigo-50 text-indigo-700 px-3 py-1 rounded-full text-sm font-bold hover:bg-indigo-100 transition-colors"
                                        onMouseEnter={() => setTooltipVendorId(vendor.id)}
                                        onMouseLeave={() => setTooltipVendorId(null)}
                                    >
                                        {vendor.credibilityScore.toFixed(2)}
                                    </button>
                                    {tooltipVendorId === vendor.id && (
                                        <div className="absolute top-full left-0 mt-2 w-64 bg-slate-800 text-white text-xs rounded-lg p-3 shadow-xl z-50 pointer-events-none animate-in fade-in zoom-in-95 duration-150">
                                            <p className="font-bold text-slate-300 border-b border-slate-600 pb-1 mb-2 uppercase tracking-wide">Credibility Breakdown</p>
                                            <div className="space-y-1.5">
                                                <div className="flex justify-between">
                                                    <span className="text-slate-400">Rating ({vendor.avgRating}):</span>
                                                    <span className="font-mono text-emerald-400">Score {ratingScore}.0 (60%)</span>
                                                </div>
                                                <div className="flex justify-between">
                                                    <span className="text-slate-400">Resolution ({vendor.avgResolutionDays}d):</span>
                                                    <span className="font-mono text-blue-400">Score {disputeScore} (25%)</span>
                                                </div>
                                                <div className="flex justify-between">
                                                    <span className="text-slate-400">Faults ({vendor.vendorFaultCancellations}):</span>
                                                    <span className="font-mono text-amber-400">Score {cancelScore} (15%)</span>
                                                </div>
                                                <div className="border-t border-slate-600 pt-1 mt-1 flex justify-between font-bold">
                                                    <span>Total:</span>
                                                    <span>{vendor.credibilityScore.toFixed(2)} / 5.0</span>
                                                </div>
                                            </div>
                                            <div className="absolute -top-1 left-4 w-2 h-2 bg-slate-800 transform rotate-45"></div>
                                        </div>
                                    )}
                                </div>

                                {/* Financial Impact / Revenue Distribution - DETAILED VIEW */}
                                <div className="col-span-2 flex flex-col justify-center h-full py-1">
                                    <div className="flex justify-between items-baseline mb-1">
                                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Total Sales</span>
                                        <span className="text-xs font-extrabold text-slate-800">{formatMoney(vendor.totalRevenue)}</span>
                                    </div>
                                    
                                    <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden flex mb-1.5 ring-1 ring-slate-100">
                                        <div className="bg-emerald-500 h-full" style={{ width: `${100 - activeSector.currentCommission}%` }}></div>
                                        <div className="bg-rose-500 h-full" style={{ width: `${activeSector.currentCommission}%` }}></div>
                                    </div>

                                    <div className="space-y-0.5">
                                        <div className="flex justify-between items-center text-[10px]">
                                             <span className="text-emerald-700 font-semibold flex items-center gap-1.5">
                                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                                                Vendor Net
                                            </span>
                                             <span className="font-mono font-medium text-emerald-700">{formatMoney(net)}</span>
                                        </div>
                                        <div className="flex justify-between items-center text-[10px]">
                                             <span className="text-rose-700 font-semibold flex items-center gap-1.5">
                                                <span className="w-1.5 h-1.5 rounded-full bg-rose-500"></span>
                                                Platform ({activeSector.currentCommission}%)
                                            </span>
                                             <span className="font-mono font-medium text-rose-700">{formatMoney(fee)}</span>
                                        </div>
                                    </div>
                                </div>

                                {/* Comp. Treks */}
                                <div className="col-span-1 text-center">
                                    <span className="text-xs font-bold text-slate-600 bg-slate-100 px-2 py-1 rounded-lg">
                                        {vendor.totalTreks}
                                    </span>
                                </div>

                                {/* Risk Factors & Status */}
                                <div className="col-span-2 text-right">
                                    <div className="flex flex-col items-end gap-1">
                                         <div className="flex items-center gap-1">
                                            {vendor.status === 'Suspended' && <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse"></span>}
                                            {vendor.status === 'Banned' && <span className="w-2 h-2 rounded-full bg-red-600"></span>}
                                            <span className={`text-[10px] uppercase font-bold tracking-wider ${
                                                vendor.status === 'Active' ? 'text-emerald-600' : 
                                                vendor.status === 'Suspended' ? 'text-amber-600' : 'text-red-600'
                                            }`}>
                                                {vendor.status}
                                            </span>
                                         </div>
                                         <div className="flex gap-2 text-[10px]">
                                            <span className="text-slate-400" title="Cancellations">Cncl: <b className="text-slate-700">{vendor.cancellationsCount}</b></span>
                                            <span className="text-slate-400" title="Disputes">Disp: <b className="text-slate-700">{vendor.disputesCount}</b></span>
                                         </div>
                                         <span className="text-[10px] font-bold px-1.5 rounded bg-slate-100 text-slate-600 border border-slate-200 mt-1" title="Calculated Risk Score">
                                             Risk Score: {vendor.riskScore}
                                         </span>
                                    </div>
                                </div>
                            </div>
                        )})}
                    </div>
                ) : (
                    <div className="flex flex-col items-center justify-center h-64 text-slate-400">
                        <svg className="w-12 h-12 mb-3 text-slate-200" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                        <p>No vendors found matching your criteria.</p>
                    </div>
                )}
            </div>
            
            {/* Table Footer */}
            <div className="bg-slate-50 border-t border-slate-200 px-6 py-3 flex justify-between items-center text-xs text-slate-500">
                <span>Showing <span className="font-bold text-slate-700">{filteredVendors.length}</span> of <span className="font-bold text-slate-700">{activeSector.vendors.length}</span> vendors</span>
                <span className="italic">Scores updated daily at 00:00 UTC</span>
            </div>
        </div>
      </div>
    </Modal>
  );
};

export default VendorsListModal;
