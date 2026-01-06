
import { User, Ticket, Role, Team, Priority, Status, IssueType, HistoryEventType, LiveChatAgent } from '../../../Type/SupportDashboardTypes';

export const USERS: User[] = [
  { id: 1, agentId: 'AG001', name: 'Anil Kumar', role: Role.Agent, team: Team.Technical, status: 'Available', expertise: ['Connectivity', 'Performance', 'File Upload'] },
  { id: 2, agentId: 'AG002', name: 'Priya Reddy', role: Role.TeamHead, team: Team.Technical, status: 'Available', expertise: ['Security', 'API', 'App Crash', 'Data Loss'] },
  { id: 3, agentId: 'AG003', name: 'Sanjay Rao', role: Role.Agent, team: Team.Technical, status: 'Available', expertise: ['API', 'Mobile App', 'UI Glitch'] },
  { id: 4, agentId: 'AG004', name: 'Lakshmi Devi', role: Role.Agent, team: Team.Accounts, status: 'Available', expertise: ['Booking', 'Invoice', 'Coupon Code'] },
  { id: 5, agentId: 'AG005', name: 'Rajesh Gupta', role: Role.TeamHead, team: Team.Accounts, status: 'Available', expertise: ['Refund', 'Payout Failed', 'Contract Dispute', 'Double Charge'] },
  { id: 6, agentId: 'AG006', name: 'Vijay Varma', role: Role.Agent, team: Team.Accounts, status: 'Available', expertise: ['Payment Issue', 'Account Verification', 'Account Locked'] },
  // New Technical Agents
  { id: 7, agentId: 'AG007', name: 'Kiran Varma', role: Role.Agent, team: Team.Technical, status: 'Available', expertise: ['Login Loop', 'Payment Gateway', 'Bug'] },
  { id: 8, agentId: 'AG008', name: 'Swathi Naidu', role: Role.Agent, team: Team.Technical, status: 'Available', expertise: ['API Rate Limit', 'Feature Request'] },
  { id: 9, agentId: 'AG009', name: 'Nikhil Gowda', role: Role.Agent, team: Team.Technical, status: 'Available', expertise: ['Search Filter', 'UI Glitch', 'Bug'] },
  { id: 10, agentId: 'AG010', name: 'Pooja Murthy', role: Role.Agent, team: Team.Technical, status: 'Available', expertise: ['Video Upload', 'Reporting API', 'Feature Request'] },
  // New Accounts Agents
  { id: 11, agentId: 'AG011', name: 'Anusha Reddy', role: Role.Agent, team: Team.Accounts, status: 'Available', expertise: ['Refund Status', 'Invoice Correction', 'Billing'] },
  { id: 12, agentId: 'AG012', name: 'Rahul Desai', role: Role.Agent, team: Team.Accounts, status: 'Available', expertise: ['Failed Payment', 'Account Deletion', 'Account Access'] },
  { id: 13, agentId: 'AG013', name: 'Divya Sri', role: Role.Agent, team: Team.Accounts, status: 'Available', expertise: ['Payout Method', 'Billing', 'Account Verification'] },
];

export const LIVE_CHAT_AGENTS: LiveChatAgent[] = [
    { id: 'LCA01', name: 'Ravi Kumar' },
    { id: 'LCA02', name: 'Priya Sharma' },
    { id: 'LCA03', name: 'Sanjay Verma' },
    { id: 'LCA04', name: 'Anjali Mehta' },
    { id: 'LCA05', name: 'Vikram Singh' },
];

const now = new Date();

// Helper to create past dates
const daysAgo = (days: number, hours = 0, minutes = 0) => new Date(now.getTime() - (days * 24 * 60 * 60 * 1000) - (hours * 60 * 60 * 1000) - (minutes * 60 * 1000));

// Helper to generate a history chain
const createHistory = (created: string, assigned: string, started: string | null, resolved: string | null, agentId: number, agentName: string) => {
    const history = [
        { id: 1, timestamp: created, type: HistoryEventType.CREATED, actorId: 0, details: 'Ticket created from Live Chat.' },
        { id: 2, timestamp: assigned, type: HistoryEventType.ASSIGNED, actorId: 0, details: `Assigned to ${agentName} by System (Auto).` }
    ];
    if (started) {
        history.push({ id: 3, timestamp: started, type: HistoryEventType.STARTED, actorId: agentId, details: `${agentName} started working on the ticket.` });
    }
    if (resolved) {
        history.push({ id: 4, timestamp: resolved, type: HistoryEventType.RESOLVED, actorId: agentId, details: `Resolved by ${agentName}.` });
    }
    return history;
};

