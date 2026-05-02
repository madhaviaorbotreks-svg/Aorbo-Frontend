// FIXED(kiro): OSM-INTEGRATION - Theme toggle component for map styling
// Feature: osm-trek-integration
// Purpose: Provides a premium UI toggle to switch between Light and Dark map themes

import React from 'react';
import { Sun, Moon } from 'lucide-react';

/**
 * ThemeToggle Component
 * 
 * A premium, glassmorphism-styled toggle button for switching map themes.
 * 
 * @param currentTheme - The current active theme ('light' or 'dark')
 * @param onThemeChange - Callback function triggered when theme is toggled
 */
const ThemeToggle = ({ currentTheme, onThemeChange }) => {
  const isDark = currentTheme === 'dark';

  const toggleTheme = () => {
    onThemeChange(isDark ? 'light' : 'dark');
  };

  return (
    <button
      onClick={toggleTheme}
      className={`
        relative flex items-center justify-center p-2.5 rounded-lg shadow-lg 
        border transition-all duration-300 group
        ${isDark 
          ? 'bg-slate-800 border-slate-700 text-amber-400 hover:bg-slate-700' 
          : 'bg-white border-gray-200 text-teal-600 hover:bg-teal-50'
        }
      `}
      title={`Switch to ${isDark ? 'Light' : 'Dark'} Mode`}
    >
      {/* Glow Effect */}
      <div className={`
        absolute inset-0 rounded-lg blur-md opacity-0 group-hover:opacity-20 transition-opacity duration-300
        ${isDark ? 'bg-amber-400' : 'bg-teal-500'}
      `} />

      {/* Icons with Animation */}
      <div className="relative">
        {isDark ? (
          <Sun className="h-5 w-5 animate-in zoom-in spin-in-90 duration-500" />
        ) : (
          <Moon className="h-5 w-5 animate-in zoom-in spin-in-90 duration-500" />
        )}
      </div>
      
      {/* Tooltip (Custom for premium feel) */}
      <span className={`
        absolute left-[-110px] top-1/2 -translate-y-1/2 px-2 py-1 
        rounded bg-gray-800 text-white text-[10px] font-medium 
        opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap
        ${isDark ? 'bg-slate-900 border border-slate-700' : 'bg-teal-900'}
      `}>
        {isDark ? 'Switch to Light' : 'Switch to Dark'}
      </span>
    </button>
  );
};

export default ThemeToggle;
