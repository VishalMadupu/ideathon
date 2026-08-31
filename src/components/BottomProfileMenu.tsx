import React, { useState, useRef, useEffect } from "react";
import {
  Shield,
  Settings,
  Calendar,
  LogOut,
  ChevronUp,
  User,
  Sparkles,
} from "lucide-react";
import { UserProfile, UserRole } from "../types";
import AvatarIcon from "./AvatarIcon";

interface BottomProfileMenuProps {
  user: any;
  userProfile: UserProfile;
  onOpenSettings: () => void;
  onOpenCalendar?: () => void;
  onNavigateTab: (tab: "admin" | "journal" | "dashboard" | "atlas" | "notifications") => void;
  onChangeRole: (role: UserRole) => void;
  onSignOut: () => void;
}

export const BottomProfileMenu: React.FC<BottomProfileMenuProps> = ({
  user,
  userProfile,
  onOpenSettings,
  onOpenCalendar,
  onNavigateTab,
  onChangeRole,
  onSignOut,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent | TouchEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
      document.addEventListener("touchstart", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("touchstart", handleClickOutside);
    };
  }, [isOpen]);

  return (
    <div className="fixed bottom-4 left-4 z-50" ref={menuRef}>
      {/* Upward Pop-up Dropdown */}
      {isOpen && (
        <div className="absolute bottom-full left-0 mb-3 w-72 p-2.5 rounded-2xl bg-slate-900/95 border border-slate-800 shadow-2xl backdrop-blur-2xl animate-in fade-in slide-in-from-bottom-2 duration-200">
          {/* Profile Header */}
          <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-800/80 mb-2 flex items-center gap-3">
            <AvatarIcon avatarId={userProfile.avatarId} size="md" />
            <div className="overflow-hidden flex-1">
              <p className="text-xs font-bold text-slate-100 truncate">
                {userProfile.name || user?.email || "Journal User"}
              </p>
              <p className="text-[11px] text-slate-400 truncate">{user?.email}</p>
              <div className="mt-1 flex items-center gap-1.5">
                <span className="text-[10px] font-mono uppercase font-semibold px-1.5 py-0.5 rounded bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                  {userProfile.role} Role
                </span>
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              </div>
            </div>
          </div>

          {/* Role Switcher (RBAC Demo) */}
          <div className="px-2 py-1.5 border-b border-slate-800/80 mb-1.5">
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5 flex items-center gap-1">
              <Shield className="w-3 h-3 text-emerald-400" />
              <span>Switch Role (RBAC)</span>
            </p>
            <div className="grid grid-cols-3 gap-1">
              {(["admin", "coach", "member"] as UserRole[]).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => {
                    onChangeRole(r);
                    setIsOpen(false);
                  }}
                  className={`py-1 rounded-lg text-[10px] font-bold capitalize transition cursor-pointer ${
                    userProfile.role === r
                      ? "bg-indigo-600 text-white shadow-xs"
                      : "bg-slate-800/80 text-slate-300 hover:bg-slate-800 hover:text-white"
                  }`}
                >
                  {r}
                </button>
              ))}
            </div>
          </div>

          {/* Menu Action Items */}
          <div className="space-y-0.5">
            <button
              type="button"
              onClick={() => {
                onOpenSettings();
                setIsOpen(false);
              }}
              className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs text-slate-300 hover:text-white hover:bg-slate-800 transition cursor-pointer"
            >
              <Settings className="w-4 h-4 text-slate-400" />
              <span>Account & AI Settings</span>
            </button>

            {onOpenCalendar && (
              <button
                type="button"
                onClick={() => {
                  onOpenCalendar();
                  setIsOpen(false);
                }}
                className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs text-blue-300 hover:text-white hover:bg-blue-950/40 transition cursor-pointer"
              >
                <Calendar className="w-4 h-4 text-blue-400" />
                <span>Google Calendar Sync</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                onNavigateTab("admin");
                setIsOpen(false);
              }}
              className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs text-slate-300 hover:text-white hover:bg-slate-800 transition cursor-pointer"
            >
              <Shield className="w-4 h-4 text-emerald-400" />
              <span>Admin Control Dashboard</span>
            </button>

            <div className="border-t border-slate-800/80 my-1" />

            <button
              type="button"
              onClick={() => {
                onSignOut();
                setIsOpen(false);
              }}
              className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs text-rose-400 hover:text-rose-300 hover:bg-rose-950/30 transition cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      )}

      {/* Bottom Left Avatar Trigger Button */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className={`group flex items-center gap-2 p-1.5 pr-3 rounded-full bg-slate-900/95 hover:bg-slate-850 border shadow-xl backdrop-blur-xl transition-all duration-200 cursor-pointer active:scale-95 ${
          isOpen
            ? "border-indigo-500/80 ring-2 ring-indigo-500/30 shadow-indigo-950/50"
            : "border-slate-800 hover:border-slate-700 shadow-black/60"
        }`}
        title="User Account & Role Menu"
        aria-label="User Account Menu"
        aria-expanded={isOpen}
      >
        <div className="relative">
          <AvatarIcon avatarId={userProfile.avatarId} size="sm" />
          <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-400 border-2 border-slate-950" />
        </div>

        <div className="flex flex-col text-left">
          <span className="text-xs font-semibold text-slate-200 group-hover:text-white truncate max-w-[110px]">
            {userProfile.name || user?.email?.split("@")[0] || "Profile"}
          </span>
          <span className="text-[9px] font-mono uppercase text-indigo-400 leading-none">
            {userProfile.role}
          </span>
        </div>

        <ChevronUp
          className={`w-3.5 h-3.5 text-slate-400 group-hover:text-slate-200 transition-transform duration-200 ${
            isOpen ? "rotate-180 text-indigo-400" : ""
          }`}
        />
      </button>
    </div>
  );
};

export default BottomProfileMenu;
