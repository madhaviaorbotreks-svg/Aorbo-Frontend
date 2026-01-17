
import React from 'react';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend
} from 'recharts';
import { TrendingUp, Users, Tag, DollarSign, ChevronRight, Briefcase, Zap, Star } from 'lucide-react';
import { DashboardStats, Redemption, TrendDataPoint } from '../../../Type/CouponTypes';

interface DashboardProps {
    stats: DashboardStats;
    redemptions: Redemption[];
    trendData: TrendDataPoint[];
    onViewAllRedemptions: () => void;
}

const KPICard = ({ title, value, sub, icon: Icon, trend }: any) => (
  <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm hover:shadow-md transition-all duration-300">
    <div className="flex justify-between items-start mb-4">
      <div className="p-3 bg-blue-50 rounded-lg text-blue-600">
        <Icon size={24} />
      </div>
      <span className={`text-xs font-semibold px-2 py-1 rounded-full ${trend === 'up' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
        {trend === 'up' ? '+12.5%' : '-2.4%'}
      </span>
    </div>
    <h3 className="text-gray-500 text-sm font-medium">{title}</h3>
    <p className="text-2xl font-bold text-gray-900 mt-1">{value}</p>
    <p className="text-xs text-gray-400 mt-1">{sub}</p>
  </div>
);

const Dashboard: React.FC<DashboardProps> = ({ stats, redemptions, trendData, onViewAllRedemptions }) => {
  
  // Calculate distribution by scope dynamically
  const scopeDistribution = redemptions.reduce((acc, r) => {
      const key = r.scope || 'PLATFORM';
      acc[key] = (acc[key] || 0) + 1;
      return acc;
  }, {} as Record<string, number>);

  const sourceData = [
    { name: 'Platform', value: scopeDistribution['PLATFORM'] || 0, color: '#3b82f6' }, // Blue
    { name: 'Partner', value: scopeDistribution['NORMAL'] || 0, color: '#10b981' },   // Green
    { name: 'Special', value: scopeDistribution['SPECIAL'] || 0, color: '#f59e0b' },  // Amber
    { name: 'Premium', value: scopeDistribution['PREMIUM'] || 0, color: '#8b5cf6' },  // Purple
    { name: 'Influencer', value: scopeDistribution['INFLUENCER'] || 0, color: '#ec4899' }, // Pink
  ].filter(d => d.value > 0);

  return (
    <div className="space-y-6 animate-fade-in">
        <div className="flex justify-between items-center">
            <h2 className="text-2xl font-bold text-gray-800">Overview</h2>
            <div className="text-sm text-gray-500 flex items-center gap-2">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
                </span>
                Live Updates Active
            </div>
        </div>

        {/* KPI Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <KPICard 
                title="Total Revenue" 
                value={`₹${(stats.totalRevenue / 100000).toFixed(1)}L`} 
                sub="Gross Booking Value" 
                icon={DollarSign} 
                trend="up" 
            />
            <KPICard 
                title="Active Coupons" 
                value={stats.activeCoupons} 
                sub="Across all channels" 
                icon={Tag} 
                trend="up" 
            />
            <KPICard 
                title="Redemptions" 
                value={stats.totalRedemptions} 
                sub="Total campaign uses" 
                icon={Users} 
                trend="up" 
            />
            <KPICard 
                title="Total Savings" 
                value={`₹${(stats.totalSavings / 100000).toFixed(1)}L`} 
                sub="Discount given" 
                icon={TrendingUp} 
                trend="up" 
            />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Main Chart: Redemption Trend */}
            <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm lg:col-span-2">
                <h3 className="text-lg font-bold text-gray-800 mb-6 flex items-center gap-2">
                    Redemption Volume <span className="text-xs font-normal text-gray-400 px-2 py-0.5 bg-gray-50 rounded-full border">Live Data</span>
                </h3>
                <div className="h-72">
                    <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={trendData}>
                        <defs>
                        <linearGradient id="colorReds" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.1}/>
                            <stop offset="95%" stopColor="#f59e0b" stopOpacity={0}/>
                        </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                        <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#9ca3af', fontSize: 12}} />
                        <YAxis axisLine={false} tickLine={false} tick={{fill: '#9ca3af', fontSize: 12}} />
                        <Tooltip 
                            contentStyle={{borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'}}
                        />
                        <Area type="monotone" dataKey="redemptions" stroke="#f59e0b" strokeWidth={2} fillOpacity={1} fill="url(#colorReds)" animationDuration={500} />
                    </AreaChart>
                    </ResponsiveContainer>
                </div>
            </div>

            {/* Source Chart: Coupon Scope */}
            <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm">
                <h3 className="text-lg font-bold text-gray-800 mb-6">Traffic Source (Scope)</h3>
                <div className="h-60">
                    <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                        <Pie
                        data={sourceData}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={80}
                        paddingAngle={5}
                        dataKey="value"
                        >
                        {sourceData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                        </Pie>
                        <Tooltip />
                        <Legend verticalAlign="bottom" height={36} iconType="circle"/>
                    </PieChart>
                    </ResponsiveContainer>
                </div>
            </div>
        </div>

        {/* Recent Activity */}
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
            <div className="p-6 border-b border-gray-100 flex justify-between items-center">
            <h3 className="text-lg font-bold text-gray-800">Recent Redemptions</h3>
            <button 
                onClick={onViewAllRedemptions}
                className="text-blue-600 text-sm font-medium hover:underline flex items-center gap-1"
            >
                View All History <ChevronRight size={14}/>
            </button>
            </div>
            <div className="p-0">
            {redemptions.slice(0, 6).map((rec) => (
                <div key={rec.id} className="flex flex-col sm:flex-row sm:items-center justify-between p-4 border-b border-gray-50 hover:bg-gray-50 last:border-0 transition-colors animate-fade-in gap-4 sm:gap-0">
                <div className="flex items-center gap-4">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-xs shadow-sm ${
                        rec.scope === 'PLATFORM' ? 'bg-blue-100 text-blue-600' :
                        rec.scope === 'INFLUENCER' ? 'bg-pink-100 text-pink-600' :
                        'bg-orange-100 text-orange-600'
                    }`}>
                        {rec.userName.charAt(0)}
                    </div>
                    <div>
                        <p className="text-sm font-medium text-gray-900">
                            {rec.userName} <span className="text-gray-400 px-1">•</span> <span className="font-bold font-mono text-gray-700 bg-gray-100 px-1 rounded">{rec.couponCode}</span>
                        </p>
                        
                        {/* Dynamic Context Detail based on Coupon Scope */}
                        <div className="flex items-center gap-2 mt-0.5 text-xs text-gray-500">
                            <span className="flex items-center gap-1">
                                {rec.trekName}
                            </span>
                            
                            {/* Platform Context: Show Platform (App/Web) */}
                            {rec.scope === 'PLATFORM' && (
                                <>
                                    <span className="w-1 h-1 bg-gray-300 rounded-full"></span>
                                    <span>Via {rec.platform}</span>
                                </>
                            )}

                            {/* Vendor Context: Partner/Special/Premium */}
                            {['NORMAL', 'SPECIAL', 'PREMIUM'].includes(rec.scope) && rec.vendorName && (
                                <>
                                    <span className="w-1 h-1 bg-gray-300 rounded-full"></span>
                                    <span className="flex items-center gap-1 text-blue-600 font-medium">
                                        <Briefcase size={10} /> {rec.vendorName}
                                    </span>
                                </>
                            )}

                             {/* Influencer Context */}
                            {rec.scope === 'INFLUENCER' && rec.influencerName && (
                                <>
                                    <span className="w-1 h-1 bg-gray-300 rounded-full"></span>
                                    <span className="flex items-center gap-1 text-pink-600 font-medium">
                                        <Star size={10} /> {rec.influencerName}
                                    </span>
                                </>
                            )}
                        </div>
                    </div>
                </div>
                <div className="text-right pl-14 sm:pl-0">
                    <p className="text-sm font-bold text-green-600">-₹{rec.discountAmount}</p>
                    <p className="text-[10px] text-gray-400 font-mono">{new Date(rec.date).toLocaleTimeString()}</p>
                </div>
                </div>
            ))}
            </div>
        </div>
    </div>
  );
};

export default Dashboard;
