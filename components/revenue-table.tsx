"use client";

import { formatCurrency, MonthlyRevenue } from "@/lib/excel";

interface RevenueTableProps {
  data: MonthlyRevenue[];
}

export default function RevenueTable({ data }: RevenueTableProps) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left">
        <thead>
          <tr className="border-b border-slate-200">
            <th className="px-3 py-2.5 text-xs font-semibold uppercase tracking-wide text-slate-500">
              Month
            </th>
            <th className="px-3 py-2.5 text-right text-xs font-semibold uppercase tracking-wide text-slate-500">
              Revenue
            </th>
          </tr>
        </thead>
        <tbody>
          {data.map((row) => (
            <tr
              key={row.month}
              className="border-b border-slate-100 last:border-0"
            >
              <td className="px-3 py-2.5 text-sm font-medium text-slate-700">
                {row.monthName}
              </td>
              <td className="px-3 py-2.5 text-right text-sm tabular-nums text-slate-900">
                {formatCurrency(row.revenue)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}