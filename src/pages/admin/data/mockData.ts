/**
 * Mock Data for Development & Testing
 * 
 * IMPORTANT: This file contains mock data for local development.
 * Do NOT delete - it serves as documentation for data structure.
 * In production, this data will be replaced by real API calls.
 */
import { Agent, AgentStatus } from '../../../../types';


const now = new Date();
const daysAgo = (days: number): string => new Date(now.getTime() - days * 24 * 60 * 60 * 1000).toISOString();

export const MOCK_AGENTS: Agent[] = [
  // Vendor Support - Day Shift (4 Required)
  { agent_id: 'V-001', agent_name: 'Vikram Mehta', type: 'vendor', shift: 'morning', contact: { phone: '+91 98765 00001', email: 'v.mehta@support.com' }, created_at: daysAgo(365), status: AgentStatus.Offline, statusDate: now.toISOString(), warnings: 0, autoLogouts: 0, logs: [], last_activity_ts: Date.now() },
  { agent_id: 'V-002', agent_name: 'Anjali Rao', type: 'vendor', shift: 'morning', contact: { phone: '+91 98765 00002', email: 'a.rao@support.com' }, created_at: daysAgo(365), status: AgentStatus.Offline, statusDate: now.toISOString(), warnings: 0, autoLogouts: 0, logs: [], last_activity_ts: Date.now() },
  { agent_id: 'V-003', agent_name: 'Suresh Iyer', type: 'vendor', shift: 'morning', contact: { phone: '+91 98765 00003', email: 's.iyer@support.com' }, created_at: daysAgo(365), status: AgentStatus.Offline, statusDate: now.toISOString(), warnings: 0, autoLogouts: 0, logs: [], last_activity_ts: Date.now() },
  { agent_id: 'V-004', agent_name: 'Priya Verma', type: 'vendor', shift: 'morning', contact: { phone: '+91 98765 00004', email: 'p.verma@support.com' }, created_at: daysAgo(365), status: AgentStatus.Offline, statusDate: now.toISOString(), warnings: 0, autoLogouts: 0, logs: [], last_activity_ts: Date.now() },
  // Vendor Support - Night Shift (1 Required)
  { agent_id: 'V-005', agent_name: 'Kabir Das', type: 'vendor', shift: 'night', contact: { phone: '+91 98765 00005', email: 'k.das@support.com' }, created_at: daysAgo(365), status: AgentStatus.Offline, statusDate: now.toISOString(), warnings: 0, autoLogouts: 0, logs: [], last_activity_ts: Date.now() },

  // User Care - Day Shift (4 Required)
  { agent_id: 'U-001', agent_name: 'Neha Kapoor', type: 'user', shift: 'morning', contact: { phone: '+91 88888 00001', email: 'n.kapoor@support.com' }, created_at: daysAgo(365), status: AgentStatus.Offline, statusDate: now.toISOString(), warnings: 0, autoLogouts: 0, logs: [], last_activity_ts: Date.now() },
  { agent_id: 'U-002', agent_name: 'Rahul Singh', type: 'user', shift: 'morning', contact: { phone: '+91 88888 00002', email: 'r.singh@support.com' }, created_at: daysAgo(365), status: AgentStatus.Offline, statusDate: now.toISOString(), warnings: 0, autoLogouts: 0, logs: [], last_activity_ts: Date.now() },
  { agent_id: 'U-003', agent_name: 'Meera Nair', type: 'user', shift: 'morning', contact: { phone: '+91 88888 00003', email: 'm.nair@support.com' }, created_at: daysAgo(365), status: AgentStatus.Offline, statusDate: now.toISOString(), warnings: 0, autoLogouts: 0, logs: [], last_activity_ts: Date.now() },
  { agent_id: 'U-004', agent_name: 'Zaid Khan', type: 'user', shift: 'morning', contact: { phone: '+91 88888 00004', email: 'z.khan@support.com' }, created_at: daysAgo(365), status: AgentStatus.Offline, statusDate: now.toISOString(), warnings: 0, autoLogouts: 0, logs: [], last_activity_ts: Date.now() },
  // User Care - Night Shift (1 Required)
  { agent_id: 'U-005', agent_name: 'Ishita Roy', type: 'user', shift: 'night', contact: { phone: '+91 88888 00005', email: 'i.roy@support.com' }, created_at: daysAgo(365), status: AgentStatus.Offline, statusDate: now.toISOString(), warnings: 0, autoLogouts: 0, logs: [], last_activity_ts: Date.now() },
];

