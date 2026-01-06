import { Ticket, Priority, Status } from '../../Type/SupportDashboardTypes';
import { SLA_HOURS } from '../../pages/admin/SupportDashboard/constants';
export const calculateSlaStatus = (ticket: Ticket, now: Date) => {
  if (!ticket.startedAt || ticket.status === Status.Resolved || ticket.status === Status.Closed) {
    return {
      percentage: 0,
      isOverdue: false,
    };
  }

  const slaHours = SLA_HOURS[ticket.priority];
  const startedDate = new Date(ticket.startedAt);
  const totalSlaMillis = slaHours * 60 * 60 * 1000;
  const dueDate = new Date(startedDate.getTime() + totalSlaMillis);

  const elapsedMillis = now.getTime() - startedDate.getTime();
  const percentage = Math.max(0, (elapsedMillis / totalSlaMillis) * 100);
  const isOverdue = now > dueDate;

  return { percentage, isOverdue };
};

export const getSlaDisplayData = (ticket: Ticket, now: Date) => {
    const slaHours = SLA_HOURS[ticket.priority];
    
    if (!ticket.startedAt || ticket.status === Status.Resolved || ticket.status === Status.Closed) {
        return { percentage: 0, timeLeft: 'Not Started', isOverdue: false, totalSlaHours: slaHours };
    }

    const formatTimeLeftDetailed = (ms: number): string => {
        if (ms <= 0) return '0s left';

        const totalSeconds = Math.floor(ms / 1000);
        const hours = Math.floor(totalSeconds / 3600);
        const minutes = Math.floor((totalSeconds % 3600) / 60);
        const seconds = totalSeconds % 60;

        if (hours >= 2) {
            return `${hours}h left`;
        } else if (hours >= 1) {
            return `${hours}h ${minutes}m left`;
        } else {
            return `${minutes}m ${seconds}s left`;
        }
    };

    const formatOverdueTime = (ms: number): string => {
        if (ms <= 0) return '0s';

        const totalSeconds = Math.floor(ms / 1000);
        const hours = Math.floor(totalSeconds / 3600);
        const minutes = Math.floor((totalSeconds % 3600) / 60);
        const seconds = totalSeconds % 60;

        if (hours >= 3) {
            return `${hours}h`;
        } else if (hours >= 1) {
            return `${hours}h ${minutes}m`;
        } else {
            return `${minutes}m ${seconds}s`;
        }
    };

    const startedDate = new Date(ticket.startedAt);
    const totalSlaMillis = slaHours * 60 * 60 * 1000;
    const dueDate = new Date(startedDate.getTime() + totalSlaMillis);

    const elapsedMillis = now.getTime() - startedDate.getTime();
    const percentage = Math.max(0, (elapsedMillis / totalSlaMillis) * 100);
    const isOverdue = now > dueDate;
    
    const millisLeft = dueDate.getTime() - now.getTime();
    const timeLeft = isOverdue 
        ? `Overdue by ${formatOverdueTime(-millisLeft)}` 
        : formatTimeLeftDetailed(millisLeft);

    return { percentage, timeLeft, isOverdue, totalSlaHours: slaHours };
}

export const formatDuration = (ms: number): string => {
  if (ms <= 0) return 'N/A';

  const totalSeconds = Math.floor(ms / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);

  if (days > 0) return `${days}d ${hours}h`;
  if (hours > 0) return `${hours}h ${minutes}m`;
  if (minutes > 0) return `${minutes}m`;
  return '<1m';
};