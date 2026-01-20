
import React, { useEffect, useMemo, useState } from 'react';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  BarChart, Bar, Cell, ComposedChart, Line, Legend, PieChart, Pie
} from 'recharts';
import { Review, ReviewStatus, TrekHighlight, AuditLogEntry, AuditAction } from '../../../Type/ReviewTypes';
//import { MOCK_VENDORS } from '../constants';
import { 
  Activity, 
  ShieldAlert, 
  Star, 
  TrendingUp, 
  Users, 
  Calendar, 
  AlertTriangle,
  CheckCircle2,
  Flag,
  PieChart as PieChartIcon,
  ShieldCheck,
  MapPin,
  ArrowDownWideNarrow,
  ArrowUpNarrowWide,
  BarChart2,
  Maximize2,
  X,
  Search,
  Info,
  ChevronRight,
  ShieldX
} from 'lucide-react';
import ReviewDetail from './ReviewDetail';
import { apiReviewService } from '../../../lib/reviewService';

interface DashboardStatsProps {
  reviews: Review[];
  setReviews: React.Dispatch<React.SetStateAction<Review[]>>;
}

type TimeRange = '7D' | '30D' | '1Y' | 'ALL';
type DestinationSort = 'HIGH_TO_LOW' | 'LOW_TO_HIGH' | 'MOST_REVIEWED';

