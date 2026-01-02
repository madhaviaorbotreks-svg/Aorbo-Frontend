
import React from 'react';
import type { ComparisonMetric } from '../../../Type/performanceTypes';
import { 
    StarIcon, CurrencyDollarIcon, ShoppingCartIcon, 
    SolidStarIcon, XCircleIcon, 
    ExclamationTriangleIcon, CheckBadgeIcon, UserGroupIcon, 
    ChatBubbleOvalLeftEllipsisIcon, TagIcon,
    InformationCircleIcon
} from './icons/Icons';

interface PremiumComparisonProps {
    data: {
        performanceMetrics: ComparisonMetric[];
        operationalHealth: ComparisonMetric[];
        customerEngagement: ComparisonMetric[];
    };
}

const metricIcons: { [key: string]: React.ElementType } = {
    'Avg. Credibility Score': StarIcon,
    'Avg. Revenue': CurrencyDollarIcon,
    'Avg. Bookings': ShoppingCartIcon,
    'Avg. Rating': SolidStarIcon,
    'Avg. Cancellations': XCircleIcon,
    'Avg. Disputes': ExclamationTriangleIcon,
    'Active Trek %': CheckBadgeIcon,
    'Avg. Customers Attracted': UserGroupIcon,
    'Avg. Total Reviews': ChatBubbleOvalLeftEllipsisIcon,
    'Promotion Usage Rate': TagIcon,
};

const ComparisonRow: React.FC<{ metric: ComparisonMetric }> = ({ metric }) => {
    const maxVal = Math.max(metric.platinumRaw, metric.goldRaw, metric.normalRaw, 1);
    const platWidth = (metric.platinumRaw / maxVal) * 100;
    const goldWidth = (metric.goldRaw / maxVal) * 100;
    const normWidth = (metric.normalRaw / maxVal) * 100;
    const Icon = metricIcons[metric.metric] || StarIcon;

    return (
        <div className="py-6 border-b border-slate-50 last:border-b-0 group">
            <div className="flex items-center mb-4">
                <div className="p-2 bg-slate-50 rounded-lg mr-3 text-indigo-500 group-hover:bg-indigo-600 group-hover:text-white transition-all">
                    <Icon className="h-5 w-5 flex-shrink-0" />
                </div>
                <span className="text-sm font-bold text-slate-700 uppercase tracking-tight">{metric.metric}</span>
            </div>
            
            <div className="space-y-4">
                {/* Platinum Bar */}
                <div className="flex items-center">
                    <span className="w-20 text-[10px] text-indigo-700 font-black uppercase tracking-tighter">Platinum</span>
                    <div className="flex-1 bg-slate-100 rounded-full h-3 mx-4 overflow-hidden shadow-inner">
                        <div className="bg-gradient-to-r from-indigo-500 to-indigo-700 h-full rounded-full transition-all duration-1000 ease-out" style={{ width: `${platWidth}%` }}></div>
                    </div>
                    <span className="w-24 text-sm font-black text-indigo-900 text-right">{metric.platinumDisplay}</span>
                </div>

                {/* Gold Bar */}
                <div className="flex items-center">
                    <span className="w-20 text-[10px] text-amber-600 font-black uppercase tracking-tighter">Gold</span>
                    <div className="flex-1 bg-slate-100 rounded-full h-3 mx-4 overflow-hidden shadow-inner">
                        <div className="bg-gradient-to-r from-amber-400 to-amber-600 h-full rounded-full transition-all duration-1000 ease-out" style={{ width: `${goldWidth}%` }}></div>
                    </div>
                    <span className="w-24 text-sm font-black text-amber-900 text-right">{metric.goldDisplay}</span>
                </div>

                {/* Standard Bar */}
                <div className="flex items-center">
                    <span className="w-20 text-[10px] text-slate-400 font-black uppercase tracking-tighter">Standard</span>
                    <div className="flex-1 bg-slate-100 rounded-full h-3 mx-4 overflow-hidden shadow-inner">
                        <div className="bg-slate-300 h-full rounded-full transition-all duration-1000 ease-out" style={{ width: `${normWidth}%` }}></div>
                    </div>
                    <span className="w-24 text-sm font-bold text-slate-500 text-right">{metric.normalDisplay}</span>
                </div>
            </div>
        </div>
    );
};

const ComparisonCategory: React.FC<{ title: string; description: string; metrics: ComparisonMetric[] }> = ({ title, description, metrics = [] }) => (
    <div>
        <div className="flex items-baseline space-x-3 mb-4 mt-8">
            <h3 className="text-[11px] font-black text-slate-900 uppercase tracking-widest">{title}</h3>
            <span className="text-[10px] text-slate-400 font-bold uppercase italic opacity-60 tracking-tight">{description}</span>
        </div>
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
            {metrics?.map(metric => <ComparisonRow key={metric.metric} metric={metric} />)}
        </div>
    </div>
);

export const PremiumComparison: React.FC<PremiumComparisonProps> = ({ data }) => {
    if (!data) return null;

    return (
        <div className="bg-white rounded-3xl border border-slate-100 p-8 shadow-xl shadow-indigo-100/20">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-2">
                <div>
                    <h2 className="text-2xl font-black text-slate-900 tracking-tight">Market Tier Benchmarking</h2>
                    <p className="text-sm text-slate-500 font-medium mt-1">
                        Performance breakdown across <span className="text-indigo-600 font-bold">Platinum</span>, <span className="text-amber-600 font-bold">Gold</span>, and <span className="text-slate-500 font-bold">Standard</span> vendor categories.
                    </p>
                </div>
                <div className="flex items-center px-4 py-2 bg-slate-50 rounded-xl border border-slate-100">
                    <InformationCircleIcon className="h-4 w-4 text-indigo-400 mr-2" />
                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Comparative Analysis</span>
                </div>
            </div>

            <div className="space-y-4">
                <ComparisonCategory 
                    title="Revenue & Velocity" 
                    description="Financial volume by tier"
                    metrics={data.performanceMetrics} 
                />
                <ComparisonCategory 
                    title="Operational Resilience" 
                    description="Compliance and error rates"
                    metrics={data.operationalHealth} 
                />
                <ComparisonCategory 
                    title="Market Expansion" 
                    description="Growth trajectory"
                    metrics={data.customerEngagement} 
                />
            </div>

            <div className="mt-8 pt-6 border-t border-slate-50 flex items-center justify-center">
                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest text-center">
                    Data represents weighted averages of active vendors within each classification tier.
                </p>
            </div>
        </div>
    );
};
