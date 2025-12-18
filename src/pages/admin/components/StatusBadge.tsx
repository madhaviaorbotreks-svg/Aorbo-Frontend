import React from 'react';
import { ApplicationStatus } from '../../../../types';

interface StatusBadgeProps {
  status: ApplicationStatus;
}

const StatusBadge: React.FC<StatusBadgeProps> = ({ status }) => {
  switch (status) {
    case ApplicationStatus.NEW:
      return (
        <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800 border border-blue-200">
          New Application
        </span>
      );
    case ApplicationStatus.REVERIFICATION_UPDATED:
      return (
        <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-amber-100 text-amber-800 border border-amber-200">
          Updated (Action Req)
        </span>
      );
    case ApplicationStatus.REVERIFICATION_PENDING:
      return (
        <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800 border border-gray-200">
          Pending Update
        </span>
      );
    case ApplicationStatus.APPROVED:
      return (
        <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800 border border-green-200">
          Approved
        </span>
      );
    case ApplicationStatus.REJECTED:
      return (
        <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800 border border-red-200">
          Rejected
        </span>
      );
    default:
      return null;
  }
};

export default StatusBadge;