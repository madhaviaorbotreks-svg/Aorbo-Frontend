
import React, { useState, useMemo, useEffect, useRef } from 'react';
import { User, Ticket, Role, Status, Priority, IssueType, Comment, HistoryEvent, HistoryEventType, Notification, NotificationType, NotificationSettings, DashboardStats } from '../../../Type/SupportDashboardTypes';
import Header from './Header';
import StatsCard from './StatsCard';
import TicketTable from './TicketTable';
import TicketDetailModal from './TicketDetailModal';
import ActionModal from './ActionModal';
import TeamPerformance from './TeamPerformance';
import { useNotifications } from '../../../hooks/useNotifications';
import { calculateSlaStatus } from '../../../lib/util/sla';
import { SearchIcon, AdjustmentsHorizontalIcon, XIcon } from './icons';
import ToastContainer from './ToastContainer';
import NotificationSettingsModal from './NotificationSettingsModal';
import ProofModal from './ProofModal';
import { useAuth } from "../../../contexts/AuthContext";
import { apiRole } from "./../../../lib/roleService";
interface DashboardProps {
  // user: User;
  users: User[];
  tickets: Ticket[];
  onSwitchUser: () => void;
  onUpdateTicket: (ticket: Ticket) => void;
  onUpdateTickets: (tickets: Ticket[]) => void;
  onUpdateUser: (user: User) => void;
}

type MainTab = 'myTickets' | 'teamTickets' | 'resolvedTickets' | 'teamPerformance';
type ActiveTicketView = 'queue' | 'opened';
type ActionType = 'escalate' | 'resolve';
type ViewType = 'queue' | 'opened' | 'resolved';

