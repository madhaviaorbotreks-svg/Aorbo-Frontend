import React from 'react';
import { CouponStyling, DEFAULT_COUPON_STYLING } from '../../../Type/CouponTypes';

interface CouponPreviewProps {
  styling: CouponStyling;
  couponCode: string;
  discountValue: number;
  discountMode: string;
  title?: string;
  subtitle?: string;
  imageUrl?: string;
}

export const CouponPreview: React.FC<CouponPreviewProps> = ({
  styling,
  couponCode,
  discountValue,
  discountMode,
  title = 'Chill vibes, epic trails!',
  subtitle = "You've trekked before? Here's a thank you!",
  imageUrl
}) => {
  // Robust safety checks for styling and its nested properties
  const safeStyling = styling || DEFAULT_COUPON_STYLING;
  const colors = safeStyling.colors || DEFAULT_COUPON_STYLING.colors;
  const dimensions = safeStyling.dimensions || DEFAULT_COUPON_STYLING.dimensions;

  const primaryBg = colors.primaryBgColor || '#4CAF50';
  const secondaryBg = colors.secondaryBgColor || '#81C784';
  const accentColor = colors.accentColor || '#FFC107';
  const borderColor = colors.borderColor || '#FFFFFF';

  const ticketWidth = dimensions.ticketWidth || 350;
  const ticketHeight = dimensions.ticketHeight || 180;
  const cornerRadius = dimensions.cornerRadius || 15;
  const diameter = dimensions.sideCircleDiameter || 20;

  const backgroundStyle = secondaryBg
    ? `linear-gradient(${colors.gradientAngle || 135}deg, ${primaryBg}, ${secondaryBg})`
    : primaryBg;

  const getPatternStyle = () => {
    if (safeStyling.pattern === 'none' || !safeStyling.pattern) return {};
    const patterns = {
      dots: `radial-gradient(circle, ${accentColor} 1px, transparent 1px)`,
      stripes: `repeating-linear-gradient(45deg, transparent, transparent 10px, ${accentColor} 10px, ${accentColor} 11px)`,
      waves: `repeating-radial-gradient(circle at 0 0, transparent 0, ${accentColor} 10px, transparent 20px)`,
      grid: `linear-gradient(${accentColor} 1px, transparent 1px), linear-gradient(90deg, ${accentColor} 1px, transparent 1px)`
    };
    return {
      backgroundImage: patterns[safeStyling.pattern as keyof typeof patterns] || 'none',
      backgroundSize: '20px 20px',
      opacity: safeStyling.patternOpacity || 0.1
    };
  };

  return (
    <div className="coupon-preview-container">
      <svg
        width={ticketWidth + 20}
        height={ticketHeight}
        viewBox={`-10 0 ${ticketWidth + 20} ${ticketHeight}`}
        style={{
          filter: safeStyling.shadow ? `drop-shadow(0 ${safeStyling.shadowBlur || 10}px ${(safeStyling.shadowBlur || 10) * 2}px ${safeStyling.shadowColor || 'rgba(0,0,0,0.1)'})` : 'none',
          cursor: 'pointer',
          transition: 'transform 0.3s ease'
        }}
        className={`${safeStyling.hoverEffect ? 'coupon-hover-effect' : ''} ${safeStyling.animationType && safeStyling.animationType !== 'none' ? `coupon-${safeStyling.animationType}` : ''}`}
      >
        <defs>
          <linearGradient id={`gradient-${couponCode}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={colors.primaryBgColor || '#4CAF50'} />
            <stop offset="100%" stopColor={colors.secondaryBgColor || colors.primaryBgColor || '#81C784'} />
          </linearGradient>
        </defs>

        {/* Main ticket body with rounded corners */}
        <rect
          x="0"
          y="0"
          width={ticketWidth}
          height={ticketHeight}
          rx={cornerRadius}
          ry={cornerRadius}
          fill={`url(#gradient-${couponCode})`}
        />

        {/* Left semi-circle cutout */}
        <circle
          cx="0"
          cy={ticketHeight / 2}
          r={diameter / 2}
          fill="white"
        />

        {/* Right semi-circle cutout */}
        <circle
          cx={ticketWidth}
          cy={ticketHeight / 2}
          r={diameter / 2}
          fill="white"
        />

        {/* White border outline */}
        <rect
          x="0"
          y="0"
          width={ticketWidth}
          height={ticketHeight}
          rx={cornerRadius}
          ry={cornerRadius}
          fill="none"
          stroke={borderColor}
          strokeWidth="4"
        />

        {/* Left semi-circle border */}
        <circle
          cx="0"
          cy={ticketHeight / 2}
          r={diameter / 2}
          fill="none"
          stroke={borderColor}
          strokeWidth="4"
        />

        {/* Right semi-circle border */}
        <circle
          cx={ticketWidth}
          cy={ticketHeight / 2}
          r={diameter / 2}
          fill="none"
          stroke={borderColor}
          strokeWidth="4"
        />

        {/* Dotted Line */}
        {Array.from({ length: 6 }).map((_, i) => {
          const dashHeight = (ticketHeight - diameter - 20) / 6;
          const startY = diameter / 2 + 10 + (i * dashHeight);
          const dashLength = dashHeight * 0.4;
          return (
            <line
              key={i}
              x1="42"
              y1={startY}
              x2="42"
              y2={startY + dashLength}
              stroke="rgba(255,255,255,0.4)"
              strokeWidth="1.5"
            />
          );
        })}

        {/* Side Text */}
        <g clipPath="url(#text-clip)">
          <defs>
            <clipPath id="text-clip">
              <rect x="0" y={diameter / 2 + 5} width="42" height={ticketHeight - diameter - 10} />
            </clipPath>
          </defs>
          <text
            x={20 + (safeStyling.sideTextPosition || 0)}
            y={ticketHeight / 2}
            transform={`rotate(-90 ${20 + (safeStyling.sideTextPosition || 0)} ${ticketHeight / 2})`}
            textAnchor="middle"
            fontFamily={safeStyling.fontFamily || 'sans-serif'}
            fill={colors.sideTextColor}
          >
            <tspan fontSize={`${dimensions.sideTextFontSize || 11}pt`} fontWeight="500">upto </tspan>
            <tspan fontSize={`${dimensions.discountValueFontSize || 12}pt`} fontWeight="700">
              {discountMode === 'PERCENTAGE' ? `${discountValue}%` : `₹${discountValue}`}
            </tspan>
            <tspan fontSize={`${dimensions.sideTextFontSize || 11}pt`} fontWeight="500"> off*</tspan>
          </text>
        </g>

        {/* Main Content */}
        <foreignObject x="50" y="0" width={ticketWidth - 60} height={ticketHeight}>
          <div style={{
            padding: `${dimensions.padding || 16}px`,
            height: '100%',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            fontFamily: safeStyling.fontFamily || 'sans-serif'
          }}>
            <div>
              <div style={{
                fontSize: `${dimensions.titleFontSize || 10}pt`,
                fontWeight: '700',
                color: colors.titleColor,
                marginBottom: '8px'
              }}>{title}</div>
              <div style={{
                fontSize: `${dimensions.subtitleFontSize || 8}pt`,
                color: colors.subtitleColor
              }}>{subtitle}</div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{
                backgroundColor: colors.codeContainerBg,
                border: `2px solid ${borderColor}`,
                borderRadius: `${cornerRadius}px`,
                padding: '8px 16px'
              }}>
                <div style={{
                  fontSize: `${dimensions.codeFontSize || 10}pt`,
                  fontWeight: '700',
                  color: colors.codeColor,
                  letterSpacing: '0.3px'
                }}>{couponCode}</div>
              </div>
              {imageUrl && (
                <img
                  src={imageUrl}
                  alt="Coupon"
                  style={{
                    width: '80px',
                    height: '75px',
                    objectFit: 'contain'
                  }}
                />
              )}
            </div>
          </div>
        </foreignObject>
      </svg>

      <style>{`
        .coupon-hover-effect:hover { transform: scale(1.05); }
        .coupon-pulse { animation: pulse 2s infinite; }
        @keyframes pulse { 0%, 100% { transform: scale(1); } 50% { transform: scale(1.02); } }
        .coupon-glow { animation: glow 2s infinite; }
        @keyframes glow { 0%, 100% { filter: drop-shadow(0 0 10px rgba(255, 255, 255, 0.3)); } 50% { filter: drop-shadow(0 0 20px rgba(255, 255, 255, 0.6)); } }
        .coupon-bounce { animation: bounce 2s infinite; }
        @keyframes bounce { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-10px); } }
      `}</style>
    </div>
  );
};
