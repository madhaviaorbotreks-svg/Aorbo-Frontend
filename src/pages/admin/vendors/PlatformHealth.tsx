
import React, { useMemo } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';
import type { Vendor } from '../../../Type/performanceTypes';

const STATUS_COLORS = {
    Active: '#10b981', // Emerald-500
    'On Hold': '#f59e0b', // Amber-500
    Suspended: '#f97316', // Orange-500
    Banned: '#f43f5e', // Rose-500
};

interface PlatformHealthProps {
    vendors: Vendor[];
}

export const PlatformHealth: React.FC<PlatformHealthProps> = ({ vendors }) => {
    const statusDistribution = useMemo(() => {
        const counts: { [key in Vendor['status']]: number } = {
            Active: 0,
            'On Hold': 0,
            Suspended: 0,
            Banned: 0,
        };

        vendors.forEach(vendor => {
            counts[vendor.status]++;
        });

        return Object.entries(counts).map(([name, value]) => ({ name, value }));
        
    }, [vendors]);

    return (
        <div className="bg-white rounded-xl border border-indigo-100 p-6 shadow-lg shadow-indigo-100/50">
            <h2 className="text-xl font-bold text-slate-900 mb-6">Platform Health</h2>
            <div>
                <h3 className="text-sm font-bold text-center mb-4 text-indigo-800 uppercase tracking-wide">Vendor Status Ratio</h3>
                <div className="h-64 min-h-[256px] w-full">
                    <ResponsiveContainer width="100%" aspect={2}>


                        <PieChart>
                            <Pie
                                data={statusDistribution}
                                cx="35%"
                                cy="50%"
                                labelLine={false}
                                outerRadius={80}
                                fill="#8884d8"
                                dataKey="value"
                                nameKey="name"
                                label={({ percent }) => `${(percent * 100).toFixed(0)}%`}
                            >
                                {statusDistribution.map((entry) => (
                                    <Cell key={`cell-${entry.name}`} fill={STATUS_COLORS[entry.name as keyof typeof STATUS_COLORS]} stroke="white" strokeWidth={2}/>
                                ))}
                            </Pie>
                            <Tooltip contentStyle={{ backgroundColor: 'white', border: '1px solid #e0e7ff', borderRadius: '8px', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }} />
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
