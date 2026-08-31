import React, { useState, useMemo } from "react";
import {
  Search,
  Pin,
  Clock,
  MapPin,
  FileDown,
  Trash2,
  Plus,
  PanelLeftClose,
  PanelLeftOpen,
  Filter,
  Sparkles,
  RefreshCw,
  Tag,
  Smile,
  Calendar,
  X,
  Edit2,
  Check,
} from "lucide-react";
import { JournalSession, JournalMood } from "../types";

interface SidebarProps {
  sessions: JournalSession[];
  currentSessionId: string | null;
  onSelectSession: (id: string) => void;
  onNewSession: () => void;
  onDeleteSession: (e: React.MouseEvent, id: string) => void;
  onDownloadPDF: (e: React.MouseEvent, session: JournalSession) => void;
  onOpenCalendarSession?: (session: JournalSession) => void;
  onTogglePinSession?: (id: string) => void;
  onRenameSession?: (id: string, newTitle: string) => void;
  isOpen: boolean;
  onToggleOpen: () => void;
  isExportingPDF?: boolean;
}

export const Sidebar: React.FC<SidebarProps> = ({
  sessions,
  currentSessionId,
  onSelectSession,
  onNewSession,
  onDeleteSession,
  onDownloadPDF,
  onOpenCalendarSession,
  onTogglePinSession,
  onRenameSession,
  isOpen,
  onToggleOpen,
  isExportingPDF = false,
}) => {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedMoodFilter, setSelectedMoodFilter] = useState<string>("all");
  const [onlyGeoFilter, setOnlyGeoFilter] = useState(false);
  const [editingSessionId, setEditingSessionId] = useState<string | null>(null);
  const [editingTitle, setEditingTitle] = useState("");

  const handleStartRename = (e: React.MouseEvent, session: JournalSession) => {
    e.stopPropagation();
    setEditingSessionId(session.id);
    setEditingTitle(session.title || "");
  };

  const handleSaveRename = (e?: React.MouseEvent | React.FormEvent, sessionId?: string) => {
    if (e) e.stopPropagation();
    const targetId = sessionId || editingSessionId;
    if (targetId && onRenameSession) {
      onRenameSession(targetId, editingTitle.trim() || "Untitled Reflection");
    }
    setEditingSessionId(null);
    setEditingTitle("");
  };

  const handleCancelRename = (e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setEditingSessionId(null);
    setEditingTitle("");
  };

  const moodFilters = ["all", "Reflective", "Grateful", "Breakthrough", "Mindful"] as const;

  const filteredSessions = useMemo(() => {
    return sessions.filter((session) => {
      // Search text match
      const query = searchQuery.toLowerCase().trim();
      const matchesQuery =
        !query ||
        session.title?.toLowerCase().includes(query) ||
        session.location?.placeName?.toLowerCase().includes(query) ||
        session.history.some((m) => m.parts[0]?.text?.toLowerCase().includes(query));

      // Mood match
      const matchesMood =
        selectedMoodFilter === "all" || session.mood === selectedMoodFilter;

      // Geo match
      const matchesGeo = !onlyGeoFilter || !!session.location;

      return matchesQuery && matchesMood && matchesGeo;
    });
  }, [sessions, searchQuery, selectedMoodFilter, onlyGeoFilter]);

  // Sort pinned items to the top, then latest updated
  const sortedSessions = useMemo(() => {
    return [...filteredSessions].sort((a, b) => {
      if (a.pinned && !b.pinned) return -1;
      if (!a.pinned && b.pinned) return 1;
      return (b.updatedAt || b.createdAt) - (a.updatedAt || a.createdAt);
    });
  }, [filteredSessions]);

  return (
    <>
      {/* Mobile/Overlay Backdrop - Click to Close */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/60 backdrop-blur-xs z-30 lg:hidden animate-in fade-in transition-opacity"
          onClick={onToggleOpen}
          aria-label="Close sidebar overlay"
        />
      )}

      <aside
        className={`fixed lg:relative inset-y-0 left-0 z-40 lg:z-10 flex flex-col bg-slate-950/95 lg:bg-slate-950/70 border-r border-slate-800/80 backdrop-blur-xl transition-all duration-300 ease-in-out shrink-0 h-full ${
          isOpen
            ? "w-80 translate-x-0 opacity-100 pointer-events-auto"
            : "-translate-x-full lg:translate-x-0 lg:w-0 lg:overflow-hidden lg:border-none lg:opacity-0 pointer-events-none"
        }`}
      >
        {/* Top Header */}
        <div className="p-3.5 sm:p-4 border-b border-slate-800/80 flex items-center justify-between shrink-0 bg-slate-950/60">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-indigo-500/20 text-indigo-400 flex items-center justify-center border border-indigo-500/30">
              <Clock className="w-3.5 h-3.5" />
            </div>
            <span className="font-bold text-sm text-slate-100 tracking-tight">Journal History</span>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-mono bg-slate-800 text-slate-400 border border-slate-700">
              {sessions.length}
            </span>
          </div>
          <button
            type="button"
            onClick={onToggleOpen}
            className="flex items-center gap-1 px-2.5 py-1 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-800 border border-slate-800/60 hover:border-slate-700 transition cursor-pointer"
            title="Close Sidebar"
          >
            <PanelLeftClose className="w-4 h-4 text-indigo-400" />
            <span className="text-xs font-medium">Close</span>
          </button>
        </div>

        {/* New Session Action */}
        <div className="p-3 border-b border-slate-800/60 shrink-0">
          <button
            type="button"
            onClick={() => {
              onNewSession();
              if (window.innerWidth < 1024) {
                onToggleOpen();
              }
            }}
            className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-xl bg-indigo-600/20 hover:bg-indigo-600/30 text-indigo-300 hover:text-white border border-indigo-500/40 hover:border-indigo-500 text-xs font-semibold shadow-xs transition active:scale-98 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>New Journal Session</span>
          </button>
        </div>

        {/* Search Input */}
        <div className="p-3 pb-2 border-b border-slate-800/40 shrink-0 space-y-2">
          <div className="relative">
            <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-slate-400" />
            <input
              type="text"
              placeholder="Search entries, keywords, locations..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-8.5 pr-8 py-1.5 rounded-lg bg-slate-900/90 border border-slate-800 text-xs text-slate-200 placeholder-slate-400 focus:outline-hidden focus:border-indigo-500 transition"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="absolute right-2.5 top-2.5 text-slate-500 hover:text-slate-300 transition cursor-pointer"
                title="Clear search"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Filter Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pt-1">
            {moodFilters.map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setSelectedMoodFilter(m)}
                className={`px-2 py-0.5 rounded-md text-[10px] font-medium whitespace-nowrap transition cursor-pointer ${
                  selectedMoodFilter === m
                    ? "bg-indigo-600 text-white font-semibold"
                    : "bg-slate-900 text-slate-400 hover:bg-slate-800 hover:text-slate-200 border border-slate-800"
                }`}
              >
                {m === "all" ? "All Moods" : m}
              </button>
            ))}
            <button
              type="button"
              onClick={() => setOnlyGeoFilter(!onlyGeoFilter)}
              className={`px-2 py-0.5 rounded-md text-[10px] font-medium flex items-center gap-1 whitespace-nowrap transition cursor-pointer ${
                onlyGeoFilter
                  ? "bg-emerald-600 text-white font-semibold"
                  : "bg-slate-900 text-slate-400 hover:bg-slate-800 hover:text-slate-200 border border-slate-800"
              }`}
            >
              <MapPin className="w-2.5 h-2.5" />
              <span>Geo Only</span>
            </button>
          </div>
        </div>

        {/* Session List */}
        <div className="flex-1 overflow-y-auto p-2 pb-24 space-y-1.5">
          {sortedSessions.length === 0 ? (
            <div className="p-6 text-center text-slate-400 text-xs space-y-2">
              <Sparkles className="w-6 h-6 text-slate-400 mx-auto" />
              <p>No journal entries match your active filters.</p>
            </div>
          ) : (
            sortedSessions.map((session) => {
              const isSelected = session.id === currentSessionId;
              const formattedTime = new Date(session.updatedAt || session.createdAt).toLocaleDateString([], {
                month: "short",
                day: "numeric",
                hour: "2-digit",
                minute: "2-digit",
              });

              return (
                <div
                  key={session.id}
                  onClick={() => {
                    onSelectSession(session.id);
                    if (window.innerWidth < 1024) {
                      onToggleOpen();
                    }
                  }}
                  className={`group relative p-2.5 rounded-xl border transition cursor-pointer ${
                    isSelected
                      ? "bg-indigo-950/40 border-indigo-500/50 shadow-md shadow-indigo-950/40"
                      : "bg-slate-900/50 hover:bg-slate-900 border-slate-800/70 hover:border-slate-700"
                  }`}
                >
                  {/* Title & Pin Indicator */}
                  {editingSessionId === session.id ? (
                    <div
                      className="flex items-center gap-1 my-0.5"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <input
                        type="text"
                        value={editingTitle}
                        onChange={(e) => setEditingTitle(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            e.preventDefault();
                            handleSaveRename(undefined, session.id);
                          } else if (e.key === "Escape") {
                            e.preventDefault();
                            handleCancelRename();
                          }
                        }}
                        autoFocus
                        className="flex-1 px-2 py-1 text-xs rounded-md bg-slate-950 border border-indigo-500 text-white focus:outline-none focus:ring-1 focus:ring-indigo-400"
                        placeholder="Enter reflection title..."
                      />
                      <button
                        type="button"
                        onClick={(e) => handleSaveRename(e, session.id)}
                        className="p-1 rounded-md bg-indigo-600 hover:bg-indigo-500 text-white transition cursor-pointer"
                        title="Save title (Enter)"
                      >
                        <Check className="w-3 h-3" />
                      </button>
                      <button
                        type="button"
                        onClick={handleCancelRename}
                        className="p-1 rounded-md bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-slate-200 transition cursor-pointer"
                        title="Cancel (Esc)"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-start justify-between gap-1.5">
                      <span
                        onDoubleClick={(e) => {
                          if (onRenameSession) {
                            handleStartRename(e, session);
                          }
                        }}
                        className={`text-xs font-semibold truncate flex-1 ${
                          isSelected ? "text-indigo-200" : "text-slate-200 group-hover:text-white"
                        }`}
                        title="Double-click to rename"
                      >
                        {session.title || "Untitled Reflection"}
                      </span>
                      {session.pinned && (
                        <Pin className="w-3 h-3 text-amber-400 shrink-0 fill-amber-400" />
                      )}
                    </div>
                  )}

                  {/* Location Badge & Mood Tag */}
                  <div className="flex items-center gap-1.5 mt-1.5 flex-wrap">
                    {session.location && (
                      <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-medium bg-emerald-950/40 text-emerald-300 border border-emerald-800/40 truncate max-w-[130px]">
                        <MapPin className="w-2.5 h-2.5 text-emerald-400 shrink-0" />
                        <span className="truncate">{session.location.placeName || "Pinned Location"}</span>
                      </span>
                    )}
                    {session.mood && (
                      <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-medium bg-indigo-950/40 text-indigo-300 border border-indigo-800/40">
                        {session.mood}
                      </span>
                    )}
                  </div>

                  {/* Footer details & Action buttons */}
                  <div className="flex items-center justify-between mt-2 pt-1 border-t border-slate-800/40 text-[11px] text-slate-400">
                    <span className="font-mono text-[10px]">{formattedTime}</span>
                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      {onRenameSession && (
                        <button
                          type="button"
                          onClick={(e) => handleStartRename(e, session)}
                          className="p-1 rounded text-slate-400 hover:text-indigo-400 hover:bg-slate-800 transition cursor-pointer"
                          title="Rename reflection title"
                        >
                          <Edit2 className="w-3 h-3" />
                        </button>
                      )}
                      {onTogglePinSession && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onTogglePinSession(session.id);
                          }}
                          className="p-1 rounded text-slate-400 hover:text-amber-400 hover:bg-slate-800 transition"
                          title={session.pinned ? "Unpin session" : "Pin to top"}
                        >
                          <Pin className={`w-3 h-3 ${session.pinned ? "text-amber-400 fill-amber-400" : ""}`} />
                        </button>
                      )}
                      {onOpenCalendarSession && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onOpenCalendarSession(session);
                          }}
                          className="p-1 rounded text-slate-400 hover:text-blue-400 hover:bg-slate-800 transition cursor-pointer"
                          title="Add task/reminder to Google Calendar"
                        >
                          <Calendar className="w-3 h-3" />
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={(e) => onDownloadPDF(e, session)}
                        disabled={isExportingPDF}
                        className="p-1 rounded text-slate-400 hover:text-teal-400 hover:bg-slate-800 transition cursor-pointer"
                        title="Download PDF"
                      >
                        <FileDown className="w-3 h-3" />
                      </button>
                      <button
                        type="button"
                        onClick={(e) => onDeleteSession(e, session.id)}
                        className="p-1 rounded text-slate-400 hover:text-rose-400 hover:bg-rose-950/40 transition cursor-pointer"
                        title="Delete entry"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