const DashboardStats: React.FC<DashboardStatsProps> = ({ reviews, setReviews }) => {
    useEffect(()=>{
        fetchDashboardData();
    },[]);
    
    const fetchDashboardData=async ()=>{
        const response = await apiReviewService.reviewDashboard();
        console.log(response?.data, '_______');
        console.log(response, '_______');
        
        
    }
  const [timeRange, setTimeRange] = useState<TimeRange>('30D');
  const [destSort, setDestSort] = useState<DestinationSort>('HIGH_TO_LOW');
  const [showAllDestinations, setShowAllDestinations] = useState(false);
  const [showAllFlags, setShowAllFlags] = useState(false);
  const [modalSearch, setModalSearch] = useState('');
  const [flagSearch, setFlagSearch] = useState('');
  const [selectedReviewId, setSelectedReviewId] = useState<string | null>(null);
    // TEMP vendor stats until backend API is connected
  const vendorStats = {
    avgCredibility: "0.0",
    total: 0,
    riskData: [
      { name: "Low Risk", value: 0, color: "#10b981" },
      { name: "Medium Risk", value: 0, color: "#f59e0b" },
      { name: "High Risk", value: 0, color: "#ef4444" }
    ]
  };

  // 1. Filter Reviews by Time Range
  const filteredReviews = useMemo(() => {
    const now = new Date();
    const cutoff = new Date();
    
    if (timeRange === '7D') cutoff.setDate(now.getDate() - 7);
    if (timeRange === '30D') cutoff.setDate(now.getDate() - 30);
    if (timeRange === '1Y') cutoff.setFullYear(now.getFullYear() - 1);
    if (timeRange === 'ALL') return reviews;

    return reviews.filter(r => new Date(r.createdAt) >= cutoff);
  }, [reviews, timeRange]);

  // 2. Global Unresolved Flags (for KPI and Queue Header)
  const allFlaggedReviews = useMemo(() => {
    return reviews.filter(r => 
        r.status === ReviewStatus.VENDOR_FLAGGED || r.status === ReviewStatus.ADMIN_FLAGGED
    ).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [reviews]);

  const totalPendingFlags = allFlaggedReviews.length;

  // 3. Review Content KPIs (Time-Filtered)
  const reviewStats = useMemo(() => {
    const total = filteredReviews.length;
    if (total === 0) return { total: 0, avg: 0 };

    const sumRating = filteredReviews.reduce((acc, r) => acc + r.rating, 0);

    return {
      total,
      avg: (sumRating / total).toFixed(1)
    };
  }, [filteredReviews]);

//   // 4. Vendor Directory Health Metrics
//   const vendorStats = useMemo(() => {
//       const riskCounts = { LOW: 0, MEDIUM: 0, HIGH: 0 };
//       let totalCredibility = 0;
      
//       MOCK_VENDORS.forEach(v => {
//           if (riskCounts[v.riskLevel] !== undefined) riskCounts[v.riskLevel]++;
//           totalCredibility += v.credibilityScore;
//       });

//       const avgCredibility = (totalCredibility / MOCK_VENDORS.length).toFixed(1);

//       const riskData = [
//           { name: 'Low Risk', value: riskCounts.LOW, color: '#10b981' }, // Emerald
//           { name: 'Medium Risk', value: riskCounts.MEDIUM, color: '#f59e0b' }, // Amber
//           { name: 'High Risk', value: riskCounts.HIGH, color: '#ef4444' }, // Red
//       ];

//       return { avgCredibility, riskData, total: MOCK_VENDORS.length };
//   }, []);

  // 5. Chart Data: Activity Trend
  const trendData = useMemo(() => {
    const dataMap: Record<string, { date: string, count: number, ratingSum: number }> = {};
    
    filteredReviews.forEach(r => {
      const dateKey = new Date(r.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
      if (!dataMap[dateKey]) {
        dataMap[dateKey] = { date: dateKey, count: 0, ratingSum: 0 };
      }
      dataMap[dateKey].count += 1;
      dataMap[dateKey].ratingSum += r.rating;
    });

    return Object.values(dataMap)
        .map(item => ({
            date: item.date,
            volume: item.count,
            rating: parseFloat((item.ratingSum / item.count).toFixed(1))
        }))
        .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  }, [filteredReviews]);

  // 6. Chart Data: Vendor Leaderboard
  const vendorPerformance = useMemo(() => {
      const vendorMap: Record<string, { name: string, totalRating: number, count: number }> = {};

      filteredReviews.forEach(r => {
          if (!vendorMap[r.vendorId]) {
              vendorMap[r.vendorId] = { name: r.vendorName, totalRating: 0, count: 0 };
          }
          vendorMap[r.vendorId].totalRating += r.rating;
          vendorMap[r.vendorId].count += 1;
      });

      return Object.values(vendorMap)
          .map(v => ({
              name: v.name,
              avgRating: parseFloat((v.totalRating / v.count).toFixed(1)),
              reviewCount: v.count
          }))
          .filter(v => v.reviewCount > 0)
          .sort((a, b) => b.avgRating - a.avgRating)
          .slice(0, 5);
  }, [filteredReviews]);

  // 7. Chart Data: Destination Performance
  const destinationPerformance = useMemo(() => {
      const stats: Record<string, { name: string, totalRating: number, count: number }> = {};
      
      filteredReviews.forEach(r => {
          if (!stats[r.trekName]) {
              stats[r.trekName] = { name: r.trekName, totalRating: 0, count: 0 };
          }
          stats[r.trekName].totalRating += r.rating;
          stats[r.trekName].count += 1;
      });

      const result = Object.values(stats).map(d => ({
          name: d.name,
          avgRating: parseFloat((d.totalRating / d.count).toFixed(1)),
          reviewCount: d.count
      }));

      if (destSort === 'HIGH_TO_LOW') return result.sort((a, b) => b.avgRating - a.avgRating);
      if (destSort === 'LOW_TO_HIGH') return result.sort((a, b) => a.avgRating - b.avgRating);
      if (destSort === 'MOST_REVIEWED') return result.sort((a, b) => b.reviewCount - a.reviewCount);

      return result;
  }, [filteredReviews, destSort]);

  // 8. Chart Data: Highlight Distribution
  const highlightData = useMemo(() => {
      const counts: Record<string, number> = {
          'Safety & Security': 0,
          'Women Safety': 0,
          'Organizer Manner': 0,
          'Trek Planning': 0
      };

      filteredReviews.forEach(r => {
          r.highlights?.forEach(h => {
              if (counts[h] !== undefined) counts[h]++;
          });
      });

      return Object.entries(counts).map(([name, value]) => ({ name, value }));
  }, [filteredReviews]);

  // 9. Recent Flags for Moderation Queue Display (Preview first 4)
  const pendingFlagsPreview = useMemo(() => {
      return allFlaggedReviews.slice(0, 4);
  }, [allFlaggedReviews]);

  // Moderation Handlers
  const handleUpdateStatus = (id: string, status: ReviewStatus) => {
    setReviews(prev => prev.map(r => {
      if (r.id !== id) return r;

      const actionMap: Record<string, AuditAction> = {
        [ReviewStatus.PUBLISHED]: 'FLAG_DISMISSED',
        [ReviewStatus.REJECTED]: 'REJECTED',
        [ReviewStatus.SUPPRESSED]: 'SUPPRESSED',
      };

      const newLogEntry: AuditLogEntry = {
          id: `log-${Date.now()}`,
          action: actionMap[status] || 'PUBLISHED',
          performedBy: 'Admin [AD-001]',
          timestamp: new Date().toISOString(),
          details: `Resolved from Overview: ${status}`
      };

      return { 
          ...r, 
          status,
          auditLog: [...r.auditLog, newLogEntry]
      };
    }));
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-12">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
            <div className="flex items-center gap-2 mb-1">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                <span className="text-[10px] font-bold text-emerald-600 uppercase tracking-widest">Live Platform Data</span>
            </div>
            <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Platform Overview</h1>
            <p className="text-slate-500 text-sm">Aggregated insights from Trekking Reviews and Vendor Performance.</p>
        </div>
        <div className="bg-white p-1 rounded-xl border border-slate-200 shadow-sm flex h-fit">
            {(['7D', '30D', '1Y', 'ALL'] as TimeRange[]).map((range) => (
                <button
                    key={range}
                    onClick={() => setTimeRange(range)}
                    className={`px-4 py-2 text-xs font-bold rounded-lg transition-all ${
                        timeRange === range 
                        ? 'bg-indigo-600 text-white shadow-md' 
                        : 'text-slate-500 hover:bg-slate-50'
                    }`}
                >
                    {range}
                </button>
            ))}
        </div>
      </div>

      {/* Enlarged KPI Cards with Hover Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <KpiCard 
            title="Total Reviews" 
            value={reviewStats.total} 
            icon={<Activity className="w-6 h-6 text-indigo-600" />}
            color="border-l-4 border-l-indigo-600"
            description="Cumulative volume of trek reviews submitted within the selected timeframe. High volume indicates active engagement."
        />
        <KpiCard 
            title="Avg Rating" 
            value={reviewStats.avg} 
            icon={<Star className="w-6 h-6 text-yellow-500" />}
            color="border-l-4 border-l-yellow-400"
            subValue="/ 5.0"
            description="The mean satisfaction score across all valid submissions. Used to gauge the overall quality of platform experiences."
        />
        <KpiCard 
            title="Avg Credibility" 
            value={vendorStats.avgCredibility} 
            icon={<ShieldCheck className="w-6 h-6 text-emerald-600" />}
            color="border-l-4 border-l-emerald-600"
            subValue="/ 5.0"
            description="Composite score of all vendors based on response rates, review authenticity, and security compliance."
        />
        <KpiCard 
            title="Active Issues" 
            value={totalPendingFlags} 
            icon={<Flag className="w-6 h-6 text-red-600" />}
            color="border-l-4 border-l-red-600"
            alert={totalPendingFlags > 0}
            description="The current count of ALL reviews flagged for moderation. This number persists across time range filters until issues are resolved."
        />
      </div>

      {/* Moderation Queue - Flagged Reviews */}
      <div className="space-y-4">
          <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                  <ShieldAlert className="w-5 h-5 text-red-500" />
                  Critical Moderation Queue
              </h2>
              <div className="flex items-center gap-3">
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest bg-white px-2 py-1 rounded border border-slate-200">
                    {totalPendingFlags} pending actions
                </span>
                {totalPendingFlags > 0 && (
                    <button 
                        onClick={() => setShowAllFlags(true)}
                        className="flex items-center gap-2 px-4 py-1.5 text-xs font-bold text-indigo-700 bg-indigo-50 border border-indigo-200 rounded-lg hover:bg-indigo-100 transition-all shadow-sm"
                    >
                        <Maximize2 className="w-3.5 h-3.5" />
                        View All
                    </button>
                )}
              </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
              {totalPendingFlags === 0 ? (
                  <div className="col-span-full bg-white rounded-2xl border border-slate-200 border-dashed p-8 text-center">
                      <div className="w-12 h-12 bg-emerald-50 rounded-full flex items-center justify-center mx-auto mb-3">
                          <CheckCircle2 className="w-6 h-6 text-emerald-500" />
                      </div>
                      <p className="text-slate-500 font-medium">All flags resolved. Great job!</p>
                  </div>
              ) : (
                  pendingFlagsPreview.map(review => (
                      <div key={review.id} className="bg-white rounded-2xl border-l-4 border-l-red-500 border border-slate-200 p-5 shadow-sm hover:shadow-md transition-all group">
                          <div className="flex justify-between items-start mb-3">
                              <span className="px-2 py-0.5 rounded bg-red-50 text-[10px] font-black text-red-600 uppercase">Requires Action</span>
                              <div className="flex text-yellow-400">
                                  {[...Array(5)].map((_, i) => (
                                      <Star key={i} className={`w-3 h-3 ${i < review.rating ? 'fill-current' : 'text-slate-200'}`} />
                                  ))}
                              </div>
                          </div>
                          <h4 className="font-bold text-slate-900 text-sm truncate" title={review.trekName}>{review.trekName}</h4>
                          <p className="text-xs text-slate-500 font-mono mb-3">Ref: {review.id}</p>
                          <div className="bg-orange-50 border border-orange-100 p-2.5 rounded-xl mb-4">
                              <p className="text-[10px] font-black text-orange-800 uppercase tracking-tighter mb-1">Flag Reason</p>
                              <p className="text-[11px] text-orange-900 leading-tight line-clamp-2">"{review.flagReason}"</p>
                          </div>
                          <button 
                            onClick={() => setSelectedReviewId(review.id)}
                            className="w-full py-2 bg-slate-900 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-2 hover:bg-slate-800 transition shadow-sm"
                          >
                              <ShieldAlert className="w-3.5 h-3.5" />
                              Audit Review
                          </button>
                      </div>
                  ))
              )}
          </div>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 shadow-sm p-8">
            <div className="flex justify-between items-center mb-8">
                <div>
                    <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                        <TrendingUp className="w-5 h-5 text-indigo-500" />
                        Quality & Volume Trends
                    </h3>
                    <p className="text-sm text-slate-500">Historical performance of user submissions.</p>
                </div>
            </div>
            <div className="h-80 w-full">
                <ResponsiveContainer width="100%" height="100%">
                    <ComposedChart data={trendData}>
                        <defs>
                            <linearGradient id="colorVol" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#6366f1" stopOpacity={0.1}/>
                                <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                            </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                        <XAxis dataKey="date" tick={{fontSize: 11, fill: '#64748b'}} axisLine={false} tickLine={false} />
                        <YAxis yAxisId="left" tick={{fontSize: 11, fill: '#64748b'}} axisLine={false} tickLine={false} />
                        <YAxis yAxisId="right" orientation="right" domain={[0, 5]} tick={{fontSize: 11, fill: '#64748b'}} axisLine={false} tickLine={false} />
                        <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }} />
                        <Legend iconType="circle" wrapperStyle={{ paddingTop: '20px' }} />
                        <Area yAxisId="left" type="monotone" dataKey="volume" name="Review Volume" fill="url(#colorVol)" stroke="#6366f1" strokeWidth={3} />
                        <Line yAxisId="right" type="monotone" dataKey="rating" name="Rating Score" stroke="#eab308" strokeWidth={3} dot={{r: 4, fill: '#eab308'}} activeDot={{r: 6}} />
                    </ComposedChart>
                </ResponsiveContainer>
            </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-8 flex flex-col">
            <h3 className="text-lg font-bold text-slate-900 mb-2 flex items-center gap-2">
                <ShieldAlert className="w-5 h-5 text-red-500" />
                Risk Segmentation
            </h3>
            <p className="text-sm text-slate-500 mb-6">Directory-wide risk distribution.</p>
            <div className="flex-1 min-h-[250px] relative">
                <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                        <Pie
                            data={vendorStats.riskData}
                            cx="50%"
                            cy="50%"
                            innerRadius={70}
                            outerRadius={100}
                            paddingAngle={8}
                            dataKey="value"
                        >
                            {vendorStats.riskData.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={entry.color} />
                            ))}
                        </Pie>
                        <Tooltip />
                        <Legend verticalAlign="bottom" height={36} iconType="circle"/>
                    </PieChart>
                </ResponsiveContainer>
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-center pointer-events-none">
                    <p className="text-3xl font-black text-slate-800">{vendorStats.total}</p>
                    <p className="text-[10px] font-bold text-slate-400 uppercase">Vendors</p>
                </div>
        </div>
      </div>
      </div>

      {/* Destination Performance Grid */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-8">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
              <div>
                <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                    <MapPin className="w-5 h-5 text-indigo-500" />
                    Top Destinations by Rating
                </h3>
                <p className="text-sm text-slate-500 mt-1">Comparing user satisfaction across trek routes.</p>
              </div>
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2 bg-slate-50 p-1.5 rounded-xl border border-slate-200">
                    <button 
                        onClick={() => setDestSort('HIGH_TO_LOW')}
                        className={`p-2 rounded-lg transition-all ${destSort === 'HIGH_TO_LOW' ? 'bg-white shadow text-indigo-600' : 'text-slate-400 hover:text-slate-600'}`}
                        title="Highest Rated First"
                    >
                        <ArrowDownWideNarrow className="w-5 h-5" />
                    </button>
                    <button 
                        onClick={() => setDestSort('LOW_TO_HIGH')}
                        className={`p-2 rounded-lg transition-all ${destSort === 'LOW_TO_HIGH' ? 'bg-white shadow text-indigo-600' : 'text-slate-400 hover:text-slate-600'}`}
                        title="Lowest Rated First"
                    >
                        <ArrowUpNarrowWide className="w-5 h-5" />
                    </button>
                    <button 
                        onClick={() => setDestSort('MOST_REVIEWED')}
                        className={`p-2 rounded-lg transition-all ${destSort === 'MOST_REVIEWED' ? 'bg-white shadow text-indigo-600' : 'text-slate-400 hover:text-slate-600'}`}
                        title="Most Reviewed First"
                    >
                        <BarChart2 className="w-5 h-5" />
                    </button>
                </div>
                <button 
                    onClick={() => setShowAllDestinations(true)}
                    className="flex items-center gap-2 px-5 py-2.5 text-sm font-bold text-indigo-700 bg-indigo-50 border border-indigo-200 rounded-xl hover:bg-indigo-100 transition-all shadow-sm"
                >
                    <Maximize2 className="w-4 h-4" />
                    View All
                </button>
              </div>
          </div>
          
          <div className="flex gap-6 overflow-x-auto pb-6 custom-scrollbar">
              {destinationPerformance.map((dest) => (
                  <div key={dest.name} className="min-w-[240px] bg-slate-50 rounded-2xl p-6 border border-slate-100 hover:border-indigo-300 transition-all group flex flex-col justify-between shadow-sm">
                      <div>
                          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 truncate" title={dest.name}>{dest.name}</p>
                          <div className="flex items-end gap-2">
                              <span className="text-4xl font-black text-slate-900 leading-none">{dest.avgRating}</span>
                              <div className="flex items-center mb-2">
                                  <Star className={`w-5 h-5 ${dest.avgRating >= 4 ? 'fill-yellow-400 text-yellow-400' : dest.avgRating >= 3 ? 'fill-yellow-400 text-yellow-400 opacity-60' : 'fill-slate-300 text-slate-300'}`} />
                              </div>
                          </div>
                      </div>
                      <div className="mt-6 pt-4 border-t border-slate-200/50 flex justify-between items-center">
                          <span className="text-xs text-slate-500 font-bold">{dest.reviewCount} <span className="text-[10px] text-slate-400 uppercase tracking-tighter">Reviews</span></span>
                          <div className="w-20 h-2 bg-slate-200 rounded-full overflow-hidden shadow-inner">
                              <div 
                                className={`h-full rounded-full transition-all duration-1000 ${dest.avgRating >= 4.5 ? 'bg-emerald-500' : dest.avgRating >= 3.5 ? 'bg-indigo-500' : dest.avgRating >= 2.5 ? 'bg-amber-500' : 'bg-red-500'}`} 
                                style={{ width: `${(dest.avgRating / 5) * 100}%` }} 
                              />
                          </div>
                      </div>
                  </div>
              ))}
          </div>
      </div>

      {/* Footer Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-8">
            <h3 className="text-lg font-bold text-slate-900 mb-8 flex items-center gap-2">
                <Users className="w-5 h-5 text-emerald-500" />
                Leading Vendors (Recent Period)
            </h3>
            <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={vendorPerformance} layout="vertical" margin={{ left: 20 }}>
                        <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke="#f1f5f9" />
                        <XAxis type="number" domain={[0, 5]} hide />
                        <YAxis dataKey="name" type="category" width={120} tick={{fontSize: 12, fill: '#334155', fontWeight: 600}} />
                        <Tooltip cursor={{fill: 'transparent'}} contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }} />
                        <Bar dataKey="avgRating" name="Avg Rating" radius={[0, 6, 6, 0]} barSize={24}>
                            {vendorPerformance.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={index === 0 ? '#10b981' : '#6366f1'} />
                            ))}
                        </Bar>
                    </BarChart>
                </ResponsiveContainer>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-8">
             <h3 className="text-lg font-bold text-slate-900 mb-8 flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-indigo-500" />
                Sentiment Highlights
            </h3>
             <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={highlightData} barSize={50}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                        <XAxis dataKey="name" tick={{fontSize: 10, fill: '#64748b', fontWeight: 700}} interval={0} />
                        <YAxis hide />
                        <Tooltip cursor={{fill: '#f8fafc'}} contentStyle={{ borderRadius: '12px' }} />
                        <Bar dataKey="value" name="Occurrences" radius={[6, 6, 0, 0]} fill="#8b5cf6" />
                    </BarChart>
                </ResponsiveContainer>
             </div>
          </div>
      </div>

      {/* Detail Modal */}
      {selectedReviewId && (
          <ReviewDetail 
              review={reviews.find(r => r.id === selectedReviewId)!} 
              allReviews={reviews}
              onClose={() => setSelectedReviewId(null)}
              onUpdateStatus={handleUpdateStatus}
              onSearchUser={(userId) => {
                  // Navigation to user search from dashboard could be implemented here
                  console.log('Search user:', userId);
              }}
          />
      )}

      {/* Full Window Modal for All Destinations */}
      {showAllDestinations && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-md p-4 animate-in fade-in duration-300">
              <div className="bg-white w-full max-w-7xl h-[90vh] rounded-[2rem] shadow-2xl flex flex-col overflow-hidden">
                  <div className="p-8 border-b border-slate-200 flex flex-col sm:flex-row justify-between items-start sm:items-center bg-slate-50 gap-6">
                       <div>
                          <h2 className="text-2xl font-black text-slate-900 flex items-center gap-3">
                              <MapPin className="w-6 h-6 text-indigo-600" />
                              All Destinations Performance
                          </h2>
                          <p className="text-sm text-slate-500 mt-1">Full dataset visualization for route quality scores.</p>
                       </div>
                       <div className="flex items-center gap-4 w-full sm:w-auto">
                           <div className="relative flex-1 sm:flex-none">
                              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                              <input 
                                  type="text" 
                                  placeholder="Filter destinations..." 
                                  className="w-full sm:w-80 pl-11 pr-5 py-3 rounded-2xl border border-slate-200 text-sm focus:outline-none focus:ring-4 focus:ring-indigo-500/10 transition-all"
                                  value={modalSearch}
                                  onChange={(e) => setModalSearch(e.target.value)}
                              />
                           </div>
                           <button onClick={() => setShowAllDestinations(false)} className="p-3 hover:bg-slate-200 rounded-full text-slate-500 transition-all bg-white border border-slate-200 shadow-sm">
                              <X className="w-6 h-6" />
                           </button>
                       </div>
                  </div>

                  <div className="flex-1 overflow-y-auto p-10 bg-slate-100/30">
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
                          {destinationPerformance
                              .filter(d => d.name.toLowerCase().includes(modalSearch.toLowerCase()))
                              .map(dest => (
                                 <div key={dest.name} className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm hover:border-indigo-400 transition-all group flex flex-col h-full hover:-translate-y-1 hover:shadow-lg">
                                      <div className="flex justify-between items-start mb-6">
                                          <h3 className="font-bold text-slate-900 text-lg line-clamp-1" title={dest.name}>{dest.name}</h3>
                                          <div className={`px-3 py-1.5 rounded-xl text-xs font-black ${
                                              dest.avgRating >= 4 ? 'bg-emerald-100 text-emerald-800' : 
                                              dest.avgRating >= 3 ? 'bg-yellow-100 text-yellow-800' : 'bg-red-100 text-red-800'
                                          }`}>
                                              {dest.avgRating}
                                          </div>
                                      </div>
                                      
                                      <div className="flex items-end gap-2 mb-6">
                                           <div className="flex text-yellow-400">
                                              {[...Array(5)].map((_, i) => (
                                                  <Star key={i} className={`w-5 h-5 ${i < Math.round(dest.avgRating) ? 'fill-current' : 'text-slate-200'}`} />
                                              ))}
                                          </div>
                                      </div>

                                      <div className="mt-auto pt-6 border-t border-slate-100">
                                          <div className="flex justify-between text-[10px] font-black uppercase text-slate-400 tracking-widest mb-3">
                                              <span>{dest.reviewCount} Reviews</span>
                                              <span>Engagement</span>
                                          </div>
                                          <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden shadow-inner">
                                              <div 
                                                  className={`h-full rounded-full transition-all duration-700 ${dest.avgRating >= 4.5 ? 'bg-emerald-500' : dest.avgRating >= 3.5 ? 'bg-indigo-600' : dest.avgRating >= 2.5 ? 'bg-amber-500' : 'bg-red-500'}`} 
                                                  style={{ width: `${(dest.avgRating / 5) * 100}%` }} 
                                              />
                                          </div>
                                      </div>
                                 </div>
                              ))
                          }
                      </div>
                  </div>
              </div>
          </div>
      )}

      {/* Full Window Modal for All Pending Flags */}
      {showAllFlags && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-md p-4 animate-in fade-in duration-300">
              <div className="bg-white w-full max-w-7xl h-[90vh] rounded-[2rem] shadow-2xl flex flex-col overflow-hidden">
                  <div className="p-8 border-b border-slate-200 flex flex-col sm:flex-row justify-between items-start sm:items-center bg-slate-50 gap-6">
                       <div>
                          <h2 className="text-2xl font-black text-slate-900 flex items-center gap-3">
                              <ShieldAlert className="w-6 h-6 text-red-600" />
                              Complete Moderation Queue
                          </h2>
                          <p className="text-sm text-slate-500 mt-1">Reviewing all {totalPendingFlags} active flags across the platform.</p>
                       </div>
                       <div className="flex items-center gap-4 w-full sm:w-auto">
                           <div className="relative flex-1 sm:flex-none">
                              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                              <input 
                                  type="text" 
                                  placeholder="Search by trek or reason..." 
                                  className="w-full sm:w-80 pl-11 pr-5 py-3 rounded-2xl border border-slate-200 text-sm focus:outline-none focus:ring-4 focus:ring-indigo-500/10 transition-all"
                                  value={flagSearch}
                                  onChange={(e) => setFlagSearch(e.target.value)}
                              />
                           </div>
                           <button onClick={() => setShowAllFlags(false)} className="p-3 hover:bg-slate-200 rounded-full text-slate-500 transition-all bg-white border border-slate-200 shadow-sm">
                              <X className="w-6 h-6" />
                           </button>
                       </div>
                  </div>

                  <div className="flex-1 overflow-y-auto p-10 bg-slate-100/30">
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
                          {allFlaggedReviews
                              .filter(r => 
                                  r.trekName.toLowerCase().includes(flagSearch.toLowerCase()) || 
                                  r.flagReason?.toLowerCase().includes(flagSearch.toLowerCase())
                              )
                              .map(review => (
                                <div key={review.id} className="bg-white rounded-2xl border-l-4 border-l-red-500 border border-slate-200 p-6 shadow-sm hover:shadow-lg transition-all group flex flex-col hover:-translate-y-1">
                                    <div className="flex justify-between items-start mb-4">
                                        <span className="px-2.5 py-1 rounded bg-red-50 text-[10px] font-black text-red-600 uppercase tracking-tight">Priority Action</span>
                                        <div className="flex text-yellow-400">
                                            {[...Array(5)].map((_, i) => (
                                                <Star key={i} className={`w-3.5 h-3.5 ${i < review.rating ? 'fill-current' : 'text-slate-200'}`} />
                                            ))}
                                        </div>
                                    </div>
                                    <h4 className="font-bold text-slate-900 text-base mb-1 truncate" title={review.trekName}>{review.trekName}</h4>
                                    <p className="text-xs text-slate-500 font-mono mb-4 flex items-center justify-between">
                                        <span>Ref: {review.id}</span>
                                        <span className="text-[10px] uppercase font-bold text-slate-400">{new Date(review.createdAt).toLocaleDateString()}</span>
                                    </p>
                                    <div className="bg-orange-50 border border-orange-100 p-3 rounded-xl mb-6 flex-1">
                                        <p className="text-[10px] font-black text-orange-800 uppercase tracking-widest mb-2">Flagged Reason</p>
                                        <p className="text-xs text-orange-900 leading-relaxed line-clamp-4">"{review.flagReason}"</p>
                                    </div>
                                    <button 
                                        onClick={() => setSelectedReviewId(review.id)}
                                        className="w-full py-3 bg-slate-900 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-2 hover:bg-slate-800 transition shadow-md active:scale-95"
                                    >
                                        <ShieldAlert className="w-4 h-4" />
                                        Audit Review
                                    </button>
                                </div>
                              ))
                          }
                      </div>
                  </div>
              </div>
          </div>
      )}
    </div>
  );
};

