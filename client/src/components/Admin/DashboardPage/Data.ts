export interface StatCard {
  icon: string;
  label: string;
  value: string;
  change: string;
  up: boolean;
}

export interface StockItem {
  name: string;
  value: number;
  color: string;
}

export interface Inquiry {
  id: string;
  client: string;
  stone: string;
  price: string;
  status: "Available" | "On-Hold" | "Sold";
  date: string;
}


export const statCards: StatCard[] = [
  { icon: "diamond", label: "Total Stock", value: "12,485 pcs", change: "+12.5%", up: true },
  { icon: "up", label: "On Hold Stones", value: "8,240 pcs", change: "+12.5%", up: true },
  { icon: "stone", label: "Sold Stones", value: "42 Stones Sold", change: "-2.1%", up: false },
  { icon: "inquiry", label: "Inquiries Today", value: "156 pcs", change: "+8.4%", up: true },
];

export const salesData = [
  { month: "Jan", value: 170000 },
  { month: "Feb", value: 210000 },
  { month: "Mar", value: 240000 },
  { month: "Apr", value: 230000 },
  { month: "May", value: 260000 },
  { month: "Jun", value: 245000 },
  { month: "Jul", value: 255000 },
  { month: "Aug", value: 270000 },
  { month: "Sep", value: 290000 },
  { month: "Oct", value: 300000 },
  { month: "Nov", value: 330000 },
  { month: "Dec", value: 355000 },
];

export const stockDistributionData: StockItem[] = [
  { name: "Solitaire", value: 35, color: "#C9A84C" },
  { name: "Halo Setting", value: 28, color: "#1E2A3A" },
  { name: "Three-Stone", value: 18, color: "#B8943F" },
  { name: "Pave Band", value: 12, color: "#8E9BAA" },
  { name: "Vintage", value: 7, color: "#4A5568" },
];

// export const inquiries: Inquiry[] = [
//   { id: "#ORD-7721", client: "Blue Nile Diamonds", stone: "2.01ct Round F VVS1", price: "$24,500", status: "Available", date: "Feb 15, 2026" },
//   { id: "#ORD-7721", client: "Blue Nile Diamonds", stone: "2.01ct Round F VVS1", price: "$24,500", status: "On-Hold", date: "Feb 15, 2026" },
//   { id: "#ORD-7721", client: "Blue Nile Diamonds", stone: "2.01ct Round F VVS1", price: "$24,500", status: "Sold", date: "Feb 15, 2026" },
//   { id: "#ORD-7721", client: "Blue Nile Diamonds", stone: "2.01ct Round F VVS1", price: "$24,500", status: "On-Hold", date: "Feb 15, 2026" },
//   { id: "#ORD-7721", client: "Blue Nile Diamonds", stone: "2.01ct Round F VVS1", price: "$24,500", status: "Available", date: "Feb 15, 2026" },
// ];