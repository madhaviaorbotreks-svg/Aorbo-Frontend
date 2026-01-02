
import React, { useState } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend, LineChart, Line, XAxis, YAxis, CartesianGrid } from 'recharts';
import { InformationCircleIcon, ChevronDownIcon } from './icons/Icons';

const scoreDistributionData = [
    { name: 'Poor (0-1.5)', value: 4 },
    { name: 'Average (1.6-3)', value: 15 },
    { name: 'Good (3.1-4)', value: 38 },
    { name: 'Excellent (4.1-5)', value: 43 },
];
const COLORS = ['#f43f5e', '#f59e0b', '#6366f1', '#10b981']; // Rose, Amber, Indigo, Emerald

const trendData = [
    { name: 'Jan', score: 3.75 },
    { name: 'Feb', score: 3.8 },
    { name: 'Mar', score: 3.95 },
    { name: 'Apr', score: 4.0 },
    { name: 'May', score: 4.1 },
    { name: 'Jun', score: 4.05 },
];

export const CredibilityBreakdown: React.FC = () => {
    const [showDetails, setShowDetails] = useState(false);

    return (
        <div className="bg-white rounded-xl border border-indigo-100 p-6 shadow-lg shadow-indigo-100/50">
            <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-slate-900">Credibility Score Breakdown</h2>
                <div className="px-3 py-1 bg-indigo-50 rounded-full border border-indigo-100">
                    <span className="text-[10px] font-black uppercase tracking-widest text-indigo-600">Algorithm v3.1</span>
                </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div>
                    <h3 className="text-sm font-bold text-center mb-4 text-indigo-800 uppercase tracking-wide">Score Distribution</h3>
                    <div className="h-64">
                         <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie
                                    data={scoreDistributionData}
                                    cx="40%"
                                    cy="50%"
                                    labelLine={false}
                                    outerRadius={80}
                                    fill="#8884d8"
                                    dataKey="value"
                                    nameKey="name"
                                    label={({ percent }) => `${(percent * 100).toFixed(0)}%`}
                                >
                                    {scoreDistributionData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} stroke="white" strokeWidth={2} />
                                    ))}
                                </Pie>
                                <Tooltip contentStyle={{ backgroundColor: 'white', border: '1px solid #e0e7ff', borderRadius: '8px', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}/>
                                <Legend 
                                    layout="vertical" 
                                    align="right" 
                                    verticalAlign="middle" 
                                    wrapperStyle={{ fontSize: "11px", paddingLeft: "10px" }}
                                />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                </div>
                <div>
                    <h3 className="text-sm font-bold text-center mb-4 text-indigo-800 uppercase tracking-wide">Score Trend (6 Months)</h3>
                    <div className="h-64">
                        <ResponsiveContainer width="100%" height="100%">
                            <LineChart data={trendData} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#e0e7ff" vertical={false} />
                                <XAxis dataKey="name" fontSize={12} tick={{ fill: '#6366f1' }} axisLine={{ stroke: '#e0e7ff' }} tickLine={false} dy={10}/>
                                <YAxis domain={[3.5, 4.5]} fontSize={12} tick={{ fill: '#6366f1' }} axisLine={false} tickLine={false} dx={-10}/>
                                <Tooltip contentStyle={{ backgroundColor: 'white', border: '1px solid #e0e7ff', borderRadius: '8px', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}/>
                                <Line type="monotone" dataKey="score" stroke="#8b5cf6" strokeWidth={3} dot={{ r: 4, fill: '#8b5cf6', strokeWidth: 2, stroke: 'white' }} activeDot={{ r: 7, fill: '#8b5cf6' }} />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>

            <div className="mt-6 pt-6 border-t border-indigo-50">
                 <button 
                    onClick={() => setShowDetails(!showDetails)}
                    className="flex items-center justify-between w-full bg-indigo-50/50 p-4 rounded-lg border border-indigo-100 hover:bg-indigo-50 transition-colors group"
                 >
                     <div className="flex items-center gap-3">
                        <InformationCircleIcon className="h-5 w-5 text-indigo-500 group-hover:text-indigo-600" />
                        <div className="text-left">
                            <h3 className="text-sm font-bold text-indigo-900 group-hover:text-indigo-700 uppercase tracking-tight">Full Detailed Credibility Manual</h3>
                            <p className="text-[10px] text-indigo-600 uppercase font-black tracking-widest opacity-80">Reference Guide for Administrators</p>
                        </div>
                    </div>
                    <ChevronDownIcon className={`h-5 w-5 text-indigo-400 transition-transform duration-200 ${showDetails ? 'rotate-180' : ''}`} />
                </button>

                {showDetails && (
                    <div className="mt-6 animate-fadeIn space-y-8 pb-4">
                        {/* Formula Header Section */}
                        <div className="bg-slate-900 p-8 rounded-[2.5rem] shadow-2xl border border-slate-800">
                             <h4 className="text-[11px] font-black text-indigo-400 uppercase tracking-[0.3em] mb-6 text-center">Final Credibility Score Formula (0–5)</h4>
                             <div className="flex flex-col items-center justify-center space-y-4">
                                <div className="text-2xl sm:text-4xl font-mono font-black text-white tracking-tighter text-center leading-relaxed">
                                    <span className="text-indigo-400">CS</span> = ( <span className="text-emerald-400">R</span> × 0.60 ) + ( <span className="text-amber-400">D</span> × 0.25 ) + ( <span className="text-rose-400">C</span> × 0.15 )
                                </div>
                                <div className="h-1 w-24 bg-slate-800 rounded-full my-6"></div>
                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 w-full text-xs font-mono">
                                    <div className="bg-white/5 p-4 rounded-2xl flex flex-col items-center">
                                        <span className="text-emerald-400 font-black text-lg mb-1">60%</span>
                                        <span className="text-slate-300 font-bold uppercase">Rating Score (R)</span>
                                    </div>
                                    <div className="bg-white/5 p-4 rounded-2xl flex flex-col items-center">
                                        <span className="text-amber-400 font-black text-lg mb-1">25%</span>
                                        <span className="text-slate-300 font-bold uppercase">Dispute Score (D)</span>
                                    </div>
                                    <div className="bg-white/5 p-4 rounded-2xl flex flex-col items-center">
                                        <span className="text-rose-400 font-black text-lg mb-1">15%</span>
                                        <span className="text-slate-300 font-bold uppercase">Cancel Score (C)</span>
                                    </div>
                                </div>
                             </div>
                        </div>

                        {/* Component Definitions Grid */}
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {/* R Score */}
                            <div className="space-y-4">
                                <div className="flex items-center gap-2 border-b-2 border-emerald-100 pb-2">
                                    <span className="bg-emerald-500 text-white text-xs font-black px-2 py-0.5 rounded">1</span>
                                    <h5 className="font-black text-slate-800 uppercase tracking-widest text-xs">Rating Score (R)</h5>
                                </div>
                                <div className="bg-emerald-50/30 p-4 rounded-2xl border border-emerald-50">
                                    <p className="text-[11px] text-slate-500 mb-3 font-medium uppercase tracking-tight">Average Rating (0–5) Conversion:</p>
                                    <table className="w-full text-[11px] font-mono">
                                        <thead>
                                            <tr className="border-b border-emerald-100 text-emerald-800">
                                                <th className="text-left py-1.5">Average Stars</th>
                                                <th className="text-right py-1.5">Score</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-emerald-50/50">
                                            <tr><td className="py-1.5">4.6 – 5.0</td><td className="text-right font-black">5.0</td></tr>
                                            <tr><td className="py-1.5">4.1 – 4.5</td><td className="text-right font-black">4.0</td></tr>
                                            <tr><td className="py-1.5">3.6 – 4.0</td><td className="text-right font-black">3.0</td></tr>
                                            <tr><td className="py-1.5">3.0 – 3.5</td><td className="text-right font-black">2.0</td></tr>
                                            <tr><td className="py-1.5">&lt; 3.0</td><td className="text-right font-black">1.0</td></tr>
                                        </tbody>
                                    </table>
                                </div>
                            </div>

                            {/* D Score */}
                            <div className="space-y-4">
                                <div className="flex items-center gap-2 border-b-2 border-amber-100 pb-2">
                                    <span className="bg-amber-500 text-white text-xs font-black px-2 py-0.5 rounded">2</span>
                                    <h5 className="font-black text-slate-800 uppercase tracking-widest text-xs">Dispute Score (D)</h5>
                                </div>
                                <div className="bg-amber-50/30 p-4 rounded-2xl border border-amber-50 space-y-4">
                                    <div>
                                        <p className="text-[10px] text-amber-600 font-black uppercase mb-1">Core Logic</p>
                                        <div className="bg-white p-2 rounded-lg text-xs font-mono border border-amber-100 shadow-sm text-center">
                                            D = 5 − (Avg Res Days × 0.35)
                                        </div>
                                    </div>
                                    
                                    {/* Score Reference Table for Disputes */}
                                    <div className="bg-white/40 p-3 rounded-xl border border-amber-50">
                                        <p className="text-[9px] text-amber-700 font-black uppercase mb-2 tracking-tighter">Score Reference (Approximate)</p>
                                        <table className="w-full text-[10px] font-mono">
                                            <tbody className="divide-y divide-amber-100/50 text-slate-500">
                                                <tr><td className="py-1">0–2 Days</td><td className="text-right font-black text-slate-800">~5</td></tr>
                                                <tr><td className="py-1">3–5 Days</td><td className="text-right font-black text-slate-800">~4</td></tr>
                                                <tr><td className="py-1">6–10 Days</td><td className="text-right font-black text-slate-800">~3</td></tr>
                                                <tr><td className="py-1">11–15 Days</td><td className="text-right font-black text-slate-800">~2</td></tr>
                                                <tr><td className="py-1">&gt;15 Days</td><td className="text-right font-black text-slate-800">~1</td></tr>
                                            </tbody>
                                        </table>
                                    </div>

                                    <div className="bg-white/50 p-3 rounded-xl border border-amber-50">
                                        <p className="text-[10px] text-rose-500 font-black uppercase mb-1 flex items-center">
                                            <ShieldExclamationIcon className="h-3 w-3 mr-1" /> Penalty Rule
                                        </p>
                                        <p className="text-[11px] font-medium text-slate-600">Unresolved &gt; 30 Days → <span className="text-rose-600 font-black">−1 Point</span></p>
                                        <p className="text-[9px] text-slate-400 italic mt-1">*Minimum score remains 1.0</p>
                                    </div>
                                </div>
                            </div>

                            {/* C Score */}
                            <div className="space-y-4">
                                <div className="flex items-center gap-2 border-b-2 border-rose-100 pb-2">
                                    <span className="bg-rose-500 text-white text-xs font-black px-2 py-0.5 rounded">3</span>
                                    <h5 className="font-black text-slate-800 uppercase tracking-widest text-xs">Cancel Score (C)</h5>
                                </div>
                                <div className="bg-rose-50/30 p-4 rounded-2xl border border-rose-50 space-y-4">
                                    <div>
                                        <p className="text-[10px] text-rose-600 font-black uppercase mb-1">Fault Logic</p>
                                        <div className="bg-white p-2 rounded-lg text-xs font-mono border border-rose-100 shadow-sm text-center">
                                            C = 5 − (Vendor Cancels × 0.5)
                                        </div>
                                    </div>
                                    <table className="w-full text-[10px] font-mono">
                                        <thead>
                                            <tr className="border-b border-rose-100 text-rose-800">
                                                <th className="text-left py-1">No. of Cancels</th>
                                                <th className="text-right py-1">Score</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-rose-50/50 text-slate-500">
                                            <tr><td className="py-1">0–1</td><td className="text-right font-black text-slate-800">5.0</td></tr>
                                            <tr><td className="py-1">2</td><td className="text-right font-black text-slate-800">4.0</td></tr>
                                            <tr><td className="py-1">3–4</td><td className="text-right font-black text-slate-800">3.0</td></tr>
                                            <tr><td className="py-1">5–6</td><td className="text-right font-black text-slate-800">2.0</td></tr>
                                            <tr><td className="py-1">&gt; 6</td><td className="text-right font-black text-slate-800">1.0</td></tr>
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </div>

                        {/* Example Table Section */}
                        <div className="bg-indigo-50/50 border border-indigo-100 rounded-[2rem] p-8 shadow-sm">
                            <h5 className="text-xs font-black text-indigo-900 uppercase tracking-widest mb-6 flex items-center justify-center">
                                <span className="h-px w-8 bg-indigo-200 mr-4"></span>
                                🧮 LIVE EXAMPLE CALCULATION
                                <span className="h-px w-8 bg-indigo-200 ml-4"></span>
                            </h5>
                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
                                <div className="overflow-x-auto">
                                    <table className="w-full text-xs font-mono text-slate-600">
                                        <thead>
                                            <tr className="text-indigo-900 font-black uppercase text-[10px]">
                                                <th className="text-left pb-4">Metric</th>
                                                <th className="text-center pb-4">Value</th>
                                                <th className="text-right pb-4">Points</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-indigo-100/50">
                                            <tr><td className="py-3">Rating Score (R)</td><td className="text-center">4.3★</td><td className="text-right font-black text-emerald-600">4.0</td></tr>
                                            <tr><td className="py-3">Dispute Score (D)</td><td className="text-center">7 Days</td><td className="text-right font-black text-amber-600">2.55</td></tr>
                                            <tr><td className="py-3">Cancel Score (C)</td><td className="text-center">2 Count</td><td className="text-right font-black text-rose-600">4.0</td></tr>
                                        </tbody>
                                    </table>
                                </div>
                                <div className="bg-white p-6 rounded-3xl shadow-sm border border-indigo-100 space-y-4">
                                    <p className="text-[10px] font-black text-slate-400 uppercase text-center tracking-widest">Final Weighted Aggregation</p>
                                    <div className="bg-slate-50 p-4 rounded-2xl text-center">
                                        <div className="text-[11px] font-mono text-slate-500 mb-2">
                                            (4.0 × 0.60) + (2.55 × 0.25) + (4.0 × 0.15)
                                        </div>
                                        <div className="text-lg font-mono font-black text-indigo-900">
                                            2.4 + 0.63 + 0.6 = <span className="text-indigo-600">3.63</span>
                                        </div>
                                    </div>
                                    <div className="text-center pt-2">
                                        <p className="text-[10px] font-black text-emerald-600 uppercase bg-emerald-50 py-2 rounded-xl border border-emerald-100 tracking-tighter shadow-sm">
                                            Result: 3.63 / 5.00 Credibility Score
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};
function ShieldExclamationIcon({ className }: { className: string }) {
    return (
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m0-10.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.75c0 5.592 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.57-.598-3.75h-.152c-3.196 0-6.1-1.249-8.25-3.286zm0 13.036h.008v.008H12v-.008z" />
        </svg>
    );
}
