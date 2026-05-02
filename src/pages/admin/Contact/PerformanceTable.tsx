import React, { useMemo, useState } from 'react';
import { AgentPerformance }  from '../../../../types';
import { UI } from './UniversalStyles';
import { Eye, Search } from 'lucide-react';

interface Props {
  title: string;
  data: AgentPerformance[];
  onViewAgent: (id: string) => void;
}

export const PerformanceTable: React.FC<Props> = ({ title, data, onViewAgent }) => {
  const [search, setSearch] = useState('');
  const filtered = useMemo(() => {
    return data.filter(a => 
      a?.agent_name?.toLowerCase().includes(search.toLowerCase()) || 
      a?.agent_id?.toLowerCase().includes(search.toLowerCase())
    );
  }, [data, search]);

  return (
    <div className={UI.card + " mt-8"}>
      <div className="p-5 border-b border-slate-50 flex items-center justify-between">
        <div>
          <h2 className={UI.h2}>{title}</h2>
          <p className={UI.labelSmall}>Performance Matrix & Efficiency</p>
        </div>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-300" size={12} />
          <input 
            className={UI.input + " pl-9 w-64"} 
            placeholder="Search Agent..." 
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead className="bg-slate-50/50">
            <tr>
              <th className={UI.th}>Agent ID</th>
              <th className={UI.th}>Agent Name</th>
              <th className={UI.th + " text-center"}>Total Assigns</th>
              <th className={UI.th + " text-center"}>Resolved</th>
              <th className={UI.th + " text-center"}>Escalated</th>
              <th className={UI.th + " text-center"}>Avg Duration</th>
              <th className={UI.th + " text-center"}>Resolution Rate</th>
              <th className={UI.th + " text-center"}>History</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {filtered.map(a => (
              <tr key={a.assigned_to} className="hover:bg-blue-50/20 transition-colors group">
                <td className={UI.td + " font-black text-blue-600"}>{a.assigned_to}</td>
                <td className={UI.td + " font-black text-slate-800"}>{a.agent_name}</td>
                <td className={UI.td + " text-center font-bold"}>{a.total_assigned}</td>
                <td className={UI.td + " text-center font-black text-emerald-600"}>{a.resolved}</td>
                <td className={UI.td + " text-center font-black text-rose-500"}>{a.escalated}</td>
                <td className={UI.td + " text-center font-bold text-slate-400"}>{a.avgDuration}</td>
                <td className={UI.td + " text-center"}>
                  <div className="flex items-center justify-center gap-2">
                    <div className="w-16 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                      <div className="h-full bg-blue-500" style={{ width: `${a.resolutionRate}%` }}></div>
                    </div>
                    <span className="font-black text-slate-700">{a.resolutionRate}%</span>
                  </div>
                </td>
                <td className={UI.td + " text-center"}>
                  <button 
                    onClick={() => onViewAgent(a.assigned_to)}
                    className="p-2 bg-slate-900 text-white rounded-lg hover:scale-105 active:scale-95 transition-all shadow-md"
                  >
                    <Eye size={14} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};