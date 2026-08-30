import React from 'react';
import { RiskZone } from '../types';
import { ShieldAlert, AlertTriangle, ShieldCheck, X, Clock, AlertCircle, CheckCircle, MapPin } from 'lucide-react';

interface RiskZoneDetailModalProps {
  zone: RiskZone;
  onClose: () => void;
}

export const RiskZoneDetailModal: React.FC<RiskZoneDetailModalProps> = ({ zone, onClose }) => {
  const isHighRisk = zone.level === 'high_risk';
  const isCaution = zone.level === 'caution';

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in">
      <div className="relative w-full max-w-lg bg-slate-900 rounded-2xl border-2 border-slate-700 shadow-2xl p-5 space-y-4 text-slate-100">
        
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-slate-800 pb-3">
          <div className="flex items-center gap-3">
            <div className={`p-2.5 rounded-xl ${
              isHighRisk ? 'bg-red-500/20 text-red-400 border border-red-500/30' : isCaution ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30' : 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
            }`}>
              {isHighRisk ? <ShieldAlert className="h-6 w-6" /> : isCaution ? <AlertTriangle className="h-6 w-6" /> : <ShieldCheck className="h-6 w-6" />}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-base font-bold text-white">{zone.name}</span>
                <span className={`text-[10px] font-extrabold uppercase px-2 py-0.5 rounded ${
                  isHighRisk ? 'bg-red-500/20 text-red-300' : isCaution ? 'bg-amber-500/20 text-amber-300' : 'bg-emerald-500/20 text-emerald-300'
                }`}>
                  {zone.level.replace('_', ' ')}
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">{zone.title}</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Why this area is flagged - Core Requirement */}
        <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2">
          <div className="text-xs font-bold text-amber-400 uppercase tracking-wider flex items-center gap-1.5">
            <AlertCircle className="h-3.5 w-3.5" /> Why This Area is Flagged (Specific Reason):
          </div>
          <p className="text-xs text-slate-200 leading-relaxed font-medium">
            {zone.whyFlagged}
          </p>
        </div>

        {/* Risk Breakdown & Incident Data */}
        <div className="grid grid-cols-2 gap-2 text-xs font-mono">
          <div className="p-2.5 rounded-lg bg-slate-950/60 border border-slate-800">
            <span className="text-[10px] text-slate-400 block">Peak Risk Window:</span>
            <span className="text-slate-200 font-semibold text-[11px]">{zone.timeWindow}</span>
          </div>
          <div className="p-2.5 rounded-lg bg-slate-950/60 border border-slate-800">
            <span className="text-[10px] text-slate-400 block">Reported Incidents:</span>
            <span className="text-red-400 font-bold text-[11px]">{zone.reportedIncidentsMonth} this month</span>
          </div>
        </div>

        {/* Recommended Action */}
        <div className="bg-emerald-950/30 border border-emerald-500/30 p-3.5 rounded-xl space-y-1">
          <span className="text-[11px] font-bold text-emerald-300 uppercase tracking-wider flex items-center gap-1.5">
            <CheckCircle className="h-3.5 w-3.5" /> Traveler Protocol:
          </span>
          <p className="text-xs text-emerald-100 leading-relaxed">
            {zone.recommendedAction}
          </p>
        </div>

        {/* Tags */}
        <div className="flex flex-wrap gap-1.5 pt-1">
          {zone.tags.map((tag, idx) => (
            <span key={idx} className="px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 text-[10px] border border-slate-700">
              🏷️ {tag}
            </span>
          ))}
        </div>

      </div>
    </div>
  );
};
