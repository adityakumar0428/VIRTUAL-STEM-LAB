import { useEffect, useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";

import {
  faMoon,
  faSun,
  faMagnifyingGlass,
  faBell,
  faChevronDown,
} from "@fortawesome/free-solid-svg-icons";

import { useTheme } from "../context/ThemeContext";
import { supabase } from "../lib/supabase";

function TopNav() {
  const { isDark, toggleTheme } = useTheme();

  const [displayName, setDisplayName] = useState("STEM Learner");
  const [semester, setSemester] = useState("BCA Semester 3");

  useEffect(() => {
    let mounted = true;

    const updateProfile = (user: {
      user_metadata?: Record<string, unknown>;
      email?: string;
    } | null) => {
      if (!mounted) return;

      if (!user) {
        setDisplayName("STEM Learner");
        setSemester("BCA Semester 3");
        return;
      }

      const metadata = user.user_metadata ?? {};

      const name =
        metadata.display_name ||
        metadata.full_name ||
        metadata.name ||
        user.email?.split("@")[0] ||
        "STEM Learner";

      setDisplayName(String(name));
      setSemester(String(metadata.stem_semester || "BCA Semester 3"));
    };

    // Fetch current profile when TopNav mounts.
    supabase.auth.getUser().then(({ data, error }) => {
      if (!error) updateProfile(data.user);
    });

    // Refresh the displayed profile after auth/user metadata changes.
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      updateProfile(session?.user ?? null);
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  const initials =
    displayName
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((word) => word.charAt(0).toUpperCase())
      .join("") || "SL";

  return (
    <header
      className={`sticky top-0 z-40 h-[76px] border-b backdrop-blur-xl transition-colors duration-300 ${
        isDark
          ? "border-blue-950/60 bg-[#06142d]/90"
          : "border-indigo-100 bg-gradient-to-r from-purple-300/95 via-pink/95 to-indigo-50/95"
      }`}
    >
      <div className="flex h-full items-center justify-between px-5 lg:px-8">
        {/* Left Navigation */}
        <div className="flex items-center gap-7">
          {["Explore", "Experiment", "Learn"].map((item, index) => (
            <div key={item} className="flex items-center gap-7">
              {index > 0 && (
                <span className={isDark ? "text-blue-900" : "text-blue-200"}>
                  •
                </span>
              )}
              <button
                type="button"
                className={`text-sm font-medium transition-colors ${
                  isDark
                    ? "text-slate-300 hover:text-purple-400"
                    : "text-slate-600 hover:text-purple-600"
                }`}
              >
                {item}
              </button>
            </div>
          ))}
        </div>

        {/* Right Controls */}
        <div className="flex items-center gap-4">
          {/* Search */}
          <div
            className={`hidden items-center gap-3 rounded-full border px-4 py-2.5 transition-colors xl:flex ${
              isDark
                ? "border-blue-900/60 text-blue-600 shadow-sm hover:border-purple-400"
                : "border-pink-200 bg-white text-blue-600 shadow-sm hover:border-purple-400"
            }`}
          >
            <FontAwesomeIcon
              icon={faMagnifyingGlass}
              className={isDark ? "text-slate-500" : "text-slate-400"}
            />
            <input
              type="text"
              placeholder="Search experiments, topics..."
              className={`w-64 bg-transparent text-sm outline-none ${
                isDark
                  ? "text-white placeholder:text-slate-500"
                  : "text-slate-700 placeholder:text-slate-400"
              }`}
            />
          </div>

          {/* Theme Toggle */}
          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle theme"
            title={isDark ? "Switch to light mode" : "Switch to dark mode"}
            className={`flex h-11 w-11 items-center justify-center rounded-full border transition-all duration-300 ${
              isDark
                ? "border-pink-800 bg-[#071936] text-yellow-400 hover:border-purple-400 hover:bg-blue-950"
                : "border-pink-200 bg-white text-blue-600 shadow-sm hover:border-purple-400 hover:bg-blue-50"
            }`}
          >
            <FontAwesomeIcon
              icon={isDark ? faSun : faMoon}
              className="text-lg transition-transform duration-300"
            />
          </button>

          {/* Notifications */}
          <button
            type="button"
            className={`relative hidden h-10 w-10 items-center justify-center rounded-full transition md:flex ${
              isDark
                ? "text-slate-400 hover:bg-purple-950/60 hover:text-white"
                : "text-slate-500 hover:bg-purple-50 hover:text-blue-600"
            }`}
          >
            <FontAwesomeIcon icon={faBell} />
            <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-red-400" />
          </button>

          <div
            className={`hidden h-8 w-px md:block ${
              isDark ? "bg-blue-900/60" : "bg-blue-100"
            }`}
          />

          {/* Dynamic User Profile */}
          <button type="button" className="hidden items-center gap-3 md:flex">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-purple-500 to-pink-600 text-sm font-bold text-white">
              {initials}
            </div>

            <div className="hidden text-left lg:block">
              <p
                className={`max-w-[160px] truncate text-sm font-semibold ${
                  isDark ? "text-white" : "text-slate-800"
                }`}
              >
                {displayName}
              </p>
              <p
                className={`text-xs ${
                  isDark ? "text-slate-500" : "text-slate-400"
                }`}
              >
                {semester}
              </p>
            </div>

            <FontAwesomeIcon
              icon={faChevronDown}
              className={`text-xs ${
                isDark ? "text-slate-500" : "text-slate-400"
              }`}
            />
          </button>
        </div>
      </div>
    </header>
  );
}

export default TopNav;
