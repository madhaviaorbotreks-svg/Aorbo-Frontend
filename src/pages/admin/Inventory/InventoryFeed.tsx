import React, { useMemo } from 'react';
import { Trek, PaginationState, Filters } from '../../../Type/inventoryTypes';
import FilterBar from './FilterBar';
import TrekCard from './TrekCard';

interface InventoryFeedProps {
  onOpenFinancials: (tbrId: string) => void;
  onOpenDetails: (tbrId: string) => void;
  treks: Trek[];
  pagination: PaginationState;
  filters: Filters;
  onPageChange: (page: number) => void;
  onLimitChange: (limit: number) => void;
  onFilterChange: (filters: Partial<Filters>) => void;
  onClearFilters: () => void;
  isLoading: boolean;
}

const InventoryFeed: React.FC<InventoryFeedProps> = ({
  onOpenFinancials,
  onOpenDetails,
  treks,
  pagination,
  filters,
  onPageChange,
  onLimitChange,
  onFilterChange,
  onClearFilters,
  isLoading
}) => {
  // Calculate week date range based on weekOffset
  const getWeekDateRange = (weekOffset: number) => {
    const now = new Date();
    const currentDay = now.getDay(); // 0 = Sunday, 1 = Monday, etc.
    const daysToMonday = currentDay === 0 ? 6 : currentDay - 1; // Days to subtract to get to Monday
    
    // Calculate Monday of current week
    const mondayOfCurrentWeek = new Date(now);
    mondayOfCurrentWeek.setDate(now.getDate() - daysToMonday);
    mondayOfCurrentWeek.setHours(0, 0, 0, 0);
    
    // Add week offset
    const start = new Date(mondayOfCurrentWeek);
    start.setDate(mondayOfCurrentWeek.getDate() + (weekOffset * 7));
    
    // Calculate Sunday of that week
    const end = new Date(start);
    end.setDate(start.getDate() + 6);
    end.setHours(23, 59, 59, 999);
    
    return { start, end };
  };

  // Calculate current week offset from filters
  const currentWeekOffset = useMemo(() => {
    if (!filters.startDate) return 0;
    
    const fromDate = new Date(filters.startDate);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    // Calculate difference in weeks
    const diffTime = fromDate.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return Math.floor(diffDays / 7);
  }, [filters.startDate]);

  const dateRange = getWeekDateRange(currentWeekOffset);

  const handleWeekChange = (weekOffset: number) => {
    const newDateRange = getWeekDateRange(weekOffset);
    
    // Update filters with new date range for API call
    const newFilters: Partial<Filters> = {
      startDate: newDateRange.start.toISOString().split('T')[0], // YYYY-MM-DD format
      endDate: newDateRange.end.toISOString().split('T')[0], // YYYY-MM-DD format
    };
    
    onFilterChange(newFilters);
    onPageChange(1); // Reset to first page
  };

  const handleLocalFilterChange = (newLocalFilters: any) => {
    // Convert local filter format to API filter format
    const apiFilters: Partial<Filters> = {};
    if (newLocalFilters.searchId !== undefined) {
      apiFilters.search = newLocalFilters.searchId;
    }
    if (newLocalFilters.status !== undefined && newLocalFilters.status !== 'Any') {
      apiFilters.status = newLocalFilters.status;
    }
    if (newLocalFilters.operator !== undefined && newLocalFilters.operator !== 'All Operators') {
      apiFilters.operatorId = newLocalFilters.operator;
    }
    if (newLocalFilters.fromDate) {
      apiFilters.date_from = newLocalFilters.fromDate;
    }
    if (newLocalFilters.toDate) {
      apiFilters.date_to = newLocalFilters.toDate;
    }
    onFilterChange(apiFilters);
    onPageChange(1);
  };

  const handleClearFilters = () => {
    // Clear all filters and reset to current week
    const clearedFilters = {
      search: '',
      status: '',
      operatorId: '',
      startDate: '',
      endDate: '',
      destination_id: '',
      showAll: '',
    };
    
    onFilterChange(clearedFilters);
    onPageChange(1);
  };

  const formatDateLabel = (date: Date) => 
    date.toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit', year: 'numeric' });

  // Convert API filters to local filter format for FilterBar display
  const localFilters = useMemo(() => ({
    searchId: filters.search || '',
    operator: filters.operatorId || 'All Operators',
    status: filters.status || 'Any',
    fromDate: filters.date_from || '',
    toDate: filters.date_to || ''
  }), [filters]);

  return (
    <div className="space-y-6">
      <FilterBar filters={localFilters} setFilters={handleLocalFilterChange} onClear={handleClearFilters} />
      
      {/* Custom Week Navigator */}
      <div className="flex items-center justify-between bg-white px-6 py-3 rounded-xl shadow-sm border">
        <button onClick={() => handleWeekChange(currentWeekOffset - 1)} className="p-2 hover:bg-gray-100 rounded-full text-gray-600 transition">
          <i className="fas fa-chevron-left"></i>
        </button>
        
        <div className="flex flex-col items-center">
          <span className="text-[10px] font-black text-indigo-600 uppercase tracking-widest mb-1">Timeline Navigation</span>
          <div className="flex items-center space-x-6">
            <button 
              onClick={() => handleWeekChange(currentWeekOffset - 1)}
              className={`text-xs font-bold transition ${currentWeekOffset === -1 ? 'text-indigo-600 underline underline-offset-4' : 'text-gray-400 hover:text-gray-600'}`}
            >
              PREVIOUS WEEK
            </button>
            <div className={`px-5 py-2 rounded-xl text-sm font-black transition-all cursor-pointer ${currentWeekOffset === 0 ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-100' : 'bg-gray-100 text-gray-600'}`} onClick={() => handleWeekChange(0)}>
              {currentWeekOffset === 0 ? 'THIS WEEK' : 'WEEK VIEW'}: {formatDateLabel(dateRange.start)} – {formatDateLabel(dateRange.end)}
            </div>
            <button 
              onClick={() => handleWeekChange(currentWeekOffset + 1)}
              className={`text-xs font-bold transition ${currentWeekOffset === 1 ? 'text-indigo-600 underline underline-offset-4' : 'text-gray-400 hover:text-gray-600'}`}
            >
              NEXT WEEK
            </button>
          </div>
        </div>

        <button onClick={() => handleWeekChange(currentWeekOffset + 1)} className="p-2 hover:bg-gray-100 rounded-full text-gray-600 transition">
          <i className="fas fa-chevron-right"></i>
        </button>
        
        {/* Show All Button */}
        <button 
          onClick={() => {
            const allFilters: Partial<Filters> = { showAll: 'true', startDate: '', endDate: '' };
            onFilterChange(allFilters);
            onPageChange(1);
          }}
          className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-600 text-xs font-bold rounded-lg transition-colors"
        >
          SHOW ALL
        </button>
      </div>

      {/* Items per page selector */}
      <div className="flex justify-between items-center">
        <div className="text-sm text-gray-500">
          Showing {((pagination.page - 1) * pagination.limit) + 1} to {Math.min(pagination.page * pagination.limit, pagination.total)} of {pagination.total} treks
        </div>
        <div className="flex items-center space-x-2">
          <span className="text-sm text-gray-500">Show:</span>
          <select 
            value={pagination.limit}
            onChange={(e) => onLimitChange(Number(e.target.value))}
            className="border rounded-lg px-3 py-1 text-sm"
          >
            <option value="10">10</option>
            <option value="15">15</option>
            <option value="20">20</option>
            <option value="50">50</option>
          </select>
          <span className="text-sm text-gray-500">per page</span>
        </div>
      </div>
      {/* Loading State */}
      {isLoading ? (
        <div className="flex justify-center items-center py-20">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
        </div>
      ) : (
        <>
          {/* Card Grid */}
          <div className="grid grid-cols-1 gap-6">
            {treks.length > 0 ? (
              treks.map(trek => (
                <TrekCard 
                  key={trek.id} 
                  trek={trek} 
                  onOpenFinancials={onOpenFinancials} 
                  onOpenDetails={onOpenDetails} 
                />
              ))
            ) : (
              <div className="bg-white p-20 text-center rounded-2xl border border-dashed text-gray-400 italic">
                No treks found for the selected filters.
              </div>
            )}
          </div>

          {/* Pagination */}
          {pagination.totalPages > 1 && (
            <div className="flex justify-center mt-8 space-x-2">
              <button
                onClick={() => onPageChange(pagination.page - 1)}
                disabled={pagination.page === 1}
                className="w-10 h-10 rounded-lg border bg-white text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                ←
              </button>
              {Array.from({ length: Math.min(5, pagination.totalPages) }, (_, i) => {
                let pageNum;
                if (pagination.totalPages <= 5) {
                  pageNum = i + 1;
                } else if (pagination.page <= 3) {
                  pageNum = i + 1;
                } else if (pagination.page >= pagination.totalPages - 2) {
                  pageNum = pagination.totalPages - 4 + i;
                } else {
                  pageNum = pagination.page - 2 + i;
                }
                return (
                  <button
                    key={pageNum}
                    onClick={() => onPageChange(pageNum)}
                    className={`w-10 h-10 rounded-lg border text-sm font-bold transition ${
                      pagination.page === pageNum 
                        ? 'bg-indigo-600 text-white border-indigo-600' 
                        : 'bg-white text-gray-700 hover:bg-gray-50'
                    }`}
                  >
                    {pageNum}
                  </button>
                );
              })}
              <button
                onClick={() => onPageChange(pagination.page + 1)}
                disabled={pagination.page === pagination.totalPages}
                className="w-10 h-10 rounded-lg border bg-white text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                →
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default InventoryFeed;