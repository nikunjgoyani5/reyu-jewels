import React from "react";
import { useNavigate } from "react-router-dom";
import { ShoppingBag, ChevronRight } from "lucide-react";
import { type Order } from "./dashboard.types";

interface RecentOrdersSectionProps {
  orders: Order[];
  onRowClick?: (orderId: string) => void;
}

const formatCurrency = (amount: number) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 2 }).format(amount);

const StatusBadge = ({ status }: { status?: string }) => {
  if (!status) return <span className="text-slate-300">-</span>;

  const isConfirmed = status.toLowerCase() === "confirmed";
  const isCancelled = status.toLowerCase() === "cancelled";

  return (
    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border ${
      isConfirmed ? "bg-emerald-50 text-emerald-700 border-emerald-100" :
      isCancelled ? "bg-rose-50 text-rose-700 border-rose-100" :
      "bg-slate-50 text-slate-600 border-slate-200"
    }`}>
      {status}
    </span>
  );
};

const RecentOrdersSection: React.FC<RecentOrdersSectionProps> = ({ orders, onRowClick }) => {
  const navigate = useNavigate();

  return (
    <section className="bg-white rounded-xl border border-slate-100 shadow-sm overflow-hidden font-poppins">
      {/* Header */}
      <div className="flex items-center justify-between px-6 py-5 border-b border-gray-100">
        <div className="flex items-center gap-2">
          <ShoppingBag className="w-5 h-5 text-[#B88F5F]" />
          <h2 className="text-xl font-semibold text-black">Recent Orders</h2>
        </div>
        <button
          onClick={() => navigate("/user/orders")}
          className="flex cursor-pointer items-center gap-1.5 border border-gray-200 rounded-md px-3 py-1.5 text-xs text-gray-500 hover:bg-gray-50 transition-colors"
        >
          View All <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      {/* Table — Desktop */}
      <div className="hidden sm:block overflow-x-auto">
        <table className="w-full border-collapse">
          <thead className="sticky top-0 z-10 bg-[#F8F9FC] shadow-sm">
            <tr>
              <th className="py-3.5 px-4 text-sm font-medium text-[#90A1B9] whitespace-nowrap text-center border-b border-slate-100">Order ID</th>
              <th className="py-3.5 px-4 text-sm font-medium text-[#90A1B9] whitespace-nowrap text-center border-b border-slate-100">Stones</th>
              <th className="py-3.5 px-4 text-sm font-medium text-[#90A1B9] whitespace-nowrap text-center border-b border-slate-100">Qty</th>
              <th className="py-3.5 px-4 text-sm font-medium text-[#90A1B9] whitespace-nowrap text-center border-b border-slate-100">Total Amount</th>
              <th className="py-3.5 px-4 text-sm font-medium text-[#90A1B9] whitespace-nowrap text-center border-b border-slate-100">Date</th>
              <th className="py-3.5 px-4 text-sm font-medium text-[#90A1B9] whitespace-nowrap text-center border-b border-slate-100">Status</th>
              <th className="py-3.5 px-4 text-sm font-medium text-[#90A1B9] whitespace-nowrap text-center border-b border-slate-100">Supplier</th>
            </tr>
          </thead>
          <tbody className="bg-white">
            {orders.length === 0 ? (
                <tr>
                    <td colSpan={5} className="py-12 text-center text-[13px] text-slate-400">
                        No orders found.
                    </td>
                </tr>
            ) : orders.map((order) => (
              <tr 
                key={order.id} 
                className="border-b border-slate-100 last:border-0 hover:bg-slate-50/60 transition-colors text-center font-poppins cursor-pointer"
                onClick={() => {
                  if (onRowClick) {
                    onRowClick(order.id);
                  } else {
                    navigate(`/user/orders`);
                  }
                }}
              >
                <td className="py-4 px-4 text-md whitespace-nowrap font-medium text-[#000000]">{order.orderId}</td>
                <td className="py-4 px-4 text-md whitespace-nowrap font-medium text-[#000000]">{order.stones}</td>
                <td className="py-4 px-4 text-md whitespace-nowrap font-medium text-[#000000]">{order.qty}</td>
                <td className="py-4 px-4 text-md whitespace-nowrap font-medium text-[#000000]">{formatCurrency(order.amount)}</td>
                <td className="py-4 px-4 text-md whitespace-nowrap text-[#000000]">
                  {new Date(order.date).toLocaleDateString("en-GB", { day: 'numeric', month: 'short', year: 'numeric' })}
                </td>
                <td className="py-4 px-4 whitespace-nowrap">
                  <StatusBadge status={order.status} />
                </td>
                <td className="py-4 px-4 text-md whitespace-nowrap text-[#000000]">
                  {order?.supplierInformation?.fullName}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile Cards */}
      <ul className="sm:hidden divide-y divide-gray-50">
        {orders.map((order) => (
          <li 
            key={order.id} 
            className="px-4 py-4 flex flex-col gap-2 cursor-pointer hover:bg-slate-50 transition-colors"
            onClick={() => {
              if (onRowClick) {
                onRowClick(order.id);
              } else {
                navigate(`/user/orders`);
              }
            }}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="font-semibold text-gray-800 text-sm">{order.orderId}</span>
                <StatusBadge status={order.status} />
              </div>
              <span className="text-xs text-gray-500">
                {new Date(order.date).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
              </span>
            </div>
            <div className="flex items-center justify-between text-xs text-gray-500">
              <div className="flex gap-2">
                <span>{order.stones} stones</span>
                <span className="text-gray-300">|</span>
                <span>{order.qty} qty</span>
              </div>
              <span className="font-bold text-gray-800">{formatCurrency(order.amount)}</span>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
};

export default RecentOrdersSection;
