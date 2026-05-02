import { AgentProfile, Message, SenderType, Ticket, TicketStatus} from '../../../Type/LiveChatTypes';

// System Rules
export const MAX_ACTIVE_CHATS = 3;
export const MAX_QUEUE_VISIBLE = 7;
export const MAX_CLOSED_VISIBLE = 5;
export const TIMEOUT_INACTIVITY_LOGOUT = 10 * 60 * 1000; // 10 mins
export const TIMEOUT_VENDOR_INACTIVITY = 5 * 60 * 1000; // 5 mins
export const TIMEOUT_AGENT_REPLY_WARNING = 45 * 1000; // 45 seconds
export const TIMEOUT_CHAT_DURATION_LIMIT = 4 * 60 * 1000; // 4 mins

export const QUICK_REPLIES = [
  "Namaste! How can I assist you today?",
  "Could you please share your booking ID?",
  "I am checking your issue, please wait a moment.",
  "Your trek captain has been assigned. Please check your dashboard.",
  "Your payment has been processed successfully.",
  "Your KYC documents are under review. We will update you within 24 hours.",
  "Please re-upload your documents with clear visibility.",
  "Your payout has been initiated and will reflect in 2-3 business days.",
  "Your trek has been approved and is now live on the platform.",
  "Please contact us again if you face any further issues. Thank you!"
];

export const MOCK_AGENT: AgentProfile = {
  id: "EMP-4022",
  name: "Aditi Rao",
  avatar: "https://picsum.photos/id/65/100/100",
  shift: "Morning",
  totalAssigns: 42
};

export const ISSUE_TYPES = [
  "Payment Failure (UPI/Netbanking)",
  "GST Invoice Mismatch",
  "Delivery Delay (Logistics)",
  "Portal Login Issue",
  "Technical Bug"
];

// Mock Initial Tickets
export const INITIAL_TICKETS: Ticket[] = [
  {
    id: "TKT-2001",
    vendorId: "V-BLR-092",
    vendorName: "Reliance Retail",
    status: TicketStatus.ACTIVE,
    unreadCount: 1,
    createdAt: new Date(Date.now() - 1000 * 60 * 2),
    lastActivityAt: new Date(),
    timerStartedAt: new Date(),
    messages: [
      { id: 'm1', sender: SenderType.VENDOR, text: "My GST credit is not reflecting in the dashboard.", timestamp: new Date(Date.now() - 1000 * 60 * 2) }
    ]
  },
  {
    id: "TKT-2002",
    vendorId: "V-MUM-331",
    vendorName: "Tata Consumer Products",
    status: TicketStatus.QUEUED,
    unreadCount: 2,
    createdAt: new Date(Date.now() - 1000 * 60 * 5),
    lastActivityAt: new Date(),
    messages: [
      { id: 'm2', sender: SenderType.VENDOR, text: "Urgent: Batch #9922 stuck at customs.", timestamp: new Date(Date.now() - 1000 * 60 * 5) },
      { id: 'm3', sender: SenderType.VENDOR, text: "Any update madam?", timestamp: new Date(Date.now() - 1000 * 60 * 1) }
    ]
  },
  {
    id: "TKT-2003",
    vendorId: "V-DEL-112",
    vendorName: "Flipkart Wholesale",
    status: TicketStatus.RESOLVED,
    unreadCount: 0,
    issueType: "Delivery Delay (Logistics)",
    createdAt: new Date(Date.now() - 1000 * 60 * 30),
    lastActivityAt: new Date(Date.now() - 1000 * 60 * 10),
    messages: []
  },
  {
    id: "TKT-2004",
    vendorId: "V-HYD-554",
    vendorName: "Mahindra Logistics",
    status: TicketStatus.QUEUED,
    unreadCount: 0,
    createdAt: new Date(Date.now() - 1000 * 30),
    lastActivityAt: new Date(),
    messages: [
       { id: 'm4', sender: SenderType.VENDOR, text: "E-Way bill generation failed.", timestamp: new Date() }
    ]
  }
];
