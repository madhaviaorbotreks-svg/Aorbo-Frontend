import React, { useState, useMemo, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { AlertCircle, CheckCircle2, Clock, FileText, TrendingUp, ArrowRight, Activity, Calendar, MapPin, MoreHorizontal, Filter } from 'lucide-react';
import { Vendor, Trek, AgentAction, DashboardState } from '../../../../types';
import { fetchDashboard } from '../../../lib/approval';

interface DashboardProps {
  treks: Trek[];
  vendors: Record<string, Vendor>;
  auditLogs: AgentAction[];
  onChangeView: (view: string) => void;
  setIsLoading: any;
}

const INITIAL_DASHBOARD: DashboardState = {
  summary: { approved: 0, pending: 0, rejected: 0, submitted: 0 },
  submission_volume: { label: '', unit: 'date', data: [] },
  recent_pending: [],
  live_activity: [],
};

export const Dashboard: React.FC<DashboardProps> = ({ treks, vendors, auditLogs, onChangeView, setIsLoading }) => {
  const [timeRange, setTimeRange] = useState('all_time'); 
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [dashboard, setDashboard] = useState<DashboardState>(INITIAL_DASHBOARD);

    useEffect(() => {
    getDashboardData();
    }, [timeRange]);

    const getDashboardData = async () => {
        const params =
        timeRange === 'custom_year'
            ? { filter: 'select_year', year: selectedYear }
            : { filter: timeRange };
        const res = await fetchDashboard(params);
        if (res?.success) {
        setDashboard(res);
        setIsLoading(false);
        }
    };


  // Helper to check if a date falls within the selected range
  const isInSelectedRange = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    
    switch (timeRange) {
        case 'this_week': {
            const startOfWeek = new Date(now.setDate(now.getDate() - now.getDay()));
            startOfWeek.setHours(0,0,0,0);
            return date >= startOfWeek;
        }
        case 'last_week': {
            const endOfLastWeek = new Date();
            endOfLastWeek.setDate(endOfLastWeek.getDate() - endOfLastWeek.getDay() - 1);
            endOfLastWeek.setHours(23,59,59,999);
            
            const startOfLastWeek = new Date(endOfLastWeek);
            startOfLastWeek.setDate(startOfLastWeek.getDate() - 6);
            startOfLastWeek.setHours(0,0,0,0);
            
            return date >= startOfLastWeek && date <= endOfLastWeek;
        }
        case 'this_month':
            return date.getMonth() === new Date().getMonth() && date.getFullYear() === new Date().getFullYear();
        case 'last_month': {
            const lastMonth = new Date();
            lastMonth.setMonth(lastMonth.getMonth() - 1);
            return date.getMonth() === lastMonth.getMonth() && date.getFullYear() === lastMonth.getFullYear();
        }
        case 'this_year':
            return date.getFullYear() === new Date().getFullYear();
        case 'custom_year':
            return date.getFullYear() === selectedYear;
        case 'all_time':
            return true;
        default:
            return true;
    }
  };

  // Filter Data based on Global Date Range
  const filteredTreks = useMemo(() => {
      return treks.filter(t => isInSelectedRange(t.submittedAt));
  }, [treks, timeRange, selectedYear]);

  const filteredActivity = useMemo(() => {
      return auditLogs.filter(log => isInSelectedRange(log.timestamp));
  }, [auditLogs, timeRange, selectedYear]);


  // Recent Pending List (Snapshot of what's pending in the filtered set)
  const recentPending = dashboard.recent_pending;

  // Recent Activity List
const recentActivity = dashboard.live_activity;

  const kpis = [
    { 
        label: 'Pending Reviews', 
        value: dashboard?.summary?.pending, 
        icon: Clock, 
        gradient: 'from-blue-500 to-blue-600',
        shadow: 'shadow-blue-200',
        trend: 'In selected period'
    },
    { 
        label: 'Approved', 
        value: dashboard?.summary?.approved, 
        icon: CheckCircle2, 
        gradient: 'from-emerald-500 to-emerald-600',
        shadow: 'shadow-emerald-200',
        trend: 'In selected period'
    },
    { 
        label: 'Rejected', 
        value: dashboard?.summary?.rejected, 
        icon: AlertCircle, 
        gradient: 'from-rose-500 to-rose-600',
        shadow: 'shadow-rose-200',
        trend: 'In selected period'
    },
    { 
        label: 'Total Submissions', 
        value: dashboard?.summary?.submitted, 
        icon: FileText, 
        gradient: 'from-indigo-500 to-indigo-600',
        shadow: 'shadow-indigo-200',
        trend: 'In selected period'
    },
  ];

  const formatTimeAgo = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);
    
    if (diffInSeconds < 0) return 'Future date'; // Handle mock future dates
    if (diffInSeconds < 60) return 'Just now';
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m ago`;
    if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h ago`;
    return `${Math.floor(diffInSeconds / 86400)}d ago`;
  };

  // Dynamic Chart Data Generator
  const chartData = useMemo(() => {
    return dashboard.submission_volume.data.map(item => ({
        name:
        dashboard.submission_volume.unit === 'date'
            ? new Date(item.x).toLocaleDateString('en-IN', {
                month: 'short',
                day: 'numeric'
            })
            : item.x,
        value: item.count
    }));
  }, [dashboard.submission_volume]);

  const getChartTitle = () => {
      switch(timeRange) {
          case 'this_week': return 'This Week';
          case 'last_week': return 'Last Week';
          case 'this_month': return 'This Month';
          case 'last_month': return 'Last Month';
          case 'this_year': return `Year ${new Date().getFullYear()}`;
          case 'custom_year': return `Year ${selectedYear}`;
          case 'all_time': return 'All Time (Avg)';
          default: return 'Overview';
      }
  };

  return (
    <div className="p-8 space-y-6 bg-gray-50/50 min-h-full">
      <header className="flex flex-col md:flex-row md:justify-between md:items-end gap-4">
        <div>
            <h2 className="text-3xl font-black text-slate-800 tracking-tight">Dashboard Overview</h2>
            <p className="text-slate-500 mt-2 font-medium">Operational intelligence and verification metrics.</p>
        </div>
        
        {/* Global Date Filter */}
        <div className="flex flex-col items-end gap-2">
            <div className="flex items-center gap-2 bg-white p-1 rounded-xl border border-slate-200 shadow-sm">
                <div className="relative">
                    <Calendar size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-indigo-500 pointer-events-none" />
                    <select 
                        value={timeRange}
                        onChange={(e) => setTimeRange(e.target.value)}
                        className="pl-9 pr-4 py-2 bg-transparent rounded-lg text-sm font-bold text-slate-700 focus:outline-none focus:bg-slate-50 appearance-none cursor-pointer hover:bg-slate-50 transition-colors border-none"
                    >
                        <option value="all_time">All Time</option>
                        <option value="this_week">This Week</option>
                        <option value="last_week">Last Week</option>
                        <option value="this_month">This Month</option>
                        <option value="last_month">Last Month</option>
                        <option value="this_year">This Year</option>
                        <option value="custom_year">Select Year</option>
                    </select>
                </div>
                
                {timeRange === 'custom_year' && (
                    <input 
                        type="number" 
                        min="2020" 
                        max="2030"
                        value={selectedYear}
                        onChange={(e) => setSelectedYear(Number(e.target.value))}
                        className="w-20 px-3 py-2 bg-slate-50 border-l border-slate-200 text-sm font-bold text-slate-700 focus:outline-none"
                    />
                )}
            </div>
            <div className="text-xs text-slate-400 font-medium">
                Last updated: <span className="text-slate-600 font-bold">{new Date().toLocaleTimeString()}</span>
            </div>
        </div>
      </header>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {kpis.map((kpi, idx) => (
          <div key={idx} className={`relative overflow-hidden bg-gradient-to-br ${kpi.gradient} p-6 rounded-2xl shadow-xl ${kpi.shadow} transform transition-all hover:-translate-y-1 hover:shadow-2xl group`}>
            <div className="absolute -right-4 -top-4 w-24 h-24 bg-white opacity-10 rounded-full blur-2xl group-hover:opacity-20 transition-opacity"></div>
            <div className="flex justify-between items-start relative z-10">
              <div>
                <p className="text-white/80 text-sm font-bold uppercase tracking-wider">{kpi.label}</p>
                <h3 className="text-4xl font-black text-white mt-2 tracking-tight">{kpi.value}</h3>
                <div className="flex items-center mt-3 text-white/90 text-xs font-medium bg-white/20 w-fit px-2 py-1 rounded-lg backdrop-blur-sm">
                    <TrendingUp size={12} className="mr-1" /> {kpi.trend}
                </div>
              </div>
              <div className="p-3 rounded-xl bg-white/20 backdrop-blur-md text-white shadow-inner">
                <kpi.icon size={28} strokeWidth={2.5} />
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-12 gap-6">
        
        {/* LEFT COLUMN (8 cols) */}
        <div className="col-span-12 lg:col-span-8 space-y-6">
            
            {/* Chart Section */}
            <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-lg shadow-slate-200/50">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-6 gap-4">
                    <div>
                        <h3 className="text-lg font-bold text-slate-800 flex items-center">
                            Submission Volume
                            <span className="ml-2 text-xs font-medium px-2 py-0.5 rounded-full bg-slate-100 text-slate-500">{dashboard.submission_volume.label}</span>
                        </h3>
                        <p className="text-xs text-slate-400 mt-1">Trek listing submissions trend for selected period</p>
                    </div>
                </div>
                
                <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData}>
                        <defs>
                            <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#6366f1" stopOpacity={0.9}/>
                                <stop offset="95%" stopColor="#818cf8" stopOpacity={0.6}/>
                            </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                        <XAxis 
                            dataKey="name" 
                            axisLine={false} 
                            tickLine={false} 
                            tick={{fill: '#64748b', fontSize: 10, fontWeight: 500}} 
                            dy={10} 
                            interval={(timeRange === 'this_month' || timeRange === 'last_month') ? 2 : 0}
                        />
                        <YAxis axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 10}} />
                        <Tooltip
                            cursor={{fill: '#f8fafc'}}
                            contentStyle={{borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)', padding: '12px'}}
                            itemStyle={{color: '#4f46e5', fontWeight: 'bold'}}
                        />
                        <Bar dataKey="value" fill="url(#colorValue)" radius={[4, 4, 0, 0]} barSize={timeRange.includes('month') ? 12 : 32} />
                    </BarChart>
                    </ResponsiveContainer>
                </div>
            </div>

            {/* Recent Pending Approvals Section */}
            <div className="bg-white rounded-2xl border border-slate-100 shadow-lg shadow-slate-200/50 overflow-hidden flex flex-col">
                <div className="px-6 py-5 border-b border-slate-50 flex justify-between items-center bg-gradient-to-r from-slate-50/50 to-white">
                    <div>
                        <h3 className="text-lg font-bold text-slate-800 flex items-center">
                            <Clock size={18} className="mr-2 text-indigo-500" />
                            Recent Pending Submissions
                        </h3>
                    </div>
                    <button 
                        onClick={() => onChangeView('approvals')}
                        className="text-xs font-bold text-indigo-600 hover:text-indigo-800 hover:bg-indigo-50 px-3 py-1.5 rounded-lg transition-colors flex items-center"
                    >
                        View All Queue <ArrowRight size={14} className="ml-1" />
                    </button>
                </div>
                <div className="divide-y divide-slate-100">
                    {recentPending.map((item) => (
                        <div key={item.id} className="p-4 flex items-center justify-between">
                            <div>
                            <h4 className="text-sm font-bold text-slate-800">{item.title}</h4>
                            <p className="text-xs text-slate-400">
                                Submitted {formatTimeAgo(item.created_at)}
                            </p>
                            </div>
                        </div>
                    ))}
                    {recentPending.length === 0 && (
                         <div className="p-8 text-center text-slate-400 text-sm">No items found for this period.</div>
                    )}
                </div>
            </div>

        </div>

        {/* RIGHT COLUMN (4 cols) */}
        <div className="col-span-12 lg:col-span-4 space-y-6">
            
            {/* Live Activity Feed */}
            <div className="bg-white rounded-2xl border border-slate-100 shadow-lg shadow-slate-200/50 overflow-hidden flex flex-col h-full">
                <div className="px-6 py-5 border-b border-slate-50 bg-gradient-to-r from-slate-50/50 to-white flex justify-between items-center">
                    <h3 className="text-lg font-bold text-slate-800 flex items-center">
                        <Activity size={18} className="mr-2 text-rose-500" />
                        Live Activity
                    </h3>
                    <button 
                        onClick={() => onChangeView('audit')}
                        className="text-xs font-bold text-slate-400 hover:text-indigo-600 transition-colors"
                    >
                        See Logs
                    </button>
                </div>
                <div className="flex-1 overflow-y-auto p-0">
                    {recentActivity.map((log, idx) => (
                        <div key={log.id} className="relative pl-6 py-4 pr-4 border-b border-slate-50 hover:bg-slate-50/50 transition-colors group">
                             {/* Timeline Line */}
                             <div className="absolute left-[23px] top-0 bottom-0 w-px bg-slate-100 group-last:bottom-auto group-last:h-1/2"></div>
                             
                             <div className="flex items-start relative z-10">
                                <img src={log.agentAvatar} alt="" className="w-8 h-8 rounded-full border-2 border-white shadow-sm mr-3 flex-shrink-0" />
                                <div className="flex-1 min-w-0">
                                    <div className="flex justify-between items-start">
                                        <p className="text-xs font-bold text-slate-800 truncate pr-2">
                                            {log.agentName} 
                                            <span className="font-normal text-slate-500"> {log.actionType}ed </span> 
                                            <span className="text-indigo-600">{log.entityId}</span>
                                        </p>
                                    </div>
                                    <p className="text-[10px] text-slate-400 mt-0.5 line-clamp-2 leading-relaxed">
                                        {log.details}
                                    </p>
                                    <span className="text-[9px] font-bold text-slate-300 mt-1.5 block uppercase tracking-wide">
                                        {formatTimeAgo(log.timestamp)}
                                    </span>
                                </div>
                             </div>
                        </div>
                    ))}
                    {recentActivity.length === 0 && (
                        <div className="p-8 text-center text-slate-400 text-sm">No activity in this period.</div>
                    )}
                </div>
            </div>

        </div>
      </div>
    </div>
  );
};