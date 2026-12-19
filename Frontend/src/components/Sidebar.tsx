import { useEffect, useState } from "react";
import { NavLink } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";

import {
  faHouse,
  faGaugeHigh,
  faFlask,
  faBookOpen,
  faFlaskVial,
  faChartColumn,
  faListCheck,
  faGear,
  faBars,
} from "@fortawesome/free-solid-svg-icons";

import { useTheme } from "../context/ThemeContext";

const menuItems = [
  {
    name: "Home",
    path: "/",
    icon: faHouse,
  },
  {
    name: "Dashboard",
    path: "/dashboard",
    icon: faGaugeHigh,
  },
  {
    name: "Experiments",
    path: "/experiments",
    icon: faFlask,
  },
  {
    name: "Courses",
    path: "/courses",
    icon: faBookOpen,
  },
  {
    name: "My Lab",
    path: "/my-lab",
    icon: faFlaskVial,
  },
  {
    name: "Progress",
    path: "/progress",
    icon: faChartColumn,
  },
  {
    name: "Assignments",
    path: "/assignments",
    icon: faListCheck,
  },
  {
    name: "Settings",
    path: "/settings",
    icon: faGear,
  },
];

function Sidebar() {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const { isDark } = useTheme();

  useEffect(() => {
    const savedState = localStorage.getItem(
      "stem-sidebar-collapsed"
    );

    if (savedState === "true") {
      setIsCollapsed(true);
    }
  }, []);

  const toggleSidebar = () => {
    const nextState = !isCollapsed;

    setIsCollapsed(nextState);

    localStorage.setItem(
      "stem-sidebar-collapsed",
      String(nextState)
    );
  };

  return (
    <aside
      className={`hidden min-h-screen shrink-0 flex-col border-r transition-all duration-300 ease-in-out lg:flex ${
        isCollapsed ? "w-[76px]" : "w-64"
      } ${
        isDark
          ? "border-blue-950/60 bg-[#06142d] text-white"
          : "border-indigo-100 bg-gradient-to-b from-purple-300 via-pink-200 to-indigo-100 text-slate-800"
      }`}
    >
      {/* LOGO */}
      <div
        className={`border-b py-6 transition-all duration-300 ${
          isCollapsed ? "px-3" : "px-6"
        } ${
          isDark
            ? "border-blue-950/60"
            : "border-indigo-100"
        }`}
      >
        <div
          className={`flex items-center ${
            isCollapsed
              ? "justify-center"
              : "gap-3"
          }`}
        >
          <div className="group flex cursor-pointer items-center gap-3">
           <img
              src="/images/logo/logo.png"
              alt="Virtual STEM Lab"
              className="h-12 w-12 object-contain transition-all duration-300 ease-out group-hover:scale-110 group-hover:drop-shadow-[0_0_12px_rgba(236,72,160,0.65)]"
            />
          </div>

          <div
            className={`overflow-hidden whitespace-nowrap transition-all duration-300 ${
              isCollapsed
                ? "w-0 opacity-0"
                : "w-auto opacity-100"
            }`}
          >
            <h1
              className={`text-lg font-bold tracking-tight ${
                isDark
                  ? "text-white"
                  : "text-slate-800"
              }`}
            >
              Virtual{" "}
              <span className="bg-gradient-to-r from-blue-600 via-cyan-600 to-purple-700 bg-clip-text text-transparent font-extrabold">
                STEM
              </span>{" "}
              Lab
            </h1>

            <p
              className={`text-xs ${
                isDark
                  ? "text-slate-500"
                  : "text-slate-400"
              }`}
            >
             
            </p>
          </div>
        </div>

        {/* Collapse Button */}
        <div
          className={`mt-5 flex ${
            isCollapsed
              ? "justify-center"
              : "justify-end"
          }`}
        >
          <button
            type="button"
            onClick={toggleSidebar}
            title={
              isCollapsed
                ? "Expand sidebar"
                : "Collapse sidebar"
            }
            aria-label={
              isCollapsed
                ? "Expand sidebar"
                : "Collapse sidebar"
            }
            className={`flex h-8 w-8 items-center justify-center rounded-lg border transition-all duration-200 ${
              isDark
                ? "border-blue-900/60 bg-blue-950/40 text-slate-400 hover:border-cyan-500/60 hover:bg-cyan-500/10 hover:text-cyan-400"
                : "border-slate-200 bg-slate-100 text-slate-500 hover:border-cyan-400 hover:bg-cyan-50 hover:text-cyan-600"
            }`}
          >
            <FontAwesomeIcon icon={faBars} />
          </button>
        </div>
      </div>

      {/* NAVIGATION */}
      <nav
        className={`flex-1 py-6 ${
          isCollapsed ? "px-3" : "px-4"
        }`}
      >
        <div
          className={`mb-3 overflow-hidden transition-all duration-300 ${
            isCollapsed
              ? "h-0 opacity-0"
              : "h-auto opacity-100"
          }`}
        >
          <p
            className={`px-3 text-[10px] font-semibold uppercase tracking-[0.2em] ${
              isDark
                ? "text-slate-600"
                : "text-slate-400"
            }`}
          >
            Navigation
          </p>
        </div>

        <div className="space-y-2">
          {menuItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === "/"}
              title={
                isCollapsed
                  ? item.name
                  : undefined
              }
              className={({ isActive }) =>
                `group flex items-center rounded-xl py-3.5 text-sm font-medium transition-all duration-200 ${
                  isCollapsed
                    ? "justify-center px-0"
                    : "gap-4 px-4"
                } ${
                  isActive
                    ? "bg-gradient-to-r from-indigo-400 to-pink-500 text-white shadow-lg shadow-blue-600/20"
                    : isDark
                      ? "text-slate-400 hover:bg-blue-950/50 hover:text-white"
                      : "text-slate-600 hover:bg-purple-50 hover:text-indigo-700"
                }`
              }
            >
              <span
                className={`flex shrink-0 justify-center text-lg ${
                  isCollapsed
                    ? "w-6"
                    : "w-6"
                }`}
              >
                <FontAwesomeIcon
                  icon={item.icon}
                />
              </span>

              <span
                className={`overflow-hidden whitespace-nowrap transition-all duration-300 ${
                  isCollapsed
                    ? "w-0 opacity-0"
                    : "w-auto opacity-100"
                }`}
              >
                {item.name}
              </span>
            </NavLink>
          ))}
        </div>
      </nav>

      {/* QUOTE */}
      <div
        className={`overflow-hidden transition-all duration-300 ${
          isCollapsed
            ? "m-0 h-0 opacity-0"
            : "m-4 h-auto opacity-100"
        }`}
      >
        <div
          className={`rounded-2xl border p-5 ${
            isDark
              ? "border-blue-900/50 bg-gradient-to-br from-blue-950/60 to-cyan-950/30"
              : "border-blue-100 bg-gradient-to-br from-blue-50 to-cyan-50"
          }`}
        >
          <div className="mb-3 text-2xl text-cyan-400">
            <FontAwesomeIcon icon={faFlask} />
          </div>

          <p
            className={`text-sm italic leading-6 ${
              isDark
                ? "text-slate-300"
                : "text-slate-600"
            }`}
          >
            “Real experiments,
            <br />
            virtual freedom.”
          </p>

          <div className="mt-4 h-0.5 w-10 bg-cyan-400" />
        </div>
      </div>
    </aside>
  );
}

export default Sidebar;