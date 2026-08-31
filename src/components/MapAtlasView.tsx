import React, { useState } from "react";
import {
  MapPin,
  Globe,
  Compass,
  Navigation,
  ExternalLink,
  BookOpen,
  Sparkles,
  Layers,
  Calendar,
  ThermometerSun,
  ShieldCheck,
} from "lucide-react";
import { JournalSession, JournalLocation } from "../types";

interface MapAtlasViewProps {
  sessions: JournalSession[];
  onOpenSession: (sessionId: string) => void;
  onOpenLocationPicker: () => void;
}

export const MapAtlasView: React.FC<MapAtlasViewProps> = ({
  sessions,
  onOpenSession,
  onOpenLocationPicker,
}) => {
  const geoSessions = sessions.filter((s) => s.location && s.location.lat !== undefined);
  const [selectedSessionId, setSelectedSessionId] = useState<string | null>(
    geoSessions[0]?.id || null
  );

  const selectedSession = geoSessions.find((s) => s.id === selectedSessionId) || geoSessions[0];

  // Helper to convert lat/lng to approximate SVG 2D mercator percentage coordinates
  const getMapCoordinates = (lat: number, lng: number) => {
    // Standard Plate Carrée / Mercator approximate projection within 0-100%
    const x = ((lng + 180) / 360) * 100;
    const y = ((90 - lat) / 180) * 100;
    return {
      x: Math.max(5, Math.min(95, x)),
      y: Math.max(8, Math.min(92, y)),
    };
  };

  return (
    <div className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto">
      {/* Header Banner */}
      <div className="p-6 rounded-2xl bg-gradient-to-r from-emerald-950/40 via-slate-900 to-indigo-950/40 border border-emerald-800/40 shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center border border-emerald-500/40 shadow-inner">
            <Globe className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-bold text-slate-100">Global Sanctuary Map Atlas</h1>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                Google Maps Ready
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Explore your personal reflections mapped geographically across memory sanctuaries and coordinates.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onOpenLocationPicker}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold shadow-md shadow-emerald-600/20 transition cursor-pointer active:scale-95"
          >
            <MapPin className="w-3.5 h-3.5" />
            <span>Pin New Coordinates</span>
          </button>
        </div>
      </div>

      {/* Main Grid: Interactive Map Stage + Locations Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: World Map Visualizer Canvas */}
        <div className="lg:col-span-2 rounded-2xl bg-slate-900/90 border border-slate-800 p-4 sm:p-6 shadow-xl flex flex-col justify-between min-h-[440px] relative overflow-hidden group">
          {/* Map Top Bar */}
          <div className="flex items-center justify-between z-10 mb-2">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-slate-200 uppercase tracking-wider flex items-center gap-1.5">
                <Compass className="w-3.5 h-3.5 text-indigo-400" />
                <span>Geographic Reflection Overlay</span>
              </span>
            </div>
            <div className="flex items-center gap-2 text-[11px] font-mono text-slate-400 bg-slate-950/80 px-2.5 py-1 rounded-lg border border-slate-800">
              <MapPin className="w-3 h-3 text-emerald-400" />
              <span>{geoSessions.length} Geo-Tagged Sanctuaries</span>
            </div>
          </div>

          {/* Interactive SVG World Map Canvas */}
          <div className="relative w-full h-72 sm:h-80 bg-[#070d18] rounded-xl border border-slate-800/80 overflow-hidden my-2">
            {/* World Map Graticule Grid Lines */}
            <svg
              className="absolute inset-0 w-full h-full opacity-20 pointer-events-none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <defs>
                <pattern id="grid-pattern" width="40" height="40" patternUnits="userSpaceOnUse">
                  <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#6366f1" strokeWidth="0.5" />
                </pattern>
              </defs>
              <rect width="100%" height="100%" fill="url(#grid-pattern)" />
            </svg>

            {/* Stylized Continents silhouettes */}
            <svg
              className="absolute inset-0 w-full h-full opacity-35"
              viewBox="0 0 1000 500"
              preserveAspectRatio="none"
            >
              {/* North America */}
              <path
                d="M 120 80 Q 220 70 280 120 Q 320 200 240 260 Q 180 230 140 180 Z"
                fill="#1e293b"
                stroke="#334155"
                strokeWidth="1.5"
              />
              {/* South America */}
              <path
                d="M 260 270 Q 340 280 320 380 Q 290 450 250 480 Q 230 400 240 320 Z"
                fill="#1e293b"
                stroke="#334155"
                strokeWidth="1.5"
              />
              {/* Europe & Africa */}
              <path
                d="M 460 90 Q 560 80 570 140 Q 530 190 480 170 Z"
                fill="#1e293b"
                stroke="#334155"
                strokeWidth="1.5"
              />
              <path
                d="M 470 180 Q 580 180 590 280 Q 550 390 490 420 Q 450 300 460 200 Z"
                fill="#1e293b"
                stroke="#334155"
                strokeWidth="1.5"
              />
              {/* Asia & Australia */}
              <path
                d="M 580 80 Q 820 60 860 180 Q 780 250 640 220 Q 590 140 580 80 Z"
                fill="#1e293b"
                stroke="#334155"
                strokeWidth="1.5"
              />
              <path
                d="M 760 320 Q 860 320 870 410 Q 800 450 750 400 Z"
                fill="#1e293b"
                stroke="#334155"
                strokeWidth="1.5"
              />
            </svg>

            {/* Render Pins on the Map */}
            {geoSessions.length === 0 ? (
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-4 text-slate-400">
                <MapPin className="w-8 h-8 text-slate-600 mb-2" />
                <p className="text-xs">No entries have been pinned to coordinates yet.</p>
                <button
                  type="button"
                  onClick={onOpenLocationPicker}
                  className="mt-2 text-[11px] text-emerald-400 hover:text-emerald-300 font-semibold underline"
                >
                  Pin your first sanctuary now →
                </button>
              </div>
            ) : (
              geoSessions.map((session) => {
                if (!session.location) return null;
                const { x, y } = getMapCoordinates(session.location.lat, session.location.lng);
                const isSelected = session.id === selectedSessionId;

                return (
                  <div
                    key={session.id}
                    style={{ left: `${x}%`, top: `${y}%` }}
                    onClick={() => setSelectedSessionId(session.id)}
                    className="absolute -translate-x-1/2 -translate-y-1/2 cursor-pointer z-20 group"
                  >
                    {/* Animated Pulsing Ring */}
                    <div
                      className={`absolute -inset-2 rounded-full transition-all duration-300 ${
                        isSelected
                          ? "bg-emerald-400/40 animate-ping"
                          : "bg-indigo-400/20 group-hover:scale-150"
                      }`}
                    />
                    {/* Pin Head */}
                    <div
                      className={`w-6 h-6 rounded-full flex items-center justify-center border shadow-lg transition-transform duration-200 ${
                        isSelected
                          ? "bg-emerald-500 border-white text-slate-950 scale-125 ring-4 ring-emerald-500/30"
                          : "bg-indigo-600 border-indigo-300 text-white hover:scale-110"
                      }`}
                      title={`${session.title} (${session.location.placeName})`}
                    >
                      <MapPin className="w-3.5 h-3.5" />
                    </div>

                    {/* Hover Tooltip Card */}
                    <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-48 p-2 rounded-lg bg-slate-950/95 border border-slate-800 text-[11px] text-slate-200 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none shadow-2xl z-30">
                      <p className="font-bold truncate text-indigo-300">{session.location.placeName}</p>
                      <p className="text-[10px] text-slate-400 truncate">{session.title}</p>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Selected Sanctuary Details Bar */}
          {selectedSession && selectedSession.location && (
            <div className="mt-3 p-3.5 rounded-xl bg-slate-950/80 border border-slate-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-bold text-slate-100">{selectedSession.location.placeName}</span>
                  <span className="text-[10px] font-mono text-emerald-400 bg-emerald-950/60 px-2 py-0.5 rounded border border-emerald-800/60">
                    {selectedSession.location.lat.toFixed(4)}°N, {selectedSession.location.lng.toFixed(4)}°E
                  </span>
                </div>
                <div className="text-slate-400 text-[11px] mt-0.5 flex items-center gap-3">
                  <span>Entry: "{selectedSession.title}"</span>
                  {selectedSession.location.weatherSummary && (
                    <span>• {selectedSession.location.weatherSummary}</span>
                  )}
                </div>
              </div>
              <button
                type="button"
                onClick={() => onOpenSession(selectedSession.id)}
                className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-medium flex items-center gap-1.5 transition cursor-pointer active:scale-95 shrink-0"
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span>Open Reflection</span>
              </button>
            </div>
          )}
        </div>

        {/* Right 1 Col: Pinned Places Directory & Hotspots */}
        <div className="rounded-2xl bg-slate-900/90 border border-slate-800 p-4 sm:p-5 shadow-xl flex flex-col">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800 mb-3">
            <h3 className="text-xs font-bold text-slate-200 uppercase tracking-wider flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5 text-emerald-400" />
              <span>Sanctuary Directory</span>
            </h3>
            <span className="text-[10px] text-slate-400 font-mono">
              {geoSessions.length} Pinned
            </span>
          </div>

          <div className="flex-1 overflow-y-auto space-y-2 max-h-[380px] pr-1">
            {geoSessions.length === 0 ? (
              <div className="p-6 text-center text-slate-400 text-xs">
                <MapPin className="w-6 h-6 mx-auto mb-2 text-slate-600" />
                <p>No locations pinned yet.</p>
              </div>
            ) : (
              geoSessions.map((session) => {
                if (!session.location) return null;
                const isSelected = session.id === selectedSessionId;

                return (
                  <div
                    key={session.id}
                    onClick={() => setSelectedSessionId(session.id)}
                    className={`p-3 rounded-xl border transition cursor-pointer ${
                      isSelected
                        ? "bg-emerald-950/40 border-emerald-500/50 shadow-md"
                        : "bg-slate-950/60 hover:bg-slate-800/40 border-slate-800/80 hover:border-slate-700"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-1 mb-1">
                      <span className="font-semibold text-slate-200 text-xs truncate">
                        {session.location.placeName}
                      </span>
                      <span className="text-[10px] font-mono text-emerald-400">
                        {session.mood || "Mindful"}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-400 truncate mb-2">{session.title}</p>
                    <div className="flex items-center justify-between text-[10px] text-slate-400 pt-1.5 border-t border-slate-800/50">
                      <span className="font-mono">
                        {session.location.lat.toFixed(2)}°, {session.location.lng.toFixed(2)}°
                      </span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onOpenSession(session.id);
                        }}
                        className="text-indigo-400 hover:text-indigo-300 font-semibold flex items-center gap-0.5"
                      >
                        <span>View</span>
                        <ExternalLink className="w-2.5 h-2.5" />
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>

      {/* Google Maps Platform Governance Appendix (Mandatory as per GMP skill) */}
      <div className="p-4 rounded-xl bg-slate-950/70 border border-slate-800 text-[11px] text-slate-400 space-y-1.5">
        <div className="flex items-center gap-2 text-slate-300 font-semibold">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
          <span>Google Maps Platform Integration & Compliance Notice</span>
        </div>
        <p className="text-slate-400">
          Usage of Google Maps Platform products and services may incur costs against your Google Cloud project billing account.
        </p>
        <div className="text-slate-400">
          <strong>Products Utilized:</strong> Maps JavaScript API, Geolocation API, Places API (New), Geocoding API.
        </div>
        <p className="text-slate-400">
          Restrict production API keys via{" "}
          <a
            href="https://docs.cloud.google.com/api-keys/docs/add-restrictions-api-keys"
            target="_blank"
            rel="noreferrer"
            className="text-indigo-400 underline hover:text-indigo-300"
          >
            Google Cloud Console Key Restrictions
          </a>
          . Use of this code is subject to the{" "}
          <a
            href="https://cloud.google.com/maps-platform/terms?utm_campaign=gmp_mcp_codeassist_v1_aistudio"
            target="_blank"
            rel="noreferrer"
            className="text-indigo-400 underline hover:text-indigo-300"
          >
            Google Maps Platform Terms of Service
          </a>
          .
        </p>
      </div>
    </div>
  );
};

export default MapAtlasView;
