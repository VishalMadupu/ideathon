import React, { useState } from "react";
import {
  MapPin,
  Navigation,
  Search,
  Check,
  X,
  Compass,
  Globe,
  SunMedium,
  CloudRain,
  Sparkles,
  ExternalLink,
} from "lucide-react";
import { JournalLocation } from "../types";

interface LocationPickerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectLocation: (location: JournalLocation) => void;
  currentLocation?: JournalLocation;
}

const POPULAR_SANCTUARIES: JournalLocation[] = [
  {
    placeName: "Kyoto Zen Gardens & Bamboo Grove",
    city: "Kyoto",
    country: "Japan",
    lat: 35.0116,
    lng: 135.7681,
    weatherSummary: "Quiet Mist • 18°C",
  },
  {
    placeName: "Redwood National Park & Coastline",
    city: "California",
    country: "USA",
    lat: 41.2132,
    lng: -124.0046,
    weatherSummary: "Crisp Forest Breeze • 15°C",
  },
  {
    placeName: "Lake Louise Alpine Shore",
    city: "Alberta",
    country: "Canada",
    lat: 51.4254,
    lng: -116.1773,
    weatherSummary: "Clear Alpine Sky • 12°C",
  },
  {
    placeName: "Swiss Alps Reflection Ridge",
    city: "Zermatt",
    country: "Switzerland",
    lat: 45.9765,
    lng: 7.7491,
    weatherSummary: "Crisp Mountain Air • 9°C",
  },
  {
    placeName: "Home Sanctuary / Creative Studio",
    city: "Local Studio",
    country: "Private Space",
    lat: 37.7749,
    lng: -122.4194,
    weatherSummary: "Warm Ambient Light • 21°C",
  },
];

