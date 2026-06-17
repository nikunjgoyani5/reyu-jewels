import React from "react";
import { useNavigate } from "react-router-dom";
import { MessageSquare, ShoppingBag, Bookmark, ArrowRight } from "lucide-react";
import { type StatCard } from "./dashboard.types";

interface StatsSectionProps {
  cards: StatCard[];
}

const iconMap: Record<string, { icon: React.ElementType; color: string; bg: string; href: string }> = {
  "Active Inquiries": { icon: MessageSquare, color: "#B88F5F", bg: "#FDF8F3", href: "/user/inquiry" },
  "Total Orders": { icon: ShoppingBag, color: "#2D9B4A", bg: "#F3FDF5", href: "/user/orders" },
  "Saved Searches": { icon: Bookmark, color: "#4A90E2", bg: "#F3F8FD", href: "/user/saved-searches" },
};

const StatsSection: React.FC<StatsSectionProps> = ({ cards }) => {
  const navigate = useNavigate();

  return (
    <section className="font-poppins">
      <div className="flex items-center justify-between mb-5">
         <div>
            <h2 className="text-xl font-bold text-black">Dashboard Overview</h2>
             <p className="text-[12px] text-gray-400 font-medium mt-0.5">Quick summary of your activity</p>
         </div>
      </div>
      
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        {cards.map((card, idx) => {
          const config = iconMap[card.label] || { icon: Bookmark, color: "#B88F5F", bg: "#FDF8F3", href: "#" };
          const Icon = config.icon;
          
          return (
            <button
              key={idx}
              onClick={() => navigate(config.href)}
              className="group relative flex items-center gap-4 px-6 py-6 rounded-2xl border border-slate-100 bg-white transition-all duration-300 cursor-pointer text-left hover:shadow-lg hover:border-[#B88F5F]/20 hover:-translate-y-1"
            >
              {/* Icon Container */}
              <div className="flex-shrink-0 w-14 h-14 rounded-xl flex items-center justify-center transition-colors group-hover:scale-110 duration-300" 
                   style={{ backgroundColor: config.bg }}>
                <Icon className="w-6 h-6" style={{ color: config.color }} />
              </div>

              {/* Content */}
              <div className="flex-1 min-w-0">
                <p className="text-[12px] font-bold text-gray-400 uppercase tracking-widest mb-1">{card.label}</p>
                <div className="flex items-center justify-between">
                  <p className="text-2xl font-black text-black tabular-nums">{card.count}</p>
                  <div className="w-8 h-8 rounded-full flex items-center justify-center bg-slate-50 group-hover:bg-[#B88F5F]/10 transition-colors">
                     <ArrowRight className="w-4 h-4 text-[#B88F5F] transform group-hover:translate-x-0.5 transition-transform" />
                  </div>
                </div>
              </div>
              
              {/* Subtle hover effect */}
              <div className="absolute top-0 right-0 p-4 opacity-0 group-hover:opacity-100 transition-opacity">
                 <div className="w-1.5 h-1.5 rounded-full bg-[#B88F5F]/20" />
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
};

export default StatsSection;