const KpiCard: React.FC<{ 
    title: string; 
    value: string | number; 
    icon: React.ReactNode; 
    color: string;
    alert?: boolean;
    subValue?: string;
    description: string;
}> = ({ title, value, icon, color, alert, subValue, description }) => (
  <div className={`group relative bg-white p-8 rounded-2xl shadow-sm border border-slate-200 ${color} transition-all hover:shadow-xl hover:border-indigo-300 overflow-visible cursor-help`}>
    <div className="flex justify-between items-start mb-4">
      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{title}</p>
      <div className={`p-3 rounded-2xl bg-slate-50 group-hover:bg-indigo-50 transition-colors ${alert ? 'bg-red-50 text-red-600' : ''}`}>
        {icon}
      </div>
    </div>
    <div className="flex items-baseline gap-1">
        <h3 className={`text-4xl font-black tracking-tight ${alert ? 'text-red-600' : 'text-slate-900'}`}>{value}</h3>
        {subValue && <span className="text-sm text-slate-400 font-bold">{subValue}</span>}
    </div>

    {/* Hover Overview Tooltip */}
    <div className="absolute left-0 right-0 -bottom-2 translate-y-full opacity-0 invisible group-hover:opacity-100 group-hover:visible group-hover:-bottom-4 transition-all duration-300 z-40 px-2 pointer-events-none">
        <div className="bg-slate-900/95 backdrop-blur-md text-white p-4 rounded-xl shadow-2xl border border-slate-700/50 relative">
            <div className="flex items-center gap-2 mb-2 text-indigo-400">
                <Info className="w-3.5 h-3.5" />
                <span className="text-[10px] font-bold uppercase tracking-widest">Overview</span>
            </div>
            <p className="text-xs leading-relaxed text-slate-200 font-medium">
                {description}
            </p>
            {/* Tooltip Arrow */}
            <div className="absolute -top-1.5 left-1/2 -translate-x-1/2 w-3 h-3 bg-slate-900 rotate-45 border-l border-t border-slate-700/50"></div>
        </div>
    </div>
  </div>
);

export default DashboardStats;
