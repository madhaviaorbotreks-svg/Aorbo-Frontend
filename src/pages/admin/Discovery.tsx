import React, { useState } from 'react';
import { Calendar, Home, Sparkles, Video } from 'lucide-react';
import { ForecastManager } from './discovery/ForecastManager';
import { ContentManagerEnhanced } from './discovery/ContentManagerEnhanced';
import { ThemeManager } from './discovery/ThemeManager';

type ViewType = 'FORECASTS' | 'TOP_TREKS' | 'WHATS_NEW' | 'TREK_SHORTS' | 'THEMES';

const Discovery: React.FC = () => {
  const [currentView, setCurrentView] = useState<ViewType>('FORECASTS');

  const renderView = () => {
    switch (currentView) {
      case 'FORECASTS':
        return <ForecastManager />;
      case 'TOP_TREKS':
        return <ContentManagerEnhanced category="TopTreks" title="Top Treks" />;
      case 'WHATS_NEW':
        return <ContentManagerEnhanced category="WhatsNew" title="What's New" />;
      case 'TREK_SHORTS':
        return <ContentManagerEnhanced category="TrekShorts" title="Trek Shorts" />;
      case 'THEMES':
        return <ThemeManager />;
      default:
        return <ForecastManager />;
    }
  };

  return (
    <div className="w-full bg-slate-50 min-h-screen">
      <div className="max-w-7xl mx-auto p-6">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-slate-900">Discovery Panel</h1>
          <p className="text-sm text-slate-500 mt-1">
            Manage seasonal forecasts, discovery content, and home themes with full customization
          </p>
        </div>

        {/* Navigation Tabs */}
        <div className="bg-white rounded-lg shadow-sm border border-slate-200 mb-6">
          <div className="flex flex-wrap border-b border-slate-200">
            <button
              onClick={() => setCurrentView('FORECASTS')}
              className={`flex items-center gap-2 px-6 py-3 text-sm font-medium transition-colors ${
                currentView === 'FORECASTS'
                  ? 'text-orange-600 border-b-2 border-orange-600 bg-orange-50'
                  : 'text-slate-500 hover:text-slate-700 hover:bg-slate-50'
              }`}
            >
              <Calendar size={16} />
              Seasonal Forecasts
            </button>
            <button
              onClick={() => setCurrentView('TOP_TREKS')}
              className={`flex items-center gap-2 px-6 py-3 text-sm font-medium transition-colors ${
                currentView === 'TOP_TREKS'
                  ? 'text-orange-600 border-b-2 border-orange-600 bg-orange-50'
                  : 'text-slate-500 hover:text-slate-700 hover:bg-slate-50'
              }`}
            >
              <Sparkles size={16} />
              Top Treks
            </button>
            <button
              onClick={() => setCurrentView('WHATS_NEW')}
              className={`flex items-center gap-2 px-6 py-3 text-sm font-medium transition-colors ${
                currentView === 'WHATS_NEW'
                  ? 'text-orange-600 border-b-2 border-orange-600 bg-orange-50'
                  : 'text-slate-500 hover:text-slate-700 hover:bg-slate-50'
              }`}
            >
              <Sparkles size={16} />
              What's New
            </button>
            <button
              onClick={() => setCurrentView('TREK_SHORTS')}
              className={`flex items-center gap-2 px-6 py-3 text-sm font-medium transition-colors ${
                currentView === 'TREK_SHORTS'
                  ? 'text-orange-600 border-b-2 border-orange-600 bg-orange-50'
                  : 'text-slate-500 hover:text-slate-700 hover:bg-slate-50'
              }`}
            >
              <Video size={16} />
              Trek Shorts
            </button>
            <button
              onClick={() => setCurrentView('THEMES')}
              className={`flex items-center gap-2 px-6 py-3 text-sm font-medium transition-colors ${
                currentView === 'THEMES'
                  ? 'text-orange-600 border-b-2 border-orange-600 bg-orange-50'
                  : 'text-slate-500 hover:text-slate-700 hover:bg-slate-50'
              }`}
            >
              <Home size={16} />
              Home Themes
            </button>
          </div>
        </div>

        {/* Content Area */}
        <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-6">
          {renderView()}
        </div>
      </div>
    </div>
  );
};

export default Discovery;
