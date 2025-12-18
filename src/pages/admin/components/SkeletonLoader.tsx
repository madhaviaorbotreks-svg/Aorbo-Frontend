import React from 'react';

interface SkeletonLoaderProps {
  type?: 'table' | 'card' | 'summary';
  count?: number;
}

const SkeletonLoader: React.FC<SkeletonLoaderProps> = ({ type = 'table', count = 5 }) => {
  // 1. Summary Cards Skeleton (For Audit Log Dashboard)
  if (type === 'summary') {
    return (
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 animate-pulse mb-8">
        {[...Array(3)].map((_, i) => (
          <div key={i} className="bg-white p-4 rounded-lg shadow-sm border border-gray-100 h-24 flex flex-col justify-center">
            <div className="h-3 bg-gray-200 rounded w-1/3 mb-3"></div>
            <div className="h-8 bg-gray-200 rounded w-1/2"></div>
          </div>
        ))}
      </div>
    );
  }

  // 2. Card Skeleton (Generic)
  if (type === 'card') {
    return (
      <div className="space-y-4 animate-pulse">
        {[...Array(count)].map((_, i) => (
          <div key={i} className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
            <div className="flex items-center space-x-4 mb-4">
               <div className="w-12 h-12 bg-gray-200 rounded-full"></div>
               <div className="space-y-2 flex-1">
                 <div className="h-4 bg-gray-200 rounded w-1/4"></div>
                 <div className="h-3 bg-gray-200 rounded w-1/3"></div>
               </div>
            </div>
            <div className="h-20 bg-gray-200 rounded w-full"></div>
          </div>
        ))}
      </div>
    );
  }

  // 3. Table Skeleton (Default)
  return (
    <div className="bg-white border border-gray-200 rounded-lg shadow-sm overflow-hidden animate-pulse">
      {/* Table Header Skeleton */}
      <div className="bg-gray-50 px-6 py-4 border-b border-gray-200">
         <div className="flex justify-between items-center">
            <div className="h-4 bg-gray-200 rounded w-1/6"></div>
            <div className="h-4 bg-gray-200 rounded w-1/6"></div>
            <div className="h-4 bg-gray-200 rounded w-1/6"></div>
            <div className="h-4 bg-gray-200 rounded w-1/6"></div>
            <div className="h-4 bg-gray-200 rounded w-1/12"></div>
         </div>
      </div>
      {/* Table Rows Skeleton */}
      <div className="divide-y divide-gray-200">
        {[...Array(count)].map((_, i) => (
          <div key={i} className="px-6 py-4 flex items-center justify-between">
            {/* Avatar & Name */}
            <div className="flex items-center space-x-3 w-1/4">
               <div className="w-10 h-10 bg-gray-200 rounded-lg flex-shrink-0"></div>
               <div className="space-y-2 flex-1">
                 <div className="h-3.5 bg-gray-200 rounded w-3/4"></div>
                 <div className="h-2.5 bg-gray-200 rounded w-1/2"></div>
               </div>
            </div>
            {/* Columns */}
            <div className="h-3 bg-gray-200 rounded w-1/6 hidden md:block"></div>
            <div className="h-3 bg-gray-200 rounded w-1/6 hidden md:block"></div>
            <div className="h-3 bg-gray-200 rounded w-1/6 hidden md:block"></div>
            {/* Action Button */}
            <div className="h-8 bg-gray-200 rounded w-20"></div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default SkeletonLoader;