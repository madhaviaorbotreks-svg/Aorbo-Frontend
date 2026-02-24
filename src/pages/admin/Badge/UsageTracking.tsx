
import React, { useState, useMemo } from 'react';
import { 
  Search, Eye, ChevronLeft, TrendingUp, Info, User, 
  MapPin, ArrowRight, ShieldCheck, Filter, Calendar, Clock, 
  BarChart4, Activity, Target, Layers, FileText, ArrowUpDown,
  CalendarDays, Trash2
} from 'lucide-react';
import { Badge, VendorUsage, TrekUsage, Tier } from '../../../Type/BadgeTypes';
import BadgePreview from './BadgePreview';
import { MOCK_VENDORS } from './mock';

interface UsageTrackingProps {
  badges: Badge[];
}

// Helper to generate simulated treks based on usage count to satisfy user's request
const generateSimulatedTreks = (count: number, badgeName: string): TrekUsage[] => {
  return Array.from({ length: count }).map((_, i) => {
    const date = new Date();
    date.setDate(date.getDate() - i);
    return {
      id: `TR-${1000 + i}`,
      name: `${badgeName} Expedition ${i + 1}`,
      assignedAt: date.toISOString(),
      departure: new Date(date.getTime() + 86400000 * 7).toISOString().split('T')[0],
      arrival: new Date(date.getTime() + 86400000 * 14).toISOString().split('T')[0],
      bookings: Math.floor(Math.random() * 20),
      totalCapacity: 20
    };
  });
};

