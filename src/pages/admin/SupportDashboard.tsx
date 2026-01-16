
import React, { useState, useEffect, useRef } from 'react';
import { User, Ticket, Status, Priority, IssueType, HistoryEventType, Role, Team, NotificationSettings } from '../../Type/SupportDashboardTypes';
import { USERS, TICKETS, LIVE_CHAT_AGENTS } from './SupportDashboard/constants';
import UserSelectionScreen from './SupportDashboard/UserSelectionScreen';
import Dashboard from './SupportDashboard/Dashboard';
import { useAuth } from "../../contexts/AuthContext";
import { apiRole } from "./../../lib/roleService";

const AdminSupportDashboard = () => {
  const { user, isLoading } = useAuth();
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [tickets, setTickets] = useState<Ticket[]>(TICKETS);
  const [users, setUsers] = useState<User[]>([]);

  // Simulation State
  const ticketCounter = useRef(1000);
  useEffect(()=>{
    fetchUserList();
  },[])

  const fetchUserList = async () => {
    try {
      const response = await apiRole.userList({});
      if (response?.success) {
        setUsers(response?.data || []);
      }
    } catch (error) {
      console.error("Error fetching dashboard data:", error);
    }
  };

  const [notificationSettings, setNotificationSettings] = useState<NotificationSettings>({
    slaWarning: true,
    slaBreach: true,
    escalation: true,
    newAssignment: true,
    ticketResolved: true,
  });

  const handleSetCurrentUser = (user: User | null) => {
    if (!user) {
      setCurrentUser(null);
      return;
    }
    const updatedUser = {...user, role: user.role?.id ?? user.roleId };
    setCurrentUser(updatedUser);
  };
  
  const updateTicket = (updatedTicket: Ticket) => {
    setTickets(prevTickets => 
      prevTickets.map(ticket => 
        ticket.id === updatedTicket.id ? updatedTicket : ticket
      )
    );
  };

  const updateTickets = (updatedTickets: Ticket[]) => {
    setTickets(prevTickets => {
      const updates = new Map(updatedTickets.map(t => [t.id, t]));
      return prevTickets.map(ticket => 
        updates.has(ticket.id) ? updates.get(ticket.id)! : ticket
      );
    });
  };

  const updateUser = (updatedUser: User) => {
    setUsers(prevUsers =>
      prevUsers.map(user =>
        user.id === updatedUser.id ? updatedUser : user
      )
    );
    if (currentUser?.id === updatedUser.id) {
      setCurrentUser(updatedUser);
    }
  };

  // --- LIVE SIMULATION LOGIC ---
  useEffect(() => {
    const generateRandomTicket = () => {
        const id = `LIVE-${ticketCounter.current++}`;
        const now = new Date().toISOString();
        
        // Randomly pick an issue type
        const issueTypes = Object.values(IssueType);
        const issueType = issueTypes[Math.floor(Math.random() * issueTypes.length)];
        
        // Determine priority based on issue type (simple logic)
        let priority = Priority.Medium;
        if (issueType === IssueType.Bug || issueType === IssueType.Billing) priority = Priority.High;
        if (Math.random() > 0.8) priority = Priority.Critical;

        // Determine team based on issue type
        const team = (issueType === IssueType.Billing || issueType === IssueType.AccountAccess) ? Team.Accounts : Team.Technical;
        
        // Find available agents for that team
        const availableAgents = users.filter(u => u.team === team && u.role === Role.Agent);
        if (availableAgents.length === 0) return null; // Should not happen given mock data

        // Assign to a random agent
        const assignedAgent = availableAgents[Math.floor(Math.random() * availableAgents.length)];
        
        // Pick a random Live Chat Agent as source
        const liveChatAgent = LIVE_CHAT_AGENTS[Math.floor(Math.random() * LIVE_CHAT_AGENTS.length)];

        const newTicket: Ticket = {
            id,
            requester: { 
                id: `Guest-${Math.floor(Math.random() * 1000)}`, 
                name: `Guest User ${Math.floor(Math.random() * 100)}`, 
                phone: '555-0199', 
                email: 'guest@example.com', 
                type: 'User' 
            },
            issueType,
            category: issueType === IssueType.Billing ? 'Refund Request' : 'General Inquiry',
            priority,
            status: Status.Assigned,
            assignedAgentId: assignedAgent.id,
            createdAt: now,
            startedAt: null,
            lastUpdatedAt: now,
            issueReason: `New incoming request from Live Chat regarding ${issueType}.`,
            comments: [],
            source: 'Live Chat',
            initialLiveChatAgent: liveChatAgent,
            history: [
                { id: 1, timestamp: now, type: HistoryEventType.CREATED, actorId: 0, details: 'Ticket created from Live Chat.' },
                { id: 2, timestamp: now, type: HistoryEventType.ASSIGNED, actorId: 0, details: `Assigned to ${assignedAgent.name} from Live Chat (Auto).` }
            ]
        };
        return newTicket;
    };

    const loop = () => {
        // Random delay between 10s and 40s for realistic feel
        const delay = Math.floor(Math.random() * 30000) + 10000; 
        
        setTimeout(() => {
            const newTicket = generateRandomTicket();
            if (newTicket) {
                setTickets(prev => [newTicket, ...prev]);
            }
            loop(); // Recursively call to keep loop going
        }, delay);
    };

    loop(); // Start the loop

  }, []); // Empty dependency array, runs once on mount

  if (!currentUser) {
    return <UserSelectionScreen users={users} onSelectUser={handleSetCurrentUser} />;
  }

  return <Dashboard 
    user={currentUser} 
    users={users}
    tickets={tickets} 
    onSwitchUser={() => handleSetCurrentUser(null)} 
    onUpdateTicket={updateTicket}
    onUpdateTickets={updateTickets}
    onUpdateUser={updateUser}
  />;
};

export default AdminSupportDashboard