
import React from 'react';
import { InventoryFilters, CancellationPolicy, CancellationRequestStatus, AppView } from '../../../Type/inventoryTypes';
import { OPERATORS, DESTINATIONS } from './inventoryData';

interface FilterBarProps {
  filters: InventoryFilters;
  onFilterChange: (newFilters: InventoryFilters) => void;
  pendingCount: number;
  activeView: AppView;
  onViewChange: (view: AppView) => void;
}

const FilterBar: React.FC<FilterBarProps> = ({ 
  filters, 
  onFilterChange, 
  pendingCount, 
  activeView, 
  onViewChange 
}) => {
  const handleChange = (field: keyof InventoryFilters, value: any) => {
    onFilterChange({ ...filters, [field]: value });
  };

  const clearFilters = () => {
    onFilterChange({});
  };

  return (
    <div className="sticky top-0 z-50 bg-white border-b border-slate-200 shadow-sm p-4">
      <div className="max-w-7xl mx-auto flex flex-col gap-4">
        {/* Navigation & Alert Row */}
        <div className="flex justify-between items-center pb-2 border-b border-slate-100 mb-2">
          <div className="flex items-center gap-2">
            <button 
              onClick={() => onViewChange('inventory')}
              className={`px-4 py-1.5 rounded-lg text-sm font-bold transition-all ${activeView === 'inventory' ? 'bg-indigo-600 text-white' : 'text-slate-500 hover:bg-slate-100'}`}
            >
              <i className="fa-solid fa-list-ul mr-2"></i> Inventory Feed
            </button>
            <button 
              onClick={() => onViewChange('pending')}
              className={`px-4 py-1.5 rounded-lg text-sm font-bold transition-all flex items-center gap-2 ${activeView === 'pending' ? 'bg-rose-600 text-white' : 'text-slate-500 hover:bg-slate-100'}`}
            >
              <i className="fa-solid fa-clock-rotate-left"></i> Pending Requests
              {pendingCount > 0 && <span className="bg-white/20 px-1.5 rounded text-[10px]">{pendingCount}</span>}
            </button>
            <button 
              onClick={() => onViewChange('history')}
              className={`px-4 py-1.5 rounded-lg text-sm font-bold transition-all ${activeView === 'history' ? 'bg-slate-800 text-white' : 'text-slate-500 hover:bg-slate-100'}`}
            >
              <i className="fa-solid fa-history mr-2"></i> Decision History
            </button>
          </div>

          <div className="flex items-center gap-4">
            {/* Alert Bell Trigger */}
            <button 
              onClick={() => onViewChange('pending')}
              className={`relative p-2 rounded-full transition-all ${pendingCount > 0 ? 'bg-rose-50 text-rose-600 animate-pulse' : 'bg-slate-50 text-slate-400'}`}
            >
              <i className="fa-solid fa-bell text-lg"></i>
              {pendingCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-rose-600 text-white text-[9px] font-black w-4 h-4 flex items-center justify-center rounded-full shadow-sm">
                  {pendingCount}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Filters Row */}
        <div className="flex flex-wrap gap-4 items-end">
          {/* TBR ID Search */}
          <div className="flex-1 min-w-[150px]">
            <label className="block text-[10px] font-black text-slate-400 uppercase mb-1">Search ID</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
                <i className="fa-solid fa-search text-xs"></i>
              </span>
              <input
                type="text"
                className="w-full pl-8 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
                placeholder="TBR-1000"
                value={filters.tbrIdSearch || ''}
                onChange={(e) => handleChange('tbrIdSearch', e.target.value)}
              />
            </div>
          </div>

          {/* Operator Filter */}
          <div className="flex-1 min-w-[180px]">
            <label className="block text-[10px] font-black text-slate-400 uppercase mb-1">Operator</label>
            <select
              className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 cursor-pointer appearance-none"
              value={filters.operatorId || ''}
              onChange={(e) => handleChange('operatorId', e.target.value)}
            >
              <option value="">All Operators</option>
              {OPERATORS.map(op => (
                <option key={op.id} value={op.id}>{op.name}</option>
              ))}
            </select>
          </div>

          {/* Status Filter - Only show if not in specific views */}
          {activeView === 'inventory' && (
            <div className="w-[140px]">
              <label className="block text-[10px] font-black text-slate-400 uppercase mb-1">Request Status</label>
              <select
                className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 cursor-pointer"
                value={filters.requestStatus || ''}
                onChange={(e) => handleChange('requestStatus', e.target.value)}
              >
                <option value="">Any</option>
                <option value={CancellationRequestStatus.REQUESTED}>Requested</option>
                <option value={CancellationRequestStatus.NONE}>None</option>
              </select>
            </div>
          )}

          {activeView === 'history' && (
            <div className="w-[140px]">
              <label className="block text-[10px] font-black text-slate-400 uppercase mb-1">Decision</label>
              <select
                className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 cursor-pointer"
                value={filters.requestStatus || ''}
                onChange={(e) => handleChange('requestStatus', e.target.value)}
              >
                <option value="">All Processed</option>
                <option value={CancellationRequestStatus.APPROVED}>Approved</option>
                <option value={CancellationRequestStatus.REJECTED}>Rejected</option>
              </select>
            </div>
          )}

          {/* Date Filters */}
          <div className="flex gap-2 items-center min-w-[280px]">
            <div className="flex-1">
              <label className="block text-[10px] font-black text-slate-400 uppercase mb-1">From</label>
              <input
                type="date"
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                value={filters.startDate || ''}
                onChange={(e) => handleChange('startDate', e.target.value)}
              />
            </div>
            <div className="flex-1">
              <label className="block text-[10px] font-black text-slate-400 uppercase mb-1">To</label>
              <input
                type="date"
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                value={filters.endDate || ''}
                onChange={(e) => handleChange('endDate', e.target.value)}
              />
            </div>
          </div>

          <button
            onClick={clearFilters}
            className="px-4 py-2 text-indigo-600 hover:bg-indigo-50 text-xs font-black uppercase rounded-lg transition-colors border border-transparent hover:border-indigo-100"
          >
            Clear
          </button>
        </div>
      </div>
    </div>
  );
};

export default FilterBar;
