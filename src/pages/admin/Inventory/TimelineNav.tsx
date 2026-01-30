
import React from 'react';

interface TimelineNavProps {
  currentAnchor: string;
  onNavigate: (direction: 'prev' | 'next') => void;
}

const TimelineNav: React.FC<TimelineNavProps> = ({ currentAnchor, onNavigate }) => {
  const date = currentAnchor ? new Date(currentAnchor) : new Date();
  
  return (
    <div className="flex items-center justify-center gap-10 py-8">
      {/* Previous Week with Arrow */}
      <button
        onClick={() => onNavigate('prev')}
        className="flex items-center gap-3 px-6 py-3 bg-white border border-slate-200 rounded-2xl text-xs font-black uppercase tracking-widest text-slate-500 hover:bg-slate-50 hover:border-indigo-300 hover:text-indigo-600 transition-all shadow-sm active:scale-95"
      >
        <i className="fa-solid fa-arrow-left"></i>
        Previous Week
      </button>

      {/* Arrival Timeline Anchor */}
      <div className="flex flex-col items-center bg-indigo-50/50 px-10 py-4 rounded-[2rem] border border-indigo-100 shadow-inner">
        <span className="text-[10px] uppercase font-black text-indigo-400 tracking-[0.2em] mb-1">Arrival Timeline Anchor</span>
        <span className="text-xl font-black text-indigo-900 tracking-tight">
          {date.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
        </span>
      </div>

      {/* Next Week with Arrow */}
      <button
        onClick={() => onNavigate('next')}
        className="flex items-center gap-3 px-6 py-3 bg-white border border-slate-200 rounded-2xl text-xs font-black uppercase tracking-widest text-slate-500 hover:bg-slate-50 hover:border-indigo-300 hover:text-indigo-600 transition-all shadow-sm active:scale-95"
      >
        Next Week
        <i className="fa-solid fa-arrow-right"></i>
      </button>
    </div>
  );
};

export default TimelineNav;
