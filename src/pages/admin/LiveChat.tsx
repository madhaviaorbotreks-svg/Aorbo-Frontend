import React, { useState, useEffect, useCallback } from 'react';
import Header from './LiveChat/Header';
import Sidebar from './LiveChat/Sidebar';
import ChatPanel from './LiveChat/ChatPanel';
import EndChatModal from './LiveChat/EndChatModal';
import ProfileView from './LiveChat/ProfileView';
import HistoryView from './LiveChat/HistoryView';
import { Ticket, TicketStatus, Message, SenderType, AgentProfile } from './../../Type/LiveChatTypes';
import { MOCK_AGENT, MAX_ACTIVE_CHATS, TIMEOUT_INACTIVITY_LOGOUT } from './LiveChat/constants';
import { liveChatApi } from '../../lib/liveChatApi';
import { liveService } from '../../lib/liveService';
import { MessageCircle, Maximize2, Activity, LayoutGrid } from 'lucide-react';

type ViewState = 'dashboard' | 'profile' | 'history';

const AdminLiveChat: React.FC = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [agent, setAgent] = useState<AgentProfile>(MOCK_AGENT);
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [activeChatId, setActiveChatId] = useState<string | null>(null);
  const [isEndModalOpen, setIsEndModalOpen] = useState(false);
  const [lastUserActivity, setLastUserActivity] = useState(Date.now());
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [currentView, setCurrentView] = useState<ViewState>('dashboard');
  
  // UI States
  const [isAppMinimized, setIsAppMinimized] = useState(false);
  const [isChatDocked, setIsChatDocked] = useState(false);

  // Check for existing session on mount
  useEffect(() => {
    const token = localStorage.getItem('auth_token');
    if (token) {
      // In a real app, validate token validity with backend here
      setIsAuthenticated(true);
      // Fetch initial data
      fetchInitialData();
    }
  }, []);

  useEffect(() => {
    fetchTicketList();
  }, []);
  