export const SLA_HOURS: Record<Priority, number> = {
  [Priority.Critical]: 24,
  [Priority.High]: 24,
  [Priority.Medium]: 48,
  [Priority.Low]: 72,
};

// --- Initial Active Tickets (2 in queue, 1 open for key agents as requested) ---
const INITIAL_ACTIVE_TICKETS: Ticket[] = [
    // Anil Kumar (Active)
    { id: 'TKT-NEW-01', requester: { id: 'US901', name: 'John Doe', phone: '123', email: 'j@d.com', type: 'User' }, issueType: IssueType.Bug, category: 'App Crash', priority: Priority.High, status: Status.InProgress, assignedAgentId: 1, createdAt: daysAgo(0, 2).toISOString(), startedAt: daysAgo(0, 1).toISOString(), lastUpdatedAt: daysAgo(0,1).toISOString(), issueReason: 'App crash on login', comments: [], source: 'Live Chat', history: createHistory(daysAgo(0,2).toISOString(), daysAgo(0,2).toISOString(), daysAgo(0,1).toISOString(), null, 1, 'Anil Kumar') },
    { id: 'TKT-NEW-02', requester: { id: 'US902', name: 'Jane Doe', phone: '124', email: 'j@e.com', type: 'User' }, issueType: IssueType.TechnicalSupport, category: 'Connectivity', priority: Priority.Medium, status: Status.Assigned, assignedAgentId: 1, createdAt: daysAgo(0, 4).toISOString(), startedAt: null, lastUpdatedAt: daysAgo(0,4).toISOString(), issueReason: 'Slow connection', comments: [], source: 'Email', history: createHistory(daysAgo(0,4).toISOString(), daysAgo(0,4).toISOString(), null, null, 1, 'Anil Kumar') },
    { id: 'TKT-NEW-03', requester: { id: 'US903', name: 'Bob Smith', phone: '125', email: 'b@s.com', type: 'User' }, issueType: IssueType.FeatureRequest, category: 'UI', priority: Priority.Low, status: Status.Assigned, assignedAgentId: 1, createdAt: daysAgo(0, 5).toISOString(), startedAt: null, lastUpdatedAt: daysAgo(0,5).toISOString(), issueReason: 'Dark mode request', comments: [], source: 'Web Form', history: createHistory(daysAgo(0,5).toISOString(), daysAgo(0,5).toISOString(), null, null, 1, 'Anil Kumar') },

    // Sanjay Rao (Active)
    { id: 'TKT-NEW-04', requester: { id: 'US904', name: 'Alice Won', phone: '126', email: 'a@w.com', type: 'User' }, issueType: IssueType.TechnicalSupport, category: 'API', priority: Priority.Critical, status: Status.InProgress, assignedAgentId: 3, createdAt: daysAgo(1).toISOString(), startedAt: daysAgo(0, 4).toISOString(), lastUpdatedAt: daysAgo(0,4).toISOString(), issueReason: 'API 500 Error', comments: [], source: 'Email', history: createHistory(daysAgo(1).toISOString(), daysAgo(1).toISOString(), daysAgo(0,4).toISOString(), null, 3, 'Sanjay Rao') },
    { id: 'TKT-NEW-05', requester: { id: 'US905', name: 'Charlie B', phone: '127', email: 'c@b.com', type: 'User' }, issueType: IssueType.Bug, category: 'Mobile App', priority: Priority.High, status: Status.Assigned, assignedAgentId: 3, createdAt: daysAgo(2).toISOString(), startedAt: null, lastUpdatedAt: daysAgo(2).toISOString(), issueReason: 'Map not loading', comments: [], source: 'Web Form', history: createHistory(daysAgo(2).toISOString(), daysAgo(2).toISOString(), null, null, 3, 'Sanjay Rao') },
    { id: 'TKT-NEW-06', requester: { id: 'US906', name: 'David C', phone: '128', email: 'd@c.com', type: 'User' }, issueType: IssueType.TechnicalSupport, category: 'Glitch', priority: Priority.Medium, status: Status.Assigned, assignedAgentId: 3, createdAt: daysAgo(3).toISOString(), startedAt: null, lastUpdatedAt: daysAgo(3).toISOString(), issueReason: 'Screen flickering', comments: [], source: 'Live Chat', history: createHistory(daysAgo(3).toISOString(), daysAgo(3).toISOString(), null, null, 3, 'Sanjay Rao') },
];

