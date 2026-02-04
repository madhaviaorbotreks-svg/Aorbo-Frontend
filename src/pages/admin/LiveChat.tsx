import React, { useState, useEffect, useCallback } from 'react';
import Header from './LiveChat/Header';
import Sidebar from './LiveChat/Sidebar';
import ChatPanel from './LiveChat/ChatPanel';
import EndChatModal from './LiveChat/EndChatModal';
import ProfileView from './LiveChat/ProfileView';
import HistoryView from './LiveChat/HistoryView';
import { Ticket, TicketStatus, Message, SenderType, AgentProfile } from './../../Type/LiveChatTypes';
import { MOCK_AGENT, MAX_ACTIVE_CHATS } from './LiveChat/constants';
import { liveChatApi } from '../../lib/liveChatApi';
import { liveService } from '../../lib/liveService';
import { MessageCircle, Maximize2, LayoutGrid } from 'lucide-react';
import { useAuth } from "../../contexts/AuthContext";
import { socketService } from '../../lib/socketService';

type ViewState = 'dashboard' | 'profile' | 'history';

const AdminLiveChat: React.FC = ({role}:any) => {
  const auth: any = useAuth();
  const { user, logout } = auth;
  const [agent, setAgent] = useState<AgentProfile>(MOCK_AGENT);
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [activeChatId, setActiveChatId] = useState<string | null>(null);
  const [isEndModalOpen, setIsEndModalOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [currentView, setCurrentView] = useState<ViewState>('dashboard');
  const [isSocketConnected, setIsSocketConnected] = useState(false);
  
  // UI States
  const [isAppMinimized, setIsAppMinimized] = useState(false);
  const [isChatDocked, setIsChatDocked] = useState(false);

  // Get active ticket
  const activeTicket = tickets.find(t => t.id === activeChatId);

  // Fetch initial data on mount
  useEffect(() => {
    fetchInitialData();
    // Initialize socket connection
    const token = localStorage.getItem("aorboToken");
    if (token) {
      console.log('Connecting socket with token');
      socketService.connect(token);
    }

    socketService.on('connect', () => {
      console.log('Socket connected');
      setIsSocketConnected(true);
      // Re-join room if we have an active chat
      if (activeChatId) {
        socketService.joinRoom(activeChatId);
      }
    });
    
    socketService.on('disconnect', () => {
      console.log('Socket disconnected');
      setIsSocketConnected(false);
    });
    
    socketService.on('connect_error', (error) => {
      console.error('Socket connection error:', error);
      setIsSocketConnected(false);
    });
    
    // Cleanup on unmount
    return () => {
      socketService.disconnect();
    };
  }, []);

  // Socket message handler - FIXED
  useEffect(() => {
    const handleNewMessage = (data: any) => {
      console.log('Received new_message event:', data);
      if (data.chat_id) {
        const chatId = data.chat_id.toString();
        
        setTickets(prevTickets => {
          return prevTickets.map(ticket => {
            if (ticket.id === chatId) {
              const messageText = data.message?.message || data.message || '';
              const newMessage: Message = {
                id: `msg-${Date.now()}`,
                sender: data.sender_type === 'admin' ? SenderType.AGENT : SenderType.VENDOR,
                text: messageText,
                timestamp: new Date(),
                images: data.attachments || []
              };
              console.log('Adding new message to chat:', chatId, newMessage);
              return {
                ...ticket,
                messages: [...(ticket.messages || []), newMessage],
                lastActivityAt: new Date(),
                unreadCount: activeChatId !== ticket.id ? (ticket.unreadCount || 0) + 1 : 0
              };
            }
            return ticket;
          });
        });
      }
    };
    
    socketService.on('new_message', handleNewMessage);
    
    return () => {
      socketService.off('new_message', handleNewMessage);
    };
  }, [activeChatId]);

  // Add this effect to track socket messages for debugging
  useEffect(() => {
    const debugHandler = (data: any) => {
      console.log('Socket event received:', data);
    };
    socketService.on('user_joined', debugHandler);
    socketService.on('user_left', debugHandler);
    socketService.on('typing', debugHandler);
    return () => {
      socketService.off('user_joined', debugHandler);
      socketService.off('user_left', debugHandler);
      socketService.off('typing', debugHandler);
    };
  }, []);

  const fetchInitialData = async () => {
    try {
      const [fetchedProfile, fetchedTickets] = await Promise.all([
        liveChatApi.getAgentProfile(),
        liveChatApi.getTickets()
      ]);
      setAgent(fetchedProfile);
    } catch (error) {
      console.error("Failed to load initial data", error);
      setToastMessage("Error connecting to server. Please refresh.");
      setTimeout(() => setToastMessage(null), 3000);
    }
  };

  useEffect(() => {
    fetchTicketList();
  }, []);

  const fetchTicketList = async () => {
    try {
      const response = await liveService.ticketList({}, user?.id);
      if (!response?.success) {
        setTickets([]);
        return;
      }
      const normalizedTickets: Ticket[] = response.tickets.map((t: any) => ({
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

  const handleSendMessage = async (text: string) => {
    if (!activeChatId || !user || !activeTicket) return;
    
    try {
      // Send via socket
      const success = socketService.sendMessage({
        sender_id: user.id,
        receiver_id: activeTicket?.vendorId,
        sender_type: role || 'admin',
        message: text,
        message_type: 'text'
        // chat_id: activeChatId
      });
      
      console.log('Socket send result:', success);
      if (success) {
        // Also save to database via API
        await liveChatApi.sendMessage(activeChatId, text);
        
        // Update local state immediately for better UX
        const newMsg: Message = {
          id: `msg-${Date.now()}`,
          sender: SenderType.AGENT,
          text: text,
          timestamp: new Date()
        };
        
        setTickets(prev => prev.map(t => 
          t.id === activeChatId 
            ? { ...t, messages: [...(t.messages || []), newMsg], lastActivityAt: new Date() } 
            : t
        ));
      } else {
        console.log('Socket not connected, using API fallback');
        // Fallback to API only
        const newMsg = await liveChatApi.sendMessage(activeChatId, text);
        setTickets(prev => prev.map(t => 
          t.id === activeChatId 
            ? { ...t, messages: [...(t.messages || []), newMsg], lastActivityAt: new Date() } 
            : t
        ));
      }
    } catch (e) {
      console.error('Error sending message:', e);
      setToastMessage("Failed to send message. Please retry.");
      setTimeout(() => setToastMessage(null), 3000);
    }
  };

  // When a ticket is selected, join its socket room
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
    
    // Join socket room for this chat
    socketService.joinRoom(id);
    
    setIsChatDocked(false);
    setCurrentView('dashboard');
  }, [tickets]);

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
      
      // 2. Leave socket room
      socketService.leaveRoom(activeChatId);
      
      // 3. Update Local State and Calculate Next Ticket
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
          // Join socket room for the new active chat
          socketService.joinRoom(remainingActive.id);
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
        agent={user} 
        openCount={openCount} 
        closedCount={closedCount} 
        onLogout={logout}
        onNavigate={(view: ViewState) => {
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

export default AdminLiveChat;