const fetchTicketList = async () => {
  try {
    const response = await liveService.ticketList({}, '33');
    if (!response?.success) {
      setTickets([]);
      return;
    }
    const normalizedTickets = response.tickets.map((t: any) => ({
      id: String(t.id),
      vendorName: t.name || 'Unknown',
      vendorId: t.vendor_id ? String(t.vendor_id) : '-',
      status:
        t.status === 'resolved' ? TicketStatus.RESOLVED :
        t.status === 'escalated' ? TicketStatus.ESCALATED :
        t.status === 'cancelled' ? TicketStatus.CANCELLED :
        t.status === 'active' ? TicketStatus.ACTIVE : TicketStatus.QUEUED,
      issueType: t.issue_type || 'General',
      createdAt: new Date(t.created_at),
      lastActivityAt: new Date(t.updated_at || t.created_at),
      unreadCount: 0,
      messages: []
    }));
    setTickets(normalizedTickets);
  } catch (err) {
    console.error('Ticket fetch failed', err);
    setTickets([]);
  }
};



  const fetchInitialData = async () => {
    try {
      const [fetchedProfile, fetchedTickets] = await Promise.all([
        liveChatApi.getAgentProfile(),
        liveChatApi.getTickets()
      ]);
      setAgent(fetchedProfile);
      // setTickets(fetchedTickets);
    } catch (error) {
      console.error("Failed to load initial data", error);
      setToastMessage("Error connecting to server. Please relogin.");
      handleLogout();
    }
  };

  const handleLoginSuccess = (loggedInAgent: AgentProfile) => {
    setAgent(loggedInAgent);
    setIsAuthenticated(true);
    fetchInitialData();
  };

  const handleLogout = () => {
    localStorage.removeItem('auth_token');
    setIsAuthenticated(false);
    setTickets([]);
    setActiveChatId(null);
    setCurrentView('dashboard');
  };

  // Auto Logout Logic
  useEffect(() => {
    if (!isAuthenticated) return;

    const checkInactivity = () => {
      if (Date.now() - lastUserActivity > TIMEOUT_INACTIVITY_LOGOUT) {
        if (tickets.filter(t => t.status === TicketStatus.QUEUED).length > 0) {
           console.log("Auto-logging out due to inactivity");
           handleLogout();
        }
      }
    };
    const interval = setInterval(checkInactivity, 60000); 
    const resetTimer = () => setLastUserActivity(Date.now());
    window.addEventListener('mousemove', resetTimer);
    window.addEventListener('keydown', resetTimer);
    return () => {
      clearInterval(interval);
      window.removeEventListener('mousemove', resetTimer);
      window.removeEventListener('keydown', resetTimer);
    };
  }, [lastUserActivity, tickets, isAuthenticated]);

  // Simulate Incoming Tickets (Polling / Debug)
  useEffect(() => {
    if (!isAuthenticated) return;

    const interval = setInterval(async () => {
      // 30% chance to simulate a new ticket every 30 seconds
      if (Math.random() > 0.7) {
        try {
          const newTicket = await liveChatApi.simulateIncomingTicket();
          setTickets(prev => [newTicket, ...prev]);
          setToastMessage(`New ticket assigned: ${newTicket.id}`);
          setTimeout(() => setToastMessage(null), 3000);
        } catch (e) {
          console.error("Failed to poll new tickets");
        }
      }
    }, 30000);
    return () => clearInterval(interval);
  }, [isAuthenticated]);

  // Background Messages
  useEffect(() => {
    if (!isAuthenticated) return;

    const interval = setInterval(() => {
      const backgroundTickets = tickets.filter(t => t.status === TicketStatus.ACTIVE && t.id !== activeChatId && t.messages );
      if (backgroundTickets.length > 0) {
        const randomTicket = backgroundTickets[Math.floor(Math.random() * backgroundTickets.length)];
        const backgroundMsg: Message = {
           id: `bg-msg-${Date.now()}`,
           sender: SenderType.VENDOR,
           text: "Hello? Still waiting for a reply.",
           timestamp: new Date()
        };
        // Update local state to show message arrived
        setTickets(prev => prev.map(t => 
           t.id === randomTicket.id 
             ? { ...t, messages: [...(t.messages || []), backgroundMsg], unreadCount: (t.unreadCount || 0) + 1, lastActivityAt: new Date() }
             : t
        ));
      }
    }, 10000); 
    return () => clearInterval(interval);
  }, [tickets, activeChatId, isAuthenticated]);

  const activeTicket = tickets.find(t => t.id === activeChatId);

  const handleTicketSelect = useCallback((id: string) => {
    const selectedTicket = tickets.find(t => t.id === id);
    if (!selectedTicket) return;

    const activeCount = tickets.filter(t => t.status === TicketStatus.ACTIVE).length;
    
    if (selectedTicket.status === TicketStatus.QUEUED) {
      if (activeCount >= MAX_ACTIVE_CHATS) {
        setToastMessage("Maximum active chats (3) reached. Close one to open another.");
        setTimeout(() => setToastMessage(null), 3000);
        return;
      }
      setTickets(prev => prev.map(t => 
        t.id === id ? { ...t, status: TicketStatus.ACTIVE, unreadCount: 0, timerStartedAt: new Date() } : t
      ));
    } else {
       setTickets(prev => prev.map(t => t.id === id ? { ...t, unreadCount: 0 } : t));
    }

    setActiveChatId(id);
    setIsChatDocked(false);
    setCurrentView('dashboard');
  }, [tickets]);

  const handleSendMessage = async (text: string) => {
    if (!activeChatId) return;
    
    try {
      const newMsg = await liveChatApi.sendMessage(activeChatId, text);

      setTickets(prev => prev.map(t => 
        t.id === activeChatId 
          ? { ...t, messages: [...(t.messages || []), newMsg], lastActivityAt: new Date() } 
          : t
      ));

      // Simulate vendor reply (This would normally come via WebSocket)
      setTimeout(() => {
        setTickets(currentTickets => {
          const ticket = currentTickets.find(t => t.id === activeChatId);
          if (!ticket) return currentTickets;

          const msgCount = (ticket.messages?.length || 0) + 1; 
          const hasImage = msgCount % 2 === 0; 
          const mockImages = hasImage ? [`https://picsum.photos/seed/${Date.now()}/400/300`] : undefined;
          const msgText = hasImage ? "Please check this screenshot for reference." : "Okay, I understand. Proceeding.";

          const vendorMsg: Message = {
            id: `msg-v-${Date.now()}`,
            sender: SenderType.VENDOR,
            text: msgText,
            timestamp: new Date(),
            images: mockImages
          };
          
          return currentTickets.map(t => 
            t.id === activeChatId
              ? { ...t, messages: [...(t.messages || []), vendorMsg], lastActivityAt: new Date(), unreadCount: activeChatId !== t.id ? (t.unreadCount || 0) + 1 : 0 }
              : t
          );
        });
      }, 5000); 
    } catch (e) {
      setToastMessage("Failed to send message. Please retry.");
      setTimeout(() => setToastMessage(null), 3000);
    }
  };

  const handleEndChat = async (data: { type: 'RESOLVED' | 'ESCALATED'; issue: string; reason: string; escalatedTo?: string }) => {
    if (!activeChatId) return;
    
    const newStatus = data.type === 'RESOLVED' ? TicketStatus.RESOLVED : TicketStatus.ESCALATED;
    
    try {
      // 1. Call API
      await liveChatApi.closeTicket(activeChatId, {
        status: newStatus,
        issue: data.issue,
        reason: data.reason,
        escalatedTo: data.escalatedTo
      });
      
      // 2. Update Local State and Calculate Next Ticket
      setTickets(prevTickets => {
        const updatedTickets = prevTickets.map(t => 
          t.id === activeChatId 
            ? { ...t, status: newStatus, issueType: data.issue } 
            : t
        );
        
        // Auto-switch Logic: Find next ACTIVE, else next QUEUED
        const remainingActive = updatedTickets.find(t => t.status === TicketStatus.ACTIVE && t.id !== activeChatId);
        
        // Update active ID immediately based on current state calculation
        if (remainingActive) {
          setActiveChatId(remainingActive.id);
        } else {
          setActiveChatId(null);
        }

        return updatedTickets;
      });
      
      setToastMessage(`Ticket Closed Successfully`);
      setTimeout(() => setToastMessage(null), 3000);
      setIsEndModalOpen(false);

    } catch (e) {
      setToastMessage("Failed to close ticket. Please retry.");
      setTimeout(() => setToastMessage(null), 3000);
    }
  };

  // Derived Counts
  const openCount = tickets.filter(t => t.status === TicketStatus.ACTIVE).length;
  const closedCount = tickets.filter(t => [TicketStatus.RESOLVED, TicketStatus.ESCALATED, TicketStatus.CANCELLED].includes(t.status)).length;
  const totalUnread = tickets.reduce((acc, t) => acc + (t.unreadCount || 0), 0);

  // --- RENDER LOGIC ---

  if (isAppMinimized) {
    return (
      <div className="fixed bottom-6 right-6 z-50 animate-in fade-in zoom-in duration-300">
         <button 
           onClick={() => setIsAppMinimized(false)}
           className="bg-blue-600 hover:bg-blue-700 text-white p-4 rounded-full shadow-2xl flex items-center justify-center relative transition-transform hover:scale-105"
         >
            <MessageCircle size={32} />
            {totalUnread > 0 && (
              <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs font-bold w-6 h-6 flex items-center justify-center rounded-full border-2 border-white animate-pulse">
                {totalUnread}
              </span>
            )}
         </button>
      </div>
    );
  }

  const renderMainContent = () => {
    if (currentView === 'profile') {
      return <ProfileView agent={agent} onBack={() => setCurrentView('dashboard')} />;
    }
    
    if (currentView === 'history') {
      return <HistoryView tickets={tickets} onBack={() => setCurrentView('dashboard')} />;
    }

    // "Background" View (When chat is docked or no ticket selected)
    const renderBackground = () => (
       <div className="flex-1 flex flex-col items-center justify-center bg-white">
          {/* Admin Background Simulation */}
          <div className="w-full h-full p-8 flex flex-col">
             <div className="flex justify-between items-center mb-8 pb-4 border-b border-slate-100">
                <h2 className="text-xl font-bold text-slate-800">Admin Dashboard</h2>
                <div className="flex gap-2">
                   <div className="w-8 h-8 bg-slate-100 rounded-full"></div>
                   <div className="w-8 h-8 bg-slate-100 rounded-full"></div>
                </div>
             </div>
             {/* Simulated Admin Content */}
             <div className="grid grid-cols-3 gap-6 mb-8">
                <div className="h-32 bg-slate-50 border border-slate-100 rounded-lg"></div>
                <div className="h-32 bg-slate-50 border border-slate-100 rounded-lg"></div>
                <div className="h-32 bg-slate-50 border border-slate-100 rounded-lg"></div>
             </div>
             <div className="flex-1 bg-slate-50 border border-slate-100 rounded-lg flex items-center justify-center">
                 <div className="text-center text-slate-400">
                    <LayoutGrid size={48} className="mx-auto mb-4 opacity-20" />
                    <p className="text-sm font-medium">Select a ticket to overlay chat</p>
                 </div>
             </div>
          </div>
       </div>
    );

    // Dashboard View
    return (
      <div className="flex-1 flex overflow-hidden relative">
        <Sidebar 
          tickets={tickets} 
          activeChatId={activeChatId} 
          onSelectTicket={handleTicketSelect}
          isMinimized={false} 
        />
        
        <main className="flex-1 flex flex-col relative bg-slate-50/50">
          {!activeTicket ? (
             renderBackground()
          ) : (
             isChatDocked ? (
               renderBackground()
             ) : (
                <ChatPanel 
                  ticket={activeTicket}
                  onSendMessage={handleSendMessage}
                  onEndChat={() => setIsEndModalOpen(true)}
                  onDockChat={() => setIsChatDocked(true)}
                  onMinimize={() => {}} 
                />
             )
          )}
        </main>

        {/* Docked/Floating Chat Widget */}
        {activeTicket && isChatDocked && (
          <div className="absolute bottom-4 right-6 w-[400px] h-[500px] bg-white rounded-xl shadow-2xl border border-slate-200 flex flex-col z-40 animate-in slide-in-from-bottom-10 duration-300 overflow-hidden">
             {/* Mini Header */}
             <div 
               className="bg-slate-900 text-white px-4 py-3 flex justify-between items-center cursor-pointer"
               onClick={() => setIsChatDocked(false)}
             >
                <div className="flex items-center gap-2">
                   <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                   <span className="font-bold text-sm truncate w-48">{activeTicket.vendorName}</span>
                </div>
                <button className="text-slate-300 hover:text-white" title="Expand" onClick={(e) => { e.stopPropagation(); setIsChatDocked(false); }} >
                   <Maximize2 size={16} />
                </button>
             </div>
             
             {/* Mini Chat Panel */}
             <div className="flex-1 relative flex flex-col">
                <ChatPanel 
                   ticket={activeTicket} 
                   onSendMessage={handleSendMessage} 
                   onEndChat={() => setIsEndModalOpen(true)}
                   onDockChat={() => {}} // Already docked
                   onMinimize={() => {}}
                />
             </div>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="h-screen flex flex-col bg-slate-50 font-sans">
      <Header 
        agent={agent} 
        openCount={openCount} 
        closedCount={closedCount} 
        onLogout={handleLogout}
        onNavigate={(view) => {
          setCurrentView(view);
          setIsChatDocked(false);
        }}
        onAppMinimize={() => setIsAppMinimized(true)}
        onDockChat={() => setIsChatDocked(true)}
        showDockButton={!!activeTicket && !isChatDocked}
      />

      {renderMainContent()}

      {activeTicket && (
        <EndChatModal 
          isOpen={isEndModalOpen} 
          onClose={() => setIsEndModalOpen(false)} 
          onSubmit={handleEndChat}
          ticket={activeTicket}
        />
      )}

      {toastMessage && (
        <div className="fixed bottom-6 left-6 bg-slate-800 text-white px-4 py-3 rounded-lg shadow-xl flex items-center gap-3 animate-bounce z-50">
          <div className="w-2 h-2 bg-green-400 rounded-full"></div>
          <span className="text-sm font-medium">{toastMessage}</span>
        </div>
      )}
    </div>
  );
};

export default AdminLiveChat