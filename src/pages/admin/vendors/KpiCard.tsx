import React from 'react';
import type { Kpi } from '../../../Type/performanceTypes';

interface KpiCardProps extends Kpi {
    Icon: React.ElementType;
}

export const KpiCard: React.FC<KpiCardProps> = ({ title, value, description, type, Icon }) => {
    // Colors matching the soft tones in the screenshot
    const themeClasses = {
        positive: {
            container: 'bg-[#f0fdf9] border-[#d1fae5] text-[#065f46]', // Mint Green
            iconBox: 'bg-[#d1fae5] text-[#10b981]',
            textSub: 'text-[#065f46]/60'
        },
        negative: {
            container: 'bg-[#fff1f2] border-[#ffe4e6] text-[#9f1239]', // Soft Rose
            iconBox: 'bg-[#ffe4e6] text-[#f43f5e]',
            textSub: 'text-[#9f1239]/60'
        },
        neutral: {
            container: 'bg-[#f5f3ff] border-[#ede9fe] text-[#5b21b6]', // Soft Lavender
            iconBox: 'bg-[#ede9fe] text-[#8b5cf6]',
            textSub: 'text-[#5b21b6]/60'
        },
        warning: { // Unused in main layout but kept for compatibility
            container: 'bg-[#fffbeb] border-[#fef3c7] text-[#92400e]',
            iconBox: 'bg-[#fef3c7] text-[#f59e0b]',
            textSub: 'text-[#92400e]/60'
        }
    };
    
    const activeTheme = themeClasses[type];

    return (
        <div className={`p-4 rounded-xl border shadow-sm transition-all duration-200 hover:shadow-md ${activeTheme.container}`}>
            <div className="flex items-center justify-between mb-4">
                <h3 className="text-[10px] font-black uppercase tracking-wider opacity-80">{title}</h3>
                <div className={`p-1.5 rounded-lg ${activeTheme.iconBox}`}>
                    <Icon className="h-5 w-5" />
                </div>
            </div>
            <p className="text-3xl font-extrabold tracking-tight mb-0.5">{value}</p>
            <p className={`text-[11px] font-bold ${activeTheme.textSub}`}>{description}</p>
        </div>
    );
};