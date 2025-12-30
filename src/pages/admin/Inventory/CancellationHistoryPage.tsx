
import React from 'react';
import { TBR, CancellationRequestStatus } from '../../../Type/inventoryTypes';

interface CancellationHistoryPageProps {
  history: TBR[];
}

const CancellationHistoryPage: React.FC<CancellationHistoryPageProps> = ({ history }) => {
  const formatDate = (dateStr?: string) => {
    if (!dateStr) return 'N/A';
    return new Date(dateStr).toLocaleString('en-US', {
      month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-2xl font-black text-slate-800 tracking-tight">Cancellation Audit Log</h2>
          <p className="text-sm text-slate-500 mt-1">Historical record of all governance decisions regarding trek cancellations.</p>
        </div>
        <div className="text-right">
          <span className="text-[10px] font-black uppercase text-slate-400 block tracking-widest">Total Resolved</span>
          <span className="text-xl font-black text-slate-800">{history.length} Logs</span>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr>
                <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">TBR ID</th>
                <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Trek / Operator</th>
                <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Requester Info</th>
                <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Decision</th>
                <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Agent / Notes</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {history.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-20 text-center text-slate-400 font-medium italic">No historical data found.</td>
                </tr>
              ) : (
                history.map(log => (
                  <tr key={log.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4 align-top font-mono text-xs font-bold text-indigo-600">{log.id}</td>
                    <td className="px-6 py-4 align-top">
                      <div className="text-sm font-bold text-slate-800">{log.trekName}</div>
                      <div className="text-[10px] font-bold text-slate-400 uppercase">{log.operator.name}</div>
                    </td>
                    <td className="px-6 py-4 align-top">
                      <div className="text-xs font-medium text-slate-600">{log.cancellationRequestedBy}</div>
                      <div className="text-[10px] text-slate-400 mt-0.5">{formatDate(log.cancellationRequestedAt)}</div>
                    </td>
                    <td className="px-6 py-4 align-top">
                      <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border ${
                        log.cancellationRequestStatus === CancellationRequestStatus.APPROVED 
                        ? 'bg-rose-50 text-rose-600 border-rose-100' 
                        : 'bg-slate-100 text-slate-600 border-slate-200'
                      }`}>
                        {log.cancellationRequestStatus}
                      </span>
                    </td>
                    <td className="px-6 py-4 align-top">
                      <div className="text-xs font-bold text-slate-700">Decided by {log.cancellationDecision?.by}</div>
                      <div className="text-[10px] text-slate-400 mt-0.5">{formatDate(log.cancellationDecision?.at)}</div>
                      <div className="mt-2 text-[11px] text-slate-500 italic bg-white p-2 rounded border border-slate-100 shadow-sm leading-relaxed">
                        "{log.cancellationDecision?.notes || 'No comments provided.'}"
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default CancellationHistoryPage;
