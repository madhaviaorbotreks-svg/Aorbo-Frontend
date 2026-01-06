
import React from 'react';

interface HeaderProps {
  onStartTour?: () => void;
}

const Header: React.FC<HeaderProps> = ({ onStartTour }) => {
  return (
    <header id="app-header" className="bg-gradient-to-r from-indigo-600 to-purple-600 shadow-lg transition-all duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          <div className="flex items-center space-x-3">
            <div className="bg-white/20 p-2 rounded-lg backdrop-blur-sm">
              <svg
                className="w-8 h-8 text-white"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"
                />
              </svg>
            </div>
            <h1 className="text-2xl font-bold text-white tracking-tight">
              Vendor Commission Manager
            </h1>
          </div>
          <div className="hidden md:flex items-center space-x-4">
             <button 
                onClick={onStartTour}
                className="flex items-center space-x-2 px-4 py-2 bg-white/10 hover:bg-white/20 text-white rounded-full text-sm font-medium backdrop-blur-sm border border-white/30 transition-colors focus:outline-none focus:ring-2 focus:ring-white/50"
             >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                <span>Start App Tour</span>
             </button>
             <span id="header-user-role" className="px-4 py-1 bg-indigo-900/30 text-white rounded-full text-sm font-medium backdrop-blur-sm border border-white/10">
                Super Admin
             </span>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
