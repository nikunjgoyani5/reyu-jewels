import React from "react";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";

interface StockDistributionItem {
    availabilityStatus: string;
    count: number;
    totalValue: number;
}

interface Props {
  distribution: StockDistributionItem[];
  totalValuation: string;
  totalPieces: string;
}

const CustomTooltip = ({ active, payload }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white p-3 border border-gray-100 shadow-xl rounded-lg text-xs font-poppins">
        <p className="text-md text-gray-800">{`${payload[0].name} : ${payload[0].value}`}</p>
      </div>
    );
  }
  return null;
};

const STATUS_COLORS: Record<string, string> = {
  "Sold": "#1E2A3A",
  "Available": "#C9A84C",
  "On-Memo": "#8E9BAA",
  "On-Hold": "#B8943F",
};

const DEFAULT_COLOR = "#4A5568";

const StockDistribution: React.FC<Props> = ({ distribution, totalValuation, totalPieces }) => {
  const data = distribution.map((item) => ({
    name: item.availabilityStatus,
    value: item.count,
    color: STATUS_COLORS[item.availabilityStatus] || DEFAULT_COLOR
  }));

  return (
    <div className="bg-white p-6 flex flex-col border border-[#EBE7DF] rounded-lg mt-5 lg:mt-0">
      {/* Header */}
      <h2 className="text-lg font-semibold text-gray-900 font-poppins">Stock Distribution</h2>
      <p className="text-xs text-gray-400 mt-0.5 mb-4 font-poppins">Jewelry setting distribution</p>

      {/* Donut Chart */}
      <div className="flex justify-center">
        <ResponsiveContainer width={300} height={300} >
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              innerRadius={85}
              outerRadius={105}
              paddingAngle={3}
              dataKey="value"
              startAngle={90}
              endAngle={-270}
              style={{ outline: "none" }}
            >
              {data.map((entry, index) => (
                <Cell key={index} fill={entry.color} />
              ))}
              
            </Pie>
           <Tooltip content={<CustomTooltip />} />
          </PieChart>
        </ResponsiveContainer>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap justify-center gap-x-4 gap-y-1.5 mt-1">
        {data.map((item, i) => (
          <div key={i} className="flex items-center gap-1.5 text-sm text-gray-500">
            <span
              className="w-2 h-2 rounded-full flex-shrink-0 "
              style={{ backgroundColor: item.color }}
            />
            {item.name}
          </div>
        ))}
      </div>

      {/* Footer totals */}
      <div className="flex justify-between items-end  pt-4  border-gray-100 mt-2 font-poppins">
        <div>
          <p className="text-sm font-semibold text-[#90A1B9]">Total Valuation</p>
          <p className="text-xl font-semibold text-[#000000]">{totalValuation}</p>
        </div>
        <div className="text-start">
          <p className="text-sm font-semibold text-[#90A1B9]">Pieces</p>
          <p className="text-xl font-semibold text-[#000000]">{totalPieces}</p>
        </div>
      </div>
    </div>
  );
};

export default StockDistribution;