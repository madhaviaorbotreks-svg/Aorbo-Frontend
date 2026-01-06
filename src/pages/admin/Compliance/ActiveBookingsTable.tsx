import React from 'react';
import { formatCurrency } from './utils';

interface BookingSummary {
  createdAt: Date;
  vendorId: number;
  vendorName: string;
  tbr_id: string;
  totalbase_price: number;
  totalPlatformFeeGst: number;
  totalCommissionGst: number;
  cancelGst: number;
  totalTcs: number;
  totalTds: number;
  totalLiability: number;
}

interface ActiveBookingsTableProps {
  bookings: BookingSummary[];
}

const TableHeader = ({ children }: { children?: React.ReactNode }) => (
    <th scope="col" className="px-6 py-5 text-left text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">
        {children}
    </th>
);

const ActiveBookingsTable: React.FC<ActiveBookingsTableProps> = ({ bookings }) => {
  return (
    <div className="overflow-x-auto">
      <table className="min-w-full divide-y divide-gray-700/50">
        <thead className="bg-gray-900/60">
          <tr>
            <TableHeader>Vendor & TBR ID</TableHeader>
            <TableHeader>Date</TableHeader>
            <TableHeader>GST (5%)</TableHeader>
            <TableHeader>Platform GST (5%)</TableHeader>
            <TableHeader>Comm. GST (18%)</TableHeader>
            <TableHeader>Cancel GST</TableHeader>
            <TableHeader>TCS (1%)</TableHeader>
            <TableHeader>TDS (1%)</TableHeader>
            <TableHeader>Total Liability</TableHeader>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-700/30">
          {bookings.map((booking) => (
            <tr key={booking.tbr_id} className="hover:bg-cyan-500/[0.03] transition-colors group">
              <td className="px-6 py-5">
                <div className="flex flex-col">
                  <span className="text-white font-bold group-hover:text-cyan-400 transition-colors">{booking.vendorName}</span>
                  <span className="text-[10px] text-gray-500 font-mono tracking-tighter">{booking.tbr_id}</span>
                </div>
              </td>
              <td className="px-6 py-5 text-sm font-bold text-gray-200 tabular-nums">
                {new Date(booking.createdAt).toLocaleDateString()}
              </td>
              <td className="px-6 py-5 text-sm font-bold text-gray-200 tabular-nums">
                {formatCurrency(booking.totalbase_price)}
              </td>
              <td className="px-6 py-5 text-sm font-bold text-gray-200 tabular-nums">
                {formatCurrency(booking.totalPlatformFeeGst)}
              </td>
              <td className="px-6 py-5 text-sm font-bold text-gray-200 tabular-nums">
                {formatCurrency(booking.totalCommissionGst)}
              </td>
              <td className="px-6 py-5 text-sm font-bold text-gray-200 tabular-nums">
                {formatCurrency(booking.cancelGst)}
              </td>
              <td className="px-6 py-5 text-sm font-bold text-cyan-400/80 tabular-nums">
                {formatCurrency(booking.totalTcs)}
              </td>
              <td className="px-6 py-5 text-sm font-bold text-cyan-400/80 tabular-nums">
                {formatCurrency(booking.totalTds)}
              </td>
              <td className="px-6 py-5 text-sm font-black text-white tabular-nums">
                {formatCurrency(booking.totalLiability)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default ActiveBookingsTable;