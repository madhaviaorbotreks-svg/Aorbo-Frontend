
import { useState, useEffect } from 'react';
import { Priority, Ticket, Status } from  '../Type/SupportDashboardTypes';
import { getSlaDisplayData } from '../lib/util/sla';
import { SLA_HOURS } from '../pages/admin/SupportDashboard/constants';

const useSlaTimer = (startedAt: string | null, priority: Priority) => {
  const [now, setNow] = useState(new Date());

  useEffect(() => {
    if (!startedAt) return;

    const timer = setInterval(() => {
      setNow(new Date());
    }, 1000); // Update every second for detailed countdown

    return () => clearInterval(timer);
  }, [startedAt]);

  if (!startedAt) {
    return { percentage: 0, timeLeft: 'Not Started', isOverdue: false, totalSlaHours: SLA_HOURS[priority] };
  }
  
  // Create a minimal ticket object for the utility function
  const dummyTicket = { startedAt, priority, status: Status.InProgress } as Ticket;
  const { percentage, timeLeft, isOverdue, totalSlaHours } = getSlaDisplayData(dummyTicket, now);

  return { percentage, timeLeft, isOverdue, totalSlaHours };
};

export default useSlaTimer;