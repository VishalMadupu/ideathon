import React, { useState } from "react";
import {
  X,
  Settings,
  Palette,
  User,
  Shield,
  Bot,
  Key,
  Download,
  Upload,
  Check,
  Sparkles,
  Lock,
} from "lucide-react";
import { UserProfile, ThemeId, AvatarId, JournalSession } from "../types";
import { THEMES, AVATARS } from "../data/mockThemes";
import AvatarIcon from "./AvatarIcon";

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  userProfile: UserProfile;
  onUpdateProfile: (updated: Partial<UserProfile>) => void;
  sessions: JournalSession[];
  onImportSessions?: (sessions: JournalSession[]) => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  userProfile,
  onUpdateProfile,
  sessions,
  onImportSessions,
}) => {
  const [activeTab, setActiveTab] = useState<"avatar" | "theme" | "ai" | "security" | "backup">("avatar");
  const [name, setName] = useState(userProfile.name || "");
  const [bio, setBio] = useState(userProfile.bio || "");
  const [selectedAvatar, setSelectedAvatar] = useState<AvatarId>(userProfile.avatarId);
  const [selectedTheme, setSelectedTheme] = useState<ThemeId>(userProfile.themeId);
  const [aiPersona, setAiPersona] = useState(userProfile.aiPersona || "empathetic");
  const [autoLockMinutes, setAutoLockMinutes] = useState(userProfile.autoLockMinutes || 15);
  const [savedFeedback, setSavedFeedback] = useState(false);

  if (!isOpen) return null;

  const handleSave = () => {
    onUpdateProfile({
      name: name.trim() || "Journal User",
      bio: bio.trim(),
      avatarId: selectedAvatar,
      themeId: selectedTheme,
      aiPersona,
      autoLockMinutes,
    });
    setSavedFeedback(true);
    setTimeout(() => {
      setSavedFeedback(false);
      onClose();
    }, 500);
  };

  const handleExportJSON = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(sessions, null, 2));
    const downloadAnchor = document.createElement("a");
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `gemini_journal_backup_${new Date().toISOString().slice(0, 10)}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const handleImportJSON = (e: React.ChangeEvent<HTMLInputElement>) => {
    const fileReader = new FileReader();
    if (e.target.files && e.target.files[0]) {
      fileReader.readAsText(e.target.files[0], "UTF-8");
      fileReader.onload = (event) => {
        try {
          const parsed = JSON.parse(event.target?.result as string);
          if (Array.isArray(parsed) && onImportSessions) {
            onImportSessions(parsed);
            alert(`Successfully restored ${parsed.length} journal sessions from backup.`);
          }
        } catch (err) {
          alert("Invalid JSON backup file format.");
        }
      };
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in">
      <div className="w-full max-w-2xl rounded-2xl bg-slate-900 border border-slate-800 shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Modal Header */}
        <div className="p-4 sm:p-5 border-b border-slate-800 bg-slate-950/70 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-indigo-500/20 text-indigo-400 flex items-center justify-center border border-indigo-500/30">
              <Settings className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-100">Preferences & Profile Settings</h2>
              <p className="text-xs text-slate-400">
                Customize your visual theme, identity avatar, AI mentor tone, and security rules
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

        {/* Navigation Tabs */}
        <div className="flex items-center gap-1 px-4 sm:px-6 pt-3 border-b border-slate-800 bg-slate-950/40 overflow-x-auto no-scrollbar">
          {[
            { id: "avatar", label: "Identity & Avatar", icon: User },
            { id: "theme", label: "Visual Themes", icon: Palette },
            { id: "ai", label: "AI Persona", icon: Bot },
            { id: "security", label: "Security & Cipher", icon: Shield },
            { id: "backup", label: "Data & Backup", icon: Download },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-t-lg text-xs font-semibold whitespace-nowrap transition cursor-pointer ${
                  isActive
                    ? "text-indigo-300 border-b-2 border-indigo-500 bg-slate-900"
                    : "text-slate-400 hover:text-slate-200"
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Modal Body */}
        <div className="p-4 sm:p-6 overflow-y-auto space-y-4 text-xs">
          {/* TAB 1: AVATAR & IDENTITY */}
          {activeTab === "avatar" && (
            <div className="space-y-4">
              <div className="flex items-center gap-4 p-4 rounded-xl bg-slate-950/60 border border-slate-800">
                <AvatarIcon avatarId={selectedAvatar} size="lg" />
                <div className="space-y-1 flex-1">
                  <label className="block text-[11px] font-semibold text-slate-300">
                    Display Name
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Enter your name or moniker"
                    className="w-full px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-200 text-xs focus:border-indigo-500 focus:outline-hidden"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2">
                  Select Identity Avatar Archetype
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                  {AVATARS.map((av) => {
                    const isSelected = selectedAvatar === av.id;
                    return (
                      <button
                        key={av.id}
                        type="button"
                        onClick={() => setSelectedAvatar(av.id)}
                        className={`p-3 rounded-xl border text-left transition flex items-center gap-2.5 cursor-pointer ${
                          isSelected
                            ? "bg-indigo-950/50 border-indigo-500 shadow-md ring-1 ring-indigo-500/50"
                            : "bg-slate-950/60 border-slate-800 hover:border-slate-700"
                        }`}
                      >
                        <AvatarIcon avatarId={av.id} size="sm" />
                        <div className="overflow-hidden">
                          <p className="font-semibold text-slate-200 text-xs truncate">{av.name}</p>
                          <p className="text-[10px] text-slate-400 truncate">{av.tagline}</p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: THEMES */}
          {activeTab === "theme" && (
            <div className="space-y-3">
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2">
                Atmospheric Visual Themes
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {Object.values(THEMES).map((th) => {
                  const isSelected = selectedTheme === th.id;
                  return (
                    <button
                      key={th.id}
                      type="button"
                      onClick={() => setSelectedTheme(th.id)}
                      className={`p-3.5 rounded-xl border text-left transition cursor-pointer ${
                        isSelected
                          ? "bg-slate-900 border-indigo-500 ring-2 ring-indigo-500/40 shadow-xl"
                          : "bg-slate-950/70 border-slate-800 hover:border-slate-700"
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1.5">
                        <div className="flex items-center gap-2">
                          <span
                            className="w-3.5 h-3.5 rounded-full border border-white/20"
                            style={{ backgroundColor: th.primaryColor }}
                          />
                          <span className="font-bold text-slate-200 text-xs">{th.name}</span>
                        </div>
                        {isSelected && (
                          <span className="text-[10px] font-mono text-indigo-400 font-semibold">
                            Active
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-slate-400">{th.description}</p>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB 3: AI PERSONA */}
          {activeTab === "ai" && (
            <div className="space-y-3">
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2">
                AI Cognitive Reflection Tone
              </label>
              <div className="space-y-2">
                {[
                  {
                    id: "empathetic",
                    name: "Empathetic Sanctuary Guide",
                    desc: "Deep active listening, emotional validation, and gentle self-compassion inquiries.",
                  },
                  {
                    id: "socratic",
                    name: "Socratic Mentor & Challenger",
                    desc: "Probes assumptions, highlights cognitive blind spots, and encourages first-principles reasoning.",
                  },
                  {
                    id: "stoic",
                    name: "Stoic Philosopher",
                    desc: "Focuses on sphere of control, emotional resilience, objective perspectives, and inner calm.",
                  },
                  {
                    id: "cbt",
                    name: "CBT Cognitive Reflector",
                    desc: "Helps reframe automatic negative thoughts into grounded, actionable, balanced evidence.",
                  },
                ].map((item) => (
                  <div
                    key={item.id}
                    onClick={() => setAiPersona(item.id as any)}
                    className={`p-3.5 rounded-xl border transition cursor-pointer ${
                      aiPersona === item.id
                        ? "bg-indigo-950/40 border-indigo-500 ring-1 ring-indigo-500/50 shadow-md"
                        : "bg-slate-950/60 border-slate-800 hover:border-slate-700"
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-bold text-slate-200 text-xs">{item.name}</span>
                      {aiPersona === item.id && (
                        <Check className="w-3.5 h-3.5 text-indigo-400" />
                      )}
                    </div>
                    <p className="text-[11px] text-slate-400">{item.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 4: SECURITY & CIPHER */}
          {activeTab === "security" && (
            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-slate-950/70 border border-slate-800 space-y-2">
                <div className="flex items-center gap-2 text-emerald-400 font-bold text-xs">
                  <Lock className="w-4 h-4" />
                  <span>Zero-Knowledge Client-Side Encryption Suite</span>
                </div>
                <p className="text-[11px] text-slate-400">
                  Your journal entries are encrypted in-memory before being dispatched to Gemini and persisted in private local storage. No plaintext records ever leave your sandbox unauthenticated.
                </p>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                  Inactivity Auto-Lock Timeout
                </label>
                <select
                  value={autoLockMinutes}
                  onChange={(e) => setAutoLockMinutes(parseInt(e.target.value))}
                  className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-200 text-xs focus:border-indigo-500 focus:outline-hidden"
                >
                  <option value={5}>5 Minutes</option>
                  <option value={15}>15 Minutes (Default)</option>
                  <option value={30}>30 Minutes</option>
                  <option value={60}>1 Hour</option>
                </select>
              </div>
            </div>
          )}

          {/* TAB 5: BACKUP & EXPORT */}
          {activeTab === "backup" && (
            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-slate-950/70 border border-slate-800 space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-bold text-slate-200 text-xs">JSON Complete Data Export</h3>
                    <p className="text-[11px] text-slate-400">
                      Download all {sessions.length} sessions, messages, tags, and location coordinates.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleExportJSON}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-medium text-xs transition cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Export JSON</span>
                  </button>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-slate-950/70 border border-slate-800 space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-bold text-slate-200 text-xs">Restore Backup</h3>
                    <p className="text-[11px] text-slate-400">
                      Import a previously exported JSON backup file.
                    </p>
                  </div>
                  <label className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-medium text-xs transition cursor-pointer">
                    <Upload className="w-3.5 h-3.5" />
                    <span>Select Backup File</span>
                    <input
                      type="file"
                      accept=".json"
                      onChange={handleImportJSON}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="p-4 border-t border-slate-800 bg-slate-950/80 flex items-center justify-between">
          <div className="text-[11px] text-slate-400">
            {savedFeedback && (
              <span className="text-emerald-400 font-semibold flex items-center gap-1">
                <Check className="w-3.5 h-3.5" /> Preferences saved!
              </span>
            )}
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-1.5 rounded-lg border border-slate-800 text-slate-300 hover:bg-slate-800 text-xs transition cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSave}
              className="px-4 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs shadow-md shadow-indigo-600/20 transition cursor-pointer active:scale-95 flex items-center gap-1.5"
            >
              <Check className="w-3.5 h-3.5" />
              <span>Save & Apply</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SettingsModal;
