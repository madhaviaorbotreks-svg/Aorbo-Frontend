
import { useState, useEffect, useMemo, useRef } from 'react';
import { Ticket, Notification, NotificationType, Status, User, Role, HistoryEventType, NotificationSettings } from '../Type/SupportDashboardTypes';
import { getSlaDisplayData } from '../lib/util/sla';

const WARNING_THRESHOLD_PERCENT = 80;

export const useNotifications = (allTickets: Ticket[], currentUser: User, allUsers: User[], settings: NotificationSettings) => {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const prevTicketsRef = useRef<Map<string, Ticket>>(new Map());

  // Effect for event-based notifications (Escalations, Assignments, Resolutions)
  useEffect(() => {
    const prevTicketsMap = prevTicketsRef.current;
    const newNotifications: Notification[] = [];
    const teamAgentIds = new Set(allUsers.filter(u => u.team === currentUser.team).map(u => u.id));

    // On the first run, just populate the previous state and do nothing.
    if (prevTicketsMap.size === 0) {
      prevTicketsRef.current = new Map(allTickets.map(t => [t.id, t]));
      return;
    }

    allTickets.forEach(currentTicket => {
      const prevTicket = prevTicketsMap.get(currentTicket.id);

      // --- NEW TICKET ---
      if (!prevTicket) {
        const isAssignedToMe = currentTicket.assignedAgentId === currentUser.id;
        
        // Notify Team Head if a ticket is assigned to their team from Live Chat
        const isAssignedToTeam = currentUser.role === Role.TeamHead && teamAgentIds.has(currentTicket.assignedAgentId);

        if (settings.newAssignment) {
            if (isAssignedToMe) {
                let message = `New ticket ${currentTicket.id} has been assigned to you.`;
                if (currentTicket.source === 'Live Chat') {
                    message = `New ticket ${currentTicket.id} from Live Chat has been assigned to you.`;
                }
                newNotifications.push({
                    id: `${currentTicket.id}-assigned-${currentTicket.createdAt}`,
                    ticketId: currentTicket.id,
                    message: message,
                    type: NotificationType.Info,
                    timestamp: currentTicket.createdAt,
                    read: false,
                });
            } else if (isAssignedToTeam && currentTicket.source === 'Live Chat') {
                 const assignedAgent = allUsers.find(u => u.id === currentTicket.assignedAgentId);
                 newNotifications.push({
                    id: `${currentTicket.id}-team-assigned-${currentTicket.createdAt}`,
                    ticketId: currentTicket.id,
                    message: `New Live Chat ticket ${currentTicket.id} assigned to ${assignedAgent?.name}.`,
                    type: NotificationType.Info,
                    timestamp: currentTicket.createdAt,
                    read: false,
                });
            }
        }
        return; // Continue to next ticket
      }

      // --- EXISTING TICKET: Check for changes ---
      
      // 1. Check for Resolution (For Team Heads)
      if (
          settings.ticketResolved &&
          currentUser.role === Role.TeamHead &&
          prevTicket.status !== Status.Resolved &&
          currentTicket.status === Status.Resolved &&
          teamAgentIds.has(currentTicket.assignedAgentId)
      ) {
           const resolvingAgent = allUsers.find(u => u.id === currentTicket.assignedAgentId);
           newNotifications.push({
            id: `${currentTicket.id}-resolved-${currentTicket.lastUpdatedAt}`,
            ticketId: currentTicket.id,
            message: `Ticket ${currentTicket.id} was resolved by ${resolvingAgent?.name || 'a team member'}.`,
            type: NotificationType.Success,
            timestamp: currentTicket.lastUpdatedAt,
            read: false,
          });
      }


      // 2. Check for Assignment Changes
      const justAssignedToMe = prevTicket.assignedAgentId !== currentTicket.assignedAgentId && currentTicket.assignedAgentId === currentUser.id;

      if (justAssignedToMe) {
        const newHistoryEvents = currentTicket.history.filter(h => !prevTicket.history.some(ph => ph.id === h.id));
        const escalationEvent = newHistoryEvents.find(e => e.type === HistoryEventType.ESCALATED);

        // --- Escalation to me ---
        if (settings.escalation && escalationEvent && currentUser.role === Role.TeamHead) {
          const escalatingAgent = allUsers.find(u => u.id === escalationEvent.actorId);
          newNotifications.push({
            id: `${currentTicket.id}-escalated-${escalationEvent.id}`,
            ticketId: currentTicket.id,
            message: `Ticket ${currentTicket.id} was escalated by ${escalatingAgent?.name || 'an agent'}.`,
            type: NotificationType.Warning,
            timestamp: escalationEvent.timestamp,
            read: false,
          });
        } 
        // --- Simple assignment/reassignment to me ---
        else if (settings.newAssignment) {
          const assignmentEvent = newHistoryEvents.find(e => e.type === HistoryEventType.ASSIGNED);
          const eventTimestamp = assignmentEvent ? assignmentEvent.timestamp : currentTicket.lastUpdatedAt;
          
          let message = `Ticket ${currentTicket.id} was assigned to you.`;
          
          if (assignmentEvent) {
             const details = assignmentEvent.details;
             if (details.includes('Live Chat') && !details.includes('reassigned')) {
                 message = `New ticket ${currentTicket.id} from Live Chat assigned to you.`;
             } else if (details.includes('reassigned from') && details.includes('(Manual)')) {
                  const actorId = assignmentEvent.actorId;
                  const actor = allUsers.find(u => u.id === actorId);
                  if (actor && actor.role === Role.TeamHead) {
                      message = `Ticket ${currentTicket.id} was manually reassigned to you by Team Head ${actor.name}.`;
                  } else {
                       message = `Ticket ${currentTicket.id} was manually reassigned to you.`;
                  }
             } else if (details.includes('(Auto)')) {
                 message = `Ticket ${currentTicket.id} was automatically assigned to you.`;
             }
          }

          newNotifications.push({
            id: `${currentTicket.id}-assigned-${eventTimestamp}`,
            ticketId: currentTicket.id,
            message: message,
            type: NotificationType.Info,
            timestamp: eventTimestamp,
            read: false,
          });
        }
      }
    });

    if (newNotifications.length > 0) {
      setNotifications(prev =>
        [...newNotifications, ...prev]
          .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
      );
    }

    // Update previous tickets for the next render.
    prevTicketsRef.current = new Map(allTickets.map(t => [t.id, t]));

  }, [allTickets, currentUser, allUsers, settings]);

  // Effect for timer-based SLA notifications
  useEffect(() => {
    const timer = setInterval(() => {
      // Team Heads see SLA warnings for their whole team, Agents only for themselves
      const relevantTicketsForSla = currentUser.role === Role.TeamHead
        ? allTickets.filter(t => new Set(allUsers.filter(u => u.team === currentUser.team).map(u => u.id)).has(t.assignedAgentId))
        : allTickets.filter(t => t.assignedAgentId === currentUser.id);

      const newSlaNotifications: Notification[] = [];
      const now = new Date();

      relevantTicketsForSla
        .filter(t => t.startedAt && t.status !== Status.Resolved && t.status !== Status.Closed)
        .forEach(ticket => {
          const { isOverdue, percentage, timeLeft } = getSlaDisplayData(ticket, now);
          const isApproaching = percentage >= WARNING_THRESHOLD_PERCENT && !isOverdue;

          const hasOverdueNotif = notifications.some(n => n.ticketId === ticket.id && n.type === NotificationType.Error);
          if (settings.slaBreach && isOverdue && !hasOverdueNotif) {
            newSlaNotifications.push({ id: `${ticket.id}-overdue-${now.getTime()}`, ticketId: ticket.id, message: `SLA Breach: Ticket ${ticket.id} is ${timeLeft.toLowerCase()}.`, type: NotificationType.Error, timestamp: now.toISOString(), read: false });
          }

          const hasWarningOrErrorNotif = notifications.some(n => n.ticketId === ticket.id && (n.type === NotificationType.Warning || n.type === NotificationType.Error));
          if (settings.slaWarning && isApproaching && !hasWarningOrErrorNotif) {
            newSlaNotifications.push({ id: `${ticket.id}-warning-${now.getTime()}`, ticketId: ticket.id, message: `SLA Warning: Ticket ${ticket.id} has ${timeLeft.replace(' left', '')} remaining.`, type: NotificationType.Warning, timestamp: now.toISOString(), read: false });
          }
        });

      if (newSlaNotifications.length > 0) {
        setNotifications(prev => [...newSlaNotifications, ...prev].sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()));
      }
    }, 5000); // Check every 5 seconds

    return () => clearInterval(timer);
  }, [allTickets, currentUser, allUsers, notifications, settings]);

  const unreadCount = useMemo(() => notifications.filter((n) => !n.read).length, [notifications]);

  const markAllAsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const markAsRead = (notificationId: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === notificationId ? { ...n, read: true } : n))
    );
  };

  return { notifications, unreadCount, markAllAsRead, markAsRead };
};
