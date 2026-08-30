import React, { useState } from 'react';
import { ScamAlert, CityPreset } from '../types';
import { AlertTriangle, ShieldCheck, Eye, HelpCircle, MessageSquare, Sparkles, Filter, CheckCircle2, ChevronRight } from 'lucide-react';

interface ScamRadarProps {
  city: CityPreset;
  onOpenLanguageShieldWithPhrase: (phrase: string) => void;
}

export const ScamRadar: React.FC<ScamRadarProps> = ({
  city,
  onOpenLanguageShieldWithPhrase,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [expandedScamId, setExpandedScamId] = useState<string | null>(city.scamAlerts[0]?.id || null);
  const [aiExplainingId, setAiExplainingId] = useState<string | null>(null);
  const [aiExplanation, setAiExplanation] = useState<{ [key: string]: any }>({});
  const [loadingAi, setLoadingAi] = useState(false);

  const categories = [
    { id: 'all', label: 'All Active Scams' },
    { id: 'taxi_overcharge', label: '🚖 Taxi & Transport' },
    { id: 'distraction_theft', label: '👥 Distraction & Pickpocket' },
    { id: 'bracelet_forcing', label: '🧶 Forcible Items' },
  ];

  const filteredScams = selectedCategory === 'all'
    ? city.scamAlerts
    : city.scamAlerts.filter((s) => s.category === selectedCategory);

  const handleFetchAiExplanation = async (scam: ScamAlert) => {
    if (aiExplanation[scam.id]) {
      setAiExplainingId(scam.id);
      return;
    }

    setLoadingAi(true);
    setAiExplainingId(scam.id);
    try {
      const res = await fetch('/api/scam-explain', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ scamTitle: scam.title, city: city.name }),
      });
      const data = await res.json();
      setAiExplanation((prev) => ({ ...prev, [scam.id]: data }));
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingAi(false);
    }
  };

  return (
    <div className="bg-slate-900/90 backdrop-blur-md rounded-2xl border border-slate-800 p-5 shadow-xl space-y-5">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-lg bg-amber-500/10 text-amber-400 border border-amber-500/20">
              <AlertTriangle className="h-4 w-4" />
            </span>
            <h2 className="text-base font-bold text-white tracking-tight">
              Location-Aware Scam Radar ({city.name})
            </h2>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Real-time intelligence on active tourist rackets, tactics, and how to respond safely.
          </p>
        </div>

        {/* Live Status indicator */}
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-950 border border-slate-800 text-slate-300 text-xs font-mono">
          <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse"></span>
          <span>Radar Active • {city.scamAlerts.length} Flagged Rackets</span>
        </div>
      </div>

      {/* Category Pills */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
        {categories.map((cat) => (
          <button
            key={cat.id}
            onClick={() => setSelectedCategory(cat.id)}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
              selectedCategory === cat.id
                ? 'bg-amber-500 text-slate-950 shadow-md font-bold'
                : 'bg-slate-950/60 text-slate-400 hover:text-slate-200 border border-slate-800'
            }`}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {/* Scams Feed */}
      <div className="space-y-3">
        {filteredScams.map((scam) => {
          const isExpanded = expandedScamId === scam.id;
          const isHighRisk = scam.riskLevel === 'high_risk';
          const deepAi = aiExplanation[scam.id];

          return (
            <div
              key={scam.id}
              className={`rounded-xl border transition-all ${
                isExpanded
                  ? 'bg-slate-950/90 border-amber-500/50 shadow-lg'
                  : 'bg-slate-950/40 border-slate-800 hover:border-slate-700'
              }`}
            >
              {/* Header Accordion Bar */}
              <div
                onClick={() => setExpandedScamId(isExpanded ? null : scam.id)}
                className="p-4 flex items-start justify-between gap-3 cursor-pointer select-none"
              >
                <div className="flex items-start gap-3">
                  <div className={`p-2 rounded-lg shrink-0 mt-0.5 ${
                    isHighRisk ? 'bg-red-500/20 text-red-400 border border-red-500/30' : 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                  }`}>
                    <AlertTriangle className="h-4 w-4" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="text-sm font-bold text-white">{scam.title}</h3>
                      <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded ${
                        isHighRisk ? 'bg-red-500/20 text-red-300' : 'bg-amber-500/20 text-amber-300'
                      }`}>
                        {scam.riskLevel.replace('_', ' ')}
                      </span>
                    </div>
                    <p className="text-xs text-slate-400 mt-1">
                      📍 <strong>Hotspot:</strong> {scam.locationName}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <span className="text-[11px] text-slate-500 font-mono hidden md:inline">
                    {scam.reportedRecently}
                  </span>
                  <ChevronRight className={`h-4 w-4 text-slate-400 transition-transform ${isExpanded ? 'rotate-90 text-amber-400' : ''}`} />
                </div>
              </div>

              {/* Expanded Details */}
              {isExpanded && (
                <div className="px-4 pb-4 pt-1 border-t border-slate-800/80 space-y-3.5 text-xs">
                  
                  {/* Summary & Modus Operandi */}
                  <div className="space-y-2">
                    <p className="text-slate-300 leading-relaxed font-medium">
                      {scam.summary}
                    </p>
                    <div className="bg-slate-900/90 p-3 rounded-xl border border-slate-800 space-y-1">
                      <span className="text-[11px] font-bold text-amber-400 uppercase tracking-wider">How the scam works:</span>
                      <p className="text-slate-300 text-xs leading-relaxed">{scam.modusOperandi}</p>
                    </div>
                  </div>

                  {/* Red Flags to Spot */}
                  <div className="space-y-1.5">
                    <span className="text-[11px] font-bold text-red-400 uppercase tracking-wider flex items-center gap-1">
                      <Eye className="h-3.5 w-3.5" /> Red Flags to Spot:
                    </span>
                    <ul className="space-y-1 pl-1">
                      {scam.redFlags.map((flag, fIdx) => (
                        <li key={fIdx} className="flex items-start gap-2 text-slate-300">
                          <span className="text-red-400 font-bold shrink-0">•</span>
                          <span>{flag}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* What you should do */}
                  <div className="bg-emerald-950/30 border border-emerald-500/30 p-3 rounded-xl space-y-1">
                    <span className="text-[11px] font-bold text-emerald-300 uppercase tracking-wider flex items-center gap-1">
                      <ShieldCheck className="h-3.5 w-3.5" /> What to do immediately:
                    </span>
                    <p className="text-emerald-100 text-xs leading-relaxed font-medium">
                      {scam.whatToDo}
                    </p>
                  </div>

                  {/* Deep AI Explanation Section */}
                  {deepAi && (
                    <div className="bg-slate-900 p-3 rounded-xl border border-indigo-500/30 space-y-2">
                      <div className="flex items-center gap-1.5 text-indigo-400 font-bold text-xs">
                        <Sparkles className="h-3.5 w-3.5" />
                        <span>AI Psychological Analysis:</span>
                      </div>
                      <p className="text-slate-300 text-[11px] leading-relaxed">
                        {deepAi.psychologicalTactic}
                      </p>
                      <div className="text-[11px] text-indigo-200">
                        <strong>Safe Exit Protocol:</strong> {deepAi.safeExitProtocol}
                      </div>
                    </div>
                  )}

                  {/* Action Buttons */}
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-800">
                    <button
                      onClick={() => handleFetchAiExplanation(scam)}
                      disabled={loadingAi && aiExplainingId === scam.id}
                      className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 hover:text-white font-semibold text-[11px] flex items-center gap-1.5 transition-all cursor-pointer"
                    >
                      <Sparkles className="h-3.5 w-3.5 text-amber-400" />
                      {loadingAi && aiExplainingId === scam.id ? 'Analyzing with Gemini...' : 'Deep AI Breakdown'}
                    </button>

                    {scam.phrasesToUse && (
                      <button
                        onClick={() => onOpenLanguageShieldWithPhrase(scam.phrasesToUse!)}
                        className="px-3.5 py-1.5 rounded-lg bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-slate-950 font-bold text-[11px] flex items-center gap-1.5 shadow transition-all cursor-pointer"
                      >
                        <MessageSquare className="h-3.5 w-3.5" />
                        <span>Open Dispute Phrase in Local Language</span>
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