const UsageTracking: React.FC<UsageTrackingProps> = ({ badges }) => {
  const [viewingBadge, setViewingBadge] = useState<Badge | null>(null);
  const [viewingVendor, setViewingVendor] = useState<VendorUsage | null>(null);
  const [showFullVendors, setShowFullVendors] = useState(false);
  const [activeTab, setActiveTab] = useState<'ALL' | 'ACTIVE' | 'EXPIRED' | 'DELETED'>('ALL');
  
  // Grid Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [performerTerm, setPerformerTerm] = useState('');
  const [expirySearch, setExpirySearch] = useState('');
  const [datePreset, setDatePreset] = useState<string>('All');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');

  // Trek List Filters
  const [trekSearch, setTrekSearch] = useState('');
  const [trekFromDate, setTrekFromDate] = useState('');
  const [trekToDate, setTrekToDate] = useState('');
  const [trekSortOrder, setTrekSortOrder] = useState<'NEWEST' | 'OLDEST'>('NEWEST');

  // Vendor List Filters
  const [vendorSearch, setVendorSearch] = useState('');
  const [vendorTierFilter, setVendorTierFilter] = useState<Tier | 'ALL'>('ALL');
  const [vendorSort, setVendorSort] = useState<'TOP' | 'LOW'>('TOP');

  const presets = ['All', 'This Week', 'This Month', 'This Year', 'Last Week', 'Last Month', 'Last Year'];

  const filteredBadges = useMemo(() => {
    return badges.filter(b => {
      const matchesTab = activeTab === 'ALL' || b.status === activeTab;
      if (!matchesTab) return false;
      
      // Add null checks for all fields
      const matchesSearch = (b.name?.toLowerCase() || '').includes(searchTerm.toLowerCase()) || 
        (b.id?.toLowerCase() || '').includes(searchTerm.toLowerCase());
      
      const matchesPerformer = (b.creatorName?.toLowerCase() || '').includes(performerTerm.toLowerCase()) || 
        (b.createdById?.toLowerCase() || '').includes(performerTerm.toLowerCase());
      
      const matchesExpirySearch = (b.expiryDate || '').includes(expirySearch);
      
      if (!matchesSearch || !matchesPerformer || !matchesExpirySearch) return false;
      
      let comparisonDateStr = b.createdAt;
      if (b.status === 'EXPIRED') comparisonDateStr = b.expiryDate;
      if (b.status === 'DELETED' && b.deletedAt) comparisonDateStr = b.deletedAt;
      const compDate = new Date(comparisonDateStr);
      const now = new Date();
      if (fromDate && compDate < new Date(fromDate)) return false;
      if (toDate && compDate > new Date(toDate)) return false;
      if (datePreset !== 'All') {
        const startOfWeek = (d: Date) => {
          const day = d.getDay(), diff = d.getDate() - day + (day === 0 ? -6 : 1);
          return new Date(d.setDate(diff));
        };
        if (datePreset === 'This Week') {
          const sw = startOfWeek(new Date()); sw.setHours(0,0,0,0);
          if (compDate < sw) return false;
        } else if (datePreset === 'Last Week') {
          const sw = startOfWeek(new Date()); sw.setDate(sw.getDate() - 7); sw.setHours(0,0,0,0);
          const ew = new Date(sw); ew.setDate(ew.getDate() + 7);
          if (compDate < sw || compDate >= ew) return false;
        } else if (datePreset === 'This Month') {
          if (compDate.getMonth() !== now.getMonth() || compDate.getFullYear() !== now.getFullYear()) return false;
        } else if (datePreset === 'Last Month') {
          const lm = new Date(); lm.setMonth(lm.getMonth() - 1);
          if (compDate.getMonth() !== lm.getMonth() || compDate.getFullYear() !== lm.getFullYear()) return false;
        } else if (datePreset === 'This Year') {
          if (compDate.getFullYear() !== now.getFullYear()) return false;
        } else if (datePreset === 'Last Year') {
          if (compDate.getFullYear() !== now.getFullYear() - 1) return false;
        }
      }
      return true;
    }).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [badges, activeTab, searchTerm, performerTerm, expirySearch, datePreset, fromDate, toDate]);

  const sortedVendors = useMemo(() => {
    let list = [...MOCK_VENDORS];
    if (vendorTierFilter !== 'ALL') list = list.filter(v => v.tier === vendorTierFilter);
    if (vendorSearch) list = list.filter(v => v.name.toLowerCase().includes(vendorSearch.toLowerCase()) || v.id.toLowerCase().includes(vendorSearch.toLowerCase()));
    return list.sort((a, b) => vendorSort === 'TOP' ? b.usageCount - a.usageCount : a.usageCount - b.usageCount);
  }, [vendorTierFilter, vendorSearch, vendorSort]);

  // Derived Trek Data to match total usage
  const badgeTreks = useMemo(() => {
    if (!viewingBadge) return [];
    const totalUsage = (viewingBadge.usageCount?.gold || 0) + (viewingBadge.usageCount?.platinum || 0);
    return generateSimulatedTreks(totalUsage, viewingBadge.name);
  }, [viewingBadge]);

  const sortedTreks = useMemo(() => {
    let list = [...badgeTreks];
    if (trekSearch) {
      list = list.filter(t => t.name.toLowerCase().includes(trekSearch.toLowerCase()) || t.id.toLowerCase().includes(trekSearch.toLowerCase()));
    }
    if (trekFromDate) {
      list = list.filter(t => new Date(t.assignedAt) >= new Date(trekFromDate));
    }
    if (trekToDate) {
      list = list.filter(t => new Date(t.assignedAt) <= new Date(trekToDate));
    }
    return list.sort((a, b) => {
      const timeA = new Date(a.assignedAt).getTime();
      const timeB = new Date(b.assignedAt).getTime();
      return trekSortOrder === 'NEWEST' ? timeB - timeA : timeA - timeB;
    });
  }, [badgeTreks, trekSearch, trekFromDate, trekToDate, trekSortOrder]);

  if (viewingVendor && viewingBadge) {
    return (
      <div className="space-y-6 animate-slide-in">
        <button onClick={() => setViewingVendor(null)} className="flex items-center gap-2 text-slate-400 hover:text-slate-800 font-bold transition-all"><ChevronLeft size={20} /> Back to Module Adoption</button>
        <div className="bg-white p-8 rounded-[32px] border border-slate-100 shadow-xl shadow-slate-200/30 flex items-center justify-between">
          <div className="flex items-center gap-6">
            <div className={`w-14 h-14 rounded-2xl flex items-center justify-center text-white font-black text-xl shadow-lg ${viewingVendor.tier === 'GOLD' ? 'bg-amber-500' : 'bg-indigo-500'}`}>
              {viewingVendor.name.charAt(0)}
            </div>
            <div>
              <div className="flex items-center gap-3">
                <h2 className="text-xl font-black text-slate-900 tracking-tight">{viewingVendor.name}</h2>
                <span className={`px-2 py-0.5 rounded-lg text-[8px] font-black uppercase tracking-widest ${viewingVendor.tier === 'GOLD' ? 'bg-amber-100 text-amber-700' : 'bg-indigo-100 text-indigo-700'}`}>
                  {viewingVendor.tier} MATRIX
                </span>
              </div>
              <p className="text-[9px] font-black text-slate-400 mt-1 uppercase tracking-widest flex items-center gap-2">
                <Target size={12} className="text-indigo-400" /> ID: {viewingVendor.id} • CREDIBILITY: {viewingVendor.credibilityScore}%
              </p>
            </div>
          </div>
          <div className="text-right bg-slate-50 px-6 py-3 rounded-2xl border border-slate-100">
            <p className="text-2xl font-black text-slate-900 leading-none">{viewingVendor.usageCount}</p>
            <p className="text-[8px] font-black text-slate-300 uppercase tracking-widest mt-1">ASSIGNED TREKS</p>
          </div>
        </div>

        <div className="bg-white rounded-[32px] border border-slate-100 shadow-sm overflow-hidden">
          <div className="p-6 border-b border-slate-100 flex flex-col md:flex-row justify-between items-center gap-4 bg-slate-50/20">
             <h3 className="font-black text-base uppercase tracking-widest flex items-center gap-3 text-slate-800"><MapPin size={18} className="text-indigo-600" /> TREK ASSIGNMENT HISTORY</h3>
             <div className="flex flex-wrap gap-2 items-center">
                <div className="relative">
                  <Search size={12} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-300" />
                  <input type="text" placeholder="TREK ID / NAME..." className="pl-8 pr-3 py-1.5 border rounded-lg text-[8px] font-black uppercase outline-none focus:border-indigo-400" value={trekSearch} onChange={e => setTrekSearch(e.target.value)} />
                </div>
                <div className="flex items-center gap-1.5">
                  <input type="date" className="px-2 py-1.5 border rounded-lg text-[8px] font-black uppercase outline-none" value={trekFromDate} onChange={e => setTrekFromDate(e.target.value)} />
                  <span className="text-slate-300">→</span>
                  <input type="date" className="px-2 py-1.5 border rounded-lg text-[8px] font-black uppercase outline-none" value={trekToDate} onChange={e => setTrekToDate(e.target.value)} />
                </div>
                <button onClick={() => setTrekSortOrder(prev => prev === 'NEWEST' ? 'OLDEST' : 'NEWEST')} className="p-1.5 border rounded-lg hover:bg-white transition-all text-slate-400 hover:text-indigo-600">
                  <ArrowUpDown size={14} />
                </button>
             </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-slate-50 text-slate-400 font-black uppercase tracking-widest text-[8px]">
                <tr>
                  <th className="px-8 py-3">ASSIGNMENT TIME</th>
                  <th className="px-8 py-3">TREK CONTEXT</th>
                  <th className="px-8 py-3">DURATION</th>
                  <th className="px-8 py-3">BOOKINGS</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {sortedTreks.map(trek => (
                  <tr key={trek.id} className="hover:bg-slate-50/50 transition-colors group">
                    <td className="px-8 py-4 font-black text-slate-400 text-[10px] font-mono">{new Date(trek.assignedAt).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' })}</td>
                    <td className="px-8 py-4">
                      <div className="font-black text-slate-800 text-xs group-hover:text-indigo-600 transition-colors">{trek.name}</div>
                      <div className="text-[8px] font-black text-slate-300 uppercase">ID: {trek.id}</div>
                    </td>
                    <td className="px-8 py-4">
                      <div className="text-[10px] font-black text-slate-600 flex items-center gap-2">
                         {trek.departure} <ArrowRight size={10} className="text-slate-300" /> {trek.arrival}
                      </div>
                    </td>
                    <td className="px-8 py-4">
                      <div className="flex items-center gap-3">
                         <div className="w-20 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                            <div className="h-full bg-indigo-500 rounded-full" style={{ width: `${(trek.bookings/trek.totalCapacity)*100}%` }}></div>
                         </div>
                         <span className="font-black text-slate-900 text-[10px] whitespace-nowrap">{trek.bookings} / {trek.totalCapacity}</span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  }

  if (viewingBadge) {
    const isFullList = showFullVendors;
    return (
      <div className="space-y-6 animate-slide-in pb-10">
        <button onClick={() => { if(isFullList) {setShowFullVendors(false)} else {setViewingBadge(null)} }} className="flex items-center gap-2 text-slate-400 hover:text-slate-800 font-black transition-all">
          <ChevronLeft size={18} /> {isFullList ? 'Back to Intel Summary' : 'Back to Usage Matrix'}
        </button>

        {!isFullList ? (
          <div className="space-y-8">
            {/* COMPACT HORIZONTAL BADGE INFO SECTION */}
            <div className="bg-white p-8 rounded-[40px] border border-slate-100 shadow-xl shadow-slate-200/20 flex flex-wrap lg:flex-nowrap items-center gap-6 relative">
               {/* Identity Cluster */}
               <div className="flex-[1.5] min-w-[280px]">
                  <div className="flex items-center gap-3 mb-2">
                    <h2 className="text-2xl font-black text-indigo-600 tracking-tighter leading-none">{viewingBadge.name}</h2>
                    <span className="bg-emerald-100 text-emerald-700 px-2.5 py-1 rounded-lg font-black text-[8px] uppercase tracking-widest whitespace-nowrap">{viewingBadge.tier} TIER</span>
                  </div>
                  <div className="flex flex-wrap items-center gap-4 text-slate-400 text-[8px] font-black uppercase tracking-widest mb-3">
                     <span className="flex items-center gap-1.5"><User size={10} /> {viewingBadge.creatorName} <span className="opacity-50">#{viewingBadge.createdById}</span></span>
                     <span className="flex items-center gap-1.5"><Clock size={10} /> {new Date(viewingBadge.createdAt).toLocaleString()}</span>
                  </div>
                  <div className="flex items-start gap-2 text-[10px] font-medium text-slate-400 italic bg-slate-50 px-4 py-2 rounded-xl border border-slate-100">
                    <FileText size={12} className="mt-0.5 shrink-0" />
                    <span>{viewingBadge.description || 'Peak season trek high conversion module.'}</span>
                  </div>
               </div>
               
               {/* Governance Grid (Mirroring reference image card style) */}
               <div className="flex-[2] grid grid-cols-1 md:grid-cols-2 gap-4">
                  {(viewingBadge.tier === 'GOLD' || viewingBadge.tier === 'BOTH') && (
                    <div className="bg-amber-50/50 p-5 rounded-3xl border border-amber-100/50">
                       <p className="text-[8px] font-black text-amber-600 uppercase tracking-widest mb-4 border-b border-amber-100/30 pb-2">GOLD GOVERNANCE</p>
                       <div className="grid grid-cols-2 gap-4">
                          <div><p className="text-[7px] font-black text-slate-300 uppercase">TOTAL CAP</p><p className="text-2xl font-black text-amber-700">{viewingBadge.goldLimits.maxLifetime}</p></div>
                          <div><p className="text-[7px] font-black text-slate-300 uppercase">MONTHLY PEAK</p><p className="text-2xl font-black text-amber-700">{viewingBadge.goldLimits.maxPerMonth}</p></div>
                       </div>
                    </div>
                  )}
                  {(viewingBadge.tier === 'PLATINUM' || viewingBadge.tier === 'BOTH') && (
                    <div className="bg-indigo-50/50 p-5 rounded-3xl border border-indigo-100/50">
                       <p className="text-[8px] font-black text-indigo-600 uppercase tracking-widest mb-4 border-b border-indigo-100/30 pb-2">PLATINUM GOVERNANCE</p>
                       <div className="grid grid-cols-2 gap-4">
                          <div><p className="text-[7px] font-black text-slate-300 uppercase">TOTAL CAP</p><p className="text-2xl font-black text-indigo-700">{viewingBadge.platinumLimits.maxLifetime}</p></div>
                          <div><p className="text-[7px] font-black text-slate-300 uppercase">MONTHLY PEAK</p><p className="text-2xl font-black text-indigo-700">{viewingBadge.platinumLimits.maxPerMonth}</p></div>
                       </div>
                    </div>
                  )}
               </div>

               {/* Meta Column (Status, Last Revision, Preview) */}
               <div className="flex-1 min-w-[200px] flex flex-col gap-4 border-l border-slate-50 pl-6">
                  <div className="bg-slate-50 p-3 rounded-2xl border border-slate-100">
                    <p className="text-[7px] font-black text-slate-400 uppercase tracking-widest mb-1">LAST REVISION PROTOCOL</p>
                    <p className="text-[9px] font-bold text-slate-500 italic">
                       {viewingBadge.lastActionAt ? `${viewingBadge.lastActionBy} on ${new Date(viewingBadge.lastActionAt).toLocaleDateString()}` : 'Initial Deployment'}
                    </p>
                  </div>
                  <div className="flex items-center justify-between">
                     <div className="flex flex-col gap-1">
                        <span className={`px-2 py-0.5 rounded-lg text-[8px] font-black uppercase ${viewingBadge.status === 'ACTIVE' ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-200'}`}>{viewingBadge.status}</span>
                        <p className="text-[9px] font-black text-rose-500 uppercase">EXPIRES: {viewingBadge.expiryDate}</p>
                     </div>
                     <div className="scale-75 origin-right">
                       <BadgePreview name={viewingBadge.name} styling={viewingBadge.styling} />
                     </div>
                  </div>
               </div>
            </div>

            {/* Adoption Ranking */}
            <div className="bg-white rounded-[40px] border border-slate-100 shadow-sm overflow-hidden">
               <div className="p-8 border-b border-slate-100 flex flex-col md:flex-row justify-between items-center gap-6 bg-slate-50/20">
                  <div>
                    <h3 className="font-black text-lg flex items-center gap-3 uppercase tracking-widest"><BarChart4 size={20} className="text-indigo-600" /> Adoption Ranking</h3>
                    <p className="text-[9px] font-black text-slate-400 mt-1">Leading vendors utilizing this configuration matrix</p>
                  </div>
                  {sortedVendors.length > 5 && (
                    <button onClick={() => setShowFullVendors(true)} className="px-6 py-2.5 bg-white hover:bg-slate-50 text-[9px] font-black uppercase tracking-widest rounded-xl border transition-all shadow-sm">VIEW FULL REGISTRY</button>
                  )}
               </div>
               <table className="w-full text-left">
                 <thead className="bg-slate-50 text-[9px] font-black uppercase tracking-widest text-slate-400 border-b">
                    <tr>
                      <th className="px-8 py-4">VENDOR PROFILE</th>
                      <th className="px-8 py-4 text-center">CREDIBILITY</th>
                      <th className="px-8 py-4 text-center">USAGE COUNT</th>
                      <th className="px-8 py-4 text-right">ACTION</th>
                    </tr>
                 </thead>
                 <tbody className="divide-y divide-slate-50">
                    {sortedVendors.slice(0, 5).map(v => (
                      <tr key={v.id} className="group hover:bg-slate-50/50 transition-all">
                        <td className="px-8 py-5">
                          <div className="flex items-center gap-3">
                            <div className={`w-2 h-2 rounded-full ${v.tier === 'GOLD' ? 'bg-amber-400' : 'bg-indigo-400'}`} />
                            <div>
                               <p className="font-black text-slate-900 text-base tracking-tighter leading-none group-hover:text-indigo-600 transition-colors">{v.name}</p>
                               <p className="text-[8px] font-black text-slate-300 uppercase mt-0.5">ID: {v.id}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-8 py-5 text-center font-black text-slate-600 text-[11px]">{v.credibilityScore}%</td>
                        <td className="px-8 py-5 text-center font-black text-indigo-600 text-xl">{v.usageCount}</td>
                        <td className="px-8 py-5 text-right">
                          <button onClick={() => setViewingVendor(v)} className="p-3 bg-white hover:bg-slate-900 hover:text-white rounded-xl shadow-sm border transition-all active:scale-95"><ArrowRight size={16} /></button>
                        </td>
                      </tr>
                    ))}
                 </tbody>
               </table>
            </div>
          </div>
        ) : (
          /* FULL VENDOR LIST VIEW */
          <div className="bg-white rounded-[32px] border border-slate-100 shadow-2xl overflow-hidden">
             <div className="p-8 border-b border-slate-100 flex flex-col md:flex-row justify-between items-center gap-6 bg-slate-50/30">
                <div>
                   <h3 className="font-black text-xl tracking-tight uppercase tracking-widest">Full Adoption Registry</h3>
                   <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mt-1">Traced usage across all vendor nodes for {viewingBadge.name}</p>
                </div>
                <div className="flex gap-3">
                  <div className="relative">
                    <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-300" />
                    <input type="text" placeholder="VENDOR ID/NAME..." className="pl-9 pr-4 py-2.5 border rounded-xl text-[9px] font-black uppercase outline-none focus:border-indigo-400" value={vendorSearch} onChange={e => setVendorSearch(e.target.value)} />
                  </div>
                  <button onClick={() => setVendorSort(prev => prev === 'TOP' ? 'LOW' : 'TOP')} className="px-4 py-2.5 border rounded-xl text-[9px] font-black uppercase outline-none flex items-center gap-2 hover:bg-white transition-all">
                    <ArrowUpDown size={14} />
                    {vendorSort === 'TOP' ? 'HIGHEST' : 'LOWEST'}
                  </button>
                  <select className="px-4 py-2.5 border rounded-xl text-[9px] font-black uppercase outline-none" value={vendorTierFilter} onChange={e => setVendorTierFilter(e.target.value as any)}>
                    <option value="ALL">ALL TIERS</option>
                    <option value="GOLD">GOLD</option>
                    <option value="PLATINUM">PLATINUM</option>
                  </select>
                </div>
             </div>
             <table className="w-full text-left">
               <thead className="bg-slate-50 text-[9px] font-black uppercase tracking-widest text-slate-400 border-b">
                  <tr>
                    <th className="px-10 py-5">VENDOR NODE</th>
                    <th className="px-10 py-5 text-center">RELIABILITY</th>
                    <th className="px-10 py-5 text-center">USAGE COUNT</th>
                    <th className="px-10 py-5 text-right">PROTOCOL</th>
                  </tr>
               </thead>
               <tbody className="divide-y divide-slate-50">
                  {sortedVendors.map(v => (
                    <tr key={v.id} className="group hover:bg-slate-50/80 transition-all">
                      <td className="px-10 py-6">
                        <div className="flex items-center gap-4">
                          <div className={`w-2.5 h-2.5 rounded-full ${v.tier === 'GOLD' ? 'bg-amber-400' : 'bg-indigo-400'}`} />
                          <div>
                             <p className="font-black text-slate-900 text-base leading-none tracking-tighter">{v.name}</p>
                             <p className="text-[8px] font-black text-slate-300 uppercase mt-1">ID: {v.id}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-10 py-6 text-center font-black text-slate-500 text-[11px]">{v.credibilityScore}%</td>
                      <td className="px-10 py-6 text-center font-black text-indigo-600 text-xl">{v.usageCount}</td>
                      <td className="px-10 py-6 text-right">
                        <button onClick={() => setViewingVendor(v)} className="p-3.5 bg-white hover:bg-indigo-600 hover:text-white rounded-xl shadow-sm border transition-all"><ArrowRight size={18} /></button>
                      </td>
                    </tr>
                  ))}
               </tbody>
             </table>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-slide-in">
      {/* Search Header */}
      <div className="flex flex-wrap gap-4 items-center justify-between bg-white p-5 rounded-[28px] shadow-sm border border-slate-100">
        <div className="flex flex-1 min-w-[300px] items-center gap-3 bg-slate-50 px-5 py-2.5 rounded-2xl border border-slate-200">
          <Search size={18} className="text-slate-400" />
          <input 
            type="text" 
            placeholder="Search usage across badges (Name/ID)..." 
            className="bg-transparent border-none outline-none text-sm w-full font-bold text-slate-700 placeholder:text-slate-300"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="flex gap-1.5">
          {['ALL', 'ACTIVE', 'EXPIRED', 'DELETED'].map(t => (
            <button key={t} onClick={() => setActiveTab(t as any)} className={`px-5 py-2.5 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all ${activeTab === t ? 'bg-indigo-600 text-white shadow-xl shadow-indigo-100' : 'bg-white border text-slate-400 hover:bg-slate-50'}`}>{t}</button>
          ))}
        </div>
      </div>

      {/* Advanced Filters Block */}
      <div className="bg-white p-6 rounded-[32px] border border-slate-100 shadow-sm space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="space-y-2">
            <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Performers Search</label>
            <div className="flex items-center gap-2 bg-slate-50 px-4 py-2.5 rounded-xl border border-slate-100">
              <User size={14} className="text-indigo-400" />
              <input type="text" placeholder="ID or Name..." className="bg-transparent text-[10px] font-bold outline-none w-full" value={performerTerm} onChange={e => setPerformerTerm(e.target.value)} />
            </div>
          </div>
          <div className="space-y-2">
            <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Expiry Lookup</label>
            <div className="flex items-center gap-2 bg-slate-50 px-4 py-2.5 rounded-xl border border-slate-100">
              <Calendar size={14} className="text-indigo-400" />
              <input type="text" placeholder="YYYY-MM-DD..." className="bg-transparent text-[10px] font-bold outline-none w-full" value={expirySearch} onChange={e => setExpirySearch(e.target.value)} />
            </div>
          </div>
          <div className="space-y-2 lg:col-span-2">
            <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Temporal Range</label>
            <div className="flex items-center gap-2">
              <input type="date" className="flex-1 bg-slate-50 px-3 py-2 rounded-xl border border-slate-100 text-[9px] font-black outline-none" value={fromDate} onChange={e => setFromDate(e.target.value)} />
              <span className="text-slate-300 font-black">→</span>
              <input type="date" className="flex-1 bg-slate-50 px-3 py-2 rounded-xl border border-slate-100 text-[9px] font-black outline-none" value={toDate} onChange={e => setToDate(e.target.value)} />
            </div>
          </div>
        </div>
        <div className="flex flex-wrap gap-2 pt-4 border-t border-slate-50">
          {presets.map(p => (
            <button key={p} onClick={() => setDatePreset(p)} className={`px-4 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest transition-all ${datePreset === p ? 'bg-indigo-600 text-white shadow-lg' : 'bg-slate-50 text-slate-400 hover:bg-slate-100 border border-slate-100'}`}>{p}</button>
          ))}
        </div>
      </div>

      {/* Main Grid View */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
        {filteredBadges.map(badge => (
          <div key={badge.id} className="bg-white rounded-[36px] shadow-sm border border-slate-100 overflow-hidden flex flex-col group hover:shadow-2xl hover:border-indigo-100 transition-all duration-300">
            <div className="p-8 flex-1 flex flex-col">
              <div className="flex justify-between items-start mb-6">
                <div className="flex-1">
                  <h3 className="text-lg font-black text-slate-900 tracking-tighter leading-none group-hover:text-indigo-600 transition-colors">{badge.name}</h3>
                  <p className="text-[8px] font-black text-slate-300 uppercase mt-1.5">{badge.id}</p>
                </div>
                <div className="flex gap-1">
                   {badge.tier === 'BOTH' ? (
                     <>
                        <div className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                        <div className="w-1.5 h-1.5 rounded-full bg-indigo-400" />
                     </>
                   ) : (
                     <div className={`w-1.5 h-1.5 rounded-full ${badge.tier === 'GOLD' ? 'bg-amber-400' : 'bg-indigo-400'}`} />
                   )}
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-3 mb-6 text-center">
                 <div className="bg-amber-50/50 p-3 rounded-2xl border border-amber-100/30">
                    <p className="text-[8px] font-black text-amber-600 uppercase mb-1">GOLD</p>
                    <p className="text-xl font-black text-amber-800 leading-none">{badge.usageCount?.gold || 0}</p>
                 </div>
                 <div className="bg-indigo-50/50 p-3 rounded-2xl border border-indigo-100/30">
                    <p className="text-[8px] font-black text-indigo-600 uppercase mb-1">PLAT</p>
                    <p className="text-xl font-black text-indigo-800 leading-none">{badge.usageCount?.platinum || 0}</p>
                 </div>
              </div>

              {/* Card Footer */}
              <div className="mt-auto flex justify-between items-end pt-5 border-t border-slate-50">
                <div className="flex flex-col gap-1.5">
                   <p className="text-[8px] font-black text-slate-300 uppercase tracking-widest">STATUS</p>
                   <div className="flex items-center gap-1.5">
                      <div className={`w-1.5 h-1.5 rounded-full ${
                        badge.status === 'ACTIVE' ? 'bg-emerald-500' :
                        badge.status === 'INACTIVE' ? 'bg-slate-400' :
                        badge.status === 'EXPIRED' ? 'bg-amber-500' : 'bg-rose-500'
                      }`} />
                      <span className={`text-[9px] font-black uppercase ${
                        badge.status === 'ACTIVE' ? 'text-emerald-700' :
                        badge.status === 'INACTIVE' ? 'text-slate-400' :
                        badge.status === 'EXPIRED' ? 'text-amber-700' : 'text-rose-700'
                      }`}>{badge.status}</span>
                   </div>
                </div>
                <div className="scale-[0.8] origin-bottom-right transition-transform group-hover:scale-90">
                  <BadgePreview name={badge.name} styling={badge.styling} />
                </div>
              </div>
            </div>
            <div className="p-4 bg-slate-50 border-t border-slate-100">
               <button onClick={() => setViewingBadge(badge)} className="w-full py-3 bg-white hover:bg-slate-900 hover:text-white rounded-2xl text-[9px] font-black uppercase tracking-[0.2em] flex items-center justify-center gap-3 transition-all shadow-sm border border-slate-100 active:scale-95">
                 <Eye size={16} /> INSPECT MODULE
               </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default UsageTracking;
