import React from "react";
import {
  BarChart3,
  TrendingUp,
  Brain,
  Sparkles,
  Flame,
  Award,
  Calendar,
  Smile,
  HeartHandshake,
  Activity,
  Compass,
  ArrowUpRight,
} from "lucide-react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  Cell,
} from "recharts";
import { JournalSession } from "../types";
import { MOCK_COGNITIVE_TRENDS } from "../data/mockThemes";

interface AnalyticsDashboardProps {
  sessions: JournalSession[];
  onOpenSession: (id: string) => void;
}

export const AnalyticsDashboard: React.FC<AnalyticsDashboardProps> = ({
  sessions,
  onOpenSession,
}) => {
  // Aggregate stats from real sessions
  const totalSessions = sessions.length;
  const totalMessages = sessions.reduce((acc, s) => acc + s.history.length, 0);
  const geoTaggedCount = sessions.filter((s) => s.location).length;

  // Mood counts
  const moodCounts: Record<string, number> = {
    Reflective: 0,
    Grateful: 0,
    Breakthrough: 0,
    Mindful: 0,
    Peaceful: 0,
  };

  sessions.forEach((s) => {
    const m = s.mood || "Reflective";
    if (moodCounts[m] !== undefined) {
      moodCounts[m]++;
    } else {
      moodCounts[m] = 1;
    }
  });

  const moodData = Object.entries(moodCounts).map(([name, count]) => ({
    name,
    count,
  }));

  const moodColors: Record<string, string> = {
    Reflective: "#6366f1",
    Grateful: "#10b981",
    Breakthrough: "#f59e0b",
    Mindful: "#06b6d4",
    Peaceful: "#8b5cf6",
  };

  return (
    <div className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto">
      {/* Top Banner */}
      <div className="p-6 rounded-2xl bg-gradient-to-r from-indigo-950/40 via-slate-900 to-purple-950/40 border border-indigo-800/40 shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-indigo-500/20 text-indigo-400 flex items-center justify-center border border-indigo-500/40 shadow-inner">
            <Brain className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-100">Cognitive Health & Mood Analytics</h1>
            <p className="text-xs text-slate-400 mt-0.5">
              Longitudinal tracking of emotional clarity, mindfulness progress, and neural reflection habits.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 bg-slate-950/60 px-3.5 py-2 rounded-xl border border-slate-800 text-xs text-slate-300">
          <Flame className="w-4 h-4 text-amber-400 fill-amber-400" />
          <span>Active Streak: <strong className="text-white font-mono">14 Days</strong></span>
        </div>
      </div>

      {/* 4 Metric Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 shadow-md">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-semibold">Total Entries</span>
            <Activity className="w-4 h-4 text-indigo-400" />
          </div>
          <p className="text-2xl font-black text-slate-100 font-mono">{totalSessions}</p>
          <p className="text-[11px] text-emerald-400 mt-1 flex items-center gap-0.5 font-medium">
            <TrendingUp className="w-3 h-3" />
            <span>+3 new this week</span>
          </p>
        </div>

        <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 shadow-md">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-semibold">Avg Clarity Score</span>
            <Sparkles className="w-4 h-4 text-purple-400" />
          </div>
          <p className="text-2xl font-black text-slate-100 font-mono">92/100</p>
          <p className="text-[11px] text-purple-400 mt-1 font-medium">
            High Cognitive Coherence
          </p>
        </div>

        <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 shadow-md">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-semibold">Geo Sanctuaries</span>
            <Compass className="w-4 h-4 text-emerald-400" />
          </div>
          <p className="text-2xl font-black text-slate-100 font-mono">{geoTaggedCount}</p>
          <p className="text-[11px] text-emerald-400 mt-1 font-medium">
            Mapped on World Atlas
          </p>
        </div>

        <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 shadow-md">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-semibold">Dialogue Turns</span>
            <HeartHandshake className="w-4 h-4 text-amber-400" />
          </div>
          <p className="text-2xl font-black text-slate-100 font-mono">{totalMessages}</p>
          <p className="text-[11px] text-slate-400 mt-1 font-medium">
            AI Cognitive Interactions
          </p>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Weekly Clarity & Stress Relief Progression */}
        <div className="lg:col-span-2 rounded-2xl bg-slate-900/80 border border-slate-800 p-5 shadow-xl flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-sm font-bold text-slate-100 flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-indigo-400" />
                <span>Clarity & Mindfulness Progression</span>
              </h2>
              <p className="text-[11px] text-slate-400">
                Cognitive alignment vs stress reduction over the last 7 sessions
              </p>
            </div>
            <div className="flex items-center gap-3 text-[11px] font-mono">
              <span className="flex items-center gap-1 text-indigo-400">
                <span className="w-2 h-2 rounded-full bg-indigo-500" /> Clarity
              </span>
              <span className="flex items-center gap-1 text-emerald-400">
                <span className="w-2 h-2 rounded-full bg-emerald-500" /> Mindfulness
              </span>
            </div>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={MOCK_COGNITIVE_TRENDS}>
                <defs>
                  <linearGradient id="clarityGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0.0} />
                  </linearGradient>
                  <linearGradient id="mindfulnessGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="date" stroke="#64748b" fontSize={11} />
                <YAxis stroke="#64748b" fontSize={11} domain={[40, 100]} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#090d16",
                    borderColor: "#334155",
                    borderRadius: "10px",
                    fontSize: "12px",
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="clarity"
                  stroke="#6366f1"
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#clarityGrad)"
                />
                <Area
                  type="monotone"
                  dataKey="mindfulnessScore"
                  stroke="#10b981"
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#mindfulnessGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Right 1 Col: Mood Distribution Bar Chart */}
        <div className="rounded-2xl bg-slate-900/80 border border-slate-800 p-5 shadow-xl flex flex-col justify-between">
          <div className="mb-4">
            <h2 className="text-sm font-bold text-slate-100 flex items-center gap-2">
              <Smile className="w-4 h-4 text-emerald-400" />
              <span>Mood State Distribution</span>
            </h2>
            <p className="text-[11px] text-slate-400">
              Categorized emotional archetypes across your entries
            </p>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={moodData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" horizontal={false} />
                <XAxis type="number" stroke="#64748b" fontSize={10} allowDecimals={false} />
                <YAxis
                  dataKey="name"
                  type="category"
                  stroke="#94a3b8"
                  fontSize={11}
                  width={80}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#090d16",
                    borderColor: "#334155",
                    borderRadius: "10px",
                    fontSize: "12px",
                  }}
                />
                <Bar dataKey="count" radius={[0, 6, 6, 0]}>
                  {moodData.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={moodColors[entry.name] || "#6366f1"}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Key Cognitive Insights & Breakthroughs list */}
      <div className="rounded-2xl bg-slate-900/80 border border-slate-800 p-5 shadow-xl">
        <h2 className="text-sm font-bold text-slate-100 mb-3 flex items-center gap-2">
          <Award className="w-4 h-4 text-amber-400" />
          <span>Recent Cognitive Breakthroughs & Key Takeaways</span>
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800/80">
            <div className="flex items-center gap-2 text-indigo-400 text-xs font-bold mb-1">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Boundary Setting</span>
            </div>
            <p className="text-xs text-slate-300">
              Recognized the value of intentional rest over reactive urgency during high-stress weeks.
            </p>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800/80">
            <div className="flex items-center gap-2 text-emerald-400 text-xs font-bold mb-1">
              <HeartHandshake className="w-3.5 h-3.5" />
              <span>Radical Self-Compassion</span>
            </div>
            <p className="text-xs text-slate-300">
              Replaced self-critical inner dialogue with grounding inquiry and realistic expectations.
            </p>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800/80">
            <div className="flex items-center gap-2 text-amber-400 text-xs font-bold mb-1">
              <Compass className="w-3.5 h-3.5" />
              <span>Creative Focus Flow</span>
            </div>
            <p className="text-xs text-slate-300">
              Identified peak morning mindfulness hours as the highest leverage time for reflection.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AnalyticsDashboard;
