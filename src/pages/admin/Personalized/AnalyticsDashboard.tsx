import React from 'react';
import { TrekSubmission } from '../../../Type/personalizeTrekTypes';

interface AnalyticsDashboardProps {
  submissions: TrekSubmission[];
}

// FIX: Changed JSX.Element to React.ReactElement to resolve "Cannot find namespace 'JSX'" error.
const AnalyticsCard: React.FC<{ title: string; value: string | number; icon: React.ReactElement }> = ({ title, value, icon }) => (
  <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 flex items-center space-x-4">
    <div className="bg-blue-100 text-blue-600 rounded-full p-3">
      {icon}
    </div>
    <div>
      <p className="text-sm font-medium text-gray-500">{title}</p>
      <p className="text-2xl font-bold text-gray-800">{value}</p>
    </div>
  </div>
);

const AnalyticsDashboard: React.FC<AnalyticsDashboardProps> = ({ submissions }) => {
  const totalSubmissions = submissions.length;
  const pendingDeals = totalSubmissions; // Since all displayed are pending

  const averageAge = React.useMemo(() => {
    if (totalSubmissions === 0) return 'N/A';
    const totalAge = submissions.reduce((sum, s) => sum + s.user.age, 0);
    return Math.round(totalAge / totalSubmissions);
  }, [submissions, totalSubmissions]);

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
      <AnalyticsCard
        title="Total Submissions"
        value={totalSubmissions}
        icon={<UsersIcon />}
      />
      <AnalyticsCard
        title="Pending Deals"
        value={pendingDeals}
        icon={<ClockIcon />}
      />
      <AnalyticsCard
        title="Average Traveler Age"
        value={averageAge}
        icon={<ChartBarIcon />}
      />
    </div>
  );
};

// SVG Icons
const UsersIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M15 21a6 6 0 00-9-5.197M15 21a6 6 0 00-9-5.197" />
  </svg>
);

const ClockIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
  </svg>
);

const ChartBarIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
  </svg>
);

export default AnalyticsDashboard;
