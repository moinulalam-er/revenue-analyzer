"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { formatCurrency, MonthlyRevenue } from "@/lib/excel";

interface RevenueChartProps {
  data: MonthlyRevenue[];
}

// Documented palette (dataviz reference): slot-1 blue on light surface, plus
// the reference chrome inks.
const SERIES_COLOR = "#257de0";
const GRIDLINE = "#e7e7e7";
const AXIS_LINE = "#c2c2c2";
const AXIS_INK = "#666666";

function compactTick(value: unknown): string {
  const abs = Math.abs(Number(value));
  if (abs >= 1_000_000) {
    return `${(Number(value) / 1_000_000).toFixed(1).replace(/\.0$/, "")}M`;
  }
  if (abs >= 1_000) {
    return `${Math.round(Number(value) / 1_000)}K`;
  }
  return `${Math.round(Number(value))}`;
}

interface TooltipRow {
  payload?: MonthlyRevenue;
  value?: number;
}

function ChartTooltip({
  active = true,
  payload,
}: {
  active?: boolean;
  payload?: ReadonlyArray<TooltipRow>;
}) {
  const row = payload?.[0]?.payload;
  if (!active || !row) {
    return null;
  }
  return (
    <div className="rounded-lg bg-white px-3 py-2 shadow-sm ring-1 ring-slate-200">
      <p className="text-xs font-medium text-slate-500">{row.monthName}</p>
      <p className="text-sm font-semibold tabular-nums text-slate-900">
        {formatCurrency(row.revenue)}
      </p>
    </div>
  );
}

/**
 * Responsive monthly revenue bar chart.
 *
 * Single series, so per the chart spec it needs no legend: the chart title
 * names what is plotted and the tooltip plus the table below carry the values.
 */
export default function RevenueChart({ data }: RevenueChartProps) {
  return (
    <div className="overflow-x-auto">
      <div className="min-w-[620px]">
        <ResponsiveContainer width="100%" height={340}>
          <BarChart data={data} barCategoryGap="10%">
            <CartesianGrid
              horizontal={true}
              vertical={false}
              stroke={GRIDLINE}
              strokeDasharray="0"
              syncWithTicks={true}
            />
            <Bar
              dataKey="revenue"
              fill={SERIES_COLOR}
              radius={[4, 4, 0, 0]}
              barSize={24}
            />
            <XAxis
              dataKey="monthName"
              tickLine={false}
              axisLine={{ stroke: AXIS_LINE }}
              tick={{ fill: AXIS_INK, fontSize: 12 }}
              tickMargin={8}
            />
            <YAxis
              type="number"
              tickLine={false}
              axisLine={false}
              tick={{ fill: AXIS_INK, fontSize: 12 }}
              tickFormatter={compactTick}
            />
            <Tooltip
              cursor={{ fill: SERIES_COLOR, opacity: 0.12 }}
              content={<ChartTooltip />}
              allowEscapeViewBox={{ x: true, y: true }}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}