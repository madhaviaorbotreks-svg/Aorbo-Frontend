import React, { useState } from 'react';
import { X, TrendingUp, Users, ShoppingCart, Calendar, Tag, ShieldCheck, MapPin, DollarSign, ArrowLeft, Filter, Phone, Mail, Instagram, Youtube, Facebook, Twitter, ExternalLink, Map, Clock } from 'lucide-react';
import { Coupon, Vendor } from '../../../Type/CouponTypes';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { MOCK_VENDORS } from './constants';

interface CouponDetailModalProps {
  coupon: Coupon | null;
  onClose: () => void;
}

// Mock Types for Detail Views
type ViewMode = 'SUMMARY' | 'FULL_LIST' | 'VENDOR_DETAIL';

interface MockRedemption {
  id: string;
  userId: string;
  userName: string;
  date: string;
  trekName: string;
  vendorId: string;
  vendorName: string;
  discountAmount: number;
}

// Helper to generate mock redemptions
const generateMockRedemptions = (count: number, vendorId?: string): MockRedemption[] => {
  const treks = ['Everest Base Camp', 'Kashmir Great Lakes', 'Hampta Pass', 'Kedarkantha Trek', 'Buran Ghati'];
  const data: MockRedemption[] = [];
  for(let i=0; i<count; i++) {
    const v = vendorId ? MOCK_VENDORS.find(mv => mv.id === vendorId) : MOCK_VENDORS[Math.floor(Math.random() * MOCK_VENDORS.length)];
    data.push({
      id: `red_${Math.random().toString(36).substr(2, 5)}`,
      userId: `USR${1000 + i}`,
      userName: ['John Doe', 'Jane Smith', 'Rahul Gupta', 'Priya Singh', 'Mike Ross', 'Sarah Connor'][Math.floor(Math.random() * 6)],
      date: new Date(Date.now() - Math.floor(Math.random() * 1000000000)).toLocaleString(),
      trekName: treks[Math.floor(Math.random() * treks.length)],
      vendorId: v?.id || 'v1',
      vendorName: v?.name || 'Himalayan Explorers',
      discountAmount: Math.floor(Math.random() * 500) + 100
    });
  }
  return data;
};

// Mock chart data
const mockTrendData = [
    { name: 'Mon', value: 2400 },
    { name: 'Tue', value: 1398 },
    { name: 'Wed', value: 9800 },
    { name: 'Thu', value: 3908 },
    { name: 'Fri', value: 4800 },
    { name: 'Sat', value: 3800 },
    { name: 'Sun', value: 4300 },
];