export const TRAVEL_ISSUES = {
  vendor: [
    { title: 'Payment Gateway Timeout', reason: 'Critical API failure during peak booking hours.', commentary: 'Investigating server logs for handshake errors.' },
    { title: 'KYC Document Mismatch', reason: 'Vendor address proof does not align with GST registration.', commentary: 'Awaiting corrected documents from the operator.' },
    { title: 'Payout Delay (Banking)', reason: 'Inter-bank transfer delay due to local holiday.', commentary: 'Communicated 24-hour delay to vendor.' },
    { title: 'Commission Calculation Error', reason: 'Trek difficulty multiplier applied incorrectly.', commentary: 'Recalculating based on Tier-3 service agreement.' },
    { title: 'API Sync: Inventory Mismatch', reason: 'Real-time sync failed for Everest Base Camp slots.', commentary: 'Manual inventory override performed.' },
    { title: 'Merchant Onboarding Pending', reason: 'Missing insurance certifications for high-altitude treks.', commentary: 'Onboarding paused until certificate validation.' },
    { title: 'Vendor Portal Login Loop', reason: 'Session cookie expiration mismatch on dashboard.', commentary: 'Escalated to engineering for hotfix.' },
    { title: 'Tax Invoice Reconciliation', reason: 'GSTIN mismatch for international vendor branch.', commentary: 'Updating tax profiles.' },
    { title: 'Equipment Partner Dispute', reason: 'Damage claim filed without photographic proof.', commentary: 'Requesting evidence for claim processing.' },
    { title: 'Booking Cancellation Webhook', reason: 'Cancellations not reflecting in vendor CRM.', commentary: 'Testing webhook endpoint health.' },
  ],
  user: [
    { title: 'Altitude Sickness Emergency', reason: 'Trekker reporting symptoms at 4000m.', commentary: 'Emergency oxygen dispatched; helicopter standby initiated.' },
    { title: 'Landslide: Route Blockade', reason: 'Rohtang Pass closed due to heavy rain and debris.', commentary: 'Rerouting trekkers to alternate trail via Spiti.' },
    { title: 'Refund Dispute: Medical', reason: 'User cancelled trek due to sudden knee injury.', commentary: 'Medical certificate verified. Processing partial refund.' },
    { title: 'Lost Passport: International', reason: 'User lost documents during transit in Nepal.', commentary: 'Coordinating with embassy for temporary travel docs.' },
    { title: 'Porter/Guide Mismatch', reason: 'Assigned guide is not fluent in requested language.', commentary: 'Swapping guide at the next village stop.' },
    { title: 'Gear Failure: Tent Leak', reason: 'Structural damage reported in high-altitude tent.', commentary: 'New gear sent via rescue mule.' },
    { title: 'Trek Permit Rejection', reason: 'Incomplete information in restricted area permit form.', commentary: 'Correcting details at the forest department office.' },
    { title: 'Hotel Quality Issue', reason: 'Confirmed stay lacks basic heating in winter.', commentary: 'Relocating users to a nearby eco-lodge.' },
    { title: 'Flight Cancellation: Lukla', reason: 'Bad weather halted all flights to Everest region.', commentary: 'Providing airport lounge vouchers and rescheduling.' },
    { title: 'Missing Luggage: Porter Error', reason: 'Main bag reached different camp site.', commentary: 'Location tracked; bag expected by evening.' },
    { title: 'Food Safety Complaint', reason: 'Suspected food poisoning at remote tea house.', commentary: 'Assessing user health; alternate diet provided.' },
  ]
};