// --- Historical Resolved Tickets (Rich history for timeline view) ---
const HISTORICAL_TICKETS: Ticket[] = [
    // Anil Kumar History
    { id: 'HIST-001', requester: { id: 'H001', name: 'User A', phone: '000', email: 'u@a.com', type: 'User' }, issueType: IssueType.Bug, category: 'Login', priority: Priority.High, status: Status.Resolved, assignedAgentId: 1, createdAt: daysAgo(10).toISOString(), startedAt: daysAgo(9).toISOString(), lastUpdatedAt: daysAgo(8).toISOString(), issueReason: 'Login failed', comments: [], source: 'Live Chat', history: createHistory(daysAgo(10).toISOString(), daysAgo(10).toISOString(), daysAgo(9).toISOString(), daysAgo(8).toISOString(), 1, 'Anil Kumar') },
    { id: 'HIST-002', requester: { id: 'H002', name: 'User B', phone: '001', email: 'u@b.com', type: 'User' }, issueType: IssueType.TechnicalSupport, category: 'Data', priority: Priority.Medium, status: Status.Resolved, assignedAgentId: 1, createdAt: daysAgo(12).toISOString(), startedAt: daysAgo(12, -2).toISOString(), lastUpdatedAt: daysAgo(11).toISOString(), issueReason: 'Data sync error', comments: [], source: 'Email', history: createHistory(daysAgo(12).toISOString(), daysAgo(12).toISOString(), daysAgo(12,-2).toISOString(), daysAgo(11).toISOString(), 1, 'Anil Kumar') },
    { id: 'HIST-003', requester: { id: 'H003', name: 'User C', phone: '002', email: 'u@c.com', type: 'User' }, issueType: IssueType.FeatureRequest, category: 'UI', priority: Priority.Low, status: Status.Resolved, assignedAgentId: 1, createdAt: daysAgo(15).toISOString(), startedAt: daysAgo(14).toISOString(), lastUpdatedAt: daysAgo(13).toISOString(), issueReason: 'Button color change', comments: [], source: 'Web Form', history: createHistory(daysAgo(15).toISOString(), daysAgo(15).toISOString(), daysAgo(14).toISOString(), daysAgo(13).toISOString(), 1, 'Anil Kumar') },
    
    // Sanjay Rao History
    { id: 'HIST-004', requester: { id: 'H004', name: 'User D', phone: '003', email: 'u@d.com', type: 'User' }, issueType: IssueType.Bug, category: 'Mobile', priority: Priority.Critical, status: Status.Resolved, assignedAgentId: 3, createdAt: daysAgo(8).toISOString(), startedAt: daysAgo(8, -1).toISOString(), lastUpdatedAt: daysAgo(7).toISOString(), issueReason: 'App freeze', comments: [], source: 'Live Chat', history: createHistory(daysAgo(8).toISOString(), daysAgo(8).toISOString(), daysAgo(8,-1).toISOString(), daysAgo(7).toISOString(), 3, 'Sanjay Rao') },
    { id: 'HIST-005', requester: { id: 'H005', name: 'User E', phone: '004', email: 'u@e.com', type: 'User' }, issueType: IssueType.TechnicalSupport, category: 'API', priority: Priority.High, status: Status.Resolved, assignedAgentId: 3, createdAt: daysAgo(14).toISOString(), startedAt: daysAgo(13).toISOString(), lastUpdatedAt: daysAgo(12).toISOString(), issueReason: 'API Timeout', comments: [], source: 'Email', history: createHistory(daysAgo(14).toISOString(), daysAgo(14).toISOString(), daysAgo(13).toISOString(), daysAgo(12).toISOString(), 3, 'Sanjay Rao') },
    
    // Priya Reddy (Team Head) History - Including escalation handling
    { id: 'HIST-006', requester: { id: 'H006', name: 'User F', phone: '005', email: 'u@f.com', type: 'User' }, issueType: IssueType.Bug, category: 'Security', priority: Priority.Critical, status: Status.Resolved, assignedAgentId: 2, createdAt: daysAgo(5).toISOString(), startedAt: daysAgo(4).toISOString(), lastUpdatedAt: daysAgo(3).toISOString(), issueReason: 'Security alert', comments: [], source: 'Email', history: [
        { id: 1, timestamp: daysAgo(5).toISOString(), type: HistoryEventType.CREATED, actorId: 0, details: 'Ticket created.' },
        { id: 2, timestamp: daysAgo(5, -1).toISOString(), type: HistoryEventType.ASSIGNED, actorId: 0, details: 'Assigned to Anil Kumar.' },
        { id: 3, timestamp: daysAgo(4, -5).toISOString(), type: HistoryEventType.ESCALATED, actorId: 1, details: 'Escalated by Anil Kumar. Reason: Security risk.' },
        { id: 4, timestamp: daysAgo(4, -4).toISOString(), type: HistoryEventType.ASSIGNED, actorId: 1, details: 'Reassigned from Anil Kumar to Priya Reddy (Manual).' },
        { id: 5, timestamp: daysAgo(4).toISOString(), type: HistoryEventType.STARTED, actorId: 2, details: 'Priya Reddy started work.' },
        { id: 6, timestamp: daysAgo(3).toISOString(), type: HistoryEventType.RESOLVED, actorId: 2, details: 'Resolved by Priya Reddy.' }
    ]},

    // Vijay Varma History
    { id: 'HIST-007', requester: { id: 'H007', name: 'User G', phone: '006', email: 'u@g.com', type: 'User' }, issueType: IssueType.Billing, category: 'Refund', priority: Priority.Medium, status: Status.Resolved, assignedAgentId: 6, createdAt: daysAgo(10).toISOString(), startedAt: daysAgo(9).toISOString(), lastUpdatedAt: daysAgo(9,-5).toISOString(), issueReason: 'Refund processing', comments: [], source: 'Web Form', history: createHistory(daysAgo(10).toISOString(), daysAgo(10).toISOString(), daysAgo(9).toISOString(), daysAgo(9,-5).toISOString(), 6, 'Vijay Varma') },
];

