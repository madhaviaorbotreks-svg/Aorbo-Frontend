import React from "react";

// ✅ Shared utils
import { formatCurrency } from "./utils";

interface ActiveBookingsTableProps {
  bookings: any[]; // backend DTO for now
}

const TableHeader = ({ children }: { children?: React.ReactNode }) => (
  <th
    scope="col"
    className="px-6 py-5 text-left text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]"
  >
    {children}
  </th>
);

const ActiveBookingsTable: React.FC<ActiveBookingsTableProps> = ({ bookings }) => {
  return (
    <div className="overflow-x-auto">
      <table className="min-w-full divide-y divide-gray-700/50">
        <thead className="bg-gray-900/60">
          <tr>
            <TableHeader>Vendor / TBR IDs</TableHeader>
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
          {bookings.map((booking) => {
            const isCancelled = booking.status === "cancelled";
            const tax = booking.tax || {};

            return (
              <tr
                key={booking.tbrId}
                className={`transition-colors group ${isCancelled
                    ? "hover:bg-red-500/[0.03] bg-red-500/[0.01]"
                    : "hover:bg-cyan-500/[0.03]"
                  }`}
              >
                <td className="px-6 py-5">
                  <div className="flex flex-col">
                    <div className="flex items-center gap-2">
                      <span
                        className={`text-white font-bold transition-colors ${isCancelled
                            ? "group-hover:text-red-400"
                            : "group-hover:text-cyan-400"
                          }`}
                      >
                        {booking.trekCompanyName}
                      </span>

                      {isCancelled && (
                        <span className="text-[8px] font-black bg-red-500/10 text-red-400 px-1.5 py-0.5 rounded border border-red-500/20 uppercase">
                          Cancelled
                        </span>
                      )}
                    </div>

                    <span className="text-[10px] text-gray-500 font-mono tracking-tighter">
                      {booking.tbrId}
                    </span>
                  </div>
                </td>

                <td className="px-6 py-5 text-sm text-gray-400 font-medium">
                  {new Date(booking.completedDate).toLocaleDateString()}
                </td>

                <td className="px-6 py-5 text-sm font-bold text-gray-200 tabular-nums">
                  {formatCurrency(tax.gst || 0)}
                </td>

                <td className="px-6 py-5 text-sm font-bold text-gray-200 tabular-nums">
                  {formatCurrency(tax.platformFeeGst || 0)}
                </td>

                <td className="px-6 py-5 text-sm font-bold text-gray-200 tabular-nums">
                  {formatCurrency(tax.commissionGst || 0)}
                </td>

                <td className="px-6 py-5 text-sm font-bold text-gray-500 tabular-nums">
                  {formatCurrency(tax.cancelGst || 0)}
                </td>

                <td className="px-6 py-5 text-sm font-bold text-cyan-400/80 tabular-nums">
                  {formatCurrency(tax.tcs || 0)}
                </td>

                <td className="px-6 py-5 text-sm font-bold text-cyan-400/80 tabular-nums">
                  {formatCurrency(tax.tds || 0)}
                </td>

                <td
                  className={`px-6 py-5 text-sm font-black tabular-nums ${isCancelled
                      ? "text-red-400"
                      : "text-cyan-400 bg-cyan-400/5"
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