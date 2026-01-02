
import React from 'react';

const WeekNavigator: React.FC = () => {
  const today = new Date();
  const nextWeekStart = new Date();
  nextWeekStart.setDate(today.getDate() + 7);
  
  const formatDate = (date: Date) => date.toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit', year: 'numeric' });

  return (
    <div className="flex items-center justify-between bg-white px-6 py-3 rounded-xl shadow-sm border">
      <button className="p-2 hover:bg-gray-100 rounded-full text-gray-600 transition">
        <i className="fas fa-chevron-left"></i>
      </button>
      
      <div className="flex flex-col items-center">
        <span className="text-[10px] font-black text-indigo-600 uppercase tracking-widest mb-1">Timeline Navigation</span>
        <div className="flex items-center space-x-4">
          <span className="text-xs text-gray-400 font-bold">PREVIOUS WEEKS</span>
          <div className="px-5 py-2 bg-indigo-600 text-white rounded-xl text-sm font-black shadow-lg shadow-indigo-100">
            THIS WEEK: {formatDate(today)} – {formatDate(nextWeekStart)}
          </div>
          <span className="text-xs text-gray-400 font-bold">FORWARD WEEKS</span>
        </div>
      </div>

      <button className="p-2 hover:bg-gray-100 rounded-full text-gray-600 transition">
        <i className="fas fa-chevron-right"></i>
      </button>
    </div>
  );
};

export default WeekNavigator;
