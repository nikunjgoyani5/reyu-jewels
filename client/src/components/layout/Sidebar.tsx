import { NavLink, useNavigate, Link } from "react-router-dom";
import { adminNav } from "../navigation/adminNav";
import { userNav } from "../navigation/userNav";
import logo from "../../assets/images/logo.png";
import { X } from "lucide-react";
import { useAppDispatch } from "../../hooks/reduxHooks";
import { logoutRequest } from "../../redux/auth/authSlice";

/* ================= TYPES ================= */

type NavItem = {
  label: string;
  path: string;
  icon?: any;
};

type AdminGroup = {
  section: string;
  items: NavItem[];
};

interface SidebarProps {
  role: "ADMIN" | "USER";
  isOpen?: boolean;
  setIsOpen?: (isOpen: boolean) => void;
}

/* ================= COMPONENT ================= */

const Sidebar = ({ role, isOpen, setIsOpen }: SidebarProps) => {
  const dispatch = useAppDispatch();

  const navItems: (NavItem | AdminGroup)[] =
    role === "ADMIN" ? adminNav : userNav;

  const RenderLink = ({ item }: { item: NavItem }) => {
  const Icon = item.icon;
  
  return (
    <NavLink
      to={item.path === "/logout" ? "#" : item.path}
      onClick={(e) => {
        if (item.path === "/logout") {
          e.preventDefault();
          dispatch(logoutRequest());
        }
         if (setIsOpen) setIsOpen(false);
      }}
      className={({ isActive }) =>
        `flex items-center gap-3 p-3 pl-6 transition-colors duration-300 font-poppins cursor-pointer ${
          isActive && item.path !== "/logout"
            ? "text-white bg-[#70563F]"
            : "text-[#90A1B9] hover:bg-[#70563F] hover:text-white"
        }`
      }
    >
      {Icon && (
        typeof Icon === "string" ? (
          // Handle img src string
          <img src={Icon} alt="" width={18} height={18} />
        ) : typeof Icon === "function" || typeof Icon === "object" ? (
          // Handle Lucide or React component
          <Icon size={18} />
        ) : null
      )}
      <span className="text-sm font-medium">{item.label}</span>
    </NavLink>
  );
};

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 xl:hidden cursor-pointer"
          onClick={() => setIsOpen && setIsOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed xl:static inset-y-0 left-0 z-50 min-h-screen bg-black flex flex-col xl:w-65 w-65 transition-transform duration-300 ease-in-out ${isOpen ? "translate-x-0" : "-translate-x-full xl:translate-x-0"
          }`}
      >
        <div className="mb-7 mt-7 flex justify-between items-center px-6 xl:justify-center">
          <Link to={role === "ADMIN" ? "/admin/dashboard" : "/user/home"}>
            <img src={logo} alt="Reyu Logo" className="w-37.5 xl:mx-auto cursor-pointer" />
          </Link>
          {setIsOpen && (
            <button
              className="text-white xl:hidden cursor-pointer"
              onClick={() => setIsOpen(false)}
            >
              <X size={24} />
            </button>
          )}
        </div>

        <div className="flex flex-col gap-1">
          {navItems.map((group, index) => {
            if ("section" in group) {
              return (
                <div key={group.section || index} className="mb-4">
                  <p className="px-6 mb-2 text-[10px] font-bold text-gray-500 tracking-widest uppercase">
                    {group.section}
                  </p>
                  <div className="flex flex-col gap-1">
                    {group.items.map((item, idx) => (
                      <RenderLink key={`${group.section}-${idx}`} item={item} />
                    ))}
                  </div>
                </div>
              );
            }

            return <RenderLink key={index} item={group} />;
          })}
        </div>
      </aside>
    </>
  );
};

export default Sidebar;