import { NavLink } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";

import {
  faGaugeHigh,
  faClipboardList,
  faUsers,
  faGear,
  faListAlt,
  faBuilding,
  faXmark,
  faCalendarCheck,
  faClipboardCheck,
} from "@fortawesome/free-solid-svg-icons";
import { useAuth } from "../../context/AuthContext";

const menuItems = [
  {
    name: "Dashboard",
    path: "/dashboard",
    icon: faGaugeHigh,
    roles: ["admin", "employee"],
  },
  {
    name: "Tasks",
    path: "/tasks",
    icon: faClipboardList,
    roles: ["admin", "employee"],
  },
  {
    name: "Attendance Center",
    path: "/attendance/center",
    icon: faCalendarCheck,
    roles: ["admin", "employee"],
  },
  {
    name: "Attendance Records",
    path: "/attendance/records",
    icon: faClipboardCheck,
    roles: ["admin"],
  },
  {
    name: "Employees",
    path: "/employees",
    icon: faUsers,
    roles: ["admin"],
  },
  // { name: "Customers", path: "/customers", icon: faBuilding },
  {
    name: "Master",
    path: "/master",
    icon: faListAlt,
    roles: ["admin"],
  },
  // { name: "Settings", path: "/settings", icon: faGear },
];

const Sidebar = ({ isOpen, onClose }) => {
  const { user } = useAuth();
  const filteredMenuItems = (menuItems || []).filter((item) =>
    item.roles.some(
      (role) => role.toLowerCase() === user?.role?.trim().toLowerCase(),
    ),
  );
  return (
    <>
      {/* Mobile Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-950/50 lg:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={`
  fixed inset-y-0 left-0 z-50
  flex w-64 shrink-0 flex-col
  bg-slate-950 text-white
  transition-transform duration-300
  lg:sticky lg:top-0 lg:h-screen lg:translate-x-0
  ${isOpen ? "translate-x-0" : "-translate-x-full"}
`}
      >
        {/* Logo */}
        <div
          className="flex h-16 items-center justify-between
          border-b border-white/10 px-5"
        >
          <h1 className="text-xl font-bold tracking-tight">
            TaskFlow<span className="text-blue-400">.</span>
          </h1>

          <button
            onClick={onClose}
            className="rounded-lg p-2 text-slate-400
              hover:bg-white/10 lg:hidden"
            aria-label="Close navigation"
          >
            <FontAwesomeIcon icon={faXmark} />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 space-y-1 overflow-y-auto p-4">
          {/* <p
            className="mb-3 px-3 text-xs font-semibold
    uppercase tracking-wider text-slate-500"
          >
            Workspace
          </p> */}

          {(filteredMenuItems || []).map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === "/dashboard"}
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg px-3 py-3
        text-sm font-medium transition-colors
        ${
          isActive
            ? "bg-blue-600 text-white"
            : "text-slate-400 hover:bg-white/10 hover:text-white"
        }`
              }
            >
              <FontAwesomeIcon icon={item.icon} className="w-5 text-base" />
              {item.name}
            </NavLink>
          ))}
        </nav>

        {/* Sidebar Footer */}
        <div className="border-t border-white/10 p-4">
          <div
            className="flex items-center gap-3 rounded-lg
            bg-white/5 p-3"
          >
            <div
              className="flex h-9 w-9 items-center
              justify-center rounded-full bg-blue-600
              text-sm font-semibold"
            >
              TF
            </div>

            <div>
              <p className="text-sm font-medium">TaskFlow</p>
              <p className="text-xs text-slate-400">Management Portal</p>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
