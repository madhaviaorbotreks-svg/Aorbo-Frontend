
import React, { useState, useMemo } from 'react';
import { MOCK_TREKS } from './inventoryData';
import { TrekStatus, TrekPolicy } from '../../../Type/inventoryTypes';
import FilterBar from './FilterBar';
import TrekCard from './TrekCard';

interface InventoryFeedProps {
  onOpenFinancials: (tbrId: string) => void;
  onOpenDetails: (tbrId: string) => void;
}

const InventoryFeed: React.FC<InventoryFeedProps> = ({ onOpenFinancials, onOpenDetails }) => {
  const [filters, setFilters] = useState({
    searchId: '',
    operator: 'All Operators',
    status: 'Any',
    fromDate: '',
    toDate: ''
  });
  
  // 0 = This week, -1 = Previous week, 1 = Next week
  const [weekOffset, setWeekOffset] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 15;

  const dateRange = useMemo(() => {
    const start = new Date();
    start.setHours(0, 0, 0, 0);
    start.setDate(start.getDate() + (weekOffset * 7));
    
    const end = new Date(start);
    end.setDate(end.getDate() + 7);
    
    return { start, end };
  }, [weekOffset]);

  const filteredTreks = useMemo(() => {
    return MOCK_TREKS.filter(trek => {
      const depDate = new Date(trek.departureDate);
      
      const inWeek = depDate >= dateRange.start && depDate < dateRange.end;
      const matchId = trek.id.toLowerCase().includes(filters.searchId.toLowerCase());
      const matchOp = filters.operator === 'All Operators' || trek.operator.name === filters.operator;
      const matchStatus = filters.status === 'Any' || trek.status === filters.status;
      
      return inWeek && matchId && matchOp && matchStatus;
    }).sort((a, b) => new Date(a.departureDate).getTime() - new Date(b.departureDate).getTime());
  }, [filters, dateRange]);

  const totalPages = Math.ceil(filteredTreks.length / itemsPerPage);
  const paginatedTreks = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredTreks.slice(start, start + itemsPerPage);
  }, [filteredTreks, currentPage]);

  const handleClearFilters = () => {
    setFilters({ searchId: '', operator: 'All Operators', status: 'Any', fromDate: '', toDate: '' });
    setCurrentPage(1);
  };

  const handleWeekChange = (offset: number) => {
    setWeekOffset(offset);
    setCurrentPage(1);
  };

  const formatDateLabel = (date: Date) => date.toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit', year: 'numeric' });

  return (
    <div className="space-y-6">
      <FilterBar filters={filters} setFilters={setFilters} onClear={handleClearFilters} />
      
      {/* Custom Week Navigator integrated into Feed */}
      <div className="flex items-center justify-between bg-white px-6 py-3 rounded-xl shadow-sm border">
        <button onClick={() => handleWeekChange(weekOffset - 1)} className="p-2 hover:bg-gray-100 rounded-full text-gray-600 transition">
          <i className="fas fa-chevron-left"></i>
        </button>
        
        <div className="flex flex-col items-center">
          <span className="text-[10px] font-black text-indigo-600 uppercase tracking-widest mb-1">Timeline Navigation</span>
          <div className="flex items-center space-x-6">
            <button 
              onClick={() => handleWeekChange(weekOffset - 1)}
              className={`text-xs font-bold transition ${weekOffset === -1 ? 'text-indigo-600 underline underline-offset-4' : 'text-gray-400 hover:text-gray-600'}`}
            >
              PREVIOUS WEEK
            </button>
            <div className={`px-5 py-2 rounded-xl text-sm font-black transition-all ${weekOffset === 0 ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-100' : 'bg-gray-100 text-gray-600'}`} onClick={() => handleWeekChange(0)}>
              {weekOffset === 0 ? 'THIS WEEK' : 'WEEK VIEW'}: {formatDateLabel(dateRange.start)} – {formatDateLabel(dateRange.end)}
            </div>
            <button 
              onClick={() => handleWeekChange(weekOffset + 1)}
              className={`text-xs font-bold transition ${weekOffset === 1 ? 'text-indigo-600 underline underline-offset-4' : 'text-gray-400 hover:text-gray-600'}`}
            >
              NEXT WEEK
            </button>
          </div>
        </div>

        <button onClick={() => handleWeekChange(weekOffset + 1)} className="p-2 hover:bg-gray-100 rounded-full text-gray-600 transition">
          <i className="fas fa-chevron-right"></i>
        </button>
      </div>

      {/* Card Grid */}
      <div className="grid grid-cols-1 gap-6">
        {paginatedTreks.length > 0 ? (
          paginatedTreks.map(trek => (
            <TrekCard 
              key={trek.id} 
              trek={trek} 
              onOpenFinancials={onOpenFinancials} 
              onOpenDetails={onOpenDetails} 
            />
          ))
        ) : (
          <div className="bg-white p-20 text-center rounded-2xl border border-dashed text-gray-400 italic">
            No treks found for this week.
          </div>
        )}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex justify-center mt-8 space-x-2">
          {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
            <button
              key={page}
              onClick={() => setCurrentPage(page)}
              className={`w-10 h-10 rounded-lg border text-sm font-bold transition ${
                currentPage === page 
                  ? 'bg-indigo-600 text-white border-indigo-600' 
                  : 'bg-white text-gray-700 hover:bg-gray-50'
              }`}
            >
              {page}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default InventoryFeed;
