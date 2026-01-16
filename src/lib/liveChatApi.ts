import { INITIAL_TICKETS, MOCK_AGENT } from '../pages/admin/LiveChat/constants';
import { Ticket, AgentProfile, Message, TicketStatus, SenderType, LoginResponse } from '../Type/LiveChatTypes';

// --- CONFIGURATION ---
const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8000/api/v1';
const USE_MOCK_DATA = true; // CHANGED: Set to TRUE to fix "Failed to fetch" errors by default

// --- MOCK STATE (In-Memory Fallback) ---
let dbTickets: Ticket[] = [...INITIAL_TICKETS];
let dbAgent: AgentProfile = { ...MOCK_AGENT };

// Mock Auth State (To simulate locking without backend)
const authState = {
  failedAttempts: 0,
  lockedUntil: null as number | null,
  dailyLockCount: 0,
  lastLockReset: Date.now(),
  isPermanentlyLocked: false
};

const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

// --- HTTP CLIENT ---
async function http<T>(path: string, config: RequestInit = {}): Promise<T> {
  const request = new Request(`${API_BASE_URL}${path}`, {
    ...config,
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${localStorage.getItem('auth_token') || ''}`,
      ...config.headers,
    },
  });

  try {
    const response = await fetch(request);
    
    // Handle 401 Unauthorized globally
    if (response.status === 401 && !path.includes('/auth/login')) {
      console.warn('Unauthorized - redirecting to login');
      throw new Error('Unauthorized');
    }

    if (!response.ok) {
      const errorBody = await response.json().catch(() => ({ message: response.statusText }));
      throw new Error(errorBody.message || `API Error ${response.status}`);
    }

    if (response.status === 204) return {} as T;

    return await response.json();
  } catch (error: any) {
    console.error('HTTP Request Failed:', error);
    throw error;
  }
}

// --- API SERVICE ---
export const liveChatApi = {
  /**
   * POST /auth/login
   */
  login: async (agentId: string, password: string): Promise<LoginResponse> => {
    if (USE_MOCK_DATA) {
      await delay(1000); // Simulate network latency

      const now = Date.now();

      // 1. Check Daily Reset (Reset daily counters if day changed)
      const lastReset = new Date(authState.lastLockReset);
      const currentDate = new Date();
      if (currentDate.getDate() !== lastReset.getDate() || currentDate.getMonth() !== lastReset.getMonth()) {
         authState.dailyLockCount = 0;
         authState.lastLockReset = now;
      }

      // 2. Check Permanent Lock
      if (authState.isPermanentlyLocked) {
         throw new Error("Account permanently locked. Contact Admin.");
      }

      // 3. Check Temporary Lock
      if (authState.lockedUntil && authState.lockedUntil > now) {
         const remainingSeconds = Math.ceil((authState.lockedUntil - now) / 1000);
         throw new Error(`Account locked. Try again in ${remainingSeconds} seconds.`);
      } else if (authState.lockedUntil && authState.lockedUntil <= now) {
         authState.lockedUntil = null; // Lock expired
      }

      // 4. Verify Credentials
      // CHANGED: Simple credentials for ease of use
      if (agentId === 'admin' && password === 'admin') {
         // Success: Reset failures
         authState.failedAttempts = 0;
         authState.lockedUntil = null;
         
         return {
           token: `mock-jwt-token-${Date.now()}`,
           agent: dbAgent
         };
      } else {
         // Failure: Increment counters
         authState.failedAttempts++;

         if (authState.failedAttempts >= 3) {
            authState.dailyLockCount++;
            authState.failedAttempts = 0; // Reset for next cycle

            if (authState.dailyLockCount >= 3) {
               authState.isPermanentlyLocked = true;
               throw new Error("Security Alert: 3rd Lockout triggered today. Account Permanently Locked.");
            } else {
               authState.lockedUntil = now + (60 * 1000); // 1 Minute Lock
               throw new Error("Too many failed attempts. Account locked for 1 minute.");
            }
         }
         
         throw new Error(`Invalid Credentials. Attempts remaining: ${3 - authState.failedAttempts}`);
      }
    }

    return http<LoginResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ agentId, password })
    });
  },

  /**
   * GET /agent/profile
   */
  getAgentProfile: async (): Promise<AgentProfile> => {
    if (USE_MOCK_DATA) {
      await delay(500);
      return dbAgent;
    }
    return http<AgentProfile>('/agent/profile');
  },

  /**
   * GET /tickets
   */
  getTickets: async (): Promise<Ticket[]> => {
    if (USE_MOCK_DATA) {
      await delay(600);
      return [...dbTickets];
    }
    
    const tickets = await http<Ticket[]>('/tickets');
    return tickets.map(t => ({
      ...t,
      createdAt: new Date(t.createdAt),
      lastActivityAt: new Date(t.lastActivityAt),
      messages: t.messages.map(m => ({
        ...m,
        timestamp: new Date(m.timestamp)
      }))
    }));
  },

  /**
   * POST /tickets/:id/message
   */
  sendMessage: async (ticketId: string, text: string): Promise<Message> => {
    if (USE_MOCK_DATA) {
      await delay(300);
      const newMessage: Message = {
        id: `msg-${Date.now()}`,
        sender: SenderType.AGENT,
        text,
        timestamp: new Date()
      };
      
      dbTickets = dbTickets.map(t => 
        t.id === ticketId 
          ? { ...t, messages: [...t.messages, newMessage], lastActivityAt: new Date() } 
          : t
      );
      return newMessage;
    }

    const response = await http<Message>(`/tickets/${ticketId}/messages`, {
      method: 'POST',
      body: JSON.stringify({ text })
    });
    
    return { ...response, timestamp: new Date(response.timestamp) };
  },

  /**
   * PUT /tickets/:id/close
   */
  closeTicket: async (
    ticketId: string, 
    data: { status: TicketStatus; issue: string; reason: string; escalatedTo?: string }
  ): Promise<Ticket> => {
    if (USE_MOCK_DATA) {
      await delay(800);
      let updatedTicket: Ticket | undefined;
      
      dbTickets = dbTickets.map(t => {
        if (t.id === ticketId) {
          updatedTicket = {
            ...t,
            status: data.status,
            issueType: data.issue,
            lastActivityAt: new Date()
          };
          return updatedTicket;
        }
        return t;
      });
      
      if (!updatedTicket) throw new Error("Ticket not found");
      return updatedTicket;
    }

    const response = await http<Ticket>(`/tickets/${ticketId}/close`, {
      method: 'PUT',
      body: JSON.stringify(data)
    });

    return {
      ...response,
      createdAt: new Date(response.createdAt),
      lastActivityAt: new Date(response.lastActivityAt)
    };
  },

  /**
   * POST /debug/simulate-incoming
   */
  simulateIncomingTicket: async (): Promise<Ticket> => {
    if (USE_MOCK_DATA) {
      // No delay here, instantaneous simulation
      const newTicket: Ticket = {
        id: `TKT-${Math.floor(Math.random() * 10000)}`,
        vendorId: `V-${Math.floor(Math.random() * 1000)}`,
        vendorName: "New Vendor India",
        status: TicketStatus.QUEUED,
        unreadCount: 1,
        createdAt: new Date(),
        lastActivityAt: new Date(),
        messages: [{ id: `m-${Date.now()}`, sender: SenderType.VENDOR, text: "Namaste, requesting support.", timestamp: new Date() }]
      };
      dbTickets = [newTicket, ...dbTickets];
      return newTicket;
    }
    
    return http<Ticket>('/debug/simulate-incoming', { method: 'POST' });
  }
};