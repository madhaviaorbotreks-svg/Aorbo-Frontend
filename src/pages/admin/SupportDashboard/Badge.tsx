
import React from 'react';
import { Priority, Status } from '../../../Type/SupportDashboardTypes';

interface BadgeProps {
  priority?: Priority;
  status?: Status;
}

const Badge: React.FC<BadgeProps> = ({ priority, status }) => {
  let bgColor = 'bg-slate-100';
  let textColor = 'text-slate-800';
  let text = '';

  if (priority) {
    text = priority;
    switch (priority) {
      case Priority.Critical:
        bgColor = 'bg-red-100'; textColor = 'text-red-800'; break;
      case Priority.High:
        bgColor = 'bg-orange-100'; textColor = 'text-orange-800'; break;
      case Priority.Medium:
        bgColor = 'bg-blue-100'; textColor = 'text-blue-800'; break;
      case Priority.Low:
        bgColor = 'bg-slate-100'; textColor = 'text-slate-800'; break;
    }
  }

  if (status) {
    text = status;
     switch (status) {
        case Status.New:
            bgColor = 'bg-blue-100'; textColor = 'text-blue-800'; break;
        case Status.InProgress:
            bgColor = 'bg-yellow-100'; textColor = 'text-yellow-800'; break;
        case Status.Resolved:
        case Status.Closed:
            bgColor = 'bg-green-100'; textColor = 'text-green-800'; break;
        case Status.AwaitingUser:
        case Status.AwaitingVendor:
            bgColor = 'bg-purple-100'; textColor = 'text-purple-800'; break;
        default:
             bgColor = 'bg-slate-100'; textColor = 'text-slate-800';
    }
  }

  return (
    <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${bgColor} ${textColor}`}>
      {text}
    </span>
  );
};

export default Badge;