const Dashboard: React.FC<DashboardProps> = ({ users, tickets, onSwitchUser, onUpdateTicket, onUpdateTickets, onUpdateUser }) => {
  const { user, isLoading } = useAuth();
  const [dashboard, setDashboard] = useState<DashboardStats | null>(null);
  const [assignedReports, setAssignedReports] =  useState([]);
  const [activeTab, setActiveTab] = useState<MainTab>('myTickets');
  const [activeSubView, setActiveSubView] = useState<ActiveTicketView>('opened');
  const [selectedTicket, setSelectedTicket] = useState<Ticket | null>(null);
  const [actionModalState, setActionModalState] = useState<{ticket: Ticket, action: ActionType} | null>(null);
  const [isSettingsModalOpen, setIsSettingsModalOpen] = useState(false);
  const [proofImageUrl, setProofImageUrl] = useState<string | null>(null);
  
  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<Status | null>(null);
  const [priorityFilter, setPriorityFilter] = useState<Priority | null>(null);
  const [issueTypeFilter, setIssueTypeFilter] = useState<IssueType | null>(null);
  const [agentFilter, setAgentFilter] = useState<number | null>(null);
  
  // Notification Settings State
  const [notificationSettings, setNotificationSettings] = useState<NotificationSettings>({
    slaWarning: true,
    slaBreach: true,
    escalation: true,
    newAssignment: true,
    ticketResolved: true,
  });

  useEffect(()=>{
    fetchDashboardSupport();
  },[])

  const fetchDashboardSupport= async ()=>{
    const response=await apiRole.supportDashboard(6 ,{});
    setAssignedReports(response?.data?.assignedReports);
    setDashboard(response?.counts)

  }
  const teamAgents = useMemo(() => users.filter(u => u.team === user.team), [users, user.team]);

  const myTickets = useMemo(() => tickets.filter(t => t.assignedAgentId === user.id), [tickets, user.id]);
  const teamTickets = useMemo(() => tickets.filter(t => teamAgents.some(a => a.id === t.assignedAgentId)), [tickets, teamAgents]);

  const { notifications, unreadCount, markAllAsRead, markAsRead } = useNotifications(tickets, user, users, notificationSettings);

  const [toasts, setToasts] = useState<Notification[]>([]);
  const seenNotificationIds = useRef(new Set<string>());

  useEffect(() => {
    const newSlaAlerts = notifications.filter(n => 
        (n.type === NotificationType.Error || n.type === NotificationType.Warning) &&
        !seenNotificationIds.current.has(n.id)
    );

    if (newSlaAlerts.length > 0) {
        newSlaAlerts.forEach(n => seenNotificationIds.current.add(n.id));
        setToasts(prevToasts => {
            const currentToastIds = new Set(prevToasts.map(t => t.id));
            const alertsToAdd = newSlaAlerts.filter(a => !currentToastIds.has(a.id));
            return [...prevToasts, ...alertsToAdd];
        });
    }
    const currentNotificationIds = new Set(notifications.map(n => n.id));
    for (const id of seenNotificationIds.current) {
        if (!currentNotificationIds.has(id)) {
            seenNotificationIds.current.delete(id);
        }
    }
  }, [notifications]);

  const handleDismissToast = (notificationId: string) => {
    setToasts(toasts => toasts.filter(toast => toast.id !== notificationId));
  };

  const slaStatusByTicketId = useMemo(() => {
    const statuses: Record<string, { isOverdue: boolean, isApproaching: boolean }> = {};
    const now = new Date();
    const WARNING_THRESHOLD_PERCENT = 80;
    
    const sourceTickets = user.role === Role.TeamHead ? teamTickets : myTickets;

    sourceTickets.forEach(ticket => {
        const { isOverdue, percentage } = calculateSlaStatus(ticket, now);
        const isApproaching = percentage >= WARNING_THRESHOLD_PERCENT && !isOverdue;
        if(isOverdue || isApproaching) {
            statuses[ticket.id] = { isOverdue, isApproaching };
        }
    });
    return statuses;
  }, [myTickets, teamTickets, user.role, tickets]);

  const isTicketOverdue = (ticket: Ticket) => slaStatusByTicketId[ticket.id]?.isOverdue || false;
  
  const activeFiltersCount = [statusFilter, priorityFilter, issueTypeFilter, agentFilter].filter(f => f !== null).length;

  const { ticketsToShow, viewType } = useMemo(() => {
    let sourceTickets: Ticket[] = [];
    let currentViewType: ViewType = 'opened';

    if (activeTab === 'myTickets') {
        sourceTickets = myTickets;
        currentViewType = activeSubView;
    } else if (activeTab === 'teamTickets') {
        sourceTickets = teamTickets.filter(t => ![Status.Resolved, Status.Closed].includes(t.status));
        currentViewType = activeSubView;
    } else if (activeTab === 'resolvedTickets') {
        sourceTickets = teamTickets.filter(t => [Status.Resolved, Status.Closed].includes(t.status));
        currentViewType = 'resolved';
    }

    if (activeTab !== 'resolvedTickets') {
        sourceTickets = sourceTickets.filter(ticket => {
            const isOpened = ticket.startedAt !== null && ![Status.Resolved, Status.Closed].includes(ticket.status);
            const isQueued = ticket.startedAt === null && ![Status.Resolved, Status.Closed].includes(ticket.status);

            if (activeSubView === 'queue') return isQueued;
            if (activeSubView === 'opened') return isOpened;
            return false;
        });
    }

    const searched = sourceTickets.filter(ticket => {
      if (searchQuery.trim() === '') return true;
      const lowerCaseQuery = searchQuery.toLowerCase();
      return (
          ticket.id.toLowerCase().includes(lowerCaseQuery) ||
          ticket.requester.name.toLowerCase().includes(lowerCaseQuery) ||
          ticket.issueReason.toLowerCase().includes(lowerCaseQuery)
      );
    });

    const filtered = searched.filter(ticket => {
        if (statusFilter !== null && ticket.status !== statusFilter) return false;
        if (priorityFilter !== null && ticket.priority !== priorityFilter) return false;
        if (issueTypeFilter !== null && ticket.issueType !== issueTypeFilter) return false;
        if (user.role === Role.TeamHead && (activeTab === 'teamTickets' || activeTab === 'resolvedTickets') && agentFilter !== null && ticket.assignedAgentId !== agentFilter) return false;
        return true;
    });

    return { ticketsToShow: filtered, viewType: currentViewType };

  }, [myTickets, teamTickets, activeTab, activeSubView, user.role, statusFilter, priorityFilter, issueTypeFilter, agentFilter, searchQuery]);
  
  const clearAllFilters = () => {
    setStatusFilter(null);
    setPriorityFilter(null);
    setIssueTypeFilter(null);
    setAgentFilter(null);
  };
  
  const getFilterPills = () => {
    const pills = [];
    if (statusFilter) pills.push({ type: 'Status', value: statusFilter, clear: () => setStatusFilter(null) });
    if (priorityFilter) pills.push({ type: 'Priority', value: priorityFilter, clear: () => setPriorityFilter(null) });
    if (issueTypeFilter) pills.push({ type: 'Issue Type', value: issueTypeFilter, clear: () => setIssueTypeFilter(null) });
    if (agentFilter) {
        const agentName = users.find(u => u.id === agentFilter)?.name;
        if (agentName) pills.push({ type: 'Agent', value: agentName, clear: () => setAgentFilter(null) });
    }
    return pills;
  };

  const handleStartTicket = (ticket: Ticket) => {
    const now = new Date().toISOString();
    const historyEvent: HistoryEvent = {
        id: ticket.history.length + 1,
        timestamp: now,
        type: HistoryEventType.STARTED,
        actorId: user.id,
        details: `Agent ${user.name} started working on the ticket.`,
    };

    onUpdateTicket({
      ...ticket,
      status: Status.InProgress,
      startedAt: now,
      lastUpdatedAt: now,
      history: [...ticket.history, historyEvent]
    });
    setActiveSubView('opened');
  };

  const handleActionSubmit = (reason: string) => {
    if (!actionModalState) return;
    const { ticket, action } = actionModalState;
    const now = new Date().toISOString();

    if (action === 'escalate') {
      const teamHead = users.find(u => u.team === user.team && u.role === Role.TeamHead);
      if (!teamHead) {
        console.error("No team head found to escalate to in team:", user.team);
        setActionModalState(null);
        return;
      }

      const comment: Comment = {
        id: ticket.comments.length + 1,
        author: user.name,
        timestamp: now,
        text: `Escalated to ${teamHead.name}. Reason: ${reason}`,
      };
      
      const escalationEvent: HistoryEvent = {
        id: ticket.history.length + 1,
        timestamp: now,
        type: HistoryEventType.ESCALATED,
        actorId: user.id,
        details: `Ticket escalated by ${user.name}. Reason: ${reason}`,
      };
      const assignmentEvent: HistoryEvent = {
        id: ticket.history.length + 2,
        timestamp: new Date(Date.now() + 1).toISOString(), // ensure different timestamp
        type: HistoryEventType.ASSIGNED,
        actorId: user.id,
        details: `Ticket reassigned from ${user.name} to ${teamHead.name} by ${user.name} (Manual).`,
      };
      
      const updatedTicket: Ticket = {
        ...ticket,
        assignedAgentId: teamHead.id,
        comments: [...ticket.comments, comment],
        history: [...ticket.history, escalationEvent, assignmentEvent],
        lastUpdatedAt: now,
        // When a ticket is escalated, it should go to the team head's queue.
        // This means setting its startedAt to null and status to Assigned.
        status: Status.Assigned,
        startedAt: null,
      };
      onUpdateTicket(updatedTicket);

    } else if (action === 'resolve') {
        const comment: Comment = {
            id: ticket.comments.length + 1,
            author: user.name,
            timestamp: now,
            text: `Resolved. Reason: ${reason}`,
        };

        const resolveEvent: HistoryEvent = {
            id: ticket.history.length + 1,
            timestamp: now,
            type: HistoryEventType.RESOLVED,
            actorId: user.id,
            details: `Ticket marked as Resolved by ${user.name}. Reason: ${reason}`,
        };

        onUpdateTicket({
            ...ticket,
            status: Status.Resolved,
            comments: [...ticket.comments, comment],
            history: [...ticket.history, resolveEvent],
            lastUpdatedAt: now
        });
    }

    setActionModalState(null);
  };
  
  const isTeamView = user.role === Role.TeamHead && (activeTab === 'teamTickets' || activeTab === 'resolvedTickets');

  const statsSource = useMemo(() => {
    if (activeTab === 'myTickets') return myTickets;
    if (activeTab === 'teamTickets' || activeTab === 'resolvedTickets') return teamTickets;
    return [];
  }, [activeTab, myTickets, teamTickets]);


  const stats = useMemo(() => {
    return {
      total: statsSource.filter(t => ![Status.Resolved, Status.Closed].includes(t.status)).length,
      critical: statsSource.filter(t => t.priority === Priority.Critical && ![Status.Resolved, Status.Closed].includes(t.status)).length,
      overdue: statsSource.filter(isTicketOverdue).length,
      queued: statsSource.filter(t => t.startedAt === null && ![Status.Resolved, Status.Closed].includes(t.status)).length,
    };
  }, [statsSource, isTicketOverdue]);

  const handleViewTicket = (ticket: Ticket) => setSelectedTicket(ticket);
  const handleCloseModal = () => setSelectedTicket(null);

  const showFilters = activeTab !== 'teamPerformance';

  return (
    <div className="min-h-screen bg-slate-50/50 pb-20" id="dashboard-container">
      <Header 
        user={user} 
        onSwitchUser={onSwitchUser}
        notifications={notifications}
        unreadCount={unreadCount}
        onViewTicket={handleViewTicket}
        onMarkAllAsRead={markAllAsRead}
        onMarkAsRead={markAsRead}
        tickets={tickets} 
        onOpenSettings={() => setIsSettingsModalOpen(true)}
       />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-white rounded-2xl shadow-xl border border-slate-200/60 overflow-hidden">
          {user.role === Role.TeamHead && (
            <div className="border-b border-slate-200 bg-slate-50/50 px-6">
              <nav className="-mb-px flex space-x-8" id="main-tabs-nav">
                {['myTickets', 'teamTickets', 'resolvedTickets', 'teamPerformance'].map((tab) => (
                    <button 
                        key={tab}
                        onClick={() => setActiveTab(tab as MainTab)}
                        className={`py-4 px-1 border-b-2 font-bold text-sm transition-all duration-200 ${
                            activeTab === tab 
                            ? 'border-indigo-600 text-indigo-700' 
                            : 'border-transparent text-slate-500 hover:text-indigo-600 hover:border-indigo-300'
                        }`}
                    >
                        {tab === 'myTickets' ? 'My Tickets' : 
                         tab === 'teamTickets' ? 'Team Tickets' : 
                         tab === 'resolvedTickets' ? 'Resolved Tickets' : 'Team Performance'}
                    </button>
                ))}
              </nav>
            </div>
          )}

          {activeTab === 'teamPerformance' ? (
            <TeamPerformance 
              user={user} 
              agents={teamAgents} 
              tickets={tickets} 
              users={users} 
              onUpdateTicket={onUpdateTicket} 
              onUpdateTickets={onUpdateTickets}
              onUpdateUser={onUpdateUser} 
            />
          ) : (
            <div className="p-6">
              {activeTab !== 'resolvedTickets' && (
                <div className="flex space-x-1 bg-slate-100/80 p-1 rounded-lg w-fit mb-8 border border-slate-200">
                    {['queue', 'opened'].map((view) => (
                        <button 
                            key={view}
                            onClick={() => setActiveSubView(view as ActiveTicketView)}
                            className={`px-4 py-2 rounded-md text-sm font-bold transition-all ${
                                activeSubView === view 
                                ? 'bg-white text-indigo-700 shadow-sm' 
                                : 'text-slate-500 hover:text-slate-700'
                            }`}
                        >
                            {view === 'queue' ? 'Queue' : 'Opened Tickets'}
                        </button>
                    ))}
                </div>
              )}
               {(activeTab === 'myTickets' || activeTab === 'teamTickets') && (
                 <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8" id="stats-cards-container">
                    <StatsCard title={isTeamView ? "Total Team Tickets" : "My Active Tickets"} value={dashboard?.active ?? 0}/>
                    <StatsCard title="Critical Priority" value={dashboard?.critical ?? 0} />
                    <StatsCard title="In Queue" value={dashboard?.queue ?? 0} />
                    <StatsCard title="SLA Breaches" value={dashboard?.sla ?? 0} />
                </div>
              )}
              {showFilters && 
                <div className="mb-8" id="filter-panel-toggle">
                    <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 flex flex-col lg:flex-row gap-4 items-center justify-between shadow-sm">
                        <div className="relative flex-grow w-full lg:w-auto lg:max-w-sm">
                             <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                <SearchIcon className="h-5 w-5 text-slate-400" />
                            </div>
                            <input
                                type="search"
                                placeholder="Search tickets..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="w-full bg-white border border-slate-300 text-slate-900 text-sm rounded-lg focus:ring-indigo-500 focus:border-indigo-500 block pl-10 p-2.5 shadow-sm transition-shadow"
                            />
                        </div>
                        
                        <div className="flex flex-wrap gap-3 w-full lg:w-auto items-center justify-end">
                            <select 
                                value={statusFilter || ''} 
                                onChange={(e) => setStatusFilter(e.target.value as Status || null)}
                                className="bg-white border border-slate-300 text-slate-700 text-sm rounded-lg focus:ring-indigo-500 focus:border-indigo-500 p-2.5 min-w-[140px] shadow-sm cursor-pointer hover:border-indigo-300 transition-colors"
                            >
                                <option value="">All Statuses</option>
                                {Object.values(Status).map(s => <option key={s} value={s}>{s}</option>)}
                            </select>

                            <select 
                                value={priorityFilter || ''} 
                                onChange={(e) => setPriorityFilter(e.target.value as Priority || null)}
                                className="bg-white border border-slate-300 text-slate-700 text-sm rounded-lg focus:ring-indigo-500 focus:border-indigo-500 p-2.5 min-w-[130px] shadow-sm cursor-pointer hover:border-indigo-300 transition-colors"
                            >
                                <option value="">All Priorities</option>
                                {Object.values(Priority).map(p => <option key={p} value={p}>{p}</option>)}
                            </select>

                            <select 
                                value={issueTypeFilter || ''} 
                                onChange={(e) => setIssueTypeFilter(e.target.value as IssueType || null)}
                                className="bg-white border border-slate-300 text-slate-700 text-sm rounded-lg focus:ring-indigo-500 focus:border-indigo-500 p-2.5 min-w-[150px] shadow-sm cursor-pointer hover:border-indigo-300 transition-colors"
                            >
                                <option value="">All Issue Types</option>
                                {Object.values(IssueType).map(it => <option key={it} value={it}>{it}</option>)}
                            </select>

                            {isTeamView && (
                                <select 
                                    value={agentFilter || ''} 
                                    onChange={(e) => setAgentFilter(e.target.value ? Number(e.target.value) : null)}
                                    className="bg-white border border-slate-300 text-slate-700 text-sm rounded-lg focus:ring-indigo-500 focus:border-indigo-500 p-2.5 min-w-[180px] shadow-sm cursor-pointer hover:border-indigo-300 transition-colors"
                                >
                                    <option value="">All Agents</option>
                                    {teamAgents.map(agent => (
                                        <option key={agent.id} value={agent.id}>
                                            {agent.agentId} - {agent.name}
                                        </option>
                                    ))}
                                </select>
                            )}
                        </div>
                    </div>

                     {activeFiltersCount > 0 && (
                        <div className="mt-4 flex flex-wrap items-center gap-2">
                            <span className="text-sm font-medium text-slate-500">Active Filters:</span>
                            {getFilterPills().map(pill => (
                                <span key={pill.type} className="inline-flex items-center gap-1.5 px-3 py-1 text-xs font-bold rounded-full bg-indigo-100 text-indigo-800 border border-indigo-200 shadow-sm">
                                    {pill.type}: {pill.value}
                                    <button onClick={pill.clear} className="p-0.5 rounded-full hover:bg-indigo-200 text-indigo-600 transition-colors">
                                        <XIcon className="w-3 h-3" />
                                    </button>
                                </span>
                            ))}
                            <button onClick={clearAllFilters} className="text-xs font-semibold text-slate-500 hover:text-indigo-600 hover:underline ml-2 transition-colors">
                                Clear All
                            </button>
                        </div>
                    )}
                </div>
              }
              
              <div id="ticket-table-container">
                  <TicketTable 
                    tickets={assignedReports} 
                    users={users}
                    user={user}
                    viewType={viewType}
                    onViewTicket={handleViewTicket} 
                    onStartTicket={handleStartTicket}
                    onResolveTicket={(ticket) => setActionModalState({ ticket, action: 'resolve' })}
                    onEscalateTicket={(ticket) => setActionModalState({ ticket, action: 'escalate' })}
                    slaStatusByTicketId={slaStatusByTicketId}
                    onViewProof={setProofImageUrl}
                    isTeamOverview={isTeamView}
                  />
              </div>
            </div>
          )}
        </div>
      </main>
      
      {selectedTicket && (
        <TicketDetailModal
          ticket={selectedTicket}
          user={user}
          users={users}
          teamAgents={teamAgents}
          onClose={handleCloseModal}
          onUpdateTicket={onUpdateTicket}
        />
      )}

      {actionModalState && (
        <ActionModal
          ticket={actionModalState.ticket}
          action={actionModalState.action}
          onClose={() => setActionModalState(null)}
          onSubmit={handleActionSubmit}
        />
      )}
      
      {isSettingsModalOpen && (
        <NotificationSettingsModal
            settings={notificationSettings}
            onSettingsChange={setNotificationSettings}
            onClose={() => setIsSettingsModalOpen(false)}
        />
      )}

      {proofImageUrl && (
        <ProofModal imageUrl={proofImageUrl} onClose={() => setProofImageUrl(null)} />
      )}

      <ToastContainer toasts={toasts} onDismiss={handleDismissToast} />
    </div>
  );
};


export default Dashboard;
