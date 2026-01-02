
import React, { useMemo } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';
import type { Vendor } from '../../../Type/performanceTypes';

const TIER_COLORS = {
    Platinum: '#1e1b4b', // indigo-950
    Gold: '#f59e0b',     // amber-500
    Normal: '#94a3b8',   // slate-400
};

interface TierDistributionProps {
    vendors: Vendor[];
}

export const TierDistribution: React.FC<TierDistributionProps> = ({ vendors }) => {
    const data = useMemo(() => {
        const counts = {
            Platinum: 0,
            Gold: 0,
            Normal: 0,
        };

        vendors.forEach(v => {
            if (counts.hasOwnProperty(v.vendorType)) {
                counts[v.vendorType]++;
            }
        });

        return [
            { name: 'Platinum', value: counts.Platinum },
            { name: 'Gold', value: counts.Gold },
            { name: 'Standard', value: counts.Normal }, // Display "Normal" as "Standard" per user request
        ];
    }, [vendors]);

    return (
        <div className="bg-white rounded-xl border border-indigo-100 p-6 shadow-lg shadow-indigo-100/50">
            <h2 className="text-xl font-bold text-slate-900 mb-6">Tier Distribution</h2>
            <div>
                <h3 className="text-sm font-bold text-center mb-4 text-indigo-800 uppercase tracking-wide">Market Segment Ratio</h3>
                <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                            <Pie
                                data={data}
                                cx="35%"
                                cy="50%"
                                innerRadius={60}
                                outerRadius={80}
                                paddingAngle={5}
                                dataKey="value"
                            >
                                <Cell key="cell-platinum" fill={TIER_COLORS.Platinum} stroke="white" strokeWidth={2} />
                                <Cell key="cell-gold" fill={TIER_COLORS.Gold} stroke="white" strokeWidth={2} />
                                <Cell key="cell-normal" fill={TIER_COLORS.Normal} stroke="white" strokeWidth={2} />
                            </Pie>
                            <Tooltip 
                                contentStyle={{ 
                                    backgroundColor: 'white', 
                                    border: '1px solid #e0e7ff', 
                                    borderRadius: '8px', 
                                    boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' 
                                }} 
                            />
                            <Legend 
                                layout="vertical" 
                                align="right" 
                                verticalAlign="middle" 
                                iconType="circle" 
                                wrapperStyle={{ fontSize: "11px", paddingLeft: "10px" }} 
                            />
                        </PieChart>
                    </ResponsiveContainer>
                </div>
            </div>
        </div>
    );
};
