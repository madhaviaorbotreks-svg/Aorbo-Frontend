
import React, { useState } from 'react';
// Fixed error: Removed non-existent 'Booking' member from the types import
import { Trek } from '../../../Type/inventoryTypes';
import { MOCK_TREKS } from './inventoryData';

interface FinancialsProps {
  tbrId: string;
  onBack: () => void;
}

const BookingsFinancials: React.FC<FinancialsProps> = ({ tbrId, onBack }) => {
  const trek = MOCK_TREKS.find(t => t.id === tbrId);
  const [activeTab, setActiveTab] = useState<'active' | 'cancelled'>('active');

  if (!trek) return <div>Trek not found</div>;

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <button 
            onClick={onBack}
            className="p-2 hover:bg-white rounded-full border border-transparent hover:border-gray-200 transition"
          >
            <i className="fas fa-arrow-left text-gray-600"></i>
          </button>
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Bookings & Financials</h2>
            <div className="text-sm text-gray-500 font-medium">{trek.id} &bull; {trek.serviceName}</div>
          </div>
        </div>
        <div className="flex space-x-2">
          <button className="px-4 py-2 bg-white border rounded-lg text-sm font-bold text-gray-700 hover:bg-gray-50 transition shadow-sm">
            <i className="fas fa-file-export mr-2"></i> Export Report
          </button>
        </div>
      </div>

      {/* Summary Boxes */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-blue-600 p-6 rounded-2xl text-white shadow-lg shadow-blue-100">
          <div className="flex justify-between items-start mb-4">
            <span className="text-sm font-bold uppercase opacity-80">Customer Payouts</span>
            <i className="fas fa-wallet opacity-50"></i>
          </div>
          <div className="text-3xl font-black mb-4">₹2,45,600</div>
          <div className="space-y-1 text-xs opacity-90 border-t border-blue-500/50 pt-3">
            <div className="flex justify-between"><span>Active:</span><span>₹2,10,000</span></div>
            <div className="flex justify-between font-bold"><span>Total Paid:</span><span>₹2,45,600</span></div>
          </div>
        </div>

        <div className="bg-emerald-600 p-6 rounded-2xl text-white shadow-lg shadow-emerald-100">
          <div className="flex justify-between items-start mb-4">
            <span className="text-sm font-bold uppercase opacity-80">Platform Share</span>
            <i className="fas fa-chart-line opacity-50"></i>
          </div>
          <div className="text-3xl font-black mb-4">₹24,560</div>
          <div className="space-y-1 text-xs opacity-90 border-t border-emerald-500/50 pt-3">
            <div className="flex justify-between"><span>Commission + PF:</span><span>₹22,000 + ₹2,560</span></div>
            <div className="flex justify-between font-bold"><span>Total Share:</span><span>₹24,560</span></div>
          </div>
        </div>

        <div className="bg-amber-600 p-6 rounded-2xl text-white shadow-lg shadow-amber-100">
          <div className="flex justify-between items-start mb-4">
            <span className="text-sm font-bold uppercase opacity-80">Taxes Breakdown</span>
            <i className="fas fa-receipt opacity-50"></i>
          </div>
          <div className="text-3xl font-black mb-4">₹12,480</div>
          <div className="space-y-1 text-xs opacity-90 border-t border-amber-500/50 pt-3">
            <div className="flex justify-between"><span>GST/TCS/TDS:</span><span>18% / 1% / 1%</span></div>
            <div className="flex justify-between font-bold"><span>Total Taxes:</span><span>₹12,480</span></div>
          </div>
        </div>

        <div className="bg-indigo-700 p-6 rounded-2xl text-white shadow-lg shadow-indigo-100">
          <div className="flex justify-between items-start mb-4">
            <span className="text-sm font-bold uppercase opacity-80">Vendor Payouts</span>
            <i className="fas fa-money-bill-transfer opacity-50"></i>
          </div>
          <div className="text-3xl font-black mb-4">₹2,08,560</div>
          <div className="space-y-1 text-xs opacity-90 border-t border-indigo-600 pt-3">
            <div className="flex justify-between"><span>Active Payout:</span><span>₹1,80,000</span></div>
            <div className="flex justify-between font-bold"><span>Final Total:</span><span>₹2,08,560</span></div>
          </div>
        </div>
      </div>

      {/* Tabs for Tables */}
      <div className="bg-white rounded-2xl shadow-sm border overflow-hidden">
        <div className="flex border-b">
          <button 
            onClick={() => setActiveTab('active')}
            className={`flex-1 px-6 py-4 text-sm font-bold uppercase tracking-wider transition ${activeTab === 'active' ? 'border-b-4 border-indigo-600 text-indigo-700 bg-indigo-50/30' : 'text-gray-400 hover:text-gray-600 bg-white'}`}
          >
            Active Bookings (14)
          </button>
          <button 
            onClick={() => setActiveTab('cancelled')}
            className={`flex-1 px-6 py-4 text-sm font-bold uppercase tracking-wider transition ${activeTab === 'cancelled' ? 'border-b-4 border-red-600 text-red-700 bg-red-50/30' : 'text-gray-400 hover:text-gray-600 bg-white'}`}
          >
            Cancelled Bookings (2)
          </button>
        </div>

        <div className="p-6">
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b text-xs font-bold text-gray-400 uppercase tracking-widest">
                  <th className="px-4 py-3">Booking & User</th>
                  <th className="px-4 py-3">Traveller Details</th>
                  <th className="px-4 py-3 text-right">Payment Breakup</th>
                  <th className="px-4 py-3 text-right">Platform Share</th>
                  <th className="px-4 py-3 text-right">Taxes</th>
                  <th className="px-4 py-3 text-right">Vendor Share</th>
                  <th className="px-4 py-3 text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {activeTab === 'active' ? (
                  Array.from({ length: 5 }).map((_, i) => (
                    <tr key={i} className="hover:bg-gray-50/50 transition">
                      <td className="px-4 py-4">
                        <div className="text-sm font-bold">BK-880{i+1}</div>
                        <div className="text-[10px] text-gray-400 font-medium">25/12/2025 10:30 AM</div>
                        <div className="mt-2 text-xs font-bold text-indigo-600">UID: USER-99{i}</div>
                        <div className="text-xs text-gray-700">Aditya K.</div>
                      </td>
                      <td className="px-4 py-4">
                        <div className="text-sm font-semibold">Aditya K. (25, M)</div>
                        <div className="text-xs text-gray-500 mt-1">+1 Sub-traveller</div>
                        <div className="mt-2 inline-block px-2 py-0.5 bg-gray-100 rounded-full text-[10px] font-bold">2 Slots</div>
                      </td>
                      <td className="px-4 py-4 text-right">
                        <div className="text-sm font-bold">₹16,999</div>
                        <div className="text-[10px] text-gray-400 font-medium">+ GST ₹850</div>
                        <div className="text-[10px] text-gray-400 font-medium">+ PF ₹10</div>
                        <div className="text-xs font-bold text-indigo-700 mt-1">Total: ₹17,859</div>
                      </td>
                      <td className="px-4 py-4 text-right">
                        <div className="text-sm font-bold text-emerald-700">₹1,710</div>
                        <div className="text-[10px] text-gray-400">(10% + ₹9.52)</div>
                      </td>
                      <td className="px-4 py-4 text-right">
                        <div className="text-sm font-bold text-amber-700">₹642</div>
                        <div className="text-[10px] text-gray-400 font-medium">GST + TCS + TDS</div>
                      </td>
                      <td className="px-4 py-4 text-right">
                        <div className="text-sm font-black text-indigo-900">₹15,507</div>
                      </td>
                      <td className="px-4 py-4 text-center">
                        <button className="px-3 py-1 bg-red-50 text-red-600 text-[10px] font-bold uppercase rounded-full border border-red-100 hover:bg-red-100 transition">
                          Cancel
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={7} className="px-4 py-12 text-center text-gray-400 text-sm italic">
                      No cancelled bookings recorded for this trek.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BookingsFinancials;