export const LocationPickerModal: React.FC<LocationPickerModalProps> = ({
  isOpen,
  onClose,
  onSelectLocation,
  currentLocation,
}) => {
  const [placeName, setPlaceName] = useState(currentLocation?.placeName || "");
  const [city, setCity] = useState(currentLocation?.city || "");
  const [country, setCountry] = useState(currentLocation?.country || "");
  const [lat, setLat] = useState<number>(currentLocation?.lat || 37.7749);
  const [lng, setLng] = useState<number>(currentLocation?.lng || -122.4194);
  const [weatherSummary, setWeatherSummary] = useState(
    currentLocation?.weatherSummary || "Calm & Grounded"
  );
  const [isLocating, setIsLocating] = useState(false);
  const [gpsError, setGpsError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleGetCurrentGPS = () => {
    if (!navigator.geolocation) {
      setGpsError("Geolocation is not supported by your browser environment.");
      return;
    }

    setIsLocating(true);
    setGpsError(null);

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const latitude = Number(pos.coords.latitude.toFixed(4));
        const longitude = Number(pos.coords.longitude.toFixed(4));
        setLat(latitude);
        setLng(longitude);
        setPlaceName("Current Sanctuary Coordinates");
        setCity(`GeoLat: ${latitude}`);
        setCountry(`GeoLng: ${longitude}`);
        setWeatherSummary("Local Live GPS Coordinates Pinned");
        setIsLocating(false);
      },
      (err) => {
        console.warn("GPS Geolocation error:", err);
        setGpsError(err.message || "Unable to acquire precise GPS signal.");
        setIsLocating(false);
      },
      { timeout: 10000, enableHighAccuracy: true }
    );
  };

  const handleApplyPreset = (preset: JournalLocation) => {
    setPlaceName(preset.placeName);
    setCity(preset.city || "");
    setCountry(preset.country || "");
    setLat(preset.lat);
    setLng(preset.lng);
    setWeatherSummary(preset.weatherSummary || "Clear & Reflective");
  };

  const handleSave = () => {
    if (!placeName.trim()) {
      setPlaceName("Personal Reflection Sanctuary");
    }
    onSelectLocation({
      placeName: placeName.trim() || "Pinned Sanctuary",
      city: city.trim(),
      country: country.trim(),
      lat,
      lng,
      weatherSummary,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in">
      <div className="w-full max-w-xl rounded-2xl bg-slate-900 border border-slate-800 shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-slate-800 bg-slate-950/60 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center border border-emerald-500/30">
              <MapPin className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-100">Pin Journal Location</h2>
              <p className="text-xs text-slate-400">
                Geo-tag your thoughts with Google Maps coordinates & ambient atmosphere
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

        {/* Modal Body */}
        <div className="p-4 sm:p-6 overflow-y-auto space-y-4 text-xs">
          {/* GPS Auto-Detect Button */}
          <div className="p-3 rounded-xl bg-indigo-950/30 border border-indigo-900/50 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-indigo-300">
              <Navigation className="w-4 h-4 shrink-0 text-indigo-400" />
              <div>
                <span className="font-semibold text-slate-200">Device GPS Auto-Detection</span>
                <p className="text-[11px] text-slate-400">
                  Instantly pin your exact real-world latitude & longitude
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleGetCurrentGPS}
              disabled={isLocating}
              className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-medium flex items-center gap-1.5 transition cursor-pointer active:scale-95 disabled:opacity-50"
            >
              {isLocating ? (
                <>
                  <div className="w-3 h-3 rounded-full border-2 border-white border-t-transparent animate-spin" />
                  <span>Locating...</span>
                </>
              ) : (
                <>
                  <Compass className="w-3.5 h-3.5" />
                  <span>Use Current GPS</span>
                </>
              )}
            </button>
          </div>

          {gpsError && (
            <div className="p-2.5 rounded-lg bg-amber-950/40 border border-amber-800/50 text-amber-300 text-xs">
              {gpsError}
            </div>
          )}

          {/* Preset Mindful Sanctuaries */}
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2">
              Popular Mindful Sanctuaries
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {POPULAR_SANCTUARIES.map((preset, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => handleApplyPreset(preset)}
                  className="p-2.5 rounded-xl bg-slate-950/70 border border-slate-800 hover:border-indigo-500/50 text-left transition hover:bg-slate-800/40 cursor-pointer group"
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-semibold text-slate-200 group-hover:text-indigo-300 transition truncate">
                      {preset.placeName}
                    </span>
                    <Globe className="w-3 h-3 text-slate-500 group-hover:text-indigo-400" />
                  </div>
                  <div className="text-[11px] text-slate-400 flex items-center justify-between">
                    <span>
                      {preset.city}, {preset.country}
                    </span>
                    <span className="text-[10px] text-emerald-400">{preset.weatherSummary}</span>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Form Fields */}
          <div className="space-y-3 pt-2 border-t border-slate-800">
            <div>
              <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                Sanctuary or Location Name
              </label>
              <input
                type="text"
                value={placeName}
                onChange={(e) => setPlaceName(e.target.value)}
                placeholder="e.g. Kyoto Forest Retreat, My Home Garden"
                className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-200 text-xs focus:border-indigo-500 focus:outline-hidden"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                  City / Region
                </label>
                <input
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="e.g. San Francisco"
                  className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-200 text-xs focus:border-indigo-500 focus:outline-hidden"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                  Country / Area
                </label>
                <input
                  type="text"
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  placeholder="e.g. United States"
                  className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-200 text-xs focus:border-indigo-500 focus:outline-hidden"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                  Latitude (°N)
                </label>
                <input
                  type="number"
                  step="0.0001"
                  value={lat}
                  onChange={(e) => setLat(parseFloat(e.target.value) || 0)}
                  className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-200 text-xs focus:border-indigo-500 focus:outline-hidden"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                  Longitude (°W/E)
                </label>
                <input
                  type="number"
                  step="0.0001"
                  value={lng}
                  onChange={(e) => setLng(parseFloat(e.target.value) || 0)}
                  className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-200 text-xs focus:border-indigo-500 focus:outline-hidden"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                Ambient Climate / Atmosphere
              </label>
              <input
                type="text"
                value={weatherSummary}
                onChange={(e) => setWeatherSummary(e.target.value)}
                placeholder="e.g. Gentle rain on window • Warm candle light"
                className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-200 text-xs focus:border-indigo-500 focus:outline-hidden"
              />
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="p-4 border-t border-slate-800 bg-slate-950/80 flex items-center justify-between">
          <div className="text-[11px] text-slate-400 font-mono">
            <span>Coordinates: {lat.toFixed(3)}°, {lng.toFixed(3)}°</span>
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
              className="px-4 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs shadow-md shadow-emerald-600/20 transition cursor-pointer active:scale-95 flex items-center gap-1.5"
            >
              <Check className="w-3.5 h-3.5" />
              <span>Pin Location to Entry</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LocationPickerModal;
