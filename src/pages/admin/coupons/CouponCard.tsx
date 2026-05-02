import React from 'react';
import { Edit2, Eye, Trash2, Play, Pause, Copy, Check, Percent, DollarSign, Calendar, Users, Tag, RotateCcw } from 'lucide-react';
import { Coupon, CouponStatus } from '../../../Type/CouponTypes';

interface CouponCardProps {
  coupon: Coupon;
  onEdit: (coupon: Coupon) => void;
  onView: (coupon: Coupon) => void;
  onDelete: (id: string) => void;
  onRestore?: (id: string) => void;
  onToggleStatus: (id: string, current: CouponStatus) => void;
}

const CouponCard: React.FC<CouponCardProps> = ({ coupon, onEdit, onView, onDelete, onRestore, onToggleStatus }) => {
  const [copied, setCopied] = React.useState(false);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'ACTIVE': return 'bg-emerald-500 text-white';
      case 'DRAFT': return 'bg-gray-500 text-white';
      case 'EXPIRED': return 'bg-orange-500 text-white';
      case 'INACTIVE': return 'bg-gray-500 text-white'; // Draft state
      case 'DELETED': return 'bg-red-500 text-white';
      default: return 'bg-gray-500 text-white';
    }
  };

  const getStatusLabel = (status: string) => {
    if (status === 'INACTIVE') return 'Draft';
    return status.charAt(0) + status.slice(1).toLowerCase();
  };

  const getDiscountDisplay = () => {
    const isPercentage = coupon.mode === 'PERCENTAGE' || coupon.discount_type === 'percentage';
    const value = coupon.config?.discountValue || coupon.discount_value || 0;
    
    if (isPercentage) {
      return {
        icon: <Percent size={24} />,
        value: `${value}%`,
        label: 'OFF',
        maxDiscount: coupon.config?.maxDiscount || coupon.max_discount_amount
      };
    } else {
      return {
        icon: <DollarSign size={24} />,
        value: `₹${value}`,
        label: 'OFF',
        maxDiscount: null
      };
    }
  };

  const handleCopyCode = () => {
    navigator.clipboard.writeText(coupon.code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const discount = getDiscountDisplay();
  const usageCount = coupon.usageCount || coupon.current_uses || 0;
  const maxUses = coupon.totalUsageLimit || coupon.max_uses || 0;
  const usagePercentage = maxUses > 0 ? (usageCount / maxUses) * 100 : 0;

  // Handle date fields - they might be snake_case or camelCase
  const validFrom = coupon.valid_from || coupon.validFrom;
  const validUntil = coupon.valid_until || coupon.validUntil;
  
  // Determine creator: if vendor exists, show vendor name, otherwise show "Admin"
  const createdBy = coupon.vendor?.user?.name || coupon.createdBy || coupon.created_by || 'Admin';

  // Extract dynamic colors from coupon config with robust fallbacks
  const styling: any = coupon.config?.styling || {};
  const colors: any = styling.colors || {};
  const primaryBg = colors.primaryBgColor || coupon.color || '#f97316';
  const secondaryBg = colors.secondaryBgColor || '#ea580c';
  const titleColor = colors.titleColor || '#ffffff';
  const subtitleColor = colors.subtitleColor || 'rgba(255,255,255,0.9)';
  const gradientAngle = colors.gradientAngle || 135;
  const borderColor = colors.borderColor || 'transparent';
  const codeContainerBg = colors.codeContainerBg || 'rgba(255,255,255,0.2)';
  const offerTextColor = colors.offerTextColor || subtitleColor;
  const discountValueColor = colors.discountValueColor || titleColor;
  const sideTextColor = colors.sideTextColor || subtitleColor;
  const imageUrl = styling.imageUrl;

  const fontFamily = styling.fontFamily || 'inherit';
  const fontWeight = styling.fontWeight || 'normal';
  const shadowBlur = styling.shadow ? `${styling.shadowBlur || 10}px` : 'none';
  const shadowColor = styling.shadow ? (styling.shadowColor || 'rgba(0,0,0,0.1)') : 'transparent';
  const boxShadowStyle = styling.shadow ? `0 4px ${shadowBlur} ${shadowColor}` : undefined;

  let animationClass = '';
  if (styling.hoverEffect) {
    if (styling.animationType === 'pulse') animationClass = 'hover:animate-pulse';
    else if (styling.animationType === 'bounce') animationClass = 'hover:animate-bounce';
    else if (styling.animationType === 'glow') animationClass = 'hover:shadow-[0_0_15px_rgba(255,255,255,0.5)]';
  }
  
  // Card base styles powered by the database payload
  const customCardStyle: React.CSSProperties = {
    background: `linear-gradient(${gradientAngle}deg, ${primaryBg}, ${secondaryBg})`,
    color: titleColor,
    borderColor: borderColor,
    borderWidth: borderColor !== 'transparent' ? '1px' : '0px',
    fontFamily: fontFamily,
    fontWeight: fontWeight,
    boxShadow: boxShadowStyle,
  };

  return (
    <div 
      style={customCardStyle}
      className={`relative rounded-2xl p-6 shadow-lg transition-all duration-300 transform hover:-translate-y-1 ${animationClass}`}
    >
      {/* Coupon Pattern Background */}
      <div 
        className="absolute inset-0 opacity-10" 
        style={{ backgroundImage: coupon.config?.styling?.pattern === 'dots' ? 'radial-gradient(circle, #fff 1px, transparent 1px)' : 'none', backgroundSize: '10px 10px' }}
      >
        <div className="absolute top-4 right-4 w-20 h-20 border-2 border-white rounded-full"></div>
        <div className="absolute bottom-4 left-4 w-16 h-16 border-2 border-white rounded-full"></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-32 h-32 border border-white rounded-full"></div>
      </div>

      {/* Status Badge */}
      <div className="absolute top-4 right-4 z-10">
        <span className={`px-3 py-1 rounded-full text-xs font-bold ${getStatusColor(coupon.status)}`}>
          {getStatusLabel(coupon.status)}
        </span>
      </div>

      {/* Main Content */}
      <div className="relative z-10">
        {imageUrl && (
          <div className="absolute -top-2 right-12 w-12 h-12 bg-white rounded-full p-1 shadow-md opacity-90 overflow-hidden flex items-center justify-center">
            <img src={imageUrl} alt="Logo" className="w-full h-full object-contain" />
          </div>
        )}
        
        {/* Discount Value */}
        <div className="flex items-center gap-3 mb-4">
          <div className="bg-white/20 p-3 rounded-xl">
            {discount.icon}
          </div>
          <div>
            <div className="text-3xl font-bold" style={{ color: discountValueColor }}>{discount.value}</div>
            <div className="text-sm opacity-90" style={{ color: offerTextColor }}>{discount.label}</div>
            {discount.maxDiscount && (
              <div className="text-xs opacity-75">Up to ₹{discount.maxDiscount}</div>
            )}
          </div>
        </div>

        {/* Coupon Code */}
        <div className="mb-4">
          <div className="flex items-center gap-2 mb-1">
            <Tag size={16} />
            <span className="text-sm opacity-90" style={{ color: subtitleColor }}>Coupon Code</span>
          </div>
          <div 
            className="rounded-lg p-3 cursor-pointer transition-colors flex items-center justify-between shadow-sm"
            onClick={handleCopyCode}
            style={{ color: colors.codeColor || 'inherit', backgroundColor: codeContainerBg }}
          >
            <span className="font-mono text-lg font-bold tracking-wider break-all">{coupon.code}</span>
            <div className="ml-2 flex-shrink-0">
              {copied ? <Check size={18} /> : <Copy size={18} />}
            </div>
          </div>
        </div>

        {/* Description */}
        <div className="mb-4">
          <p className="text-sm opacity-90 line-clamp-2">{coupon.description}</p>
        </div>

        {/* Usage Stats */}
        {maxUses > 0 && (
          <div className="mb-4">
            <div className="flex items-center gap-2 mb-2">
              <Users size={16} />
              <span className="text-sm opacity-90">Usage: {usageCount} / {maxUses}</span>
            </div>
            <div className="bg-white/20 rounded-full h-2 overflow-hidden">
              <div 
                className="bg-white h-full rounded-full transition-all duration-500"
                style={{ width: `${Math.min(usagePercentage, 100)}%` }}
              />
            </div>
          </div>
        )}

        {/* Validity */}
        <div className="mb-6">
          <div className="flex items-center gap-2 text-sm opacity-90" style={{ color: sideTextColor }}>
            <Calendar size={16} />
            <span>
              Valid: {validFrom ? new Date(validFrom).toLocaleDateString() : 'N/A'} - {validUntil ? new Date(validUntil).toLocaleDateString() : 'N/A'}
            </span>
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-2 flex-wrap">
          <button 
            onClick={() => onView(coupon)}
            className="bg-white/20 hover:bg-white/30 px-3 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-2"
          >
            <Eye size={16} /> View
          </button>
          
          {coupon.status !== 'DELETED' && (
            <button 
              onClick={() => onEdit(coupon)}
              className="bg-white/20 hover:bg-white/30 px-3 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-2"
            >
              <Edit2 size={16} /> Edit
            </button>
          )}
          
          {coupon.status === 'ACTIVE' ? (
            <button 
              onClick={() => onToggleStatus(coupon.id, 'ACTIVE')}
              className="bg-amber-500/80 hover:bg-amber-500 px-3 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-2"
            >
              <Pause size={16} /> Pause
            </button>
          ) : coupon.status !== 'DELETED' ? (
            <button 
              onClick={() => onToggleStatus(coupon.id, coupon.status)}
              className="bg-emerald-500/80 hover:bg-emerald-500 px-3 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-2"
            >
              <Play size={16} /> Activate
            </button>
          ) : null}
          
          {coupon.status !== 'DELETED' && (
            <button 
              onClick={() => onDelete(coupon.id)}
              className="bg-red-500/80 hover:bg-red-500 px-3 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-2"
            >
              <Trash2 size={16} />
            </button>
          )}
          {coupon.status === 'DELETED' && onRestore && (
            <button 
              onClick={() => onRestore(coupon.id)}
              className="bg-emerald-500/80 hover:bg-emerald-500 px-3 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-2"
              title="Restore coupon"
            >
              <RotateCcw size={16} /> Restore
            </button>
          )}
        </div>

        {/* Created By */}
        <div className="mt-4 pt-4 border-t border-white/20">
          <span className="text-xs opacity-75" style={{ color: sideTextColor }}>
            Created by {createdBy}
          </span>
        </div>
      </div>
    </div>
  );
};

export default CouponCard;