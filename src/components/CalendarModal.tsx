import React, { useState, useEffect } from "react";
import {
  Calendar,
  Clock,
  MapPin,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
  Plus,
  RefreshCw,
  Bell,
  Sparkles,
  X,
  FileText,
  CalendarDays,
  Check,
} from "lucide-react";
import { JournalSession } from "../types";
import {
  isCalendarConnected,
  requestCalendarAuth,
  disconnectCalendar,
  createCalendarTaskEvent,
  fetchUpcomingCalendarEvents,
  GoogleCalendarEvent,
  CalendarEventPayload,
} from "../lib/calendar";

interface CalendarModalProps {
  isOpen: boolean;
  onClose: () => void;
  session?: JournalSession | null;
  initialTaskSummary?: string;
  initialNotes?: string;
}

export const CalendarModal: React.FC<CalendarModalProps> = ({
  isOpen,
  onClose,
  session,
  initialTaskSummary = "",
  initialNotes = "",
}) => {
  const [isConnected, setIsConnected] = useState(isCalendarConnected());
  const [isAuthenticating, setIsAuthenticating] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isLoadingEvents, setIsLoadingEvents] = useState(false);
  const [upcomingEvents, setUpcomingEvents] = useState<GoogleCalendarEvent[]>([]);
  const [statusMessage, setStatusMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [createdEventLink, setCreatedEventLink] = useState<string | null>(null);

  // Form Fields
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [locationStr, setLocationStr] = useState("");
  const [date, setDate] = useState("");
  const [startTime, setStartTime] = useState("09:00");
  const [durationMinutes, setDurationMinutes] = useState(30);
  const [reminderMinutes, setReminderMinutes] = useState(15);
  const [activeTab, setActiveTab] = useState<"create" | "schedule">("create");

  // Populate defaults from current journal session
  useEffect(() => {
    if (isOpen) {
      setIsConnected(isCalendarConnected());
      setStatusMessage(null);
      setCreatedEventLink(null);

      // Default date to tomorrow
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      const defaultDateStr = tomorrow.toISOString().split("T")[0];
      setDate(defaultDateStr);

      // Title default
      if (initialTaskSummary) {
        setTitle(initialTaskSummary);
      } else if (session?.title) {
        setTitle(`Action Task: ${session.title}`);
      } else {
        setTitle("Follow up on Journal Reflection");
      }

      // Notes / Description default
      if (initialNotes) {
        setDescription(initialNotes);
      } else if (session) {
        const keyPoints: string[] = [];
        if (session.mood) keyPoints.push(`Mood Context: ${session.mood}`);
        if (session.location?.placeName) keyPoints.push(`Sanctuary: ${session.location.placeName}`);
        
        // Extract latest thoughts or user prompts
        const userMsgs = session.history
          .filter((m) => m.role === "user")
          .map((m) => m.parts[0]?.text)
          .filter(Boolean);
        const aiSummary = session.summary || (session.history.find(m => m.role === "model")?.parts[0]?.text?.slice(0, 300) + "...");

        const sessionNotes = [
          `--- Journal Reflection Notes ---`,
          `Session: ${session.title || "Untitled"}`,
          ...keyPoints,
          ``,
          `Key Reflection Focus:`,
          userMsgs.slice(-2).join("\n\n") || "No detailed log entries.",
          ``,
          `Gemini Actionable Insights:`,
          aiSummary || "Review clarity goals.",
          ``,
          `Saved directly from Gemini AI Journal on ${new Date().toLocaleDateString()}`
        ].join("\n");

        setDescription(sessionNotes);
      } else {
        setDescription("Journal follow-up task and reflection notes.");
      }

      // Location default
      if (session?.location?.placeName) {
        setLocationStr(`${session.location.placeName}${session.location.city ? `, ${session.location.city}` : ""}`);
      } else {
        setLocationStr("");
      }

      if (isCalendarConnected()) {
        loadUpcomingEvents();
      }
    }
  }, [isOpen, session, initialTaskSummary, initialNotes]);

  const loadUpcomingEvents = async () => {
    try {
      setIsLoadingEvents(true);
      const events = await fetchUpcomingCalendarEvents(5);
      setUpcomingEvents(events);
    } catch (err: any) {
      console.warn("Failed to load events:", err);
    } finally {
      setIsLoadingEvents(false);
    }
  };

  const handleConnectCalendar = async () => {
    setIsAuthenticating(true);
    setStatusMessage(null);
    try {
      await requestCalendarAuth();
      setIsConnected(true);
      setStatusMessage({ type: "success", text: "Google Calendar successfully connected!" });
      loadUpcomingEvents();
    } catch (err: any) {
      console.error("Auth error:", err);
      setStatusMessage({
        type: "error",
        text: err.message || "Failed to authorize with Google Calendar. Please try again.",
      });
    } finally {
      setIsAuthenticating(false);
    }
  };

  const handleDisconnect = () => {
    disconnectCalendar();
    setIsConnected(false);
    setUpcomingEvents([]);
    setStatusMessage({ type: "success", text: "Disconnected from Google Calendar." });
  };

  const handleCreateEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setStatusMessage({ type: "error", text: "Please enter a task or event title." });
      return;
    }

    if (!isConnected) {
      setStatusMessage({ type: "error", text: "Please connect your Google Calendar first." });
      return;
    }

    setIsSaving(true);
    setStatusMessage(null);
    setCreatedEventLink(null);

    try {
      // Calculate start & end ISO times
      const [hours, minutes] = startTime.split(":").map(Number);
      const startDateTime = new Date(date);
      startDateTime.setHours(hours || 9, minutes || 0, 0, 0);

      const endDateTime = new Date(startDateTime.getTime() + durationMinutes * 60 * 1000);

      const payload: CalendarEventPayload = {
        summary: title.trim(),
        description: description.trim(),
        location: locationStr.trim() || undefined,
        startTime: startDateTime.toISOString(),
        endTime: endDateTime.toISOString(),
        remindersMinutes: reminderMinutes,
      };

      const result = await createCalendarTaskEvent(payload);

      setStatusMessage({
        type: "success",
        text: `Reminder & Notes successfully added to Google Calendar!`,
      });

      if (result.htmlLink) {
        setCreatedEventLink(result.htmlLink);
      }

      // Refresh schedule preview
      loadUpcomingEvents();
    } catch (err: any) {
      console.error("Create calendar event failed:", err);
      setStatusMessage({
        type: "error",
        text: err.message || "Failed to schedule event in Google Calendar.",
      });
    } finally {
      setIsSaving(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-md animate-in fade-in">
      <div className="w-full max-w-2xl bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-slate-800 bg-slate-950/80 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-600 p-0.5 shadow-md shadow-blue-500/20">
              <div className="w-full h-full bg-slate-950 rounded-[10px] flex items-center justify-center">
                <Calendar className="w-4 h-4 text-blue-400" />
              </div>
            </div>
            <div>
              <h2 className="text-sm sm:text-base font-bold text-slate-100 flex items-center gap-2">
                <span>Google Calendar Sync</span>
                {isConnected ? (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                    <CheckCircle2 className="w-2.5 h-2.5" /> Connected
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-amber-500/20 text-amber-300 border border-amber-500/30">
                    Setup Required
                  </span>
                )}
              </h2>
              <p className="text-xs text-slate-400">
                Schedule reminders and save reflection notes directly to your Google Calendar
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tab switcher */}
        <div className="flex items-center border-b border-slate-800 bg-slate-950/40 px-4 pt-2 gap-2">
          <button
            type="button"
            onClick={() => setActiveTab("create")}
            className={`flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-t-lg transition border-b-2 cursor-pointer ${
              activeTab === "create"
                ? "border-blue-500 text-blue-400 bg-slate-900/60"
                : "border-transparent text-slate-400 hover:text-slate-200"
            }`}
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Task & Reminder</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveTab("schedule");
              if (isConnected) loadUpcomingEvents();
            }}
            className={`flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-t-lg transition border-b-2 cursor-pointer ${
              activeTab === "schedule"
                ? "border-blue-500 text-blue-400 bg-slate-900/60"
                : "border-transparent text-slate-400 hover:text-slate-200"
            }`}
          >
            <CalendarDays className="w-3.5 h-3.5" />
            <span>Upcoming Schedule</span>
            {upcomingEvents.length > 0 && (
              <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-slate-800 text-slate-300">
                {upcomingEvents.length}
              </span>
            )}
          </button>
        </div>

        {/* Status / feedback toast */}
        {statusMessage && (
          <div
            className={`mx-4 mt-3 p-3 rounded-xl text-xs flex items-center justify-between gap-2 border ${
              statusMessage.type === "success"
                ? "bg-emerald-950/40 border-emerald-700/50 text-emerald-300"
                : "bg-rose-950/40 border-rose-700/50 text-rose-300"
            }`}
          >
            <div className="flex items-center gap-2">
              {statusMessage.type === "success" ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              ) : (
                <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
              )}
              <span>{statusMessage.text}</span>
            </div>
            {createdEventLink && (
              <a
                href={createdEventLink}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-medium text-[11px] transition shadow-xs"
              >
                <span>View Event</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            )}
          </div>
        )}

        {/* Body Content */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">
          {/* Auth Bar */}
          {!isConnected ? (
            <div className="p-4 rounded-xl bg-gradient-to-r from-blue-950/40 via-indigo-950/40 to-slate-900 border border-blue-800/40 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-xs font-bold text-blue-300">
                  <Calendar className="w-4 h-4" />
                  <span>Connect your Google Account</span>
                </div>
                <p className="text-[11px] text-slate-400 max-w-md leading-relaxed">
                  Authorize Google Calendar to schedule personalized reflection reminders, habits, and tasks directly into your calendar.
                </p>
              </div>

              <button
                type="button"
                onClick={handleConnectCalendar}
                disabled={isAuthenticating}
                className="px-4 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white text-xs font-semibold rounded-xl transition shadow-md shadow-blue-600/30 flex items-center gap-2 disabled:opacity-50 cursor-pointer active:scale-95 shrink-0"
              >
                {isAuthenticating ? (
                  <>
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    <span>Authorizing...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Authorize Calendar</span>
                  </>
                )}
              </button>
            </div>
          ) : (
            <div className="flex items-center justify-between px-3 py-2 rounded-xl bg-slate-950/60 border border-slate-800 text-xs">
              <div className="flex items-center gap-2 text-slate-300">
                <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                <span>Connected to Google Calendar</span>
              </div>
              <button
                type="button"
                onClick={handleDisconnect}
                className="text-[11px] text-slate-400 hover:text-rose-400 transition cursor-pointer"
              >
                Disconnect
              </button>
            </div>
          )}

          {activeTab === "create" ? (
            <form onSubmit={handleCreateEvent} className="space-y-4">
              {/* Event Title */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Task / Reminder Title *
                </label>
                <div className="relative">
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g., Morning mindfulness review & action on work boundaries"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm text-slate-100 placeholder-slate-500 focus:outline-hidden focus:border-blue-500 transition"
                    required
                  />
                </div>
              </div>

              {/* Quick Timing Preset Chips */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-[11px] font-semibold text-slate-400">Quick Presets</span>
                  <span className="text-[10px] text-slate-500">Auto-fill schedule</span>
                </div>
                <div className="flex items-center gap-1.5 flex-wrap">
                  {[
                    {
                      label: "Tomorrow Morning (9 AM)",
                      getDate: () => {
                        const d = new Date();
                        d.setDate(d.getDate() + 1);
                        return d.toISOString().split("T")[0];
                      },
                      time: "09:00",
                      duration: 30,
                    },
                    {
                      label: "Tomorrow Afternoon (2 PM)",
                      getDate: () => {
                        const d = new Date();
                        d.setDate(d.getDate() + 1);
                        return d.toISOString().split("T")[0];
                      },
                      time: "14:00",
                      duration: 30,
                    },
                    {
                      label: "Tonight (7 PM)",
                      getDate: () => new Date().toISOString().split("T")[0],
                      time: "19:00",
                      duration: 15,
                    },
                    {
                      label: "Sunday Review (10 AM)",
                      getDate: () => {
                        const d = new Date();
                        const day = d.getDay();
                        const diff = (7 - day) % 7 || 7;
                        d.setDate(d.getDate() + diff);
                        return d.toISOString().split("T")[0];
                      },
                      time: "10:00",
                      duration: 45,
                    },
                  ].map((preset, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => {
                        setDate(preset.getDate());
                        setStartTime(preset.time);
                        setDurationMinutes(preset.duration);
                      }}
                      className="px-2.5 py-1 rounded-lg bg-slate-950/80 hover:bg-slate-800 border border-slate-800 text-[11px] font-medium text-slate-300 hover:text-white transition cursor-pointer active:scale-95"
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Date & Time Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {/* Date */}
                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1 flex items-center gap-1">
                    <Calendar className="w-3 h-3 text-blue-400" />
                    <span>Date</span>
                  </label>
                  <input
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-hidden focus:border-blue-500 transition"
                    required
                  />
                </div>

                {/* Time */}
                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1 flex items-center gap-1">
                    <Clock className="w-3 h-3 text-indigo-400" />
                    <span>Start Time</span>
                  </label>
                  <input
                    type="time"
                    value={startTime}
                    onChange={(e) => setStartTime(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-hidden focus:border-blue-500 transition"
                    required
                  />
                </div>

                {/* Duration */}
                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1 flex items-center gap-1">
                    <Clock className="w-3 h-3 text-cyan-400" />
                    <span>Duration</span>
                  </label>
                  <select
                    value={durationMinutes}
                    onChange={(e) => setDurationMinutes(Number(e.target.value))}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-hidden focus:border-blue-500 transition"
                  >
                    <option value={15}>15 minutes (Quick check-in)</option>
                    <option value={30}>30 minutes (Standard reflection)</option>
                    <option value={45}>45 minutes (Deep work)</option>
                    <option value={60}>1 hour (Mindful block)</option>
                    <option value={120}>2 hours</option>
                  </select>
                </div>
              </div>

              {/* Location & Reminder row */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {/* Location */}
                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1 flex items-center gap-1">
                    <MapPin className="w-3 h-3 text-emerald-400" />
                    <span>Location / Sanctuary (Optional)</span>
                  </label>
                  <input
                    type="text"
                    value={locationStr}
                    onChange={(e) => setLocationStr(e.target.value)}
                    placeholder="e.g., Mountain View Sanctuary or Home Desk"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 placeholder-slate-500 focus:outline-hidden focus:border-blue-500 transition"
                  />
                </div>

                {/* Notification Alert / Reminder */}
                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1 flex items-center gap-1">
                    <Bell className="w-3 h-3 text-amber-400" />
                    <span>Notification Reminder</span>
                  </label>
                  <select
                    value={reminderMinutes}
                    onChange={(e) => setReminderMinutes(Number(e.target.value))}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-hidden focus:border-blue-500 transition"
                  >
                    <option value={5}>5 minutes before</option>
                    <option value={10}>10 minutes before</option>
                    <option value={15}>15 minutes before (Recommended)</option>
                    <option value={30}>30 minutes before</option>
                    <option value={60}>1 hour before</option>
                    <option value={1440}>1 day before</option>
                  </select>
                </div>
              </div>

              {/* Reflection Notes & Context */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                    <FileText className="w-3.5 h-3.5 text-blue-400" />
                    <span>Saved Notes & Key Insights</span>
                  </label>
                  <span className="text-[10px] text-slate-400">Included in Google Calendar event description</span>
                </div>
                <textarea
                  rows={5}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Notes, bullet points, and AI-generated insights to review during the scheduled event..."
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-slate-200 placeholder-slate-500 focus:outline-hidden focus:border-blue-500 transition font-mono leading-relaxed resize-y"
                />
              </div>

              {/* Action Buttons */}
              <div className="pt-2 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 rounded-xl text-xs font-medium text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition cursor-pointer"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={isSaving || !title.trim()}
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white text-xs font-semibold shadow-md shadow-blue-600/30 transition flex items-center gap-2 disabled:opacity-50 cursor-pointer active:scale-95"
                >
                  {isSaving ? (
                    <>
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                      <span>Saving to Calendar...</span>
                    </>
                  ) : (
                    <>
                      <Calendar className="w-3.5 h-3.5" />
                      <span>Save & Set Reminder in Calendar</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          ) : (
            /* SCHEDULE PREVIEW TAB */
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
                  <CalendarDays className="w-4 h-4 text-blue-400" />
                  <span>Upcoming Google Calendar Schedule</span>
                </h3>
                {isConnected && (
                  <button
                    type="button"
                    onClick={loadUpcomingEvents}
                    disabled={isLoadingEvents}
                    className="text-[11px] text-blue-400 hover:text-blue-300 flex items-center gap-1 transition cursor-pointer"
                  >
                    <RefreshCw className={`w-3 h-3 ${isLoadingEvents ? "animate-spin" : ""}`} />
                    <span>Refresh</span>
                  </button>
                )}
              </div>

              {!isConnected ? (
                <div className="p-8 text-center bg-slate-950/60 rounded-xl border border-slate-800/80 space-y-3">
                  <Calendar className="w-8 h-8 text-slate-600 mx-auto" />
                  <p className="text-xs text-slate-400">
                    Connect your Google Account to view your upcoming calendar events.
                  </p>
                  <button
                    type="button"
                    onClick={handleConnectCalendar}
                    className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold rounded-xl transition shadow-md shadow-blue-600/20 inline-flex items-center gap-2"
                  >
                    <Calendar className="w-3.5 h-3.5" />
                    <span>Connect Google Calendar</span>
                  </button>
                </div>
              ) : isLoadingEvents ? (
                <div className="p-8 text-center text-xs text-slate-400 space-y-2">
                  <RefreshCw className="w-5 h-5 text-blue-400 animate-spin mx-auto" />
                  <p>Loading upcoming calendar schedule...</p>
                </div>
              ) : upcomingEvents.length === 0 ? (
                <div className="p-6 text-center bg-slate-950/60 rounded-xl border border-slate-800/80 text-xs text-slate-400">
                  <Check className="w-6 h-6 text-emerald-400 mx-auto mb-2" />
                  <p>No upcoming events found on your primary calendar.</p>
                </div>
              ) : (
                <div className="space-y-2 max-h-72 overflow-y-auto">
                  {upcomingEvents.map((evt) => {
                    const startDate = evt.start?.dateTime
                      ? new Date(evt.start.dateTime).toLocaleString([], {
                          month: "short",
                          day: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        })
                      : evt.start?.date || "All Day";

                    return (
                      <div
                        key={evt.id}
                        className="p-3 rounded-xl bg-slate-950/80 border border-slate-800 flex items-start justify-between gap-3 hover:border-slate-700 transition"
                      >
                        <div className="space-y-1">
                          <div className="text-xs font-semibold text-slate-200">
                            {evt.summary || "Untitled Event"}
                          </div>
                          <div className="flex items-center gap-3 text-[10px] text-slate-400">
                            <span className="flex items-center gap-1">
                              <Clock className="w-3 h-3 text-blue-400" />
                              {startDate}
                            </span>
                            {evt.location && (
                              <span className="flex items-center gap-1 truncate max-w-[150px]">
                                <MapPin className="w-3 h-3 text-emerald-400" />
                                <span className="truncate">{evt.location}</span>
                              </span>
                            )}
                          </div>
                        </div>

                        {evt.htmlLink && (
                          <a
                            href={evt.htmlLink}
                            target="_blank"
                            rel="noreferrer"
                            className="p-1.5 rounded-lg text-slate-400 hover:text-blue-400 hover:bg-slate-900 transition"
                            title="Open in Google Calendar"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CalendarModal;
