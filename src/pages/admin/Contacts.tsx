import { useState, useMemo, useEffect, useRef } from 'react';
import { MOCK_AGENTS, TRAVEL_ISSUES } from './data/mockData';
import { TicketTable } from './Contact/TicketTable';
import { AgentLogsPanel } from './Contact/AgentLogsPanel';
import { PerformanceTable } from './Contact/PerformanceTable';
import { Modal } from './Contact/Modal';
import { Badge } from './Contact/Badge';
import { groupTicketsByDay, formatDuration, downloadCSV, maskData } from './Contact/index';
import { TicketStatus, LogAction, Priority, AgentStatus, Tab, VendorTicket, UserTicket, Ticket, Agent } from '../../../types';
import { UI } from './Contact/UniversalStyles';
import { Download, Lock, ShieldCheck } from 'lucide-react';
import { apiUnifiedSupport } from '../../lib/unifiedSupport';
import AdminChatPannel from './AdminChatPannel';

/**
 * Headless Business Logic Hook
 * Manages the "World State" of the support dashboard independently from the UI.
 */
function useSupportSystem(initialAgents: Agent[]) {
  const [agents, setAgents] = useState(initialAgents);
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const lastBatchRef = useRef<number>(0);

  useEffect(() => {
    const tick = setInterval(() => {
      const now = new Date();
      const timestamp = now.getTime();
      const currentHour = now.getHours();

      // Update Agent Connectivity based on Shift Schedules
      setAgents(prev => prev.map(agent => {
        const isDayShift = agent.shift === 'morning' && currentHour >= 10 && currentHour < 19;
        const isNightShift = agent.shift === 'night' && (currentHour >= 21 || currentHour < 6);
        const shouldBeActive = isDayShift || isNightShift;
        const targetStatus = shouldBeActive ? AgentStatus.Active : AgentStatus.Offline;

        if (agent.status !== targetStatus && agent.status !== AgentStatus.Suspended) {
          return {
            ...agent,
            status: targetStatus,
            last_activity_ts: timestamp,
            logs: [{
              log_id: `SYS-${timestamp}`,
              agent_id: agent.agent_id,
              action: targetStatus === AgentStatus.Active ? LogAction.Login : LogAction.Logout,
              timestamp: now.toISOString(),
              reason: `Automated ${targetStatus} via Shift Schedule`
            }, ...agent.logs].slice(0, 50)
          };
        }
        return agent;
      }));

      // Simulate Ticket Flow & Triage
      setTickets(prev => {
        const activeAgents = agents.filter(a => a.status === AgentStatus.Active);
        let incoming: Ticket[] = [];

        // Spawn a new ticket batch every 15 seconds if agents are online
        if (activeAgents.length > 0 && timestamp - lastBatchRef.current > 15000) {
          lastBatchRef.current = timestamp;
          incoming = [generateSimulatedTicket(activeAgents, now)];
        }

        return [...incoming, ...prev.map(t => {
          if (t.close_time) return t; // Already processed

          const nextSec = (t.duration_sec || 0) + 5;
          const progressRoll = Math.random();

          // Simple State Machine for ticket transitions
          if (t.status === TicketStatus.Open && progressRoll > 0.85) {
            return { ...t, status: TicketStatus.InProgress, commentary: 'Agent engaged in triage', duration_sec: nextSec };
          }
          if (t.status === TicketStatus.InProgress && progressRoll > 0.95) {
            return { ...t, status: TicketStatus.Resolved, close_time: now.toLocaleTimeString(), commentary: 'System resolution confirmed', duration_sec: nextSec };
          }

          return { ...t, duration_sec: nextSec };
        })].slice(0, 1500); // Buffer limit
      });
    }, 5000);

    return () => clearInterval(tick);
  }, [agents]);

  return { agents, tickets };
}

