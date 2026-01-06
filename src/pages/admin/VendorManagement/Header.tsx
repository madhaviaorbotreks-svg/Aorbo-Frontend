import React from 'react';
import { MountainIcon, ListIcon } from './icons';


interface HeaderProps {
    currentView: 'dashboard';
    onNavigate: (view: 'dashboard') => void;
}

export const Header: React.FC<HeaderProps> = ({ currentView, onNavigate }) => {
  return (
    <header className="bg-white/80 backdrop-blur-md border-b border-slate-200 sticky top-0 z-40 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center space-x-8">
            <div className="flex items-center space-x-3 cursor-pointer" onClick={() => onNavigate('dashboard')}>
                <div className="bg-indigo-600 p-1.5 rounded-lg shadow-lg shadow-indigo-500/30">
                    <MountainIcon className="h-6 w-6 text-white" />
                </div>
                <h1 className="text-xl font-extrabold bg-clip-text text-transparent bg-gradient-to-r from-slate-800 to-slate-600 tracking-tight hidden md:block">
                Vendor Dashboard
                </h1>
            </div>
            
            {/* Navigation Tabs */}
            <nav className="hidden md:flex space-x-1 bg-slate-100 p-1 rounded-lg">
                <button
                    onClick={() => onNavigate('dashboard')}
                    className={`flex items-center px-3 py-1.5 text-sm font-medium rounded-md transition-all ${
                        currentView === 'dashboard' 
                        ? 'bg-white text-indigo-600 shadow-sm' 
                        : 'text-slate-500 hover:text-slate-800 hover:bg-slate-200/50'
                    }`}
                >
                    <ListIcon className="h-4 w-4 mr-2" />
                    Vendors
                </button>
            </nav>
          </div>
          
          <div className="flex items-center space-x-4">
             {/* Mobile Nav Placeholder */}
             <div className="md:hidden flex space-x-2 mr-2">
                <button onClick={() => onNavigate('dashboard')} className={`p-2 rounded ${currentView === 'dashboard' ? 'bg-indigo-100 text-indigo-600' : 'text-slate-500'}`}><ListIcon className="h-5 w-5"/></button>
             </div>
             <div className="h-8 w-8 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-600 border-2 border-white shadow-md"></div>
          </div>
        </div>
      </div>
    </header>
  );
};
