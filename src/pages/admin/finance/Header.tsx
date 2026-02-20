
import React from 'react';
import { Search } from 'lucide-react';
import { useAuth } from '../../../contexts/AuthContext';

interface HeaderProps {
    searchQuery: string;
    setSearchQuery: (query: string) => void;
}

const Header: React.FC<HeaderProps> = ({ searchQuery, setSearchQuery }) => {
    const auth: any = useAuth();
    const { user } = auth;
    return (
        <header className="sticky top-6 mx-6 lg:mx-8 z-50 rounded-3xl bg-white/80 backdrop-blur-2xl border border-white/50 shadow-[0_8px_40px_rgb(0,0,0,0.06)] transition-all duration-300">
            <div className="max-w-[1920px] mx-auto px-8 h-24 flex items-center justify-between">
                <div className="flex items-center gap-12 flex-1">
                    {/* Brand */}
                    <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-2xl flex items-center justify-center text-white font-black text-2xl italic shadow-lg shadow-blue-500/25">F</div>
                        <div className="hidden sm:block">
                            <h1 className="text-xl font-black text-slate-900 uppercase tracking-tight leading-none">SummitFinance</h1>
                            <span className="text-xs font-bold text-slate-500 uppercase tracking-[0.2em]">Admin Portal</span>
                        </div>
                    </div>

                    {/* Search */}
                    <div className="max-w-2xl w-full hidden md:block group">
                        <div className="relative">
                            <div className="absolute inset-y-0 left-0 pl-5 flex items-center pointer-events-none">
                                <Search className="text-slate-400 group-focus-within:text-blue-600 transition-colors" size={20} />
                            </div>
                            <input
                                type="text"
                                placeholder="Search TBR, Vendor, Email, Contact..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="w-full pl-12 pr-6 py-4 bg-slate-100/50 border border-transparent rounded-2xl text-sm font-semibold focus:outline-none focus:bg-white focus:ring-4 focus:ring-blue-500/10 focus:shadow-xl transition-all"
                            />
                        </div>
                    </div>
                </div>

                {/* Profile & Actions */}
                <div className="flex items-center gap-8">
                    <div className="hidden lg:flex items-center gap-5 px-5 py-2.5 bg-slate-50 rounded-2xl border border-slate-200/60 hover:bg-white hover:shadow-md transition-all cursor-pointer group">
                        <div className="flex flex-col items-end">
                            <span className="text-sm font-black text-slate-900 uppercase tracking-tight group-hover:text-blue-600 transition-colors">{user?.name || "NA"}</span>
                            <div className="flex items-center gap-1.5">
                                <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse shadow-sm shadow-emerald-500/50"></span>
                                <span className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">{user?.email}</span>
                            </div>
                        </div>
                        <div className="w-10 h-10 rounded-full bg-aorbo-yellow flex items-center justify-center">
                            <span className="text-black font-bold text-lg">A</span>
                        </div>
                    </div>
                </div>
            </div>
        </header>
    );
};

export default Header;
