import React, { useState } from 'react';
import { CityPreset, SafetyIntelligenceReport, RouteOption, LatLng } from '../types';
import { MapPin, Navigation, Sparkles, Search, Shield, AlertTriangle, ArrowRight, RefreshCw, CheckCircle, Compass } from 'lucide-react';

interface DestinationSearchProps {
  city: CityPreset;
  onAnalyzeCustomDestination: (destination: string) => Promise<void>;
  isAnalyzing: boolean;
  aiReport: SafetyIntelligenceReport | null;
  onCustomRouteGenerated?: (saferRoute: RouteOption, fastestRoute: RouteOption, originName: string, destName: string) => void;
}

export const DestinationSearch: React.FC<DestinationSearchProps> = ({
  city,
  onAnalyzeCustomDestination,
  isAnalyzing,
  aiReport,
  onCustomRouteGenerated,
}) => {
  const [originName, setOriginName] = useState(city.defaultOrigin.name);
  const [customDestination, setCustomDestination] = useState('');
  const [showAiModal, setShowAiModal] = useState(false);
  const [isCalculatingRoute, setIsCalculatingRoute] = useState(false);
  const [routeSuccessMessage, setRouteSuccessMessage] = useState('');

  const popularLandmarks: Record<string, string[]> = {
    rome: ['The Colosseum', 'Vatican Museums', 'Trastevere Nightlife Alley', 'Piazza Navona', 'Trevi Fountain', 'Termini Station'],
    paris: ['Sacré-Cœur Basilica', 'Eiffel Tower', 'Louvre Museum', 'Moulin Rouge (Pigalle)', 'Champs-Élysées', 'Gare du Nord'],
    bangkok: ['Khao San Road', 'Grand Palace', 'Wat Arun', 'Patpong Night Market', 'Chatuchak Market', 'Siam Paragon'],
    barcelona: ['Barceloneta Beach', 'Sagrada Família', 'Park Güell', 'Plaça Reial (Gothic Quarter)', 'Camp Nou', 'El Raval'],
  };

  const currentLandmarks = popularLandmarks[city.id] || ['City Center', 'Main Station', 'Old Town'];

  const handleSearch = async (destinationName: string) => {
    if (!destinationName.trim()) return;
    setShowAiModal(true);
    await onAnalyzeCustomDestination(destinationName);
  };

  const handleCalculateCustomRoute = async (destToUse?: string) => {
    const dest = destToUse || customDestination;
    if (!dest.trim()) return;

    setIsCalculatingRoute(true);
    setRouteSuccessMessage('');

    try {
      // 1. Call custom-route API
      const res = await fetch('/api/custom-route', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          cityId: city.id,
          cityName: city.name,
          originName: originName || city.defaultOrigin.name,
          destinationName: dest,
        }),
      });

      if (!res.ok) throw new Error('Could not calculate route');
      const data = await res.json();

      if (data.saferRoute && data.fastestRoute && onCustomRouteGenerated) {
        onCustomRouteGenerated(data.saferRoute, data.fastestRoute, data.origin?.name || originName, data.destination?.name || dest);
        setRouteSuccessMessage(`✅ Custom Safe Route generated to ${dest}! Avoiding flagged corridors.`);
      }

      // Also trigger AI safety scan
      await onAnalyzeCustomDestination(dest);
    } catch (err: any) {
      console.error('Route calculation error:', err);
    } finally {
      setIsCalculatingRoute(false);
    }
  };

  return (
    <div className="bg-slate-900/90 backdrop-blur-md rounded-2xl border border-slate-800 p-5 shadow-xl space-y-4">
      
      {/* Route Selector & Search Input */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
            <Navigation className="h-3.5 w-3.5 text-emerald-400" /> Fix Custom Place & Route to Go
          </span>
          <span className="text-[11px] text-emerald-400 font-mono font-bold">
            🗺️ Live Safety Intelligence
          </span>
        </div>

        {/* Origin & Destination inputs */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <div className="space-y-1">
            <label className="text-[11px] text-slate-400 font-semibold flex items-center gap-1">
              <MapPin className="h-3 w-3 text-blue-400" /> Starting From (Origin)
            </label>
            <input
              type="text"
              value={originName}
              onChange={(e) => setOriginName(e.target.value)}
              placeholder="e.g. Hotel, Train Station, Current Spot..."
              className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 transition-colors"
            />
          </div>

          <div className="space-y-1">
            <label className="text-[11px] text-slate-400 font-semibold flex items-center gap-1">
              <MapPin className="h-3 w-3 text-emerald-400" /> Destination Place to Fix & Go
            </label>
            <div className="relative">
              <input
                type="text"
                value={customDestination}
                onChange={(e) => setCustomDestination(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleCalculateCustomRoute(customDestination)}
                placeholder={`e.g. ${currentLandmarks[0]}...`}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl pl-3 pr-8 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 transition-colors"
              />
              {customDestination && (
                <button
                  onClick={() => setCustomDestination('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 text-xs"
                >
                  ✕
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2 pt-1">
          <button
            onClick={() => handleCalculateCustomRoute(customDestination)}
            disabled={isCalculatingRoute || !customDestination.trim()}
            className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-slate-950 font-bold text-xs flex items-center justify-center gap-1.5 shadow-lg transition-all disabled:opacity-50 cursor-pointer"
          >
            {isCalculatingRoute ? (
              <RefreshCw className="h-4 w-4 animate-spin" />
            ) : (
              <Compass className="h-4 w-4" />
            )}
            <span>Fix Place & Calculate Safe Route</span>
          </button>

          <button
            onClick={() => handleSearch(customDestination)}
            disabled={isAnalyzing || !customDestination.trim()}
            className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 font-bold text-xs flex items-center gap-1.5 transition-all disabled:opacity-50 cursor-pointer"
          >
            {isAnalyzing ? <RefreshCw className="h-4 w-4 animate-spin text-emerald-400" /> : <Sparkles className="h-4 w-4 text-emerald-400" />}
            <span className="hidden sm:inline">AI Safety Scan</span>
          </button>
        </div>

        {routeSuccessMessage && (
          <div className="p-2.5 rounded-xl bg-emerald-950/60 border border-emerald-500/40 text-emerald-300 text-xs flex items-center gap-1.5">
            <CheckCircle className="h-4 w-4 shrink-0 text-emerald-400" />
            <span>{routeSuccessMessage}</span>
          </div>
        )}

        {/* Quick Landmark Chips */}
        <div className="flex items-center gap-1.5 flex-wrap pt-1">
          <span className="text-[10px] text-slate-400 font-semibold uppercase">Popular Landmarks:</span>
          {currentLandmarks.map((landmark, idx) => (
            <button
              key={idx}
              onClick={() => {
                setCustomDestination(landmark);
                handleCalculateCustomRoute(landmark);
              }}
              className="px-2 py-1 rounded-lg bg-slate-950 hover:bg-slate-800 border border-slate-800 text-slate-300 hover:text-emerald-300 text-[11px] font-medium transition-colors cursor-pointer"
            >
              📍 {landmark}
            </button>
          ))}
        </div>
      </div>

      {/* Real-Time AI Safety Scan Result Box */}
      {showAiModal && (
        <div className="mt-3 p-4 rounded-xl bg-slate-950 border border-emerald-500/40 space-y-3 animate-in fade-in">
          <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-emerald-400" />
              <span className="text-xs font-bold text-white">
                Live AI Safety Intelligence: <span className="text-emerald-300">{customDestination}</span>
              </span>
            </div>
            <button
              onClick={() => setShowAiModal(false)}
              className="text-xs text-slate-400 hover:text-white"
            >
              ✕
            </button>
          </div>

          {isAnalyzing ? (
            <div className="py-6 flex flex-col items-center justify-center gap-2 text-center">
              <RefreshCw className="h-6 w-6 text-emerald-400 animate-spin" />
              <div className="text-xs font-semibold text-slate-200">
                Gemini analyzing real-time crime data, scams, and lighting conditions...
              </div>
              <div className="text-[10px] text-slate-500 font-mono">
                Querying street-level safety intelligence for {city.name}
              </div>
            </div>
          ) : aiReport ? (
            <div className="space-y-3 text-xs">
              
              {/* Score Header */}
              <div className="flex items-center justify-between bg-slate-900/90 p-3 rounded-lg border border-slate-800">
                <div>
                  <div className="text-[10px] text-slate-400 uppercase font-semibold">Evaluated Safety Score:</div>
                  <div className="text-xl font-black text-emerald-400">{aiReport.safetyScore}/100</div>
                </div>
                <div className="text-right">
                  <span className="px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-xs font-bold uppercase">
                    {aiReport.ratingLabel}
                  </span>
                </div>
              </div>

              {/* Summary */}
              <p className="text-slate-300 leading-relaxed font-medium">
                {aiReport.summary}
              </p>

              {/* Top Hazards */}
              {aiReport.keyHazards && aiReport.keyHazards.length > 0 && (
                <div className="space-y-1">
                  <span className="text-[11px] font-bold text-amber-400 uppercase tracking-wider flex items-center gap-1">
                    <AlertTriangle className="h-3.5 w-3.5" /> Key Area Hazards:
                  </span>
                  <ul className="space-y-1 pl-1">
                    {aiReport.keyHazards.map((hazard, hIdx) => (
                      <li key={hIdx} className="flex items-start gap-1.5 text-slate-300 text-[11px]">
                        <span className="text-amber-400 font-bold">•</span>
                        <span>{hazard}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Safer Route Advice */}
              <div className="bg-emerald-950/40 p-3 rounded-lg border border-emerald-500/30 text-emerald-200 text-[11px] leading-relaxed">
                🛡️ <strong>Recommended Safer Routing:</strong> {aiReport.saferRouteAdvice}
              </div>
            </div>
          ) : null}
        </div>
      )}

    </div>
  );
};
