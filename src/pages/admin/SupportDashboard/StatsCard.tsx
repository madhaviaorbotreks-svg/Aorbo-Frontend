
import React from 'react';

interface StatsCardProps {
  title: string;
  value: number | string;
}

const StatsCard: React.FC<StatsCardProps> = ({ title, value }) => {
  return (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 relative overflow-hidden group hover:shadow-md transition-shadow">
      <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-violet-500 to-fuchsia-500"></div>
      <h3 className="text-sm font-medium text-slate-500 truncate">{title}</h3>
      <p className="mt-2 text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-slate-800 to-slate-600 group-hover:from-violet-600 group-hover:to-fuchsia-600 transition-all">
          {value}
      </p>
    </div>
  );
};

export default StatsCard;
