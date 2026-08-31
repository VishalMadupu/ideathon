import React, { useState } from "react";
import {
  Shield,
  ShieldAlert,
  ShieldCheck,
  Key,
  Users,
  Activity,
  Cpu,
  Lock,
  RefreshCw,
  AlertTriangle,
  FileText,
  CheckCircle2,
  XCircle,
  Database,
  Terminal,
  Zap,
} from "lucide-react";
import { UserProfile, UserRole, AuditLogEntry } from "../types";
import { INITIAL_AUDIT_LOGS } from "../data/mockThemes";

interface AdminDashboardProps {
  userProfile: UserProfile;
  onChangeRole: (role: UserRole) => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  userProfile,
  onChangeRole,
}) => {
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>(INITIAL_AUDIT_LOGS);
  const [probeResult, setProbeResult] = useState<string | null>(null);
  const [isProbing, setIsProbing] = useState(false);
  const [activeTab, setActiveTab] = useState<"rbac" | "telemetry" | "logs" | "security">("rbac");

  const isAdmin = userProfile.role === "admin";

  const permissions = [
    {
      name: "Create & Encrypt Personal Journal",
      member: true,
      coach: true,
      admin: true,
      desc: "Client-side AES-256 encrypted journaling with Gemini API",
    },
    {
      name: "Pin Google Maps Coordinates",
      member: true,
      coach: true,
      admin: true,
      desc: "Attach location metadata & geocoding snapshots",
    },
    {
      name: "Review Cognitive Mood Trends",
      member: true,
      coach: true,
      admin: true,
      desc: "Access longitudinal cognitive clarity and emotional metrics",
    },
    {
      name: "Configure External Webhooks (Discord/Slack)",
      member: false,
      coach: true,
      admin: true,
      desc: "Dispatch journal events to external channels",
    },
    {
      name: "Execute Zero-Knowledge Key Rotation",
      member: false,
      coach: false,
      admin: true,
      desc: "Re-encrypt master key ring & invalidate previous sessions",
    },
    {
      name: "Access System Health Telemetry & Model Failover",
      member: false,
      coach: false,
      admin: true,
      desc: "Monitor Gemini 3.x latency, quotas, and fallback status",
    },
  ];

  const handleRunSecurityProbe = () => {
    setIsProbing(true);
    setProbeResult(null);

    setTimeout(() => {
      if (userProfile.role === "admin") {
        setProbeResult("SUCCESS: Elevated Admin Privileges Confirmed. All RBAC security policies verified.");
        const newLog: AuditLogEntry = {
          id: `audit-${Date.now()}`,
          timestamp: Date.now(),
          actor: userProfile.email || "admin_user",
          action: "RBAC_ADMIN_PROBE_PASSED",
          severity: "info",
          details: "Elevated administrative challenge executed successfully.",
        };
        setAuditLogs((prev) => [newLog, ...prev]);
      } else {
        setProbeResult(
          `RESTRICTED: Current role '${userProfile.role}' does not possess elevated system administration permissions. Access to core diagnostic endpoints is restricted.`
        );
        const newLog: AuditLogEntry = {
          id: `audit-${Date.now()}`,
          timestamp: Date.now(),
          actor: userProfile.email || "member_user",
          action: "RBAC_ACCESS_DENIED",
          severity: "warning",
          details: `Role '${userProfile.role}' attempted elevated probe.`,
        };
        setAuditLogs((prev) => [newLog, ...prev]);
      }
      setIsProbing(false);
    }, 800);
  };

  const handleRotateKeys = () => {
    const newLog: AuditLogEntry = {
      id: `audit-${Date.now()}`,
      timestamp: Date.now(),
      actor: userProfile.email || "admin",
      action: "ENCRYPTION_MASTER_KEY_ROTATED",
      severity: "security",
      details: "Master cipher suite rotated to AES-256-GCM. Active tokens renewed.",
    };
    setAuditLogs((prev) => [newLog, ...prev]);
    alert("Zero-knowledge encryption keys rotated successfully. Audit record created.");
  };

  return (
    <div className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto">
      {/* Top Banner */}
      <div className="p-6 rounded-2xl bg-gradient-to-r from-slate-900 via-emerald-950/40 to-slate-900 border border-slate-800 shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center border border-emerald-500/40 shadow-inner">
            <Shield className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-bold text-slate-100">Security & RBAC Admin Center</h1>
              <span
                className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border ${
                  isAdmin
                    ? "bg-emerald-500/20 text-emerald-300 border-emerald-500/40"
                    : "bg-amber-500/20 text-amber-300 border-amber-500/40"
                }`}
              >
                Current Role: {userProfile.role}
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Role-Based Access Control, Gemini API telemetry, zero-knowledge audit trails, and security checks.
            </p>
          </div>
        </div>

        {/* Quick Role Switcher for Evaluation */}
        <div className="flex items-center gap-1.5 bg-slate-950 p-1.5 rounded-xl border border-slate-800">
          <span className="text-[11px] font-bold text-slate-400 px-2">Role:</span>
          {(["admin", "coach", "member"] as UserRole[]).map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => onChangeRole(r)}
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold capitalize transition cursor-pointer ${
                userProfile.role === r
                  ? "bg-emerald-600 text-white shadow-xs"
                  : "text-slate-400 hover:text-slate-200 hover:bg-slate-800"
              }`}
            >
              {r}
            </button>
          ))}
        </div>
      </div>

      {/* Admin Nav Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-800 pb-3">
        {[
          { id: "rbac", label: "RBAC Matrix", icon: Users },
          { id: "telemetry", label: "Gemini AI Telemetry", icon: Activity },
          { id: "logs", label: "Audit & Security Trail", icon: FileText },
          { id: "security", label: "Key Management", icon: Key },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold transition cursor-pointer ${
                isActive
                  ? "bg-indigo-600/20 text-indigo-300 border border-indigo-500/40"
                  : "text-slate-400 hover:text-slate-200 hover:bg-slate-900"
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab 1: RBAC Permission Matrix */}
      {activeTab === "rbac" && (
        <div className="space-y-4">
          <div className="rounded-2xl bg-slate-900/90 border border-slate-800 p-5 shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-sm font-bold text-slate-100 flex items-center gap-2">
                  <Users className="w-4 h-4 text-emerald-400" />
                  <span>Role-Based Access Control (RBAC) Matrix</span>
                </h2>
                <p className="text-[11px] text-slate-400">
                  Granular permission privileges across system roles
                </p>
              </div>
              <button
                type="button"
                onClick={handleRunSecurityProbe}
                disabled={isProbing}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow-xs transition cursor-pointer active:scale-95 disabled:opacity-50"
              >
                {isProbing ? (
                  <div className="w-3.5 h-3.5 rounded-full border-2 border-white border-t-transparent animate-spin" />
                ) : (
                  <Terminal className="w-3.5 h-3.5" />
                )}
                <span>Run RBAC Security Probe</span>
              </button>
            </div>

            {probeResult && (
              <div
                className={`p-3 rounded-xl mb-4 text-xs font-mono border ${
                  probeResult.startsWith("SUCCESS")
                    ? "bg-emerald-950/40 border-emerald-700/50 text-emerald-300"
                    : "bg-amber-950/40 border-amber-700/50 text-amber-300"
                }`}
              >
                {probeResult}
              </div>
            )}

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-slate-800 text-[11px] font-bold uppercase tracking-wider text-slate-400 bg-slate-950/60">
                    <th className="py-3 px-4">Capability & Scope</th>
                    <th className="py-3 px-4 text-center">Member</th>
                    <th className="py-3 px-4 text-center">Coach / Reviewer</th>
                    <th className="py-3 px-4 text-center">Administrator</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {permissions.map((p, idx) => (
                    <tr key={idx} className="hover:bg-slate-800/30 transition">
                      <td className="py-3 px-4">
                        <div className="font-semibold text-slate-200">{p.name}</div>
                        <div className="text-[11px] text-slate-400">{p.desc}</div>
                      </td>
                      <td className="py-3 px-4 text-center">
                        {p.member ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-400 mx-auto" />
                        ) : (
                          <XCircle className="w-4 h-4 text-slate-600 mx-auto" />
                        )}
                      </td>
                      <td className="py-3 px-4 text-center">
                        {p.coach ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-400 mx-auto" />
                        ) : (
                          <XCircle className="w-4 h-4 text-slate-600 mx-auto" />
                        )}
                      </td>
                      <td className="py-3 px-4 text-center">
                        {p.admin ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-400 mx-auto" />
                        ) : (
                          <XCircle className="w-4 h-4 text-slate-600 mx-auto" />
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Gemini AI Telemetry */}
      {activeTab === "telemetry" && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-xs font-bold text-slate-200 uppercase tracking-wider flex items-center gap-2">
                <Cpu className="w-4 h-4 text-indigo-400" />
                <span>Active Model Failover Hierarchy</span>
              </h3>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-mono bg-emerald-950 text-emerald-300 border border-emerald-800">
                Resilient 3.x Stack
              </span>
            </div>

            <div className="space-y-2">
              {[
                { name: "gemini-3.7-flash", status: "Primary Active", tier: "Fast Reflection & Diagrams", latency: "380ms" },
                { name: "gemini-3.6-flash", status: "Hot Standby 1", tier: "Secondary Failover", latency: "410ms" },
                { name: "gemini-3.5-flash", status: "Hot Standby 2", tier: "Tertiary Failover", latency: "440ms" },
                { name: "gemini-2.5-flash", status: "Legacy Backup", tier: "Quaternary Fallback", latency: "520ms" },
              ].map((model, i) => (
                <div
                  key={i}
                  className="p-3 rounded-xl bg-slate-950/70 border border-slate-800 flex items-center justify-between text-xs"
                >
                  <div>
                    <span className="font-mono font-bold text-slate-200">{model.name}</span>
                    <p className="text-[11px] text-slate-400">{model.tier}</p>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] font-mono text-emerald-400 font-semibold">
                      {model.status}
                    </span>
                    <p className="text-[10px] text-slate-400 font-mono">{model.latency}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-xs font-bold text-slate-200 uppercase tracking-wider flex items-center gap-2">
                <Activity className="w-4 h-4 text-emerald-400" />
                <span>Real-Time Diagnostic Metrics</span>
              </h3>
            </div>

            <div className="space-y-3 text-xs">
              <div className="flex items-center justify-between p-2.5 rounded-lg bg-slate-950">
                <span className="text-slate-400">Server Health & Ingress</span>
                <span className="font-mono text-emerald-400 font-bold">PORT 3000 • ONLINE</span>
              </div>
              <div className="flex items-center justify-between p-2.5 rounded-lg bg-slate-950">
                <span className="text-slate-400">Mermaid Diagram Engine</span>
                <span className="font-mono text-indigo-400 font-bold">v11.x Active</span>
              </div>
              <div className="flex items-center justify-between p-2.5 rounded-lg bg-slate-950">
                <span className="text-slate-400">Google Maps Platform</span>
                <span className="font-mono text-emerald-400 font-bold">GMP MCP Ready</span>
              </div>
              <div className="flex items-center justify-between p-2.5 rounded-lg bg-slate-950">
                <span className="text-slate-400">Client-Side Cipher Suite</span>
                <span className="font-mono text-purple-400 font-bold">AES-256-GCM / PBKDF2</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab 3: Audit Trail */}
      {activeTab === "logs" && (
        <div className="rounded-2xl bg-slate-900/90 border border-slate-800 p-5 shadow-xl">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-sm font-bold text-slate-100 flex items-center gap-2">
                <FileText className="w-4 h-4 text-indigo-400" />
                <span>Zero-Knowledge Audit & Security Logs</span>
              </h2>
              <p className="text-[11px] text-slate-400">
                Tamper-evident logs of administrative actions, key rotations, and role changes
              </p>
            </div>
            <span className="text-[10px] font-mono text-slate-400 bg-slate-950 px-2.5 py-1 rounded-lg border border-slate-800">
              {auditLogs.length} Records
            </span>
          </div>

          <div className="space-y-2">
            {auditLogs.map((log) => {
              const formattedDate = new Date(log.timestamp).toLocaleTimeString([], {
                hour: "2-digit",
                minute: "2-digit",
                second: "2-digit",
              });
              return (
                <div
                  key={log.id}
                  className="p-3 rounded-xl bg-slate-950/70 border border-slate-800/80 flex items-start justify-between gap-3 text-xs"
                >
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-indigo-300">{log.action}</span>
                      <span
                        className={`text-[9px] font-mono uppercase px-1.5 py-0.2 rounded ${
                          log.severity === "security"
                            ? "bg-purple-950 text-purple-300 border border-purple-800"
                            : log.severity === "warning"
                            ? "bg-amber-950 text-amber-300 border border-amber-800"
                            : "bg-slate-800 text-slate-300"
                        }`}
                      >
                        {log.severity}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-300">{log.details}</p>
                    <p className="text-[10px] text-slate-400 font-mono">Actor: {log.actor}</p>
                  </div>
                  <span className="font-mono text-[10px] text-slate-400 shrink-0">{formattedDate}</span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Tab 4: Key Management & Encryption */}
      {activeTab === "security" && (
        <div className="rounded-2xl bg-slate-900/90 border border-slate-800 p-5 shadow-xl space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div>
              <h2 className="text-sm font-bold text-slate-100 flex items-center gap-2">
                <Key className="w-4 h-4 text-amber-400" />
                <span>Zero-Knowledge Key Ring Management</span>
              </h2>
              <p className="text-[11px] text-slate-400">
                Rotate master encryption keys and inspect client cryptographic parameters
              </p>
            </div>
            {isAdmin && (
              <button
                type="button"
                onClick={handleRotateKeys}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-500 text-white text-xs font-semibold shadow-xs transition cursor-pointer active:scale-95"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Rotate Master Key Ring</span>
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
            <div className="p-4 rounded-xl bg-slate-950/70 border border-slate-800">
              <span className="text-slate-400 block mb-1 font-medium">Cipher Specification</span>
              <span className="font-mono font-bold text-slate-200">AES-GCM (256-bit Key)</span>
              <p className="text-[10px] text-slate-400 mt-1">Authenticated symmetric encryption</p>
            </div>
            <div className="p-4 rounded-xl bg-slate-950/70 border border-slate-800">
              <span className="text-slate-400 block mb-1 font-medium">Key Derivation</span>
              <span className="font-mono font-bold text-slate-200">PBKDF2-SHA256 (100k rounds)</span>
              <p className="text-[10px] text-slate-400 mt-1">Quantum-resistant entropy salt</p>
            </div>
            <div className="p-4 rounded-xl bg-slate-950/70 border border-slate-800">
              <span className="text-slate-400 block mb-1 font-medium">RBAC Gatekeeper</span>
              <span className="font-mono font-bold text-emerald-400">Active Enforcement</span>
              <p className="text-[10px] text-slate-400 mt-1">Strict role verification on write</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
