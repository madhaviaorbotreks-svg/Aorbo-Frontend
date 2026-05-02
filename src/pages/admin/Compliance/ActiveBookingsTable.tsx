import React from "react";
import { formatCurrency } from "./utils";

interface ActiveBookingsTableProps {
  bookings: any[];
}

const TableHeader = ({ children }: { children?: React.ReactNode }) => (
  <th
    scope="col"
    className="px-6 py-5 text-left text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]"
  >
    {children}
  </th>
);

/** Format a date string as "DD MMM YYYY, HH:MM AM/PM" */
const formatDateTime = (dateStr: string | null | undefined): string => {
  if (!dateStr) return '—';
  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return dateStr;
    return d.toLocaleString('en-IN', {
      day:    '2-digit',
      month:  'short',
      year:   'numeric',
      hour:   '2-digit',
      minute: '2-digit',
      hour12: true,
    });
  } catch {
    return dateStr;
  }
};

const ActiveBookingsTable: React.FC<ActiveBookingsTableProps> = ({ bookings }) => {
  return (
    <div className="overflow-x-auto">
      <table className="min-w-full divide-y divide-gray-700/50">
        <thead className="bg-gray-900/60">
          <tr>
            <TableHeader>Vendor / TBR IDs</TableHeader>
            <TableHeader>Trek</TableHeader>
            <TableHeader>Date &amp; Time</TableHeader>
            <TableHeader>GST (5%)</TableHeader>
            <TableHeader>Fee GST (18%)</TableHeader>
            <TableHeader>Comm. GST (18%)</TableHeader>
            <TableHeader>Cancel GST (5%)</TableHeader>
            <TableHeader>TDS (1%)</TableHeader>
            <TableHeader>Total Liability</TableHeader>
          </tr>
        </thead>

        <tbody className="divide-y divide-gray-700/30">
          {bookings.map((booking) => {
            const isCancelled = booking.status === 'cancelled' || booking.status === 'financially_locked';
            const tax = booking.tax || {};

            return (
              <tr
                key={booking.id}
                className={`transition-colors group ${
                  isCancelled
                    ? 'hover:bg-red-500/[0.03] bg-red-500/[0.01]'
                    : 'hover:bg-cyan-500/[0.03]'
                }`}
              >
                {/* Vendor name + Vendor ID + TBR ID */}
                <td className="px-6 py-5">
                  <div className="flex flex-col gap-0.5">
                    <div className="flex items-center gap-2">
                      <span
                        className={`text-white font-bold transition-colors ${
                          isCancelled
                            ? 'group-hover:text-red-400'
                            : 'group-hover:text-cyan-400'
                        }`}
                      >
                        {booking.trekCompanyName || '—'}
                      </span>
                      {isCancelled && (
                        <span className="text-[8px] font-black bg-red-500/10 text-red-400 px-1.5 py-0.5 rounded border border-red-500/20 uppercase">
                          Cancelled
                        </span>
                      )}
                    </div>
                    {/* Vendor ID */}
                    <span className="text-[10px] text-cyan-500/70 font-mono tracking-tighter">
                      {booking.vendorId || '—'}
                    </span>
                    {/* TBR ID */}
                    <span className="text-[10px] text-gray-500 font-mono tracking-tighter">
                      {booking.tbrId || '—'}
                    </span>
                  </div>
                </td>

                {/* Trek name */}
                <td className="px-6 py-5">
                  <span className="text-sm text-gray-300 font-medium">
                    {booking.trekName || '—'}
                  </span>
                </td>

                {/* Date + Time */}
                <td className="px-6 py-5 text-sm text-gray-400 font-medium whitespace-nowrap">
                  {formatDateTime(booking.completedDate)}
                </td>

                <td className="px-6 py-5 text-sm font-bold text-gray-200 tabular-nums">
                  {formatCurrency(tax.gst || 0)}
                </td>

                <td className="px-6 py-5 text-sm font-bold text-gray-400 tabular-nums">
                  {formatCurrency(tax.platformFeeGst || 0)}
                </td>

                <td className="px-6 py-5 text-sm font-bold text-gray-200 tabular-nums">
                  {formatCurrency(tax.commissionGst || 0)}
                </td>

                <td className="px-6 py-5 text-sm font-bold text-gray-500 tabular-nums">
                  {tax.cancelGst > 0
                    ? <span className="text-amber-400">{formatCurrency(tax.cancelGst)}</span>
                    : <span className="text-gray-600">₹0</span>
                  }
                </td>

                <td className="px-6 py-5 text-sm font-bold text-cyan-400/80 tabular-nums">
                  {formatCurrency(tax.tds || 0)}
                </td>

                <td
                  className={`px-6 py-5 text-sm font-black tabular-nums ${
                    isCancelled
                      ? 'text-red-400'
                      : 'text-cyan-400 bg-cyan-400/5'
                  }`}
                >
                  {formatCurrency(tax.totalLiability || 0)}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};

export default ActiveBookingsTable;
