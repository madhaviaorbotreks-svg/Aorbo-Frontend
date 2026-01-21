
import React from 'react';
import { Agent } from '../../../../types';
import { Eye } from 'lucide-react';

interface Props {
  vendorAgents: any[];
  customerAgents: any[];
  onViewAgent?: (agentId: string) => void;
}

export const AgentLogsPanel: React.FC<Props> = ({ vendorAgents, customerAgents, onViewAgent }) => {
  const transformAgent = (agent: any, agentType: 'vendor' | 'customer'): Agent => {
    // ✅ Fix nested dot notation from API
    const assignedUserName = agent['assignedUser.name'];
    const assignedUserEmail = agent['assignedUser.email'];
    const assignedUserPhone = agent['assignedUser.phone'];
    const assignedUserId = agent['assignedUser.id'];
    const assignedUserCreatedAt = agent['assignedUser.created_at'];

    return {
      agent_id: agent.assigned_to?.toString() || assignedUserId?.toString() || '',
      agent_name: assignedUserName || agent.agent_name || 'Unassigned',  // ✅ Fixed!
      created_at: assignedUserCreatedAt || new Date().toISOString(),
      contact: {
        email: assignedUserEmail || agent.email || '',
        phone: assignedUserPhone || agent.phone || ''
      },
      shift: 'full-time',
      status: 'active',
      statusDate: new Date().toISOString(),
      logs: [],
      last_activity_tsts: Date.now(),
      warnings: 0,
      autoLogouts: 0,
      total_tickets: agent.total_tickets || 0,
      type: agentType
    };
  };



  const vendorAgentsFormatted = vendorAgents.map(a => transformAgent(a, 'vendor'));
  const customerAgentsFormatted = customerAgents.map(a => transformAgent(a, 'customer'));

  const AgentTableSection = ({ title, data, colorClass }: { title: string, data: Agent[], colorClass: string }) => (
    <div className="mb-12">
      <div className="flex items-center justify-between mb-4">
        <h3 className={`text-lg font-black tracking-tighter ${colorClass} uppercase`}>{title}</h3>
        <div className="flex gap-2">
          <button className="text-[10px] font-black px-4 py-2 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-all shadow-sm uppercase tracking-widest text-slate-600">Export Registry</button>
        </div>
      </div>
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm">
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-900 text-white">
            <tr>
              <th className="p-4 uppercase tracking-widest text-[9px] font-black">Registration Date</th>
              <th className="p-4 uppercase tracking-widest text-[9px] font-black">Agent ID</th>
              <th className="p-4 uppercase tracking-widest text-[9px] font-black">Agent Name</th>
              <th className="p-4 uppercase tracking-widest text-[9px] font-black">Contact Details</th>
              <th className="p-4 text-center uppercase tracking-widest text-[9px] font-black">Warnings</th>
              <th className="p-4 text-center uppercase tracking-widest text-[9px] font-black">Auto Logout</th>
              <th className="p-4 text-center uppercase tracking-widest text-[9px] font-black">Audit</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {data.map(a => (
              <tr key={a.agent_id} className="hover:bg-slate-50 transition-colors">
                <td className="p-4 font-bold text-slate-400">{new Date(a.created_at).toLocaleDateString('en-GB')}</td>
                <td className="p-4 font-black text-slate-900 tracking-tighter">{a.agent_id}</td>
                <td className="p-4 font-black text-slate-800">{a.agent_name}</td>
                <td className="p-4">
                  <div className="font-bold text-slate-600">{a.contact.email}</div>
                  <div className="text-[10px] text-slate-400">{a.contact.phone}</div>
                </td>
                <td className="p-4 text-center">
                  <span className={`inline-block px-3 py-1 rounded-md font-black ${a.warnings > 0 ? 'bg-amber-100 text-amber-700' : 'bg-slate-100 text-slate-400'}`}>
                    {a.warnings}
                  </span>
                </td>
                <td className="p-4 text-center">
                  <span className={`inline-block px-3 py-1 rounded-md font-black ${a.autoLogouts > 0 ? 'bg-rose-100 text-rose-700' : 'bg-slate-100 text-slate-400'}`}>
                    {a.autoLogouts}
                  </span>
                </td>
                <td className="p-4 text-center">
                  <button
                    onClick={() => onViewAgent?.(a.agent_id)}
                    className="p-2 bg-slate-900 text-white rounded-lg hover:bg-slate-800 transition-colors shadow-md"
                  >
                    <Eye size={12} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );

  return (
    <div className="max-w-[1400px] mx-auto py-4">
      <AgentTableSection title="Vendor Support Registry" data={vendorAgentsFormatted} colorClass="text-indigo-900" />
      <AgentTableSection title="Users Support Registry" data={customerAgentsFormatted} colorClass="text-emerald-900" />
    </div>
  );
};
