import React from "react";

interface StatItem {
    count: number;
    totalValue: number;
}

interface Props {
  stats: {
    totalStock: StatItem;
    onHold: StatItem;
    sold: StatItem;
    inquiriesToday: StatItem;
  };
}

const StatCardGrid: React.FC<Props> = ({ stats }) => {
  const cards = [
    { 
      icon: "diamond", 
      label: "Total Stock", 
      value: `${stats.totalStock.count.toLocaleString()} `, 
      change: "+0%", // Dynamic change not provided in current payload
      up: true 
    },
    { 
      icon: "up", 
      label: "On Hold Stones", 
      value: `${stats.onHold.count.toLocaleString()} `, 
      change: "+0%",
      up: true 
    },
    { 
      icon: "stone", 
      label: "Sold Stones", 
      value: `${stats.sold.count} `, 
      change: "+0%",
      up: true 
    },
    { 
      icon: "inquiry", 
      label: "Inquiries Today", 
      value: `${stats.inquiriesToday.count} `, 
      change: "+0%",
      up: true 
    },
  ];

  return (
    <div className="lg:grid lg:grid-cols-4 flex flex-col gap-5 border-gray-200 mb-5">
      {cards.map((card, i) => (
        <div key={i} className="bg-white px-6 py-5 border-1 border-[#EBE7DF] rounded-lg">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xl">
              {card.icon === "diamond" && <><svg xmlns="http://www.w3.org/2000/svg" width="27" height="27" viewBox="0 0 24 24" fill="none" stroke="#B88F5F" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-gem-icon lucide-gem"><path d="M10.5 3 8 9l4 13 4-13-2.5-6" /><path d="M17 3a2 2 0 0 1 1.6.8l3 4a2 2 0 0 1 .013 2.382l-7.99 10.986a2 2 0 0 1-3.247 0l-7.99-10.986A2 2 0 0 1 2.4 7.8l2.998-3.997A2 2 0 0 1 7 3z" /><path d="M2 9h20" /></svg></>}
              {card.icon === "up" && <><svg xmlns="http://www.w3.org/2000/svg" width="27" height="27" viewBox="0 0 24 24" fill="none" stroke="#B88F5F" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-arrow-up-right-icon lucide-arrow-up-right"><path d="M7 7h10v10"/><path d="M7 17 17 7"/></svg></>}
              {card.icon === "stone" && <><svg xmlns="http://www.w3.org/2000/svg" width="27" height="27" viewBox="0 0 24 24" fill="none" stroke="#B88F5F" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-package-icon lucide-package"><path d="M11 21.73a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73z"/><path d="M12 22V12"/><polyline points="3.29 7 12 12 20.71 7"/><path d="m7.5 4.27 9 5.15"/></svg></>}
              {card.icon === "inquiry" && <><svg xmlns="http://www.w3.org/2000/svg" width="27" height="27" viewBox="0 0 24 24" fill="none" stroke="#B88F5F" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-copy-icon lucide-copy"><rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></svg></>}
            </span>
            {/* <span
              className={`text-sm font-semibold flex items-center gap-1 px-2 ${card.up ? "text-green-500 bg-green-50 p-1 rounded-2xl" : "text-red-500 bg-red-50 p-1 rounded-2xl"
                }`}
            >
              {card.up ? (
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-arrow-up-right-icon lucide-arrow-up-right"><path d="M7 7h10v10" /><path d="M7 17 17 7" /></svg>
              ) : (
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-arrow-down-left-icon lucide-arrow-down-left"><path d="M17 7 7 17" /><path d="M17 17H7V7" /></svg>
              )}
              {card.change}
            </span> */}
          </div>
          <p className="text-sm text-gray-400 font-poppins">{card.label}</p>
          <p className="text-2xl font-bold text-black font-poppins">{card.value}</p>
        </div>
      ))}
    </div>
  );
};

export default StatCardGrid;