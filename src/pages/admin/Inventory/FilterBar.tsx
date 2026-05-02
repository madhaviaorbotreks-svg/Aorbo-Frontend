import React from 'react';
import {
  InventoryFilters,
  AppView
} from '../../../Type/inventoryTypes';

interface FilterBarProps {
  filters: InventoryFilters;
  onFilterChange: (newFilters: InventoryFilters) => void;
  activeView: AppView;
  onViewChange: (view: AppView) => void;
  requestCount: number;
  operators: { id: string, name: string, businessName?: string }[];
  statusFilter: string;
  onStatusFilterChange: (status: string) => void;
}

const FilterBar: React.FC<FilterBarProps> = ({
  filters,
  onFilterChange,
  activeView,
  onViewChange,
  requestCount,
  operators,
  statusFilter,
  onStatusFilterChange
}) => {
  const handleChange = (field: keyof InventoryFilters, value: any) => {
    onFilterChange({ ...filters, [field]: value });
  };

  const clearFilters = () => {
    onFilterChange({});
    onStatusFilterChange('ALL');
  };

  return (
    <div className="sticky top-0 z-50 bg-white border-b border-slate-200 shadow-sm p-4">
      <div className="max-w-7xl mx-auto flex flex-col gap-4">

        {/* ================= Navigation ================= */}
        <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
          <button
            onClick={() => onViewChange('inventory')}
            className={`px-4 py-1.5 rounded-lg text-sm font-bold transition-all
              ${activeView === 'inventory'
                ? 'bg-indigo-600 text-white shadow-md'
                : 'text-slate-500 hover:bg-slate-100'
              }`}
          >
            <i className="fa-solid fa-list-ul mr-2"></i>
            Inventory
          </button>

          <button
            onClick={() => onViewChange('requests')}
            className={`px-4 py-1.5 rounded-lg text-sm font-bold transition-all flex items-center gap-2
              ${activeView === 'requests'
                ? 'bg-amber-600 text-white shadow-md'
                : 'text-slate-500 hover:bg-slate-100'
              }`}
          >
            <i className="fa-solid fa-code-pull-request"></i>
            <span>Requests {requestCount > 0 && <span className={`ml-1 px-1.5 py-0.5 rounded-md text-[10px] ${activeView === 'requests' ? 'bg-white/20 text-white' : 'bg-amber-100 text-amber-600'}`}>{requestCount}</span>}</span>
          </button>

          <button
            onClick={() => onViewChange('audit')}
            className={`px-4 py-1.5 rounded-lg text-sm font-bold transition-all
              ${activeView === 'audit'
                ? 'bg-slate-800 text-white shadow-md'
                : 'text-slate-500 hover:bg-slate-100'
              }`}
          >
            <i className="fa-solid fa-clock-rotate-left mr-2"></i>
            Audit Log
          </button>
        </div>

        {/* ================= Inventory Filters ================= */}
        {activeView === 'inventory' && (
          <div className="flex flex-wrap gap-4 items-end animate-in fade-in slide-in-from-top-1 duration-300">

            {/* Search Filter */}
            <div className="flex-1 min-w-[150px]">
              <label className="block text-[10px] font-black text-slate-500 uppercase mb-1">
                Search TBR ID / Trek Name
              </label>
              <input
                type="text"
                className="w-full px-4 py-2 bg-white border border-slate-300 rounded-lg text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-colors"
                placeholder="TBR-1000 or Trek Name"
                value={filters.tbrIdSearch || ''}
                onChange={(e) =>
                  handleChange('tbrIdSearch', e.target.value)
                }
              />
            </div>

            {/* Operator Filter */}
            <div className="flex-1 min-w-[180px]">
              <label className="block text-[10px] font-black text-slate-500 uppercase mb-1">
                Operator
              </label>
              <select
                className="w-full px-4 py-2 bg-white border border-slate-300 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-colors cursor-pointer"
                value={filters.operatorId || ''}
                onChange={(e) =>
                  handleChange('operatorId', e.target.value)
                }
              >
                <option value="">All Operators</option>
                {operators.map(op => (
                  <option key={op.id} value={op.id}>
                    {op.businessName || op.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Status Filter */}
            <div className="w-[160px]">
              <label className="block text-[10px] font-black text-slate-500 uppercase mb-1">
                Status
              </label>
              <select
                className="w-full px-4 py-2 bg-white border border-slate-300 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-colors cursor-pointer"
                value={statusFilter}
                onChange={(e) => onStatusFilterChange(e.target.value)}
              >
                <option value="ALL">All</option>
                <option value="ONGOING">Ongoing</option>
                <option value="UPCOMING">Upcoming</option>
                <option value="COMPLETED">Completed</option>
                <option value="CANCELLED">Cancelled</option>
              </select>
            </div>

            {/* Date Range Filter */}
            <div className="flex gap-2 items-center min-w-[280px]">
              <div className="flex-1">
                <label className="block text-[10px] font-black text-slate-500 uppercase mb-1">
                  From
                </label>
                <input
                  type="date"
                  className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-colors"
                  value={filters.startDate || ''}
                  onChange={(e) =>
                    handleChange('startDate', e.target.value)
                  }
                />
              </div>

              <div className="flex-1">
                <label className="block text-[10px] font-black text-slate-500 uppercase mb-1">
                  To
                </label>
                <input
                  type="date"
                  className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-colors"
                  value={filters.endDate || ''}
                  onChange={(e) =>
                    handleChange('endDate', e.target.value)
                  }
                />
              </div>
            </div>

            {/* Clear Button */}
            <button
              onClick={clearFilters}
              className="px-4 py-2 text-indigo-700 hover:bg-indigo-50 text-xs font-black uppercase rounded-lg border border-transparent hover:border-indigo-100 transition-all"
            >
              Clear
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default FilterBar;