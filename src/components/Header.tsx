import React from "react";
import {
  Sparkles,
  BookOpen,
  BarChart3,
  MapPin,
  Shield,
  Bell,
  Plus,
  Calendar,
} from "lucide-react";

interface HeaderProps {
  activeTab: "journal" | "dashboard" | "atlas" | "admin" | "notifications";
  setActiveTab: (tab: "journal" | "dashboard" | "atlas" | "admin" | "notifications") => void;
  onOpenCalendar?: () => void;
  onNewSession: () => void;
  hasLocationPinned?: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  setActiveTab,
  onOpenCalendar,
  onNewSession,
  hasLocationPinned = false,
}) => {
  interface TabItem {
    id: "journal" | "dashboard" | "atlas" | "admin" | "notifications";
    label: string;
    icon: any;
    badge?: string;
  }

  const tabs: TabItem[] = [
    { id: "journal", label: "Journal Studio", icon: BookOpen },
    { id: "dashboard", label: "Analytics & Mood", icon: BarChart3 },
    { id: "atlas", label: "Map Atlas", icon: MapPin, badge: hasLocationPinned ? "Live" : undefined },
    { id: "admin", label: "Admin & RBAC", icon: Shield },
    { id: "notifications", label: "Dispatches", icon: Bell },
  ];

  return (
    <header className="sticky top-0 z-30 w-full border-b border-slate-800/80 bg-slate-950/80 backdrop-blur-xl transition-colors shrink-0">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 h-16 flex items-center justify-between gap-2 sm:gap-4">
        {/* Brand */}
        <div
          onClick={() => setActiveTab("journal")}
          className="flex items-center gap-2.5 cursor-pointer group shrink-0"
        >
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-600 via-purple-600 to-cyan-500 p-0.5 shadow-md shadow-indigo-500/20 group-hover:shadow-indigo-500/40 transition">
            <div className="w-full h-full bg-slate-950 rounded-[10px] flex items-center justify-center">
              <Sparkles className="w-4.5 h-4.5 text-indigo-400 group-hover:text-cyan-300 transition" />
            </div>
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-bold text-sm sm:text-base text-slate-100 tracking-tight">
                Gemini AI Journal
              </span>
              <span className="text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                Pro
              </span>
            </div>
            <p className="hidden md:block text-[11px] text-slate-400 font-medium">
              Cognitive Clarity & Geo-Atlas
            </p>
          </div>
        </div>

        {/* Center Navigation Tabs */}
        <nav className="hidden lg:flex items-center gap-1 bg-slate-900/90 p-1 rounded-xl border border-slate-800/90 shadow-inner">
          {tabs.map((tab, idx) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id as any)}
                className={`relative flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-medium transition cursor-pointer active:scale-98 ${
                  isActive
                    ? "bg-indigo-600 text-white shadow-sm font-semibold"
                    : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/60"
                }`}
                title={`${tab.label} (Ctrl+${idx + 1})`}
              >
                <Icon className={`w-3.5 h-3.5 ${isActive ? "text-white" : "text-slate-400"}`} />
                <span>{tab.label}</span>
                {tab.badge && (
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Right Actions & Controls */}
        <div className="flex items-center gap-2 sm:gap-2.5">
          {/* New Entry Primary Action */}
          <button
            type="button"
            onClick={onNewSession}
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white text-xs font-semibold shadow-md shadow-indigo-600/20 transition cursor-pointer active:scale-95"
            title="Create New Reflection Session (Ctrl+N)"
          >
            <Plus className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">New Entry</span>
            <kbd className="hidden md:inline-block ml-1 px-1.5 py-0.2 rounded bg-black/20 text-[9px] font-mono text-indigo-200 border border-white/10">
              ⌘N
            </kbd>
          </button>

          {/* Google Calendar Quick Sync */}
          {onOpenCalendar && (
            <button
              type="button"
              onClick={onOpenCalendar}
              className="p-2 sm:px-3 sm:py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-blue-400 hover:text-blue-300 border border-slate-800 hover:border-blue-500/40 transition cursor-pointer flex items-center gap-1.5 active:scale-95"
              title="Google Calendar Tasks & Reminders"
            >
              <Calendar className="w-4 h-4" />
              <span className="hidden xl:inline text-xs font-semibold text-slate-300">Calendar</span>
            </button>
          )}
        </div>
      </div>

      {/* Mobile Sub-Navigation Bar */}
      <div className="lg:hidden flex items-center justify-around border-t border-slate-800/60 bg-slate-950/90 px-2 py-1.5 overflow-x-auto no-scrollbar">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition ${
                isActive
                  ? "bg-indigo-600/30 text-indigo-300 border border-indigo-500/40"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>
    </header>
  );
};

export default Header;
