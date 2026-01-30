
import React from 'react';

interface StatCardProps {
    label: string;
    value: string | number;
    icon: React.ReactNode;
}

const StatCard: React.FC<StatCardProps> = ({ label, value, icon }) => {
    return (
        <div className="relative group overflow-hidden bg-white/90 backdrop-blur-xl p-6 lg:p-8 rounded-3xl border border-slate-200/60 hover:border-blue-500/30 transition-all duration-500 hover:shadow-[0_8px_30px_rgb(0,0,0,0.06)] hover:-translate-y-1">
            <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-blue-500/5 to-purple-500/5 rounded-bl-full -mr-6 -mt-6 transition-transform group-hover:scale-110 duration-700" />

            <div className="relative flex items-center justify-between">
                <div className="space-y-2">
                    <p className="text-slate-500 text-xs font-bold uppercase tracking-widest">{label}</p>
                    <h3 className="text-3xl lg:text-4xl font-black text-slate-900 tracking-tight">{value}</h3>
                </div>

                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-slate-50 to-white border border-slate-100 flex items-center justify-center text-slate-400 group-hover:text-blue-600 group-hover:border-blue-100 group-hover:from-blue-50/50 group-hover:to-blue-50/10 shadow-sm transition-all duration-500">
                    <div className="transform group-hover:scale-110 transition-transform duration-500">
                        {React.cloneElement(icon as React.ReactElement, { size: 28 })}
                    </div>
                </div>
            </div>

            {/* Decorative Shine Line */}
            <div className="absolute bottom-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500/0 via-blue-500/20 to-purple-500/0 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
        </div>
    );
};

export default StatCard;
