import React from "react";
import { useNavigate } from "react-router-dom";
import { ShoppingCart, ChevronRight, Package } from "lucide-react";
import { type CartSummary } from "./dashboard.types";

interface CartSummarySectionProps {
  cart: CartSummary;
}

const formatCurrency = (amount: number) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(amount);

const CartSummarySection: React.FC<CartSummarySectionProps> = ({ cart }) => {
  const navigate = useNavigate();

  return (
    <section className="bg-white rounded-xl border border-slate-100 shadow-sm overflow-hidden font-poppins h-full flex flex-col ">
      {/* Header */}
      <div className="flex items-center justify-between px-6 py-5 border-b border-gray-100 bg-[#F3FDF5]/30">
        <div className="flex items-center gap-2">
          <div className="w-10 h-10 rounded-lg bg-[#F0FDF4] flex items-center justify-center">
             <ShoppingCart className="w-5 h-5 text-[#2D9B4A]" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-black">Cart Summary</h2>
            <p className="text-[11px] text-gray-400 font-medium uppercase tracking-wider">Ready to checkout</p>
          </div>
        </div>
        <button
          onClick={() => navigate("/user/cart")}
          className="flex items-center gap-1.5 bg-white border border-slate-100 rounded-lg px-3.5 py-2 text-[12px] font-bold text-gray-600 hover:bg-[#F1F5F9] transition-all active:scale-95 shadow-sm cursor-pointer"
        >
          View Cart <ChevronRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Body */}
      <div className="p-6 flex-1 flex flex-col">
        {cart.totalItems === 0 ? (
          <div className="flex flex-col items-center justify-center py-10 text-gray-400 text-center">
             <div className="w-16 h-16 rounded-full bg-slate-50 flex items-center justify-center mb-4">
                <ShoppingCart className="w-8 h-8 opacity-20" />
            </div>
            <p className="text-[15px] font-semibold text-slate-600">Your cart is empty</p>
            <p className="text-[13px] text-slate-400 mt-1 mb-6">Add some beautiful diamonds to get started.</p>
            <button
              onClick={() => navigate("/diamonds/listing")}
              className="px-6 cursor-pointer py-2.5 bg-[#70563F] border border-slate-100 text-white rounded-lg font-bold text-[12px] hover:bg-[#806956] transition-all active:scale-95 shadow-sm"
            >
              Continue Shopping
            </button>
          </div>
        ) : (
          <>
            {/* Value & Count */}
            <div className="flex items-center justify-between p-4 bg-[#F8F9FC] rounded-xl border border-slate-100 mb-6">
                <div>
                    <p className="text-[11px] font-bold text-gray-400 uppercase tracking-widest mb-0.5">Total Value</p>
                    <p className="text-2xl font-black text-black tabular-nums">{formatCurrency(cart.totalValue)}</p>
                </div>
                <div className="text-right">
                    <p className="text-[11px] font-bold text-gray-400 uppercase tracking-widest mb-0.5">Items</p>
                    <p className="text-xl font-bold text-[#2D9B4A] tabular-nums">{cart.totalItems}</p>
                </div>
            </div>

            {/* Preview Items */}
            <div className="space-y-3 mb-6">
                <p className="text-[11px] font-bold text-gray-400 uppercase tracking-widest">Recent Additions</p>
                <div className="space-y-2">
                    {cart.previewItems.map((item) => (
                      <div 
                        key={item.id} 
                        onClick={() => navigate(`/diamonds/${item.id}`)}
                        className="flex items-center gap-3 p-3 rounded-lg border border-slate-50 hover:bg-slate-50 transition-colors group cursor-pointer"
                      >
                        <div className="w-12 h-12 rounded-lg bg-[#F1F5F9] flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform">
                            <Package className="w-6 h-6 text-slate-400" />
                        </div>
                        <div className="flex-1 min-w-0">
                           <p className="text-[13px] font-bold text-black truncate">{item.shape} Diamond</p>
                           <p className="text-[11px] text-gray-400 font-medium">
                               {item.carat} ct · {item.clarity}
                           </p>
                        </div>
                      </div>
                    ))}
                </div>
            </div>

            {/* CTA */}
            <div className="mt-auto pt-4">
                <button 
                  onClick={() => navigate("/user/cart")}
                  className="w-full py-3.5 bg-[#70563F] text-white rounded-xl font-bold text-[14px]  transition-all active:scale-[0.98] shadow-lg shadow-black/10 flex items-center justify-center gap-2 cursor-pointer"
                >
                    Complete Your Purchase <ChevronRight className="w-4 h-4" />
                </button>
            </div>
          </>
        )}
      </div>
    </section>
  );
};

export default CartSummarySection;
