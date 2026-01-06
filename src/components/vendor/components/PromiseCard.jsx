import React from 'react';
import { Zap, Clock, ThumbsUp } from 'lucide-react';

const PromiseCard = () => {
  return (
    <div className="w-full max-w-2xl bg-gradient-to-br from-slate-900 to-slate-800 rounded-2xl p-1 shadow-2xl overflow-hidden relative group">
      {/* Golden/green Glow Border Effect */}
      <div className="absolute inset-0 bg-gradient-to-r from-yellow-400 via-green-500 to-blue-500 opacity-20 group-hover:opacity-40 transition-opacity"></div>
      
      <div className="relative bg-slate-900 rounded-xl p-8 md:p-10 h-full flex flex-col md:flex-row items-center gap-8">
        
        {/* Icon / Graphic Side */}
        <div className="flex-shrink-0 relative">
          <div className="absolute inset-0 bg-green-500 blur-2xl opacity-20 animate-pulse"></div>
          <div className="relative w-24 h-24 bg-slate-800 rounded-full border border-slate-700 flex items-center justify-center">
            <Zap className="w-12 h-12 text-yellow-400 fill-yellow-400" />
            <div className="absolute -bottom-2 -right-2 bg-green-600 text-white text-xs font-bold px-2 py-1 rounded-full border-2 border-slate-900">
              24h
            </div>
          </div>
        </div>

        {/* Content Side */}
        <div className="text-center md:text-left flex-grow">
          <div className="inline-block px-3 py-1 rounded-full bg-yellow-500/10 border border-yellow-500/20 text-yellow-400 text-xs font-bold uppercase tracking-wider mb-3">
            Guarantee
          </div>
          <h3 className="text-2xl md:text-3xl font-bold text-white mb-2">
            Instant Visibility Promise
          </h3>
          <p className="text-slate-300 mb-6 leading-relaxed">
            We don't keep you waiting. Your trek listing goes live within <span className="text-white font-bold">24 hours</span> after approval. Get in front of customers before the weekend rush.
          </p>
          
          <div className="flex flex-col sm:flex-row items-center justify-center md:justify-start gap-4 text-sm font-medium text-slate-400">
             <div className="flex items-center gap-1.5">
               <Clock size={16} className="text-green-400" />
               <span>Fast Approval</span>
             </div>
             <div className="hidden sm:block w-1 h-1 bg-slate-600 rounded-full"></div>
             <div className="flex items-center gap-1.5">
               <ThumbsUp size={16} className="text-green-400" />
               <span>Algorithm Boost</span>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PromiseCard;