const CouponDetailModal: React.FC<CouponDetailModalProps> = ({ coupon, onClose }) => {
  const [viewMode, setViewMode] = useState<ViewMode>('SUMMARY');
  const [selectedVendor, setSelectedVendor] = useState<Vendor | null>(null);
  
  // Data State (Mocked)
  const [redemptions] = useState<MockRedemption[]>(generateMockRedemptions(25));

  if (!coupon) return null;

  // If a coupon is requested by a specific vendor, we shouldn't show a list of vendors, but rather treat it as single-vendor logic
  const isSingleVendor = !!coupon.config.requestedByVendorId;

  // Derived Data
  const uniqueVendors = Array.from(new Set(redemptions.map(r => r.vendorId)))
    .map(id => {
        const r = redemptions.find(red => red.vendorId === id);
        return { id, name: r?.vendorName || 'Unknown', count: redemptions.filter(x => x.vendorId === id).length };
    })
    .sort((a,b) => b.count - a.count);

  const getSocialIcon = (platform: string) => {
      switch(platform) {
          case 'INSTAGRAM': return <Instagram size={16} className="text-pink-600"/>;
          case 'YOUTUBE': return <Youtube size={16} className="text-red-600"/>;
          case 'FACEBOOK': return <Facebook size={16} className="text-blue-600"/>;
          case 'TWITTER': return <Twitter size={16} className="text-sky-500"/>;
          default: return <ExternalLink size={16}/>;
      }
  };

  const renderSummaryHeader = () => (
      <div className="grid grid-cols-4 gap-4 mb-8">
        <div className="p-4 rounded-2xl bg-orange-50 border border-orange-100">
            <div className="flex items-center gap-2 mb-2 text-orange-600">
                <DollarSign size={18} />
                <span className="text-xs font-bold uppercase tracking-wide">Revenue Gen</span>
            </div>
            <p className="text-2xl font-bold text-gray-900">₹1.2L</p>
            <p className="text-[10px] text-gray-500 mt-1">Gross Booking Value</p>
        </div>
        <div className="p-4 rounded-2xl bg-blue-50 border border-blue-100">
            <div className="flex items-center gap-2 mb-2 text-blue-600">
                <Users size={18} />
                <span className="text-xs font-bold uppercase tracking-wide">Redemptions</span>
            </div>
            <p className="text-2xl font-bold text-gray-900">{coupon.usageCount}</p>
            <p className="text-[10px] text-gray-500 mt-1">Total uses so far</p>
        </div>
        <div className="p-4 rounded-2xl bg-purple-50 border border-purple-100">
            <div className="flex items-center gap-2 mb-2 text-purple-600">
                <Tag size={18} />
                <span className="text-xs font-bold uppercase tracking-wide">Discount</span>
            </div>
            <p className="text-2xl font-bold text-gray-900">
                {coupon.mode === 'PERCENTAGE' ? `${coupon.config.discountValue}%` : `₹${coupon.config.discountValue}`}
            </p>
            <p className="text-[10px] text-gray-500 mt-1">Avg savings: ₹450</p>
        </div>
        <div className="p-4 rounded-2xl bg-gray-50 border border-gray-200">
            <div className="flex items-center gap-2 mb-2 text-gray-600">
                <ShieldCheck size={18} />
                <span className="text-xs font-bold uppercase tracking-wide">Usage Limit</span>
            </div>
            <p className="text-2xl font-bold text-gray-900">{coupon.totalUsageLimit}</p>
            <p className="text-[10px] text-gray-500 mt-1">Hard cap configured</p>
        </div>
      </div>
  );

  const renderInfluencerProfile = () => (
    <div className="mb-8 bg-gradient-to-r from-gray-50 to-white p-6 rounded-2xl border border-gray-100 flex flex-col md:flex-row gap-6">
        <div className="flex-1">
             <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wide mb-4">Influencer Profile</h3>
             <div className="flex items-center gap-4 mb-4">
                 <div className="w-16 h-16 rounded-full bg-blue-100 flex items-center justify-center text-xl font-bold text-blue-600">
                     {coupon.config.influencerName?.charAt(0) || 'I'}
                 </div>
                 <div>
                     <p className="text-xl font-bold text-gray-900">{coupon.config.influencerName}</p>
                     <div className="flex gap-2 mt-1">
                        {coupon.config.influencerSocials?.map((social, idx) => (
                             <a 
                                key={idx} 
                                href={social.url} 
                                target="_blank" 
                                rel="noreferrer" 
                                className="p-1.5 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
                             >
                                 {getSocialIcon(social.platform)}
                             </a>
                        ))}
                     </div>
                 </div>
             </div>
             <div className="space-y-2 text-sm text-gray-600">
                 <p className="flex items-center gap-2"><Phone size={14} className="text-gray-400"/> {coupon.config.influencerMobile || 'N/A'}</p>
                 <p className="flex items-center gap-2"><Mail size={14} className="text-gray-400"/> {coupon.config.influencerEmail || 'N/A'}</p>
                 <p className="flex items-center gap-2"><MapPin size={14} className="text-gray-400"/> {coupon.config.influencerAddress || 'N/A'}</p>
             </div>
        </div>
        <div className="w-px bg-gray-200 hidden md:block"></div>
        <div className="flex-1">
            <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wide mb-4">Commission Stats</h3>
            <div className="grid grid-cols-2 gap-4">
                <div className="p-3 bg-white rounded-xl border border-gray-200 shadow-sm">
                    <p className="text-xs text-gray-500">Rate</p>
                    <p className="text-lg font-bold text-gray-900">
                        {coupon.config.influencerCommissionType === 'PERCENTAGE' 
                        ? `${coupon.config.influencerCommissionValue}%` 
                        : `₹${coupon.config.influencerCommissionValue}`}
                    </p>
                </div>
                <div className="p-3 bg-white rounded-xl border border-gray-200 shadow-sm">
                    <p className="text-xs text-gray-500">Total Payout</p>
                    <p className="text-lg font-bold text-green-600">₹12,450</p>
                </div>
            </div>
        </div>
    </div>
  );

  const renderUserTable = (data: MockRedemption[], showFull: boolean) => (
      <div className="mt-6">
        <div className="flex justify-between items-center mb-4">
            <h3 className="text-sm font-bold text-gray-900">
                {showFull ? 'Full Redemption History' : 'Recent Redemptions'}
            </h3>
            {!showFull && (
                <button 
                    onClick={() => setViewMode('FULL_LIST')}
                    className="text-xs font-bold text-blue-600 hover:text-blue-800 bg-blue-50 px-3 py-1.5 rounded-lg transition-colors"
                >
                    View Full Report
                </button>
            )}
        </div>
        <div className="rounded-xl border border-gray-100 overflow-hidden bg-white shadow-sm">
            <table className="w-full text-left text-sm">
                <thead className="bg-gray-50/80">
                    <tr>
                        <th className="px-4 py-3 font-medium text-gray-500">User</th>
                        <th className="px-4 py-3 font-medium text-gray-500">Trek</th>
                        {['NORMAL', 'SPECIAL', 'PREMIUM'].includes(coupon.scope) && (
                            <th className="px-4 py-3 font-medium text-gray-500">Vendor</th>
                        )}
                        <th className="px-4 py-3 font-medium text-gray-500">Date</th>
                        <th className="px-4 py-3 font-medium text-gray-500 text-right">Saving</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                    {data.slice(0, showFull ? undefined : 6).map((r) => (
                        <tr key={r.id} className="hover:bg-gray-50/50 transition-colors">
                            <td className="px-4 py-3">
                                <div>
                                    <p className="font-medium text-gray-900">{r.userName}</p>
                                    <p className="text-xs text-gray-400">{r.userId}</p>
                                </div>
                            </td>
                            <td className="px-4 py-3 text-gray-600">{r.trekName}</td>
                            {['NORMAL', 'SPECIAL', 'PREMIUM'].includes(coupon.scope) && (
                                <td className="px-4 py-3 text-gray-600">
                                    {/* Use stored vendor if available, or the random one for non-request coupons */}
                                    {coupon.config.requestedByVendorName || r.vendorName}
                                </td>
                            )}
                            <td className="px-4 py-3 text-gray-500 text-xs">{r.date}</td>
                            <td className="px-4 py-3 font-bold text-green-600 text-right">₹{r.discountAmount}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
      </div>
  );

  const renderVendorList = (showFull: boolean) => (
      <div className="mt-6">
        <div className="flex justify-between items-center mb-4">
             <h3 className="text-sm font-bold text-gray-900">
                {showFull ? 'Participating Vendors' : 'Top Performing Vendors'}
            </h3>
            {!showFull && (
                <button 
                    onClick={() => setViewMode('FULL_LIST')}
                    className="text-xs font-bold text-blue-600 hover:text-blue-800 bg-blue-50 px-3 py-1.5 rounded-lg transition-colors"
                >
                    View Full List
                </button>
            )}
        </div>
        <div className="grid grid-cols-1 gap-3">
            {uniqueVendors.slice(0, showFull ? undefined : 5).map((v) => (
                <div 
                    key={v.id} 
                    onClick={() => {
                        const vendorObj = MOCK_VENDORS.find(mv => mv.id === v.id);
                        if(vendorObj) {
                            setSelectedVendor(vendorObj);
                            setViewMode('VENDOR_DETAIL');
                        }
                    }}
                    className="flex items-center justify-between p-4 bg-white border border-gray-100 rounded-xl hover:shadow-md hover:border-blue-200 cursor-pointer transition-all group"
                >
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-orange-100 flex items-center justify-center text-orange-600 font-bold">
                            {v.name.charAt(0)}
                        </div>
                        <div>
                            <p className="font-bold text-gray-900 group-hover:text-blue-600 transition-colors">{v.name}</p>
                            <p className="text-xs text-gray-500">{v.count} Redemptions</p>
                        </div>
                    </div>
                    <div className="text-right">
                        <p className="font-bold text-gray-900">₹{v.count * (coupon.config.discountValue + 200)}</p>
                        <p className="text-xs text-gray-400">Revenue</p>
                    </div>
                </div>
            ))}
        </div>
      </div>
  );

  const renderContent = () => {
      // 1. Detailed Vendor View (Drill Down)
      if (viewMode === 'VENDOR_DETAIL' && selectedVendor) {
          const vendorRedemptions = redemptions.filter(r => r.vendorId === selectedVendor.id);
          // Group by Trek
          const treks = Array.from(new Set(vendorRedemptions.map(r => r.trekName)));
          
          return (
              <div className="animate-fade-in">
                  <button 
                    onClick={() => { setSelectedVendor(null); setViewMode('SUMMARY'); }}
                    className="mb-6 flex items-center gap-2 text-sm text-gray-500 hover:text-gray-900 transition-colors"
                  >
                      <ArrowLeft size={16} /> Back to Summary
                  </button>
                  
                  <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm mb-6">
                      <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                          {selectedVendor.name} 
                          <span className="text-xs px-2 py-0.5 bg-gray-100 rounded-full text-gray-600 border border-gray-200">{selectedVendor.tier}</span>
                      </h2>
                      <p className="text-sm text-gray-500 mt-1">Vendor Usage Report for {coupon.code}</p>
                  </div>

                  <div className="space-y-6">
                      {treks.map(trek => (
                          <div key={trek} className="bg-white rounded-xl border border-gray-100 overflow-hidden">
                              <div className="bg-gray-50/50 px-6 py-3 border-b border-gray-100 font-bold text-gray-800 text-sm flex items-center gap-2">
                                  <Map size={16} className="text-gray-400"/> {trek}
                              </div>
                              <div className="p-0">
                                  <table className="w-full text-left text-sm">
                                      <tbody className="divide-y divide-gray-50">
                                          {vendorRedemptions.filter(r => r.trekName === trek).map(r => (
                                              <tr key={r.id} className="hover:bg-gray-50/30">
                                                  <td className="px-6 py-3">{r.userName}</td>
                                                  <td className="px-6 py-3 text-gray-500 text-xs">{r.date}</td>
                                                  <td className="px-6 py-3 text-right font-medium text-green-600">-₹{r.discountAmount}</td>
                                              </tr>
                                          ))}
                                      </tbody>
                                  </table>
                              </div>
                          </div>
                      ))}
                  </div>
              </div>
          );
      }

      // 2. Full List View (Users or Vendors)
      if (viewMode === 'FULL_LIST') {
          // If single vendor requested, we always show user list
          const isUserList = ['PLATFORM', 'INFLUENCER'].includes(coupon.scope) || isSingleVendor;
          return (
              <div className="animate-fade-in h-full flex flex-col">
                  <div className="flex items-center justify-between mb-6">
                      <button 
                        onClick={() => setViewMode('SUMMARY')}
                        className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-900 transition-colors"
                      >
                          <ArrowLeft size={16} /> Back to Summary
                      </button>
                      <div className="flex gap-2">
                          <button className="flex items-center gap-2 px-3 py-2 bg-white border border-gray-200 rounded-lg text-sm text-gray-600 hover:bg-gray-50">
                              <Filter size={14}/> Filter
                          </button>
                          <input type="text" placeholder="Search..." className="px-3 py-2 bg-white border border-gray-200 rounded-lg text-sm outline-none focus:ring-2 focus:ring-blue-100"/>
                      </div>
                  </div>
                  <div className="flex-1 overflow-auto">
                      {isUserList ? renderUserTable(redemptions, true) : renderVendorList(true)}
                  </div>
              </div>
          );
      }

      // 3. Default Summary View
      return (
          <div className="animate-fade-in">
              {renderSummaryHeader()}

              {coupon.scope === 'INFLUENCER' && renderInfluencerProfile()}
              
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
                {/* Chart */}
                <div className="lg:col-span-2 bg-white rounded-2xl border border-gray-100 p-6 shadow-sm">
                    <h3 className="text-sm font-bold text-gray-900 mb-4 flex items-center gap-2">
                        <TrendingUp size={16} className="text-gray-400" />
                        Usage Trend (Last 7 Days)
                    </h3>
                    <div className="h-64">
                         <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={mockTrendData}>
                                <defs>
                                <linearGradient id="colorUsage" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#f97316" stopOpacity={0.1}/>
                                    <stop offset="95%" stopColor="#f97316" stopOpacity={0}/>
                                </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#9ca3af', fontSize: 10}} />
                                <YAxis axisLine={false} tickLine={false} tick={{fill: '#9ca3af', fontSize: 10}} />
                                <Tooltip 
                                    contentStyle={{borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)'}} 
                                />
                                <Area type="monotone" dataKey="value" stroke="#f97316" strokeWidth={3} fillOpacity={1} fill="url(#colorUsage)" />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Configuration Details */}
                <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm">
                    <h3 className="text-sm font-bold text-gray-900 mb-4">Configuration</h3>
                    <div className="space-y-4 text-sm">
                        <div className="flex justify-between py-2 border-b border-gray-50">
                            <span className="text-gray-500 flex items-center gap-2"><Calendar size={14}/> Valid From</span>
                            <span className="font-medium">{new Date(coupon.validFrom).toLocaleDateString()}</span>
                        </div>
                        <div className="flex justify-between py-2 border-b border-gray-50">
                            <span className="text-gray-500 flex items-center gap-2"><Clock size={14}/> Valid Till</span>
                            <span className="font-medium">{coupon.validTill ? new Date(coupon.validTill).toLocaleDateString() : 'Infinity'}</span>
                        </div>
                        <div className="flex justify-between py-2 border-b border-gray-50">
                            <span className="text-gray-500 flex items-center gap-2"><Users size={14}/> User Limit</span>
                            <span className="font-medium">{coupon.userLimit} per user</span>
                        </div>
                        <div className="flex justify-between py-2 border-b border-gray-50">
                            <span className="text-gray-500 flex items-center gap-2"><ShoppingCart size={14}/> Min Order</span>
                            <span className="font-medium">{coupon.config.minOrderValue ? `₹${coupon.config.minOrderValue}` : 'None'}</span>
                        </div>
                         <div className="pt-2">
                             <span className="text-xs text-gray-400 uppercase font-bold">Created By</span>
                             <div className="mt-1 flex items-center gap-2">
                                 <div className="w-6 h-6 rounded-full bg-gray-200 flex items-center justify-center text-xs font-bold text-gray-600">AD</div>
                                 <span className="text-gray-700">{coupon.createdBy}</span>
                             </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Scope Specific Lists */}
            {/* If specific vendor request, also show user table only */}
            {['PLATFORM', 'INFLUENCER'].includes(coupon.scope) || isSingleVendor
                ? renderUserTable(redemptions, false)
                : renderVendorList(false)
            }
          </div>
      );
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white w-full max-w-5xl h-[85vh] rounded-3xl shadow-2xl overflow-hidden flex flex-col animate-fade-in">
        
        {/* Header */}
        <div className="bg-gray-50 px-8 py-6 border-b border-gray-100 flex justify-between items-start">
            <div>
                <div className="flex items-center gap-3 mb-2">
                    <h2 className="text-3xl font-mono font-bold text-gray-900 tracking-tight">{coupon.code}</h2>
                    <span className={`px-3 py-1 rounded-full text-xs font-bold border uppercase tracking-wider ${
                        coupon.status === 'ACTIVE' ? 'bg-emerald-100 text-emerald-700 border-emerald-200' : 
                        'bg-gray-100 text-gray-600 border-gray-200'
                    }`}>
                        {coupon.status}
                    </span>
                    {isSingleVendor && (
                         <span className="px-3 py-1 rounded-full text-xs font-bold border border-blue-200 bg-blue-50 text-blue-700 uppercase tracking-wider flex items-center gap-1">
                             <Users size={12} /> {coupon.config.requestedByVendorName}
                         </span>
                    )}
                </div>
                <p className="text-gray-500 text-sm">{coupon.description}</p>
            </div>
            <button 
                onClick={onClose}
                className="p-2 bg-white rounded-full text-gray-400 hover:text-gray-900 shadow-sm border border-gray-100 hover:bg-gray-50 transition-all"
            >
                <X size={20} />
            </button>
        </div>

        {/* Dynamic Content Area */}
        <div className="flex-1 overflow-y-auto p-8 bg-gray-50/30">
            {renderContent()}
        </div>
      </div>
    </div>
  );
};

export default CouponDetailModal;