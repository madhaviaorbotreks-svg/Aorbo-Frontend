
import React from 'react';
import { BadgeStyling } from '../../../Type/BadgeTypes';

interface BadgePreviewProps {
  name: string;
  styling?: BadgeStyling | null;
  className?: string;
}

const hexToRgba = (hex: string | undefined, opacity: number) => {
  if (!hex || !hex.startsWith('#') || hex.length < 7) {
    return `rgba(156, 163, 175, ${opacity})`; // Default gray color
  }
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `rgba(${r}, ${g}, ${b}, ${opacity})`;
};

const BadgePreview: React.FC<BadgePreviewProps> = ({ name, styling, className = "" }) => {
  // Handle null or undefined styling or missing required properties
  if (!styling || !styling.bgColor1 || !styling.textColor) {
    return (
      <div className={`px-6 py-3 rounded-full bg-gray-200 text-gray-500 font-bold text-sm ${className}`}>
        {name}
      </div>
    );
  }

  const c1 = hexToRgba(styling.bgColor1, styling.bgColor1Opacity || 1);
  const c2 = styling.bgColor2 ? hexToRgba(styling.bgColor2, styling.bgColor2Opacity || 1) : c1;

  const bgStyle = styling.bgType === 'gradient' 
    ? `linear-gradient(${styling.gradientDirection || 'to right'}, ${c1}, ${c2})`
    : c1;

  const styleObj: React.CSSProperties = {
    background: bgStyle,
    opacity: styling.bgOpacity,
    color: styling.textColor,
    fontFamily: styling.fontFamily,
    fontSize: `${styling.fontSize}px`,
    fontWeight: styling.fontWeight,
    transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)'
  };

  return (
    <div 
      className={`relative rounded-full px-6 py-2.5 text-center shadow-lg inline-block border border-white/30 ${styling.containerAnimation} ${className}`}
      style={styleObj}
    >
      <span className={`uppercase tracking-[0.15em] block font-black ${styling.textAnimation}`}>
        {name || 'BADGE TITLE'}
      </span>
      <div className="absolute inset-0 bg-gradient-to-tr from-white/10 to-transparent pointer-events-none rounded-full"></div>
    </div>
  );
};

export default BadgePreview;
