import React from 'react';
import { Tag, Users, Star, Crown, Zap } from 'lucide-react';

interface CouponTypeOverviewProps {
  onSelectType: (scope: string) => void;
  currentScope: string;
  couponCounts: Record<string, number>;
}

const CouponTypeOverview: React.FC<CouponTypeOverviewProps> = ({ 
  onSelectType, 
  currentScope, 
  couponCounts 
}) => {
  const couponTypes = [
    {
      scope: 'PLATFORM',
      title: 'Platform Coupons',
      description: 'System-wide coupons available to all users',
      icon: <Tag className="w-6 h-6" />,
      color: 'bg-blue-500',
      textColor: 'text-blue-600',
      bgColor: 'bg-blue-50',
      borderColor: 'border-blue-200'
    },
    {
      scope: 'NORMAL',
      title: 'Partner Coupons',
      description: 'Regular vendor/partner coupons for specific services',
      icon: <Users className="w-6 h-6" />,
      color: 'bg-green-500',
      textColor: 'text-green-600',
      bgColor: 'bg-green-50',
      borderColor: 'border-green-200'
    },
    {
      scope: 'SPECIAL',
      title: 'Special Coupons',
      description: 'Limited-time or event-specific promotional coupons',
      icon: <Star className="w-6 h-6" />,
      color: 'bg-orange-500',
      textColor: 'text-orange-600',
      bgColor: 'bg-orange-50',
      borderColor: 'border-orange-200'
    },
    {
      scope: 'PREMIUM',
      title: 'Premium Coupons',
      description: 'High-value coupons for premium customers',
      icon: <Crown className="w-6 h-6" />,
      color: 'bg-purple-500',
      textColor: 'text-purple-600',
      bgColor: 'bg-purple-50',
      borderColor: 'border-purple-200'
    },
    {
      scope: 'INFLUENCER',
      title: 'Influencer Coupons',
      description: 'Commission-based coupons for influencer partnerships',
      icon: <Zap className="w-6 h-6" />,
      color: 'bg-pink-500',
      textColor: 'text-pink-600',
      bgColor: 'bg-pink-50',
      borderColor: 'border-pink-200'
    }
  ];

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 mb-6">
      <div className="mb-4">
        <h3 className="text-lg font-bold text-gray-900">Coupon Types</h3>
        <p className="text-sm text-gray-500">Select a coupon type to manage</p>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        {couponTypes.map((type) => {
          const count = couponCounts[type.scope] || 0;
          const isActive = currentScope === type.scope;
          
          return (
            <button
              key={type.scope}
              onClick={() => onSelectType(type.scope)}
              className={`p-4 rounded-xl border-2 transition-all text-left hover:shadow-md ${
                isActive 
                  ? `${type.borderColor} ${type.bgColor} shadow-md` 
                  : 'border-gray-200 bg-gray-50 hover:border-gray-300'
              }`}
            >
              <div className="flex items-center gap-3 mb-2">
                <div className={`p-2 rounded-lg ${type.color} text-white`}>
                  {type.icon}
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <span className={`text-sm font-bold ${isActive ? type.textColor : 'text-gray-900'}`}>
                      {type.title}
                    </span>
                    <span className={`text-xs px-2 py-1 rounded-full ${
                      count > 0 
                        ? `${type.color} text-white` 
                        : 'bg-gray-200 text-gray-600'
                    }`}>
                      {count}
                    </span>
                  </div>
                </div>
              </div>
              <p className={`text-xs ${isActive ? type.textColor : 'text-gray-500'}`}>
                {type.description}
              </p>
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default CouponTypeOverview;