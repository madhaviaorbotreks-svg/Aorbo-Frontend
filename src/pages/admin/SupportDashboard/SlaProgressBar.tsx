
import React from 'react';
import { Ticket } from '../../../Type/SupportDashboardTypes';
import useSlaTimer from '../../../hooks/useSlaTimer';
interface SlaProgressBarProps {
  ticket: Ticket;
}

const SlaProgressBar: React.FC<SlaProgressBarProps> = ({ ticket }) => {
  const { percentage, timeLeft, isOverdue, totalSlaHours } = useSlaTimer(ticket.startedAt, ticket.priority);

  const getColor = () => {
    if (isOverdue || percentage > 85) return 'bg-sla-red';
    if (percentage > 60) return 'bg-sla-yellow';
    return 'bg-sla-green';
  };

  return (
    <div className="w-full">
        <div className="w-full bg-slate-200 rounded-full h-2.5">
            <div
            className={`h-2.5 rounded-full ${getColor()}`}
            style={{ width: `${ticket.startedAt ? Math.min(percentage, 100) : 0}%` }}
            ></div>
        </div>
        <div className="text-xs text-slate-500 mt-1 text-center">
            {isOverdue ? timeLeft : `${timeLeft} / ${totalSlaHours}h`}
        </div>
    </div>
  );
};

export default SlaProgressBar;