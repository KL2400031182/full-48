import React, { useState, useEffect } from 'react';
import { CityPreset, CustomerFeedback, CommunityIntelligenceSummary } from '../types';
import { PriceCheckerWidget } from './PriceCheckerWidget';
import {
  MessageSquare,
  Shield,
  Star,
  DollarSign,
  AlertTriangle,
  CheckCircle,
  ThumbsUp,
  Sparkles,
  Plus,
  Filter,
  RefreshCw,
  MapPin,
  ExternalLink,
  Info
} from 'lucide-react';

interface CommunityFeedbackViewProps {
  city: CityPreset;
  onOpenNewFeedbackModal: (initialService?: string, fair?: number, charged?: number) => void;
  onSelectRiskZoneFromCrowd?: (zone: any) => void;
  onSynthesizeIntelligence: () => Promise<void>;
  isSynthesizing: boolean;
  communitySummary: CommunityIntelligenceSummary | null;
  feedbacks: CustomerFeedback[];
  onUpvoteFeedback: (id: string) => Promise<void>;
}

export const CommunityFeedbackView: React.FC<CommunityFeedbackViewProps> = ({
  city,
  onOpenNewFeedbackModal,
  onSynthesizeIntelligence,
  isSynthesizing,
  communitySummary,
  feedbacks,
  onUpvoteFeedback,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [filterRipoffsOnly, setFilterRipoffsOnly] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Filter feedbacks for this city
  const cityFeedbacks = feedbacks.filter((f) => f.cityId.toLowerCase() === city.id.toLowerCase());

  const filteredFeedbacks = cityFeedbacks.filter((f) => {
    if (selectedCategory !== 'all' && f.category !== selectedCategory) return false;
    if (filterRipoffsOnly && !f.isRipoff) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        f.placeOrServiceName.toLowerCase().includes(q) ||
        f.comment.toLowerCase().includes(q) ||
        f.userName.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const totalOverpaidInCity = cityFeedbacks.reduce((acc, f) => acc + (f.overpaidAmount || 0), 0);
  const totalRipoffCount = cityFeedbacks.filter((f) => f.isRipoff).length;

  return (
    <div className="space-y-6">
      
      {/* Top Banner: Crowdsourced Safety & Price Transparency */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-slate-900 via-slate-900 to-emerald-950/60 border border-slate-800 p-5 shadow-xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="p-3 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 shrink-0">
              <MessageSquare className="h-6 w-6" />
            </div>
            <div className="space-y-1">
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-lg font-extrabold text-white tracking-tight">
                  Crowdsourced Tourist Safety & Fair Price Intelligence
                </h2>
                <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 text-[11px] font-bold border border-emerald-500/20">
                  {cityFeedbacks.length} Verified Reports in {city.name}
                </span>
              </div>
              <p className="text-xs sm:text-sm text-slate-300 max-w-3xl leading-relaxed">
                Real reports from previous travelers evaluating place ratings, safety, and <strong className="text-white">Genuine Price vs. Overpaid Money</strong>. These reports dynamically generate SafePass Risk Zones, Scam Alerts, and Safe Havens.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => onOpenNewFeedbackModal()}
              className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-slate-950 font-extrabold text-xs flex items-center gap-1.5 shadow-lg transition-all cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              <span>Report Place or Service</span>
            </button>
            <button
              onClick={onSynthesizeIntelligence}
              disabled={isSynthesizing}
              className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 font-bold text-xs flex items-center gap-1.5 transition-all disabled:opacity-50 cursor-pointer"
            >
              {isSynthesizing ? <RefreshCw className="h-4 w-4 animate-spin text-emerald-400" /> : <Sparkles className="h-4 w-4 text-emerald-400" />}
              <span className="hidden sm:inline">AI Synthesize Intel</span>
            </button>
          </div>
        </div>

        {/* Crowdsourced Aggregate Metrics */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-4 pt-4 border-t border-slate-800/80 font-mono text-xs">
          <div className="p-2.5 rounded-xl bg-slate-950/80 border border-slate-800">
            <span className="text-[10px] text-slate-400 uppercase block font-semibold">Total Reports</span>
            <span className="text-base font-black text-white">{cityFeedbacks.length}</span>
          </div>
          <div className="p-2.5 rounded-xl bg-slate-950/80 border border-slate-800">
            <span className="text-[10px] text-slate-400 uppercase block font-semibold">Overcharge Incidents</span>
            <span className="text-base font-black text-rose-400">{totalRipoffCount} Flagged</span>
          </div>
          <div className="p-2.5 rounded-xl bg-slate-950/80 border border-slate-800">
            <span className="text-[10px] text-slate-400 uppercase block font-semibold">Total Overpaid Logged</span>
            <span className="text-base font-black text-amber-400">+{totalOverpaidInCity} {city.currency}</span>
          </div>
          <div className="p-2.5 rounded-xl bg-slate-950/80 border border-slate-800">
            <span className="text-[10px] text-slate-400 uppercase block font-semibold">Safe Havens Logged</span>
            <span className="text-base font-black text-emerald-400">
              {cityFeedbacks.filter((f) => f.experienceType === 'safe_haven_hero' || f.experienceType === 'fair_price_safe').length} Verified
            </span>
          </div>
        </div>
      </div>

      {/* Embedded Instant Price Check Scanner */}
      <PriceCheckerWidget
        city={city}
        onOpenFeedbackWithPrice={(service, fair, charged) => onOpenNewFeedbackModal(service, fair, charged)}
      />

      {/* Filters and Search Bar */}
      <div className="bg-slate-900/90 backdrop-blur-md rounded-2xl border border-slate-800 p-4 shadow-xl space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          
          {/* Category Chips */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
            {[
              { id: 'all', label: 'All Reports' },
              { id: 'taxi_transport', label: '🚖 Taxi & Transport' },
              { id: 'dining_food', label: '🍝 Food & Dining' },
              { id: 'attraction_tour', label: '🏛️ Tours & Tickets' },
              { id: 'street_alley', label: '🚶 Streets & Alleys' },
              { id: 'emergency_haven', label: '🛡️ Safe Havens' },
            ].map((cat) => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                  selectedCategory === cat.id
                    ? 'bg-emerald-500 text-slate-950 font-bold'
                    : 'bg-slate-950 text-slate-400 hover:text-slate-200 border border-slate-800'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          {/* Ripoff Only Toggle */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => setFilterRipoffsOnly(!filterRipoffsOnly)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold border flex items-center gap-1.5 transition-colors cursor-pointer ${
                filterRipoffsOnly
                  ? 'bg-rose-500/20 border-rose-500/50 text-rose-300'
                  : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
              }`}
            >
              <AlertTriangle className="h-3.5 w-3.5 text-rose-400" />
              <span>Overcharges Only</span>
            </button>
          </div>
        </div>
      </div>

      {/* Community Feedback Feed Cards */}
      <div className="space-y-4">
        {filteredFeedbacks.length === 0 ? (
          <div className="p-8 rounded-2xl bg-slate-900 border border-slate-800 text-center space-y-3">
            <Info className="h-8 w-8 text-slate-500 mx-auto" />
            <p className="text-sm font-semibold text-slate-300">No community feedback matching this filter in {city.name}.</p>
            <button
              onClick={() => onOpenNewFeedbackModal()}
              className="px-4 py-2 rounded-xl bg-emerald-500 text-slate-950 font-bold text-xs inline-flex items-center gap-1.5"
            >
              <Plus className="h-4 w-4" /> Be the first to report
            </button>
          </div>
        ) : (
          filteredFeedbacks.map((fb) => {
            const isHaven = fb.experienceType === 'safe_haven_hero' || fb.experienceType === 'fair_price_safe';
            const isHighRipoff = fb.overchargePercentage > 35 || fb.experienceType === 'scam_fraud';

            return (
              <div
                key={fb.id}
                className={`p-5 rounded-2xl border backdrop-blur-md transition-all space-y-3.5 ${
                  isHaven
                    ? 'bg-slate-900/90 border-emerald-500/30 hover:border-emerald-500/50'
                    : isHighRipoff
                    ? 'bg-slate-900/90 border-rose-500/30 hover:border-rose-500/50'
                    : 'bg-slate-900/90 border-slate-800 hover:border-slate-700'
                }`}
              >
                
                {/* Header: Place Name & Badge */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800/80 pb-3">
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="text-sm sm:text-base font-bold text-white flex items-center gap-1.5">
                        <MapPin className="h-4 w-4 text-emerald-400 shrink-0" />
                        <span>{fb.placeOrServiceName}</span>
                      </h3>
                      <span className="px-2 py-0.5 rounded-md bg-slate-950 text-slate-400 border border-slate-800 text-[10px] font-mono">
                        {fb.category.replace('_', ' ').toUpperCase()}
                      </span>
                    </div>
                    {fb.locationAddress && (
                      <p className="text-xs text-slate-400 mt-0.5">{fb.locationAddress}</p>
                    )}
                  </div>

                  {/* Experience Badge */}
                  <div>
                    {fb.experienceType === 'scam_fraud' ? (
                      <span className="px-3 py-1 rounded-full bg-rose-500/20 text-rose-300 border border-rose-500/40 text-xs font-bold uppercase flex items-center gap-1">
                        <AlertTriangle className="h-3.5 w-3.5 text-rose-400" /> Active Scam
                      </span>
                    ) : fb.experienceType === 'overcharged_price' ? (
                      <span className="px-3 py-1 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/40 text-xs font-bold uppercase flex items-center gap-1">
                        <DollarSign className="h-3.5 w-3.5 text-amber-400" /> Overcharge (+{fb.overchargePercentage}%)
                      </span>
                    ) : fb.experienceType === 'unsafe_area' ? (
                      <span className="px-3 py-1 rounded-full bg-rose-950 text-rose-300 border border-rose-800 text-xs font-bold uppercase flex items-center gap-1">
                        <AlertTriangle className="h-3.5 w-3.5 text-rose-400" /> Dark / Unsafe Area
                      </span>
                    ) : (
                      <span className="px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 text-xs font-bold uppercase flex items-center gap-1">
                        <Shield className="h-3.5 w-3.5 text-emerald-400" /> Verified Safe Haven
                      </span>
                    )}
                  </div>
                </div>

                {/* Ratings & Price Transparency Strip */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 p-3 rounded-xl bg-slate-950/80 border border-slate-800/80">
                  
                  {/* Service & Safety Ratings */}
                  <div className="flex items-center gap-3">
                    <div>
                      <span className="text-[10px] text-slate-400 block uppercase font-medium">Service Rating</span>
                      <div className="flex items-center gap-0.5">
                        {[1, 2, 3, 4, 5].map((s) => (
                          <Star
                            key={s}
                            className={`h-3.5 w-3.5 ${s <= fb.starRating ? 'text-amber-400 fill-amber-400' : 'text-slate-700'}`}
                          />
                        ))}
                      </div>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-400 block uppercase font-medium">Safety Level</span>
                      <div className="flex items-center gap-0.5">
                        {[1, 2, 3, 4, 5].map((s) => (
                          <Shield
                            key={s}
                            className={`h-3.5 w-3.5 ${s <= fb.safetyRating ? 'text-emerald-400 fill-emerald-400/30' : 'text-slate-700'}`}
                          />
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Genuine vs Actual Price */}
                  <div className="space-y-0.5">
                    <span className="text-[10px] text-slate-400 block uppercase font-medium">Price Breakdown</span>
                    <div className="text-xs font-mono">
                      <span className="text-emerald-400 font-bold">Fair: {fb.genuineFairPrice} {fb.currency}</span>
                      <span className="text-slate-500 mx-1">vs</span>
                      <span className={`font-bold ${fb.overpaidAmount > 0 ? 'text-rose-400' : 'text-slate-200'}`}>
                        Paid: {fb.actualPriceCharged} {fb.currency}
                      </span>
                    </div>
                  </div>

                  {/* Overcharge Calculation Gauge */}
                  <div className="space-y-0.5">
                    <span className="text-[10px] text-slate-400 block uppercase font-medium">Rip-Off Impact</span>
                    <div className="text-xs font-mono">
                      {fb.overpaidAmount > 0 ? (
                        <span className="text-rose-400 font-bold">
                          Overpaid: +{fb.overpaidAmount} {fb.currency} (+{fb.overchargePercentage}%)
                        </span>
                      ) : (
                        <span className="text-emerald-400 font-bold">✅ Genuine Fair Rate</span>
                      )}
                    </div>
                  </div>

                </div>

                {/* Comment Story */}
                <div className="space-y-1 text-xs sm:text-sm text-slate-200 leading-relaxed">
                  <p>{fb.comment}</p>
                </div>

                {/* Tourist Advice Box */}
                {fb.adviceToTourists && (
                  <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-xs text-amber-300 flex items-start gap-2">
                    <span className="text-amber-400 font-bold shrink-0">💡 Advice to Travelers:</span>
                    <span className="text-slate-300">{fb.adviceToTourists}</span>
                  </div>
                )}

                {/* Footer: User Info, Time of Day, Upvote Button */}
                <div className="pt-2 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400 font-mono">
                  <div className="flex items-center gap-2">
                    <span className="text-slate-200 font-bold">{fb.userName}</span>
                    {fb.userCountry && <span>({fb.userCountry})</span>}
                    <span>•</span>
                    <span>⏱️ {fb.incidentTimeWindow}</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => onUpvoteFeedback(fb.id)}
                      className="px-2.5 py-1 rounded-lg bg-slate-950 hover:bg-slate-800 border border-slate-800 text-slate-300 hover:text-emerald-400 flex items-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <ThumbsUp className="h-3 w-3 text-emerald-400" />
                      <span>Helpful ({fb.upvotes})</span>
                    </button>
                  </div>
                </div>

              </div>
            );
          })
        )}
      </div>

    </div>
  );
};
