import {
  Home,
  ClipboardList,
  Upload,
  FileText,
  User,
  LogOut,
} from "lucide-react";

export const adminNav = [
  {
    section: "MAIN",
    items: [
      { label: "Dashboard", path: "/admin/dashboard", icon: Home },
    ],
  },
  {
    section: "INVENTORY",
    items: [
      { label: "Stock List", path: "/admin/stock", icon: ClipboardList },
    ],
  },
  {
    section: "SALES",
    items: [
      { label: "Inquiries", path: "/admin/inquiries", icon: FileText },
      { label: "Order History", path: "/admin/orders", icon: FileText },
      { label: "Profile", path: "/admin/profile", icon: User },
      { label: "Logout", path: "/logout", icon: LogOut },
    ],
  },
];