function generateSimulatedTicket(activeAgents: Agent[], now: Date): Ticket {
  const agent = activeAgents[Math.floor(Math.random() * activeAgents.length)];
  const isVendor = agent.type === 'vendor';
  const issueSet = TRAVEL_ISSUES[isVendor ? 'vendor' : 'user'];
  const issue = issueSet[Math.floor(Math.random() * issueSet.length)];

  const base = {
    ticket_id: `TCK-${Math.floor(Math.random() * 90000) + 10000}`,
    created_at: now.toISOString(),
    assigned_agent_id: agent.agent_id,
    assigned_agent_name: agent.agent_name,
    open_time: now.toLocaleTimeString(),
    status: TicketStatus.Open,
    priority: Math.random() > 0.8 ? Priority.High : Priority.Medium,
    issue_title: issue.title,
    issue_description: issue.reason,
    commentary: 'Awaiting first response',
    image_attached: Math.random() > 0.6,
    duration_sec: 0
  };

  return isVendor ? {
    ...base, type: 'vendor', vendor_name: 'Alpine Logistics Group', vendor_id: 'V-L99', vendor_email: 'ops@alpine-logistics.in', vendor_phone: '+91 99000 12345'
  } as VendorTicket : {
    ...base, type: 'user', user_name: 'Ananya Sharma', user_id: 'C-782', user_email: 'ananya.s@gmail.com', user_phone: '+91 88776 55443', category: 'Emergency', trek_id: 'TRK-901', trek_status: 'Ongoing'
  } as UserTicket;
}
export const mapApiToTicket = (apiData: any[], type: 'customer' | 'vendor'): Ticket[] => {
  return apiData.map(item => ({
    id: item.id,
    ticket_id: item.ticket_id,
    status: item.status,
    priority: item.priority,
    created_at: item.created_at,
    updated_at: item.updated_at || item.created_at,
    assigned_agent_id: item.assigned_to?.toString() || '',
    assigned_agent_name: item.assignedUser?.name || 'Unassigned',
    issue_title: item.description || item.reason || 'No description',
    issue_type: item.issue_type,
    issue_category: item.issue_category,
    disputed_amount: item.disputed_amount,
    sla: item.sla,
    duration_sec: 0, 
    ...(type === 'customer' && {
      user_name: item.name,
      user_phone: item.phone_number,
      user_email: item.email,
      user_id: item.customer_id?.toString() || '',
      category: item.issue_category
    }),
    ...(type === 'vendor' && {
      vendor_name: item.name,
      vendor_phone: item.phone_number,
      vendor_email: item.email,
      vendor_id: item.vendor_id?.toString() || ''
    })
  }));
};
const AdminContacts = () => {
  const [customerData, setCustomerData] = useState({ tickets: [], stats: [] });
  const [vendorData, setVendorData] = useState({ tickets: [], stats: [] });
  const [agentData, setAgentData] = useState({ 
  tickets: [], 
  vendorAgents: [] as any[], 
  customerAgents: [] as any[] 
});
  const [chatTicket, setChatTicket] = useState<any | null>(null);
  const [activeTab, setActiveTab] = useState<Tab>('vendor');
  const [loading, setLoading] = useState(true);
  const [viewingAgentId, setViewingAgentId] = useState<string | null>(null);
  const [revealPII, setRevealPII] = useState(false);
  const [loadedTabs, setLoadedTabs] = useState<Set<Tab>>(new Set());

  const fetchTabData = async (tab: Tab) => {
    setLoading(true);
    try {
      const typeMap: Record<Tab, string> = {
        'user': 'customer',    
        'vendor': 'vendor',      
        'agent': 'logs'        
      };

      const params = { type: typeMap[tab] };
      const res = await apiUnifiedSupport.unifiedSupportList(params);
      switch (tab) {
        case 'user':  
          setCustomerData({
            tickets: mapApiToTicket(res.feed?.rows || [], 'customer'),
            stats: res.customer_care || []
          });
          break;
        case 'vendor':
          setVendorData({
            tickets: mapApiToTicket(res.feed?.rows || [], 'vendor'),
            stats: res.vendor_ops || []
          });
          break;
        case 'agent':
          setAgentData({
            tickets: [],
            vendorAgents: res.vendor_support_registry || [],
            customerAgents: res.customer_support_registry || []
          });
          break;
      }
    } catch (error) {
      console.error('Tab load error:', error);
    } finally {
      setLoading(false);
    }
  };


  const handleTabChange = (tab: Tab) => {
    setActiveTab(tab);

    if (!loadedTabs.has(tab)) {
      fetchTabData(tab);
      setLoadedTabs(prev => new Set(prev).add(tab));
    }
  };

  useEffect(() => {
    handleTabChange(activeTab);
  }, []);

 const getCurrentData = () => {
  const data = (() => {
    switch (activeTab) {
      case 'user': return customerData;
      case 'vendor': return vendorData;
      case 'agent': return agentData;
      default: return vendorData;
    }
  })();

  return {
    tickets: data.tickets || [],
    stats: data.stats || [],
    vendorAgents: data.vendorAgents || [],
    customerAgents: data.customerAgents || []
  };
};

const currentData = getCurrentData();
const currentTickets = currentData.tickets;
const currentStats = currentData.stats; 


const agents = (currentStats || []).map((agent: any) => ({
  agent_id: agent?.agent_id || agent?.assigned_to?.toString() || '',
  name: agent?.agent_name || 'Unassigned',
  email: agent?.email || '',
  total_tickets: agent?.total_tickets || agent?.total_assigned || 0,
  resolved: agent?.resolved || 0,
  resolution_rate: agent?.resolution_rate || 0
}));


  const handleAuditAgent = (id: string) => {
    if (agents.some((a: any) => a.agent_id == id)) {
      setViewingAgentId(id);
    }
  };

  return (
    <div className={`min-h-screen bg-slate-50/80 flex flex-col ${UI.fontFamily} antialiased`}>

      {/* Navigation Sub-bar */}
      <nav className="bg-white border-b border-slate-200 px-10 flex gap-2">
        <TabButton active={activeTab === 'vendor'} label="Vendor Desk" onClick={() => handleTabChange('vendor')} count={vendorData.tickets.length} />
        <TabButton active={activeTab === 'user'} label="User Support" onClick={() => handleTabChange('user')} count={customerData.tickets.length} />
        <TabButton active={activeTab === 'agent'} label="Personnel Logs" onClick={() => handleTabChange('agent')}  />
      </nav>

      {/* Primary Context Area */}
      <main className="flex-1 p-10 max-w-[1700px] mx-auto w-full space-y-8">
        {activeTab === 'vendor' && (
          <>
            <TicketTable
              data={currentTickets}
              type="vendor"
              revealPII={revealPII}
              title="Merchant Support Feed"
              subtitle="Critical logistics & payment triage"
              setChatTicket={setChatTicket}
            />
            <PerformanceTable
              title="Vendor Ops Efficiency"
              data={currentStats}
              onViewAgent={handleAuditAgent}
            />
          </>
        )}

        {activeTab === 'user' && (
          <>
            <TicketTable
              data={currentTickets}
              type="user"
              revealPII={revealPII}
              title="Customer Assistance Stream"
              subtitle="Direct traveler & trekker support"
              setChatTicket={setChatTicket}
            />
            <PerformanceTable
              title="Customer Care Metrics"
              data={currentStats}
              onViewAgent={handleAuditAgent}
            />
          </>
        )}

        {activeTab === 'agent' && (
          <AgentLogsPanel vendorAgents={agentData.vendorAgents} customerAgents={agentData.customerAgents} onViewAgent={handleAuditAgent} />
        )}
      </main>

      {/* Centralized Audit Experience */}
      <AgentAuditModal
        agentId={viewingAgentId}
        agents={agents}
        tickets={currentTickets}
        revealPII={revealPII}
        onClose={() => setViewingAgentId(null)}
      />
      <AdminChatPannel data={chatTicket} onClose={() => setChatTicket(null)} />
    </div>
  );
}
export default AdminContacts;


