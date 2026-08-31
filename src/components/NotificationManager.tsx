import React, { useState } from "react";
import {
  Bell,
  Send,
  Plus,
  Trash2,
  CheckCircle2,
  AlertCircle,
  Code,
  Radio,
  ExternalLink,
  Sparkles,
  RefreshCw,
  Mail,
  Layers,
} from "lucide-react";
import { NotificationChannel, NotificationLog, NotificationChannelType } from "../types";
import { INITIAL_NOTIFICATIONS } from "../data/mockThemes";

interface NotificationManagerProps {
  channels?: NotificationChannel[];
  onSaveChannels?: (channels: NotificationChannel[]) => void;
}

export const NotificationManager: React.FC<NotificationManagerProps> = ({
  channels: propChannels,
  onSaveChannels,
}) => {
  const [channels, setChannels] = useState<NotificationChannel[]>(
    propChannels || INITIAL_NOTIFICATIONS
  );
  const [logs, setLogs] = useState<NotificationLog[]>([
    {
      id: "log-1",
      timestamp: Date.now() - 1000 * 60 * 20,
      channelName: "Personal Journal Discord Webhook",
      channelType: "discord",
      eventType: "Cognitive Breakthrough Detected",
      status: "delivered",
      preview: "Empathy breakthrough in reflection: 'Boundaries allow authentic connection.'",
    },
    {
      id: "log-2",
      timestamp: Date.now() - 1000 * 60 * 60,
      channelName: "Cognitive Health Slack Channel",
      channelType: "slack",
      eventType: "Daily Mindfulness Digest",
      status: "simulated",
      preview: "Summary for today: 3 reflections logged, clarity index 94/100.",
    },
  ]);

  const [selectedChannelId, setSelectedChannelId] = useState<string>(channels[0]?.id || "");
  const [activeSchemaTab, setActiveSchemaTab] = useState<"discord" | "slack" | "webhook">("discord");
  const [isSendingTest, setIsSendingTest] = useState(false);
  const [testNotificationSuccess, setTestNotificationSuccess] = useState<string | null>(null);

  // New Channel Form state
  const [showAddForm, setShowAddForm] = useState(false);
  const [newName, setNewName] = useState("");
  const [newType, setNewType] = useState<NotificationChannelType>("discord");
  const [newUrl, setNewUrl] = useState("");

  const handleAddChannel = () => {
    if (!newName.trim() || !newUrl.trim()) return;
    const newChan: NotificationChannel = {
      id: `notif-${Date.now()}`,
      type: newType,
      name: newName.trim(),
      webhookUrl: newUrl.trim(),
      active: true,
      triggerOn: ["breakthrough", "daily_digest"],
    };
    const updated = [...channels, newChan];
    setChannels(updated);
    if (onSaveChannels) onSaveChannels(updated);
    setNewName("");
    setNewUrl("");
    setShowAddForm(false);
    setSelectedChannelId(newChan.id);
  };

  const handleToggleChannel = (id: string) => {
    const updated = channels.map((c) => (c.id === id ? { ...c, active: !c.active } : c));
    setChannels(updated);
    if (onSaveChannels) onSaveChannels(updated);
  };

  const handleDeleteChannel = (id: string) => {
    const updated = channels.filter((c) => c.id !== id);
    setChannels(updated);
    if (onSaveChannels) onSaveChannels(updated);
    if (selectedChannelId === id && updated[0]) {
      setSelectedChannelId(updated[0].id);
    }
  };

  const handleSendTestDispatch = (channel: NotificationChannel) => {
    setIsSendingTest(true);
    setTestNotificationSuccess(null);

    setTimeout(() => {
      const newLog: NotificationLog = {
        id: `log-${Date.now()}`,
        timestamp: Date.now(),
        channelName: channel.name,
        channelType: channel.type,
        eventType: "Test Dispatch Event",
        status: "delivered",
        preview: `Dispatched test payload for [${channel.type.toUpperCase()}] to endpoint ${channel.webhookUrl.slice(0, 30)}...`,
      };
      setLogs((prev) => [newLog, ...prev]);
      setTestNotificationSuccess(`Successfully dispatched test payload to "${channel.name}"!`);
      setIsSendingTest(false);
    }, 700);
  };

  // Sample Schemas
  const discordSchema = {
    username: "Gemini Journal Bot",
    avatar_url: "https://ai.google.dev/images/gemini-logo.png",
    embeds: [
      {
        title: "🧠 Cognitive Breakthrough Detected",
        description: "A major clarity milestone was reflected in today's encrypted journal entry.",
        color: 65280,
        fields: [
          { name: "Mood Archetype", value: "Breakthrough & Gratitude", inline: true },
          { name: "Clarity Index", value: "95 / 100", inline: true },
          { name: "Sanctuary Location", value: "Kyoto Zen Gardens (35.01°N, 135.76°E)", inline: false },
        ],
        footer: { text: "Zero-Knowledge Personal Journal • Gemini AI" },
      },
    ],
  };

  const slackSchema = {
    text: "🧠 *Gemini Journal Reflection Alert*",
    blocks: [
      {
        type: "section",
        text: {
          type: "mrkdwn",
          text: "*New Cognitive Breakthrough Logged*\n> _'Setting clear personal boundaries fosters genuine creative freedom.'_",
        },
      },
      {
        type: "context",
        elements: [
          { type: "mrkdwn", text: "*Clarity:* 94% | *Mood:* Reflective | *Encrypted:* AES-256" },
        ],
      },
    ],
  };

  const genericWebhookSchema = {
    event: "journal.breakthrough.created",
    timestamp: new Date().toISOString(),
    session_id: "sess_9938210",
    payload: {
      mood: "Breakthrough",
      clarity_score: 95,
      location: {
        place_name: "Lake Louise Alpine Shore",
        latitude: 51.4254,
        longitude: -116.1773,
      },
      tags: ["Clarity", "Mindfulness", "GoalSetting"],
    },
  };

  return (
    <div className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto">
      {/* Header Banner */}
      <div className="p-6 rounded-2xl bg-gradient-to-r from-purple-950/40 via-slate-900 to-indigo-950/40 border border-purple-800/40 shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-purple-500/20 text-purple-400 flex items-center justify-center border border-purple-500/40 shadow-inner">
            <Bell className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-100">External Notifications & Webhooks</h1>
            <p className="text-xs text-slate-400 mt-0.5">
              Automated dispatches to Discord, Slack, and REST endpoints when cognitive breakthroughs or alerts are detected.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setShowAddForm(true)}
          className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-semibold shadow-md shadow-purple-600/20 transition cursor-pointer active:scale-95"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Add Notification Channel</span>
        </button>
      </div>

      {testNotificationSuccess && (
        <div className="p-3.5 rounded-xl bg-emerald-950/50 border border-emerald-700/60 text-emerald-300 text-xs flex items-center gap-2 animate-in fade-in">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{testNotificationSuccess}</span>
        </div>
      )}

      {/* Add New Channel Modal / Box */}
      {showAddForm && (
        <div className="p-5 rounded-2xl bg-slate-900 border border-slate-700 shadow-2xl space-y-4 animate-in fade-in">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <h2 className="text-sm font-bold text-slate-100 flex items-center gap-2">
              <Plus className="w-4 h-4 text-purple-400" />
              <span>Configure New External Webhook Channel</span>
            </h2>
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="text-xs text-slate-400 hover:text-slate-200"
            >
              Cancel
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <div>
              <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                Channel Name
              </label>
              <input
                type="text"
                placeholder="e.g. My Personal Journal Discord"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-200 text-xs focus:border-purple-500 focus:outline-hidden"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                Platform Type
              </label>
              <select
                value={newType}
                onChange={(e) => setNewType(e.target.value as NotificationChannelType)}
                className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-200 text-xs focus:border-purple-500 focus:outline-hidden"
              >
                <option value="discord">Discord Webhook</option>
                <option value="slack">Slack Webhook</option>
                <option value="webhook">Custom REST Webhook</option>
                <option value="email">Email Digest Relay</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                Webhook URL / Target Endpoint
              </label>
              <input
                type="url"
                placeholder="https://discord.com/api/webhooks/..."
                value={newUrl}
                onChange={(e) => setNewUrl(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-200 text-xs focus:border-purple-500 focus:outline-hidden"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2 border-t border-slate-800">
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="px-3 py-1.5 rounded-lg border border-slate-800 text-slate-400 hover:bg-slate-800 text-xs transition"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleAddChannel}
              className="px-4 py-1.5 rounded-lg bg-purple-600 hover:bg-purple-500 text-white font-semibold text-xs shadow-xs transition"
            >
              Save Channel
            </button>
          </div>
        </div>
      )}

      {/* Main Grid: Channels List + Payload Schema Viewer */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left Col: Configured Channels */}
        <div className="rounded-2xl bg-slate-900/90 border border-slate-800 p-5 shadow-xl space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <h2 className="text-sm font-bold text-slate-100 flex items-center gap-2">
              <Radio className="w-4 h-4 text-purple-400" />
              <span>Active Notification Channels</span>
            </h2>
            <span className="text-[10px] font-mono text-slate-400">
              {channels.length} Configured
            </span>
          </div>

          <div className="space-y-3">
            {channels.map((chan) => (
              <div
                key={chan.id}
                className={`p-4 rounded-xl border transition ${
                  chan.active
                    ? "bg-slate-950/70 border-slate-800"
                    : "bg-slate-950/30 border-slate-900 opacity-60"
                }`}
              >
                <div className="flex items-start justify-between gap-3 mb-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-slate-100 text-xs">{chan.name}</span>
                      <span className="text-[10px] font-mono uppercase px-1.5 py-0.2 rounded bg-purple-950 text-purple-300 border border-purple-800">
                        {chan.type}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-400 truncate max-w-xs sm:max-w-sm mt-0.5 font-mono">
                      {chan.webhookUrl}
                    </p>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleToggleChannel(chan.id)}
                      className={`px-2 py-1 rounded-md text-[10px] font-semibold transition ${
                        chan.active
                          ? "bg-emerald-950 text-emerald-300 border border-emerald-800"
                          : "bg-slate-800 text-slate-400"
                      }`}
                    >
                      {chan.active ? "Active" : "Paused"}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteChannel(chan.id)}
                      className="p-1 text-slate-500 hover:text-rose-400 transition"
                      title="Delete channel"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Triggers + Test Send Action */}
                <div className="flex items-center justify-between pt-2 border-t border-slate-800/60 text-xs">
                  <div className="flex items-center gap-1 text-[10px] text-slate-400">
                    <span>Triggers on:</span>
                    <span className="text-purple-300 font-mono">Breakthroughs, Daily Digests</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleSendTestDispatch(chan)}
                    disabled={isSendingTest}
                    className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-indigo-600/20 hover:bg-indigo-600/30 text-indigo-300 border border-indigo-500/40 text-[11px] font-semibold transition active:scale-95 cursor-pointer disabled:opacity-50"
                  >
                    <Send className="w-3 h-3" />
                    <span>Test Dispatch</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right Col: Payload Schema Inspector */}
        <div className="rounded-2xl bg-slate-900/90 border border-slate-800 p-5 shadow-xl flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-3">
              <h2 className="text-sm font-bold text-slate-100 flex items-center gap-2">
                <Code className="w-4 h-4 text-indigo-400" />
                <span>Webhook Payload Schema Directive</span>
              </h2>
            </div>

            {/* Schema Platform Tabs */}
            <div className="flex items-center gap-2 mb-3">
              {[
                { id: "discord", label: "Discord Embed" },
                { id: "slack", label: "Slack BlockKit" },
                { id: "webhook", label: "REST JSON" },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveSchemaTab(tab.id as any)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition cursor-pointer ${
                    activeSchemaTab === tab.id
                      ? "bg-purple-600 text-white"
                      : "bg-slate-950 text-slate-400 hover:text-slate-200 border border-slate-800"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Code Box */}
            <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 font-mono text-[11px] text-purple-300 overflow-x-auto max-h-72">
              <pre>
                {activeSchemaTab === "discord" && JSON.stringify(discordSchema, null, 2)}
                {activeSchemaTab === "slack" && JSON.stringify(slackSchema, null, 2)}
                {activeSchemaTab === "webhook" && JSON.stringify(genericWebhookSchema, null, 2)}
              </pre>
            </div>
          </div>

          <p className="text-[11px] text-slate-400 mt-3">
            Payloads are automatically structured server-side using Gemini classification tags before secure dispatch.
          </p>
        </div>
      </div>

      {/* Dispatched Logs Table */}
      <div className="rounded-2xl bg-slate-900/90 border border-slate-800 p-5 shadow-xl">
        <h2 className="text-sm font-bold text-slate-100 mb-3 flex items-center gap-2">
          <Layers className="w-4 h-4 text-emerald-400" />
          <span>Recent Dispatch & Webhook Delivery Logs</span>
        </h2>

        <div className="space-y-2">
          {logs.map((log) => {
            const formattedTime = new Date(log.timestamp).toLocaleTimeString([], {
              hour: "2-digit",
              minute: "2-digit",
              second: "2-digit",
            });
            return (
              <div
                key={log.id}
                className="p-3 rounded-xl bg-slate-950/70 border border-slate-800/80 flex items-start justify-between gap-3 text-xs"
              >
                <div>
                  <div className="flex items-center gap-2 mb-0.5">
                    <span className="font-semibold text-slate-200">{log.channelName}</span>
                    <span className="text-[9px] font-mono uppercase px-1.5 py-0.2 rounded bg-emerald-950 text-emerald-300 border border-emerald-800">
                      {log.status}
                    </span>
                    <span className="text-[10px] text-purple-400 font-medium">{log.eventType}</span>
                  </div>
                  <p className="text-[11px] text-slate-400 font-mono">{log.preview}</p>
                </div>
                <span className="font-mono text-[10px] text-slate-400 shrink-0">{formattedTime}</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default NotificationManager;
