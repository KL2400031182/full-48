import React, { useState } from 'react';
import { CityPreset, CustomerFeedback, FeedbackCategory, FeedbackExperienceType, LatLng } from '../types';
import { Shield, Star, DollarSign, AlertTriangle, CheckCircle, Sparkles, X, MapPin, ThumbsUp, Send } from 'lucide-react';

interface FeedbackModalProps {
  city: CityPreset;
  onClose: () => void;
  onFeedbackSubmitted: (newFeedback: CustomerFeedback) => void;
  initialLocationName?: string;
  initialCoordinates?: LatLng;
}

export const FeedbackModal: React.FC<FeedbackModalProps> = ({
  city,
  onClose,
  onFeedbackSubmitted,
  initialLocationName = '',
  initialCoordinates,
}) => {
  const [placeName, setPlaceName] = useState(initialLocationName);
  const [category, setCategory] = useState<FeedbackCategory>('taxi_transport');
  const [experienceType, setExperienceType] = useState<FeedbackExperienceType>('overcharged_price');
  const [starRating, setStarRating] = useState<number>(2);
  const [safetyRating, setSafetyRating] = useState<number>(2);
  
  // Price Transparency & Ripoff Calculation
  const [currency, setCurrency] = useState(city.currency || 'EUR');
  const [genuineFairPrice, setGenuineFairPrice] = useState<string>('50');
  const [actualPriceCharged, setActualPriceCharged] = useState<string>('95');
  
  const [userName, setUserName] = useState('');
  const [userCountry, setUserCountry] = useState('');
  const [incidentTimeWindow, setIncidentTimeWindow] = useState<'Daylight' | 'Evening (18:00-22:00)' | 'Late Night (22:00-04:00)' | 'Early Morning'>('Evening (18:00-22:00)');
  const [comment, setComment] = useState('');
  const [adviceToTourists, setAdviceToTourists] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  // Computed Price Metrics
  const genuineNum = parseFloat(genuineFairPrice) || 0;
  const actualNum = parseFloat(actualPriceCharged) || 0;
  const overpaidNum = actualNum > genuineNum ? actualNum - genuineNum : 0;
  const overchargePercent = genuineNum > 0 ? Math.round(((actualNum - genuineNum) / genuineNum) * 100) : 0;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!placeName.trim() || !comment.trim()) {
      setErrorMessage('Please enter the place or service name and your review.');
      return;
    }

    setIsSubmitting(true);
    setErrorMessage('');

    try {
      const payload = {
        cityId: city.id,
        cityName: city.name,
        placeOrServiceName: placeName.trim(),
        category,
        experienceType,
        starRating,
        safetyRating,
        currency,
        genuineFairPrice: genuineNum,
        actualPriceCharged: actualNum,
        userName: userName.trim() || 'Anonymous Traveler',
        userCountry: userCountry.trim() || 'Tourist',
        incidentTimeWindow,
        comment: comment.trim(),
        adviceToTourists: adviceToTourists.trim() || 'Always check official meters and ask for receipts.',
        coordinates: initialCoordinates || city.center,
        locationAddress: placeName.trim(),
      };

      const res = await fetch('/api/feedbacks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        throw new Error('Failed to submit feedback');
      }

      const data = await res.json();
      if (data.feedback) {
        onFeedbackSubmitted(data.feedback);
      }
      onClose();
    } catch (err: any) {
      console.error(err);
      setErrorMessage(err.message || 'Error submitting feedback. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md overflow-y-auto">
      <div className="bg-slate-900 border border-slate-700/80 rounded-2xl max-w-2xl w-full max-h-[90vh] flex flex-col shadow-2xl overflow-hidden my-auto animate-in fade-in zoom-in-95">
        
        {/* Header */}
        <div className="p-5 bg-gradient-to-r from-slate-900 via-slate-850 to-emerald-950/60 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-bold text-white flex items-center gap-2">
                Submit Tourist Feedback & Price Report
              </h2>
              <p className="text-xs text-slate-400">
                Informing the community to create real-time Risk Zones, Scam Alerts & Safe Havens in {city.name}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Scrollable Form Body */}
        <form onSubmit={handleSubmit} className="p-5 overflow-y-auto space-y-4 text-xs sm:text-sm">
          {errorMessage && (
            <div className="p-3 rounded-xl bg-red-950/50 border border-red-800/80 text-red-300 text-xs flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* Place / Service Name */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-300">
              Place, Driver, Vendor, or Service Name <span className="text-emerald-400">*</span>
            </label>
            <div className="relative">
              <MapPin className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                required
                value={placeName}
                onChange={(e) => setPlaceName(e.target.value)}
                placeholder="e.g. White Taxi outside Terminal 3, Trastevere Trattoria, Colosseum Ticket Booth..."
                className="w-full bg-slate-950 border border-slate-700 rounded-xl pl-9 pr-3 py-2 text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 text-xs sm:text-sm"
              />
            </div>
          </div>

          {/* Category & Experience Type Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-300">Service Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as FeedbackCategory)}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-slate-200 focus:outline-none focus:border-emerald-500 text-xs sm:text-sm"
              >
                <option value="taxi_transport">🚖 Taxi & Transport</option>
                <option value="dining_food">🍝 Dining & Restaurant</option>
                <option value="attraction_tour">🏛️ Tours & Attractions</option>
                <option value="shopping_vendor">🛍️ Shopping & Street Vendors</option>
                <option value="nightlife_bar">🍸 Nightlife & Bars</option>
                <option value="lodging_hotel">🏨 Hotel & Lodging</option>
                <option value="street_alley">🚶 Street / Dark Alley / Transit</option>
                <option value="emergency_haven">🛡️ Safe Haven / Medical / Police</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-300">Incident Classification</label>
              <select
                value={experienceType}
                onChange={(e) => setExperienceType(e.target.value as FeedbackExperienceType)}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-slate-200 focus:outline-none focus:border-emerald-500 text-xs sm:text-sm font-semibold"
              >
                <option value="overcharged_price">💸 Overcharged / Tourist Ripoff</option>
                <option value="scam_fraud">🚨 Active Scam / Deception</option>
                <option value="pickpocket_theft">⚠️ Pickpocket / Distraction Theft</option>
                <option value="unsafe_area">🌑 Unlit / Unsafe Corridor</option>
                <option value="fair_price_safe">✅ Fair Price / Honest Service</option>
                <option value="safe_haven_hero">🛡️ Verified Safe Haven (5-Star)</option>
              </select>
            </div>
          </div>

          {/* Ratings: Service Quality (Stars) & Personal Safety (Shields) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3.5 rounded-xl bg-slate-950/70 border border-slate-800">
            <div>
              <span className="text-xs font-semibold text-slate-300 block mb-1.5">Service Quality Rating:</span>
              <div className="flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setStarRating(star)}
                    className="p-1 text-slate-600 hover:text-amber-400 transition-colors"
                  >
                    <Star
                      className={`h-5 w-5 ${
                        star <= starRating ? 'text-amber-400 fill-amber-400' : 'text-slate-600'
                      }`}
                    />
                  </button>
                ))}
                <span className="text-xs font-bold text-slate-400 ml-1.5">{starRating}/5</span>
              </div>
            </div>

            <div>
              <span className="text-xs font-semibold text-slate-300 block mb-1.5">Safety & Trust Level:</span>
              <div className="flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((shield) => (
                  <button
                    key={shield}
                    type="button"
                    onClick={() => setSafetyRating(shield)}
                    className="p-1 text-slate-600 hover:text-emerald-400 transition-colors"
                  >
                    <Shield
                      className={`h-5 w-5 ${
                        shield <= safetyRating
                          ? safetyRating <= 2
                            ? 'text-rose-500 fill-rose-500/20'
                            : 'text-emerald-400 fill-emerald-400/20'
                          : 'text-slate-600'
                      }`}
                    />
                  </button>
                ))}
                <span className={`text-xs font-bold ml-1.5 ${safetyRating <= 2 ? 'text-rose-400' : 'text-emerald-400'}`}>
                  {safetyRating <= 1 ? 'High Risk' : safetyRating === 2 ? 'Caution' : safetyRating <= 4 ? 'Safe' : 'Verified Haven'}
                </span>
              </div>
            </div>
          </div>

          {/* Genuine Price vs Overpaid Money Calculator Box */}
          <div className="p-4 rounded-xl bg-slate-950 border border-emerald-500/30 space-y-3">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2">
              <span className="text-xs font-bold text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
                <DollarSign className="h-4 w-4" /> Price Transparency & Rip-Off Calculator
              </span>
              <span className="text-[11px] text-slate-400">Currency: {currency}</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-xs text-slate-300 font-semibold">
                  Official / Genuine Fair Price ({currency})
                </label>
                <input
                  type="number"
                  step="any"
                  min="0"
                  value={genuineFairPrice}
                  onChange={(e) => setGenuineFairPrice(e.target.value)}
                  placeholder="e.g. 50"
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-slate-200 focus:outline-none focus:border-emerald-500 font-mono text-xs sm:text-sm"
                />
                <span className="text-[10px] text-slate-500">What it should legitimately cost</span>
              </div>

              <div className="space-y-1">
                <label className="text-xs text-slate-300 font-semibold">
                  Actual Price Charged / Demanded ({currency})
                </label>
                <input
                  type="number"
                  step="any"
                  min="0"
                  value={actualPriceCharged}
                  onChange={(e) => setActualPriceCharged(e.target.value)}
                  placeholder="e.g. 95"
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-slate-200 focus:outline-none focus:border-rose-500 font-mono text-xs sm:text-sm"
                />
                <span className="text-[10px] text-slate-500">What was requested or paid</span>
              </div>
            </div>

            {/* Live Calculation Indicator */}
            <div className="pt-2 flex flex-wrap items-center justify-between gap-2 border-t border-slate-800/80">
              <div className="flex items-center gap-2">
                <span className="text-xs text-slate-400">Calculated Overcharge:</span>
                <span className={`text-xs font-mono font-bold ${overpaidNum > 0 ? 'text-rose-400' : 'text-emerald-400'}`}>
                  {overpaidNum > 0 ? `+${overpaidNum.toFixed(2)} ${currency} (+${overchargePercent}%)` : `0.00 ${currency} (Fair Price)`}
                </span>
              </div>

              <div>
                {overchargePercent > 35 ? (
                  <span className="px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-300 border border-rose-500/30 text-[10px] font-bold">
                    🚨 Severe Tourist Rip-off (+{overchargePercent}%)
                  </span>
                ) : overchargePercent > 10 ? (
                  <span className="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30 text-[10px] font-bold">
                    ⚠️ Minor Overcharge (+{overchargePercent}%)
                  </span>
                ) : (
                  <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-[10px] font-bold">
                    ✅ Genuine / Fair Municipal Rate
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Time of Day & User Name */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-300">Time of Incident</label>
              <select
                value={incidentTimeWindow}
                onChange={(e) => setIncidentTimeWindow(e.target.value as any)}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-slate-200 focus:outline-none focus:border-emerald-500 text-xs"
              >
                <option value="Daylight">☀️ Daylight (08:00-18:00)</option>
                <option value="Evening (18:00-22:00)">🌇 Evening (18:00-22:00)</option>
                <option value="Late Night (22:00-04:00)">🌙 Late Night (22:00-04:00)</option>
                <option value="Early Morning">🌅 Early Morning (04:00-08:00)</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-300">Your Name / Handle</label>
              <input
                type="text"
                value={userName}
                onChange={(e) => setUserName(e.target.value)}
                placeholder="e.g. Alex T."
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-slate-200 focus:outline-none focus:border-emerald-500 text-xs"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-300">Home Country</label>
              <input
                type="text"
                value={userCountry}
                onChange={(e) => setUserCountry(e.target.value)}
                placeholder="e.g. United Kingdom"
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-slate-200 focus:outline-none focus:border-emerald-500 text-xs"
              />
            </div>
          </div>

          {/* Comment / Story */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-300">
              What Happened? (Incident Story or Commendation) <span className="text-emerald-400">*</span>
            </label>
            <textarea
              required
              rows={3}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Describe the scam tactic, overcharge reason, unlit dark spot, or helpful safe haven in detail..."
              className="w-full bg-slate-950 border border-slate-700 rounded-xl p-3 text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 text-xs sm:text-sm"
            />
          </div>

          {/* Advice to other tourists */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-300">
              Actionable Advice for Future Travelers
            </label>
            <input
              type="text"
              value={adviceToTourists}
              onChange={(e) => setAdviceToTourists(e.target.value)}
              placeholder="e.g. Insist on taximeter before putting luggage in boot, or stick to Piazza dei Cinquecento..."
              className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-slate-200 placeholder-slate-500 focus:outline-none focus:border-emerald-500 text-xs sm:text-sm"
            />
          </div>

          {/* Action Footer */}
          <div className="pt-3 border-t border-slate-800 flex items-center justify-between">
            <span className="text-[11px] text-slate-400">
              ⚡ Automatically triggers dynamic map risk zone synthesis.
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold text-xs transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="px-5 py-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-slate-950 font-bold text-xs flex items-center gap-1.5 shadow-lg transition-all disabled:opacity-50 cursor-pointer"
              >
                {isSubmitting ? (
                  <>Saving Report...</>
                ) : (
                  <>
                    <Send className="h-3.5 w-3.5" />
                    Submit & Update Safety Intel
                  </>
                )}
              </button>
            </div>
          </div>

        </form>

      </div>
    </div>
  );
};