/**
 * REFACTORED: Internal UI Components
 */

const QuickStat = ({ label, val, color }: any) => (
  <div className="text-right">
    <div className={UI.labelSmall}>{label}</div>
    <div className={`text-xl font-black ${color} tabular-nums tracking-tighter`}>{val}</div>
  </div>
);

const TabButton = ({ active, label, onClick }: any) => (
  <button
    onClick={onClick}
    className={`px-8 py-5 text-[10px] font-black uppercase tracking-widest relative transition-all duration-300 ${active ? 'text-slate-900 bg-slate-50/50' : 'text-slate-400 hover:text-slate-600'}`}
  >
    {label}
    {active && <span className="absolute bottom-0 left-0 w-full h-1 bg-indigo-600" />}
  </button>
);

/**
 * MODULARIZED: Audit View for deeper inspection of Agent activity
 */
const AgentAuditModal = ({ agentId, agents, tickets, revealPII, onClose }: any) => {
  const agent = agents.find((a: Agent) => a.agent_id == agentId);
  const agentTickets = useMemo(() =>
    tickets.filter((t: Ticket) => t.assigned_agent_id == agentId),
    [tickets, agentId]
  );
  const groupedData = useMemo(() => groupTicketsByDay(agentTickets), [agentTickets]);

  if (!agent) return null;
  const hasTickets = agentTickets.length > 0;

  return (
    <Modal
      isOpen={!!agentId}
      onClose={onClose}
      title={`Activity Audit — ${agent.name}`}
      maxWidth="max-w-[65vw]"
      actions={
        <div className="flex gap-3">
          <button disabled={!hasTickets} onClick={() => downloadCSV(agentTickets, `Audit_${agentId}.csv`)} className={`px-4 py-2 border rounded-lg text-[10px] font-black uppercase flex items-center gap-2 ${hasTickets ? "bg-white hover:bg-slate-50" : "bg-slate-100 text-slate-400 cursor-not-allowed"}`}><Download size={14} /> Full Export</button>
          <button onClick={onClose} className="px-6 py-2 bg-slate-900 text-white rounded-lg text-[10px] font-black uppercase shadow-lg shadow-slate-900/20">Exit Audit</button>
        </div>
      }
    >
      <div className="space-y-8">
        {!hasTickets ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="text-sm font-bold text-slate-700">
              No tickets assigned to this agent
            </div>
            <div className="text-xs text-slate-400 mt-2">
              Tickets will appear here once the agent starts handling cases.
            </div>
          </div>
        ) : (Object.entries(groupedData).map(([date, items]) => (
          <div key={date}>
            <div className="flex items-center gap-4 mb-4">
              <span className="h-px flex-1 bg-slate-100" />
              <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">{date}</h4>
              <span className="h-px flex-1 bg-slate-100" />
            </div>
            <div className="bg-white border border-slate-200 rounded-xl overflow-hidden overflow-x-auto">
              <table className="w-full text-left text-[11px] min-w-[1200px]">
                <thead className="bg-slate-50 border-b border-slate-100">
                  <tr>
                    <th className="p-4 uppercase text-[9px] font-black text-slate-400">ID</th>
                    <th className="p-4 uppercase text-[9px] font-black text-slate-400">Customer/Vendor</th>
                    <th className="p-4 uppercase text-[9px] font-black text-slate-400">Contact Point</th>
                    <th className="p-4 uppercase text-[9px] font-black text-slate-400">Incident Details</th>
                    <th className="p-4 uppercase text-[9px] font-black text-slate-400">Timing</th>
                    <th className="p-4 text-center uppercase text-[9px] font-black text-slate-400">Duration</th>
                    <th className="p-4 text-center uppercase text-[9px] font-black text-slate-400">State</th>
                    {/* <th className="p-4 uppercase text-[9px] font-black text-slate-400">Agent Commentary</th> */}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {(items as Ticket[]).map(t => (
                    <tr key={t.ticket_id} className="hover:bg-slate-50/50">
                      <td className="p-4 font-black text-slate-900">{t.ticket_id}</td>
                      <td className="p-4">
                        <div className="font-bold text-slate-800">{t.vendor_name || "NA"}</div>
                        <div className="text-[10px] text-blue-500 font-bold uppercase">{t.vendor_id || 0}</div>
                      </td>
                      <td className="p-4">
                        <div className="font-semibold text-slate-700">{t.vendor_phone || "NA"}</div>
                        <div className="text-slate-400 text-[10px] lowercase">{t.vendor_email || "NA"}</div>
                      </td>
                      <td className="p-4 max-w-[200px]">
                        <div className="font-bold text-slate-800 leading-tight">{t.issue_title}</div>
                        <div className="text-[10px] text-slate-400 mt-1 line-clamp-1">{t.issue_description}</div>
                      </td>
                      <td className="p-4 text-slate-600 font-bold">
                        <div>{t.created_at}</div>
                        <div className="text-slate-300">{t.close_time || '--'}</div>
                      </td>
                      <td className="p-4 text-center font-bold text-slate-500">{formatDuration(t.duration_sec || 0)}</td>
                      <td className="p-4 text-center"><Badge type="status" value={t.status} /></td>
                      {/* <td className="p-4 italic text-slate-500 max-w-[200px] leading-relaxed">"{t.commentary}"</td> */}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )))}
      </div>
    </Modal>
  );
};

function getPerformanceMatrix(agents: Agent[], tickets: Ticket[], type: string) {
  return agents.filter(a => a.type === type).map(a => {
    const assigned = tickets.filter(t => t.assigned_agent_id === a.agent_id);
    const resolved = assigned.filter(t => !!t.close_time);
    return {
      agent_id: a.agent_id,
      agent_name: a.agent_name,
      email: a.contact.email,
      phone: a.contact.phone,
      assigns: assigned.length,
      resolved: resolved.length,
      escalated: assigned.filter(t => t.status === TicketStatus.Escalated).length,
      avgDuration: formatDuration(0),
      resolutionRate: assigned.length ? Math.round((resolved.length / assigned.length) * 100) : 0
    };
  });
}
