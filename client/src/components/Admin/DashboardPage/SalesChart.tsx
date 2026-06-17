import React from "react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

interface SalesDataPoint {
  month: string;
  salesValue: number;
}

interface Props {
  data: SalesDataPoint[];
  onDateClick: (event: React.MouseEvent<HTMLButtonElement>) => void;
  startDate?: string;
  endDate?: string;
}

const formatY = (v: any): string => {
  if (v === 0) return "$0k";
  if (v >= 1000) return `$${(v / 1000).toFixed(1)}k`;
  return `$${v}`;
};

const SalesChart: React.FC<Props> = ({ data, onDateClick, startDate, endDate }) => {
  return (
    <div className="bg-white p-6 border-1 border-[#EBE7DF] rounded-lg lg:w-6xl">
      {/* Header */}
      <div className="flex items-start justify-between mb-6">
        <div>
          <h2 className="text-base font-bold text-gray-900">
            {startDate && endDate ? (
              <>
                Sales Analysis <span className="text-[#B88F5F]">({startDate} to {endDate})</span>
              </>
            ) : (
              "Monthly Sales Analysis"
            )}
          </h2>
          <p className="text-xs text-gray-400 mt-0.5">Real-time revenue tracking</p>
        </div>
        <button
        onClick={onDateClick}
         className="flex items-center gap-2 border border-gray-200 rounded-md px-3 py-1.5 text-xs text-gray-500 hover:bg-gray-50 transition-colors cursor-pointer">
          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <rect x="3" y="4" width="18" height="18" rx="2" ry="2" strokeWidth="2" />
            <line x1="16" y1="2" x2="16" y2="6" strokeWidth="2" />
            <line x1="8" y1="2" x2="8" y2="6" strokeWidth="2" />
            <line x1="3" y1="10" x2="21" y2="10" strokeWidth="2" />
          </svg>
          Custom date range
        </button>
      </div>

      {/* Chart */}
      <ResponsiveContainer width="100%" height={350} >
        <AreaChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 10 }}>
          <defs>
            <linearGradient id="salesGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="20%" stopColor="#C9A84C" stopOpacity={0.3} />
              <stop offset="95%" stopColor="#C9A84C" stopOpacity={0.0} />
            </linearGradient>
          </defs>
          <XAxis
            dataKey="month"
            tick={{ fontSize: 12, fill: "#9CA3AF" }}
            axisLine={false}
            tickLine={false}
            tickMargin={25}
          />
          <YAxis
            tickFormatter={formatY}
            tick={{ fontSize: 12, fill: "#9CA3AF" }}
            axisLine={false}
            tickLine={false}
            width={48}
          />
          <Tooltip
            formatter={(v: any) => [`$${(v / 1000).toFixed(0)}k`, "Revenue"]}
            contentStyle={{
              fontSize: 12,
              borderRadius: 6,
              border: "1px solid #E5E7EB",
              boxShadow: "0 2px 8px rgba(0,0,0,0.06)",
            }}
          />
          <Area
            type="monotone"
            dataKey="salesValue"
            stroke="#B88F5F"
            strokeWidth={4}
            fill="url(#salesGradient)"
            dot={false}
            activeDot={{ r: 4, fill: "#C9A84C" }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
};

export default SalesChart;