import React, { useState } from 'react';
import { RouteOption, CityPreset } from '../types';
import { ShieldCheck, Zap, AlertTriangle, CheckCircle, ArrowRight, Eye, Sparkles, Footprints, ShieldAlert, Volume2, Navigation } from 'lucide-react';

interface RouteComparisonProps {
  city?: CityPreset;
  fastestRoute?: RouteOption;
  saferRoute?: RouteOption;
  selectedRoute: RouteOption;
  onSelectRoute: (route: RouteOption) => void;
  onStartNavigation?: () => void;
  onToggleNavigation?: () => void;
  isNavigating: boolean;
  activeStepIndex: number;
  onOpenGoogleMapsDirections?: (mode?: 'safer' | 'fastest') => void;
}

export const RouteComparison: React.FC<RouteComparisonProps> = ({
  city,
  fastestRoute: propFastest,
  saferRoute: propSafer,
  selectedRoute,
  onSelectRoute,
  onStartNavigation,
  onToggleNavigation,
  isNavigating,
  activeStepIndex,
  onOpenGoogleMapsDirections,
}) => {
  const [showTurnByTurn, setShowTurnByTurn] = useState(true);

  const effectiveSaferRoute = propSafer || city?.saferRoute || selectedRoute;
  const effectiveFastestRoute = propFastest || city?.fastestRoute || selectedRoute;

  const timeDiff = Math.max(0, effectiveSaferRoute.durationMinutes - effectiveFastestRoute.durationMinutes);
  const scoreDiff = Math.max(0, effectiveSaferRoute.safetyScore - effectiveFastestRoute.safetyScore);

  const handleToggle = () => {
    if (onToggleNavigation) {
      onToggleNavigation();
    } else if (onStartNavigation) {
      onStartNavigation();
    }
  };

  return (
    <div className="bg-slate-900/90 backdrop-blur-md rounded-2xl border border-slate-800 p-5 shadow-xl space-y-5">
      
      {/* Header & Hackathon Pitch Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              <ShieldCheck className="h-4 w-4" />
            </span>
            <h2 className="text-base font-bold text-white tracking-tight">
              Route Intelligence & Safety Optimization
            </h2>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Standard maps find the fastest road. <strong className="text-emerald-300">SafePass finds the safest path.</strong>
          </p>
        </div>

        {/* Delta Highlight Pill */}
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-950/60 border border-emerald-500/30 text-emerald-300 text-xs font-semibold self-start sm:self-auto">
          <Sparkles className="h-3.5 w-3.5 text-emerald-400 animate-pulse" />
          <span>+{timeDiff} min for +{scoreDiff} Safety Score</span>
        </div>
      </div>

      {/* The Two Route Option Cards: Side-by-Side Toggle */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        
        {/* 1. Recommended Safer Route Card */}
        <div
          onClick={() => onSelectRoute(effectiveSaferRoute)}
          className={`relative p-4 rounded-xl cursor-pointer transition-all border-2 ${
            selectedRoute.id === effectiveSaferRoute.id
              ? 'bg-emerald-950/30 border-emerald-500 shadow-lg shadow-emerald-950/50'
              : 'bg-slate-950/40 border-slate-800 hover:border-slate-700 opacity-80 hover:opacity-100'
          }`}
        >
          {/* Badge */}
          <div className="flex items-center justify-between gap-2 mb-2">
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-500 text-slate-950 text-[11px] font-extrabold tracking-wide uppercase shadow">
              <ShieldCheck className="h-3 w-3" /> Recommended Safer Route
            </span>
            <div className="text-right">
              <span className="text-lg font-black text-emerald-400">{effectiveSaferRoute.safetyScore}</span>
              <span className="text-[10px] text-slate-400">/100</span>
            </div>
          </div>

          <div className="flex items-baseline gap-2 mb-2">
            <span className="text-2xl font-black text-white">{effectiveSaferRoute.durationMinutes} min</span>
            <span className="text-xs text-slate-400 font-mono">({effectiveSaferRoute.distanceKm} km)</span>
          </div>

          <p className="text-xs text-emerald-200/90 font-medium mb-3">
            ✨ Avoids all unlit alleyways & known scam corners. 100% brightly lit high-traffic corridor.
          </p>

          <div className="space-y-1.5 pt-2 border-t border-slate-800/80 text-xs">
            {(effectiveSaferRoute.safetyHighlights || []).slice(0, 2).map((highlight, idx) => (
              <div key={idx} className="flex items-start gap-1.5 text-slate-300">
                <CheckCircle className="h-3.5 w-3.5 text-emerald-400 shrink-0 mt-0.5" />
                <span className="text-[11px] leading-tight">{highlight}</span>
              </div>
            ))}
          </div>

          <div className="mt-3 flex items-center justify-between text-[11px] text-slate-400 font-mono bg-slate-900/80 px-2.5 py-1.5 rounded-lg border border-slate-800">
            <span>Lighting: <strong className="text-emerald-400">{effectiveSaferRoute.lightingQuality}</strong></span>
            <span>Patrols: <strong className="text-emerald-400">{effectiveSaferRoute.policePresence}</strong></span>
            <span>Foot Traffic: <strong className="text-emerald-400">{effectiveSaferRoute.footTraffic}</strong></span>
          </div>
        </div>

        {/* 2. Fastest Direct Route Card */}
        <div
          onClick={() => onSelectRoute(effectiveFastestRoute)}
          className={`relative p-4 rounded-xl cursor-pointer transition-all border-2 ${
            selectedRoute.id === effectiveFastestRoute.id
              ? 'bg-amber-950/20 border-amber-500 shadow-lg shadow-amber-950/40'
              : 'bg-slate-950/40 border-slate-800 hover:border-slate-700 opacity-80 hover:opacity-100'
          }`}
        >
          {/* Badge */}
          <div className="flex items-center justify-between gap-2 mb-2">
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-slate-800 text-amber-300 border border-amber-500/30 text-[11px] font-bold tracking-wide uppercase">
              <Zap className="h-3 w-3 text-amber-400" /> Fastest Direct
            </span>
            <div className="text-right">
              <span className="text-lg font-black text-amber-400">{effectiveFastestRoute.safetyScore}</span>
              <span className="text-[10px] text-slate-400">/100</span>
            </div>
          </div>

          <div className="flex items-baseline gap-2 mb-2">
            <span className="text-2xl font-black text-white">{effectiveFastestRoute.durationMinutes} min</span>
            <span className="text-xs text-slate-400 font-mono">({effectiveFastestRoute.distanceKm} km)</span>
          </div>

          <p className="text-xs text-amber-200/90 font-medium mb-3">
            ⚠️ Saves {timeDiff} min, but passes through high-risk unlit areas and pickpocket hotspots.
          </p>

          <div className="space-y-1.5 pt-2 border-t border-slate-800/80 text-xs">
            {(effectiveFastestRoute.warnings || []).slice(0, 2).map((warn, idx) => (
              <div key={idx} className="flex items-start gap-1.5 text-amber-300/90">
                <AlertTriangle className="h-3.5 w-3.5 text-amber-400 shrink-0 mt-0.5" />
                <span className="text-[11px] leading-tight">{warn}</span>
              </div>
            ))}
          </div>

          <div className="mt-3 flex items-center justify-between text-[11px] text-slate-400 font-mono bg-slate-900/80 px-2.5 py-1.5 rounded-lg border border-slate-800">
            <span>Lighting: <strong className="text-rose-400">{effectiveFastestRoute.lightingQuality}</strong></span>
            <span>Patrols: <strong className="text-amber-400">{effectiveFastestRoute.policePresence}</strong></span>
            <span>Foot Traffic: <strong className="text-amber-400">{effectiveFastestRoute.footTraffic}</strong></span>
          </div>
        </div>
      </div>

      {/* Action Bar & Simulation Trigger */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
        <button
          onClick={() => setShowTurnByTurn(!showTurnByTurn)}
          className="text-xs text-slate-300 hover:text-white font-semibold flex items-center gap-1.5 underline underline-offset-4 cursor-pointer"
        >
          <Footprints className="h-3.5 w-3.5 text-emerald-400" />
          {showTurnByTurn ? 'Hide Safety Waypoint Steps' : 'Show Safety Waypoint Steps'}
        </button>

        <div className="flex items-center gap-2">
          {onOpenGoogleMapsDirections && (
            <button
              onClick={() => onOpenGoogleMapsDirections(selectedRoute.id.includes('safe') ? 'safer' : 'fastest')}
              className="flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl font-bold text-xs bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-all cursor-pointer"
            >
              <Navigation className="h-3.5 w-3.5 text-emerald-400" />
              <span>Google Maps</span>
            </button>
          )}

          <button
            id="start-safe-navigation-btn"
            onClick={handleToggle}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-extrabold text-xs sm:text-sm tracking-wide shadow-lg transition-all cursor-pointer ${
              isNavigating
                ? 'bg-amber-600 hover:bg-amber-500 text-white animate-pulse'
                : 'bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-slate-950 shadow-emerald-950/50'
            }`}
          >
            <Navigation className="h-4 w-4" />
            <span>{isNavigating ? 'Stop Safe Navigation' : `Start Safe Navigation (${selectedRoute.durationMinutes} min)`}</span>
          </button>
        </div>
      </div>

      {/* Detailed Turn-by-Turn Safety Waypoints */}
      {showTurnByTurn && (
        <div className="space-y-2 pt-2 border-t border-slate-800">
          <div className="flex items-center justify-between text-xs font-bold text-slate-300 mb-1">
            <span>Safety-Annotated Turn-by-Turn Guide:</span>
            <span className="text-[11px] text-slate-400 font-mono">{selectedRoute.turnByTurn.length} Waypoints</span>
          </div>

          <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
            {selectedRoute.turnByTurn.map((step, idx) => {
              const isCurrent = isNavigating && activeStepIndex === idx;
              const isSafe = step.safetyLevel === 'safe';
              const isHighRisk = step.safetyLevel === 'high_risk';

              return (
                <div
                  key={idx}
                  className={`p-3 rounded-xl border text-xs transition-all ${
                    isCurrent
                      ? 'bg-emerald-950/60 border-emerald-400 ring-2 ring-emerald-500/40'
                      : isHighRisk
                      ? 'bg-red-950/20 border-red-800/60'
                      : isSafe
                      ? 'bg-slate-950/50 border-slate-800/80'
                      : 'bg-amber-950/20 border-amber-800/60'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-start gap-2">
                      <span className={`h-5 w-5 rounded-full flex items-center justify-center text-[10px] font-bold shrink-0 mt-0.5 ${
                        isCurrent
                          ? 'bg-emerald-400 text-slate-950'
                          : isHighRisk
                          ? 'bg-red-500/20 text-red-400 border border-red-500/40'
                          : isSafe
                          ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
                          : 'bg-amber-500/20 text-amber-400 border border-amber-500/40'
                      }`}>
                        {idx + 1}
                      </span>
                      <div>
                        <div className="font-semibold text-slate-100">{step.instruction}</div>
                        <div className="text-[11px] text-slate-400 font-mono mt-0.5">
                          {step.streetName} • {step.distance}
                        </div>
                      </div>
                    </div>

                    <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded ${
                      isHighRisk
                        ? 'bg-red-500/20 text-red-300'
                        : isSafe
                        ? 'bg-emerald-500/20 text-emerald-300'
                        : 'bg-amber-500/20 text-amber-300'
                    }`}>
                      {step.safetyLevel.replace('_', ' ')}
                    </span>
                  </div>

                  {step.safetyNote && (
                    <div className={`mt-2 p-2 rounded-lg text-[11px] leading-snug ${
                      isHighRisk ? 'bg-red-900/30 text-red-200' : 'bg-emerald-900/20 text-emerald-200'
                    }`}>
                      {step.safetyNote}
                    </div>
                  )}

                  {step.features && step.features.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-1">
                      {step.features.map((feat, fIdx) => (
                        <span key={fIdx} className="px-2 py-0.5 rounded bg-slate-900 text-slate-300 text-[10px] border border-slate-700/60">
                          🛡️ {feat}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
