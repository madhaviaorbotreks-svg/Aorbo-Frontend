
import React, { useState, useEffect, useRef } from 'react';
import { User, Ticket, Status, Priority, IssueType, HistoryEventType, Role, Team, NotificationSettings } from '../../Type/SupportDashboardTypes';
import { USERS, TICKETS, LIVE_CHAT_AGENTS } from './SupportDashboard/constants';
import UserSelectionScreen from './SupportDashboard/UserSelectionScreen';
import Dashboard from './SupportDashboard/Dashboard';
import { useAuth } from "../../contexts/AuthContext";
import { apiRole } from "./../../lib/roleService";
import { apiAdmin } from "../../lib/api";

const AdminSupportDashboard = () => {
  const { user, isLoading } = useAuth();
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [tickets, setTickets] = useState<Ticket[]>([]);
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
      setTickets([]);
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

  // --- LIVE DATA FETCH LOGIC ---
  useEffect(() => {
     if (!currentUser) return;
     
     const fetchTickets = async () => {
         try {
             // Load tickets for the user
             let response;
             if (currentUser.role === Role.TeamHead || currentUser.role === Role.Admin) {
                 response = await apiAdmin.getSupportTeamReport(currentUser.id);
             } else {
                 response = await apiAdmin.getSupportReport(currentUser.id);
             }
             
             if (response?.success && response.data) {
                 const rawReports = response.data.teamLeadReports || response.data.assignedReports || [];
                 
                 // Map IssueReports to Tickets format expected by the frontend
                 const mappedTickets = rawReports.map((report: any): Ticket => ({
                     id: report.id.toString(),
                     requester: {
                         id: report.customer?.id?.toString() || 'unknown',
                         name: report.customer?.name || 'Anonymous',
                         phone: report.customer?.phone || '',
                         email: report.customer?.email || '',
                         type: 'User'
                     },
                     issueType: report.issue_type as IssueType || IssueType.Support,
                     category: report.issue_category || 'General',
                     priority: report.priority as Priority || Priority.Medium,
                     status: report.status as Status || Status.Open,
                     assignedAgentId: report.assigned_to,
                     createdAt: report.created_at,
                     startedAt: report.updated_at,
                     lastUpdatedAt: report.updated_at,
                     issueReason: report.description || 'Request received',
                     comments: [],
                     source: 'Platform',
                     history: []
                 }));
                 
                 setTickets(mappedTickets);
             }
         } catch (err) {
             console.error("Failed to fetch LIVE support tickets:", err);
         }
     };

     fetchTickets();
  }, [currentUser]);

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