// Combine all sets
export const TICKETS: Ticket[] = [
    ...INITIAL_ACTIVE_TICKETS,
    ...HISTORICAL_TICKETS,
    // Keep some of the original example tickets for variety in other tabs
    {
        id: 'TKT-101',
        requester: { id: 'US101', name: 'Olivia Martinez', phone: '111-222-3333', email: 'olivia.m@example.com', type: 'User' },
        issueType: IssueType.Bug, category: 'App Crash', priority: Priority.Critical, status: Status.Assigned,
        assignedAgentId: 2, createdAt: daysAgo(0, 1).toISOString(), startedAt: null,
        lastUpdatedAt: daysAgo(0, 0, 30).toISOString(),
        issueReason: 'App crashes on launch after the latest update on Android.',
        comments: [], source: 'Email', history: [
          { id: 1, timestamp: daysAgo(0, 1).toISOString(), type: HistoryEventType.CREATED, actorId: 0, details: 'Ticket created.'},
          { id: 2, timestamp: daysAgo(0, 0, 30).toISOString(), type: HistoryEventType.ESCALATED, actorId: 1, details: 'Reason: Critical bug affecting multiple users, needs immediate attention.' },
          { id: 3, timestamp: daysAgo(0, 0, 29).toISOString(), type: HistoryEventType.ASSIGNED, actorId: 1, details: 'Ticket reassigned to Priya Reddy.' },
        ],
    },
    {
        id: 'TCK009',
        requester: { id: 'US015', name: 'Meera Mehta', phone: '8335888449', email: 'rhea.patel@gmail.com', type: 'User' },
        issueType: IssueType.Billing, category: 'Refund', priority: Priority.Medium, status: Status.Resolved,
        assignedAgentId: 4, createdAt: new Date('2025-11-07T20:39:00Z').toISOString(),
        startedAt: daysAgo(0, 17).toISOString(),
        lastUpdatedAt: daysAgo(0, 2).toISOString(),
        issueReason: 'User reported payment delay after successful transaction.',
        comments: [
           { id: 1, author: 'Meera Mehta', timestamp: daysAgo(0, 18).toISOString(), text: 'Can someone check this for me?' },
           { id: 2, author: 'Lakshmi Devi', timestamp: daysAgo(0, 2).toISOString(), text: 'Looking into this for you Meera.' }
        ],
        source: 'Live Chat', history: [ 
            { id: 1, timestamp: daysAgo(0, 18).toISOString(), type: HistoryEventType.CREATED, actorId: 0, details: 'Ticket created from Live Chat.' },
            { id: 2, timestamp: daysAgo(0, 2).toISOString(), type: HistoryEventType.RESOLVED, actorId: 4, details: 'Resolved.' }
        ],
        trekDetails: { id: 'TRK-1285', name: 'Everest Base Camp', status: 'Completed' }, initialLiveChatAgent: LIVE_CHAT_AGENTS[1],
        proofImageUrl: 'https://storage.googleapis.com/aistudio-hosting/generative-ai/assets/dashboard/proof_2.png',
    }
];
