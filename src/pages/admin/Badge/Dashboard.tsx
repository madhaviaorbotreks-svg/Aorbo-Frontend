
import React, { useState, useMemo } from 'react';
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer 
} from 'recharts';
import { 
  Activity, Users, UserCheck, Map, ChevronRight, TrendingUp 
} from 'lucide-react';
import { Badge } from '../../../Type/BadgeTypes';

interface DashboardProps {
  badges: Badge[];
  onBadgeClick: (badgeId: string) => void;
}

const Dashboard: React.FC<DashboardProps> = ({ badges, onBadgeClick }) => {
  const [filter, setFilter] = useState('This Week');

  // Dynamic Statistics Calculation
  const stats = useMemo(() => {
    const activeBadges = badges.filter(b => b.status === 'ACTIVE').length;
    
    // Summing up usage counts from all badges with safety checks
    const totalGoldUsage = badges.reduce((acc, b) => acc + (b.usageCount?.gold || 0), 0);
    const totalPlatinumUsage = badges.reduce((acc, b) => acc + (b.usageCount?.platinum || 0), 0);
    const totalTreks = totalGoldUsage + totalPlatinumUsage;

    // Apply filter-based multipliers for simulation (since we don't have time-stamped individual usage events)
    let multiplier = 1;
    if (filter === 'Today') multiplier = 0.1;
    if (filter === 'This Month') multiplier = 4;
    if (filter === 'This Year') multiplier = 12;

    const formatValue = (val: number) => {
      const scaled = Math.round(val * multiplier);
      return scaled >= 1000 ? (scaled / 1000).toFixed(1) + 'k' : scaled.toString();
    };

    return [
      { title: 'Total Active CTAs', value: activeBadges.toString(), icon: Activity, color: 'text-blue-600', bg: 'bg-blue-100' },
      { title: 'Gold Member Usage', value: formatValue(totalGoldUsage), icon: Users, color: 'text-amber-600', bg: 'bg-amber-100' },
      { title: 'Platinum Member Usage', value: formatValue(totalPlatinumUsage), icon: UserCheck, color: 'text-indigo-600', bg: 'bg-indigo-100' },
      { title: 'Total Treks Applied', value: formatValue(totalTreks), icon: Map, color: 'text-emerald-600', bg: 'bg-emerald-100' },
    ];
  }, [badges, filter]);

  // Engagement Trend Data Simulation based on filter
  const trendData = useMemo(() => {
    const baseData = [
      { day: 'Mon', gold: 120, platinum: 150 },
      { day: 'Tue', gold: 140, platinum: 180 },
      { day: 'Wed', gold: 110, platinum: 165 },
      { day: 'Thu', gold: 180, platinum: 210 },
      { day: 'Fri', gold: 160, platinum: 195 },
      { day: 'Sat', gold: 200, platinum: 250 },
      { day: 'Sun', gold: 220, platinum: 280 }
    ];

    let modifier = 1;
    let label = 'Day';
    if (filter === 'Today') { modifier = 0.2; label = 'Hour'; }
    if (filter === 'This Month') { modifier = 1.5; label = 'Week'; }
    if (filter === 'This Year') { modifier = 5; label = 'Month'; }

    return baseData.map((d, i) => ({
      name: filter === 'This Year' ? `Month ${i+1}` : `${d.day}`,
      gold: Math.round(d.gold * modifier),
      platinum: Math.round(d.platinum * modifier)
    }));
  }, [filter]);

  const topBadges = useMemo(() => {
    return [...badges]
      .sort((a, b) => ((b.usageCount?.gold || 0) + (b.usageCount?.platinum || 0)) - ((a.usageCount?.gold || 0) + (a.usageCount?.platinum || 0)))
      .slice(0, 3);
  }, [badges]);

  return (
    <div className="space-y-6 animate-slide-in">
      {/* Filters Header */}
      <div className="flex justify-between items-center bg-white p-6 rounded-[32px] shadow-sm border border-slate-100">
        <h2 className="text-xl font-black uppercase tracking-tight">Analytics Dashboard</h2>
        <div className="flex gap-2">
          {['Today', 'This Week', 'This Month', 'This Year'].map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-5 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${
                filter === f ? 'bg-indigo-600 text-white shadow-xl shadow-indigo-100' : 'bg-slate-50 text-slate-400 hover:bg-slate-100 border border-slate-200'
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      {/* Stat Boxes */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, i) => (
          <div key={i} className="bg-white p-8 rounded-[36px] shadow-sm border border-slate-100 flex items-center space-x-6 hover:shadow-xl transition-shadow duration-500">
            <div className={`w-16 h-16 rounded-[24px] flex items-center justify-center ${stat.bg} ${stat.color} shadow-sm`}>
              <stat.icon size={28} />
            </div>
            <div>
              <p className="text-slate-400 text-[10px] font-black uppercase tracking-[0.2em]">{stat.title}</p>
              <h3 className="text-3xl font-black text-slate-900 tracking-tighter">{stat.value}</h3>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Engagement Trend Graph */}
        <div className="lg:col-span-2 bg-white p-8 rounded-[44px] shadow-sm border border-slate-100">
          <div className="flex justify-between items-center mb-8">
            <h3 className="text-xl font-black flex items-center gap-3 tracking-tight">
              <Activity size={24} className="text-indigo-600" />
              Engagement Trend
            </h3>
            <div className="flex items-center gap-6">
               <div className="flex items-center gap-2">
                 <div className="w-3 h-3 rounded-full bg-amber-400" />
                 <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Gold</span>
               </div>
               <div className="flex items-center gap-2">
                 <div className="w-3 h-3 rounded-full bg-indigo-500" />
                 <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Platinum</span>
               </div>
            </div>
          </div>
          <div className="h-[380px] w-full">
            <ResponsiveContainer width="100%" height="100%" minHeight={380}>
              <LineChart data={trendData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} fontWeight="bold" tickLine={false} axisLine={false} tickMargin={10} />
                <YAxis stroke="#94a3b8" fontSize={11} fontWeight="bold" tickLine={false} axisLine={false} tickMargin={10} />
                <Tooltip 
                  contentStyle={{ borderRadius: '24px', border: 'none', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.2)', padding: '16px', fontWeight: 'bold' }}
                  cursor={{ stroke: '#e2e8f0', strokeWidth: 2 }}
                />
                <Line 
                  type="monotone" 
                  dataKey="gold" 
                  stroke="#fbbf24" 
                  strokeWidth={5} 
                  dot={{ r: 6, fill: '#fbbf24', strokeWidth: 4, stroke: '#fff' }}
                  activeDot={{ r: 8, strokeWidth: 0 }} 
                />
                <Line 
                  type="monotone" 
                  dataKey="platinum" 
                  stroke="#6366f1" 
                  strokeWidth={5} 
                  dot={{ r: 6, fill: '#6366f1', strokeWidth: 4, stroke: '#fff' }}
                  activeDot={{ r: 8, strokeWidth: 0 }} 
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Top Badge Usage */}
        <div className="bg-white p-8 rounded-[44px] shadow-sm border border-slate-100 flex flex-col">
          <h3 className="text-xl font-black mb-8 uppercase tracking-widest text-slate-800">Elite Performance</h3>
          <div className="space-y-6 flex-1">
            {topBadges.map((badge, i) => (
              <div 
                key={badge.id} 
                onClick={() => onBadgeClick(badge.id)}
                className="group p-6 rounded-[32px] border border-slate-50 bg-slate-50 hover:bg-white hover:shadow-2xl hover:border-indigo-100 transition-all cursor-pointer relative overflow-hidden"
              >
                <div className="absolute top-0 right-0 w-2 h-full bg-indigo-600 opacity-0 group-hover:opacity-100 transition-opacity" />
                <div className="flex justify-between items-start mb-4">
                  <span className="text-lg font-black text-slate-800 tracking-tight group-hover:text-indigo-600 transition-colors">{badge.name}</span>
                  <span className={`text-[9px] font-black px-3 py-1 rounded-lg uppercase tracking-widest ${
                    badge.tier === 'GOLD' ? 'bg-amber-100 text-amber-700' : 
                    badge.tier === 'PLATINUM' ? 'bg-indigo-100 text-indigo-700' : 
                    'bg-emerald-100 text-emerald-700'
                  }`}>
                    {badge.tier}
                  </span>
                </div>
                <div className="flex items-center justify-between mt-6">
                  <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                    TOTAL UTILIZATION: <span className="text-xl font-black text-slate-900 ml-2">{(badge.usageCount?.gold || 0) + (badge.usageCount?.platinum || 0)}</span>
                  </div>
                  <ChevronRight size={20} className="text-slate-300 group-hover:text-indigo-600 group-hover:translate-x-1 transition-all" />
                </div>
                {badge.tier === 'BOTH' && (
                  <div className="mt-4 grid grid-cols-2 gap-3 pt-4 border-t border-slate-200/30">
                    <div className="text-[9px] font-black text-amber-600 uppercase bg-amber-50 px-3 py-2 rounded-xl border border-amber-100/50">Gold: {badge.usageCount?.gold || 0}</div>
                    <div className="text-[9px] font-black text-indigo-600 uppercase bg-indigo-50 px-3 py-2 rounded-xl border border-indigo-100/50">Plat: {badge.usageCount?.platinum || 0}</div>
                  </div>
                )}
              </div>
            ))}
          </div>
          <button className="mt-8 w-full py-4 text-[10px] font-black uppercase tracking-[0.3em] text-indigo-600 hover:text-white hover:bg-indigo-600 rounded-2xl border-2 border-indigo-50 transition-all">
            Audit Full Performance Matrix
          </button>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
