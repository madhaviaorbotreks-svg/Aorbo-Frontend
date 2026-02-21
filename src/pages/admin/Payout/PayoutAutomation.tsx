
import { useMemo, useState } from 'react';
import { TBRStatus, TBR, Vendor, PayoutStatus, PayoutRecord } from '../../../Type/PayoutTypes';
import { formatFullTimestamp, getStartOfCycle, getEndOfCycle } from '../../../lib/util/formatters';

type PayoutTab = 'UPCOMING' | 'HISTORY' | 'FAILED';

interface PayoutAutomationProps {
  tbrs: TBR[];
  setTbrs: React.Dispatch<React.SetStateAction<TBR[]>>;
  payoutHistory: PayoutRecord[];
  setPayoutHistory: React.Dispatch<React.SetStateAction<PayoutRecord[]>>;
  vendors: Vendor[];
}

const PayoutAutomation: React.FC<PayoutAutomationProps> = ({ tbrs, setTbrs, payoutHistory, setPayoutHistory, vendors }) => {
  const [activeTab, setActiveTab] = useState<PayoutTab>('UPCOMING');
  const [isProcessing, setIsProcessing] = useState(false);
  const [selectedPreview, setSelectedPreview] = useState<string | null>(null);

  const currentCycleStart = useMemo(() => getStartOfCycle(new Date()), []);
  const currentCycleEnd = useMemo(() => getEndOfCycle(currentCycleStart), [currentCycleStart]);

  const upcomingTBRs = useMemo(() => tbrs.filter(t => t.booking_status === TBRStatus.SETTLEMENT_READY), [tbrs]);

  const upcomingAggregated = useMemo(() => {
    const data: Record<string, { vendor: Vendor; tbrs: TBR[]; net: number }> = {};
    upcomingTBRs.forEach(tbr => {
      if (!data[tbr.vendor_id]) {
        const vendor = vendors.find(v => v.id === tbr.vendor_id);
        if (vendor) data[tbr.vendor_id] = { vendor, tbrs: [], net: 0 };
      }
      if (data[tbr.vendor_id]) {
        data[tbr.vendor_id].tbrs.push(tbr);
        data[tbr.vendor_id].net += (tbr.vendor_share_final - tbr.tds_final);
      }
    });
    return Object.values(data);
  }, [upcomingTBRs, vendors]);

  const handleRunBatch = async () => {
    if (upcomingAggregated.length === 0) return;
    setIsProcessing(true);
    await new Promise(r => setTimeout(r, 1500));
    
    const newRecords: PayoutRecord[] = upcomingAggregated.map(item => ({
      id: `PAY-${Date.now()}-${item.vendor.id.slice(-3)}`,
      vendor_id: item.vendor.id,
      vendor_name: item.vendor.name,
      payout_cycle_start: currentCycleStart.toISOString(),
      payout_cycle_end: currentCycleEnd.toISOString(),
      gross_amount: item.tbrs.reduce((s, t) => s + t.vendor_share_final, 0),
      tds_total: item.tbrs.reduce((s, t) => s + t.tds_final, 0),
      net_amount: item.net,
      payout_reference_id: `BANK-${Math.floor(100000 + Math.random() * 900000)}`,
      status: PayoutStatus.SUCCESS,
      created_at: new Date().toISOString()
    }));

    setTbrs(prev => prev.map(t => t.booking_status === TBRStatus.SETTLEMENT_READY ? { ...t, booking_status: TBRStatus.PAID_OUT } : t));
    setPayoutHistory(prev => [...newRecords, ...prev]);
    setIsProcessing(false);
    setActiveTab('HISTORY');
    alert("Wednesday payout batch processed successfully.");
  };

  return (
    <div className="space-y-8 animate-in slide-in-from-bottom duration-500">
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-extrabold text-slate-900">Wednesday Payouts</h2>
          <p className="text-slate-500 font-medium">Automatic settlement processing engine.</p>
        </div>
        <div className="flex bg-white p-1 rounded-2xl border border-slate-200 shadow-sm self-start">
          {(['UPCOMING', 'HISTORY', 'FAILED'] as PayoutTab[]).map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-6 py-2 rounded-xl text-xs font-bold transition-all ${
                activeTab === tab ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-400 hover:text-slate-600'
              }`}
            >
              {tab === 'UPCOMING' ? 'Pending Batch' : tab === 'HISTORY' ? 'Success History' : 'Errors'}
            </button>
          ))}
        </div>
      </header>

      {activeTab === 'UPCOMING' && (
        <>
          <div className="bg-indigo-50 border border-indigo-100 p-8 rounded-[2rem] flex flex-col md:flex-row items-center justify-between gap-8">
            <div className="flex items-center space-x-6">
              <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center text-indigo-600 shadow-sm border border-indigo-200">
                <i className="fa-solid fa-bolt-lightning text-2xl"></i>
              </div>
              <div>
                <p className="text-[10px] font-bold text-indigo-500 uppercase tracking-widest mb-1">Batch Ready for Execution</p>
                <h3 className="text-2xl font-black text-slate-900 tracking-tighter">
                  ₹{upcomingAggregated.reduce((s, v) => s + v.net, 0).toLocaleString()} <span className="text-slate-400 font-medium text-lg">Total Net</span>
                </h3>
              </div>
            </div>
            <button
              onClick={handleRunBatch}
              disabled={upcomingAggregated.length === 0 || isProcessing}
              className="px-12 py-4 bg-indigo-600 text-white rounded-2xl font-bold text-sm hover:bg-indigo-700 shadow-xl shadow-indigo-200 disabled:opacity-50 transition-all flex items-center space-x-2"
            >
              {isProcessing ? <i className="fa-solid fa-circle-notch animate-spin"></i> : <i className="fa-solid fa-play"></i>}
              <span>{isProcessing ? 'Processing Batch...' : 'Execute Settlement Job'}</span>
            </button>
          </div>

          <div className="bg-white rounded-[2rem] border border-slate-200 shadow-sm overflow-hidden">
            <table className="w-full text-left">
              <thead className="bg-slate-50 border-b border-slate-100">
                <tr className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                  <th className="px-8 py-5">Vendor Details</th>
                  <th className="px-8 py-5 text-center">TBR Count</th>
                  <th className="px-8 py-5 text-right">Net Disbursement</th>
                  <th className="px-8 py-5 text-center w-24">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {upcomingAggregated.length === 0 ? (
                  <tr><td colSpan={4} className="px-8 py-20 text-center text-slate-400 italic font-medium">No settlements ready for this cycle.</td></tr>
                ) : (
                  upcomingAggregated.map(item => (
                    <tr key={item.vendor.id} className="hover:bg-slate-50/50 transition-colors group">
                      <td className="px-8 py-6">
                        <p className="font-bold text-slate-900">{item.vendor.name}</p>
                        {/* Fixed: Use item.vendor.bank_details.account_number instead of non-existent bank_account */}
                        <p className="text-xs text-slate-400">{item.vendor.bank_details.account_number}</p>
                      </td>
                      <td className="px-8 py-6 text-center">
                        <span className="bg-slate-100 px-3 py-1 rounded-lg text-xs font-bold text-slate-600">{item.tbrs.length} TBRs</span>
                      </td>
                      <td className="px-8 py-6 text-right">
                        <p className="text-lg font-black text-indigo-600 tracking-tight">₹{item.net.toLocaleString()}</p>
                      </td>
                      <td className="px-8 py-6 text-center">
                        <button 
                          onClick={() => setSelectedPreview(item.vendor.id)}
                          className="w-10 h-10 bg-white border border-slate-200 rounded-xl flex items-center justify-center text-slate-400 hover:text-indigo-600 hover:border-indigo-200 transition-all shadow-sm"
                        >
                          <i className="fa-solid fa-eye text-sm"></i>
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </>
      )}

      {activeTab === 'HISTORY' && (
        <div className="bg-white rounded-[2rem] border border-slate-200 shadow-sm overflow-hidden">
          <table className="w-full text-left">
            <thead className="bg-slate-50 border-b border-slate-100">
              <tr className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                <th className="px-8 py-5">Recipient</th>
                <th className="px-8 py-5">Bank Reference</th>
                <th className="px-8 py-5 text-right">Net Amount</th>
                <th className="px-8 py-5 text-center">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {payoutHistory.filter(p => p.status === PayoutStatus.SUCCESS).map(p => (
                <tr key={p.id} className="hover:bg-slate-50/50">
                  <td className="px-8 py-6">
                    <p className="font-bold text-slate-900">{p.vendor_name}</p>
                    <p className="text-xs text-slate-400">ID: {p.id}</p>
                  </td>
                  <td className="px-8 py-6 font-mono text-xs text-slate-500 uppercase">{p.payout_reference_id}</td>
                  <td className="px-8 py-6 text-right font-bold text-slate-900">₹{p.net_amount.toLocaleString()}</td>
                  <td className="px-8 py-6 text-center text-xs font-bold text-slate-500">{formatFullTimestamp(p.created_at)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Simplified Preview Modal Overlay */}
      {selectedPreview && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-sm p-4">
          <div className="bg-white w-full max-w-2xl rounded-[2.5rem] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="p-10 flex justify-between items-center border-b border-slate-100">
              <div>
                <h3 className="text-2xl font-black text-slate-900">Preview Settlement</h3>
                <p className="text-sm font-medium text-slate-400">{upcomingAggregated.find(v => v.vendor.id === selectedPreview)?.vendor.name}</p>
              </div>
              <button onClick={() => setSelectedPreview(null)} className="w-12 h-12 bg-slate-50 rounded-2xl flex items-center justify-center text-slate-400 hover:text-slate-900 transition-colors">
                <i className="fa-solid fa-xmark text-xl"></i>
              </button>
            </div>
            <div className="p-10 space-y-6 max-h-[60vh] overflow-y-auto">
              {upcomingAggregated.find(v => v.vendor.id === selectedPreview)?.tbrs.map(tbr => (
                <div key={tbr.id} className="flex justify-between items-start bg-slate-50 p-6 rounded-2xl border border-slate-100">
                  <div className="space-y-1">
                    <p className="text-sm font-bold text-slate-900">{tbr.trek_name}</p>
                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Departure: {formatFullTimestamp(tbr.departure_datetime)}</p>
                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Matures: {formatFullTimestamp(tbr.settlement_ready_date)}</p>
                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Arrival: {formatFullTimestamp(tbr.arrival_datetime)}</p>
                  </div>
                  <p className="font-bold text-indigo-600">₹{tbr.vendor_share_final.toLocaleString()}</p>
                </div>
              ))}
            </div>
            <div className="p-10 bg-slate-50 border-t border-slate-100">
              <button onClick={() => setSelectedPreview(null)} className="w-full py-4 bg-slate-900 text-white rounded-2xl font-bold uppercase text-xs tracking-widest shadow-xl">Close Preview</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PayoutAutomation;
