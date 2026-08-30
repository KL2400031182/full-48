import React, { useState } from 'react';
import { CityPreset, PriceCheckResult } from '../types';
import { DollarSign, Search, Sparkles, AlertTriangle, CheckCircle, RefreshCw, Shield, ArrowRight } from 'lucide-react';

interface PriceCheckerWidgetProps {
  city: CityPreset;
  onOpenFeedbackWithPrice?: (service: string, fair: number, charged: number) => void;
}

export const PriceCheckerWidget: React.FC<PriceCheckerWidgetProps> = ({
  city,
  onOpenFeedbackWithPrice,
}) => {
  const [serviceOrItem, setServiceOrItem] = useState('Airport Taxi to City Center');
  const [quotedPrice, setQuotedPrice] = useState<string>('90');
  const [currency, setCurrency] = useState(city.currency || 'EUR');
  const [isChecking, setIsChecking] = useState(false);
  const [result, setResult] = useState<PriceCheckResult | null>(null);

  const quickSamples: Record<string, { service: string; price: string }[]> = {
    rome: [
      { service: 'Fiumicino Airport White Taxi', price: '85' },
      { service: 'Artisanal Gelato (2 Scoops)', price: '12' },
      { service: 'Vatican Skip-The-Line Ticket', price: '65' },
      { service: 'Espresso at Coffee Bar Counter', price: '4.5' },
    ],
    paris: [
      { service: 'CDG Airport to Right Bank Taxi', price: '95' },
      { service: 'Cafe Terrace Croissant & Coffee', price: '16' },
      { service: 'Montmartre Funicular Ride', price: '10' },
      { service: 'Eiffel Tower Summit Direct Ticket', price: '80' },
    ],
    bangkok: [
      { service: 'Tuk-Tuk 2-Hour City Tour', price: '1500' },
      { service: 'Suvarnabhumi Airport Pink Taxi', price: '800' },
      { service: 'Street Pad Thai at Night Market', price: '180' },
      { service: 'Chao Phraya Express Tourist Boat', price: '300' },
    ],
    barcelona: [
      { service: 'El Prat Airport Taxi to Plaza Catalunya', price: '65' },
      { service: 'Pitcher of Sangria on Plaza Reial', price: '45' },
      { service: 'Sagrada Familia Entry Ticket', price: '60' },
      { service: 'Tapas Plate (Patatas Bravas)', price: '14' },
    ],
  };

  const currentSamples = quickSamples[city.id] || quickSamples.rome;

  const handleCheckPrice = async (service: string, price: string) => {
    if (!service.trim()) return;
    setIsChecking(true);
    try {
      const res = await fetch('/api/price-check', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          city: city.name,
          serviceOrItem: service,
          quotedPrice: parseFloat(price) || 0,
          currency: city.currency || currency,
        }),
      });

      const data = await res.json();
      setResult(data);
    } catch (err) {
      console.error('Price Check error:', err);
    } finally {
      setIsChecking(false);
    }
  };

  return (
    <div className="bg-slate-900/90 backdrop-blur-md rounded-2xl border border-slate-800 p-5 shadow-xl space-y-4">
      <div className="flex items-center justify-between border-b border-slate-800 pb-3">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            <DollarSign className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-sm sm:text-base font-bold text-white flex items-center gap-2">
              Genuine Price & Rip-Off Scanner
            </h3>
            <p className="text-xs text-slate-400">
              Instant municipal price benchmarks & overcharge verification for {city.name}
            </p>
          </div>
        </div>
        <span className="px-2.5 py-1 rounded-full bg-slate-950 text-emerald-400 border border-slate-800 text-[11px] font-mono font-bold">
          Currency: {city.currency || currency}
        </span>
      </div>

      {/* Input Form */}
      <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
        <div className="sm:col-span-6 space-y-1">
          <label className="text-xs font-semibold text-slate-300">Service / Item / Route</label>
          <input
            type="text"
            value={serviceOrItem}
            onChange={(e) => setServiceOrItem(e.target.value)}
            placeholder="e.g. Airport Taxi, 2-Scoop Gelato, Museum Ticket..."
            className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 text-xs sm:text-sm"
          />
        </div>

        <div className="sm:col-span-3 space-y-1">
          <label className="text-xs font-semibold text-slate-300">Quoted Price ({city.currency || currency})</label>
          <input
            type="number"
            step="any"
            value={quotedPrice}
            onChange={(e) => setQuotedPrice(e.target.value)}
            placeholder="90"
            className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 font-mono text-xs sm:text-sm"
          />
        </div>

        <div className="sm:col-span-3">
          <button
            onClick={() => handleCheckPrice(serviceOrItem, quotedPrice)}
            disabled={isChecking || !serviceOrItem.trim()}
            className="w-full py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-slate-950 font-bold text-xs flex items-center justify-center gap-1.5 shadow-lg transition-all disabled:opacity-50 cursor-pointer"
          >
            {isChecking ? <RefreshCw className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
            <span>Check Genuine Price</span>
          </button>
        </div>
      </div>

      {/* Quick Chips */}
      <div className="flex items-center gap-1.5 flex-wrap pt-1">
        <span className="text-[10px] text-slate-400 font-semibold uppercase">Popular Checks:</span>
        {currentSamples.map((sample, idx) => (
          <button
            key={idx}
            onClick={() => {
              setServiceOrItem(sample.service);
              setQuotedPrice(sample.price);
              handleCheckPrice(sample.service, sample.price);
            }}
            className="px-2 py-1 rounded-lg bg-slate-950 hover:bg-slate-800 border border-slate-800 text-slate-300 hover:text-emerald-300 text-[11px] transition-colors cursor-pointer flex items-center gap-1"
          >
            <span>{sample.service}</span>
            <span className="font-mono text-amber-400">({sample.price} {city.currency || currency})</span>
          </button>
        ))}
      </div>

      {/* Result Display */}
      {result && (
        <div className="mt-4 p-4 rounded-xl bg-slate-950 border border-emerald-500/40 space-y-3 animate-in fade-in">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800 pb-3">
            <div>
              <span className="text-[10px] text-slate-400 uppercase font-semibold">Service Evaluated:</span>
              <h4 className="text-sm font-bold text-white">{result.serviceOrItem}</h4>
            </div>
            
            <div className="flex items-center gap-2">
              {result.evaluation === 'severe_ripoff' || (result.overchargePercentage && result.overchargePercentage > 35) ? (
                <span className="px-3 py-1 rounded-full bg-rose-500/20 text-rose-300 border border-rose-500/40 text-xs font-bold uppercase flex items-center gap-1">
                  <AlertTriangle className="h-3.5 w-3.5 text-rose-400" /> Severe Rip-Off (+{result.overchargePercentage}%)
                </span>
              ) : result.evaluation === 'slight_premium' || (result.overchargePercentage && result.overchargePercentage > 10) ? (
                <span className="px-3 py-1 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/40 text-xs font-bold uppercase flex items-center gap-1">
                  <AlertTriangle className="h-3.5 w-3.5 text-amber-400" /> Tourist Surcharge (+{result.overchargePercentage}%)
                </span>
              ) : (
                <span className="px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 text-xs font-bold uppercase flex items-center gap-1">
                  <CheckCircle className="h-3.5 w-3.5 text-emerald-400" /> Genuine / Fair Price
                </span>
              )}
            </div>
          </div>

          {/* Genuine Price Comparison Metrics */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="p-3 rounded-xl bg-slate-900 border border-slate-800">
              <span className="text-[10px] text-slate-400 block uppercase font-medium">Genuine Benchmark Price</span>
              <span className="text-lg font-black text-emerald-400 font-mono">
                {result.genuineEstimatedPriceMin} - {result.genuineEstimatedPriceMax} {result.currency}
              </span>
              <span className="text-[10px] text-slate-500 block">Avg Fair: {result.averageFairPrice} {result.currency}</span>
            </div>

            <div className="p-3 rounded-xl bg-slate-900 border border-slate-800">
              <span className="text-[10px] text-slate-400 block uppercase font-medium">Quoted by Vendor</span>
              <span className="text-lg font-black text-white font-mono">
                {result.quotedPrice || quotedPrice} {result.currency}
              </span>
              <span className="text-[10px] text-slate-500 block">Vendor's Ask</span>
            </div>

            <div className="p-3 rounded-xl bg-slate-900 border border-slate-800">
              <span className="text-[10px] text-slate-400 block uppercase font-medium">Overpaid Money / Rip-off</span>
              <span className={`text-lg font-black font-mono ${result.overchargeAmount && result.overchargeAmount > 0 ? 'text-rose-400' : 'text-emerald-400'}`}>
                {result.overchargeAmount && result.overchargeAmount > 0 ? `+${result.overchargeAmount.toFixed(1)} ${result.currency}` : '0.00 (Fair)'}
              </span>
              <span className="text-[10px] text-slate-500 block">
                {result.overchargePercentage && result.overchargePercentage > 0 ? `+${result.overchargePercentage}% Above Genuine Rate` : 'Legitimate Pricing'}
              </span>
            </div>
          </div>

          {/* Official Municipal Note */}
          <div className="p-3 rounded-xl bg-slate-900/90 border border-slate-800 text-xs text-slate-300 space-y-1">
            <strong className="text-emerald-300">🏛️ Official Regulation / Standard Rate:</strong>
            <p className="text-slate-300 leading-relaxed">{result.officialRegulationNote}</p>
          </div>

          {/* Red Flags & Countermeasure */}
          {result.redFlags && result.redFlags.length > 0 && (
            <div className="space-y-1.5 text-xs">
              <span className="text-[11px] font-bold text-amber-400 uppercase tracking-wider flex items-center gap-1">
                <AlertTriangle className="h-3.5 w-3.5" /> Red Flags To Notice:
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {result.redFlags.map((flag, fIdx) => (
                  <div key={fIdx} className="p-2 rounded-lg bg-slate-900/60 border border-slate-800 text-slate-300 flex items-start gap-1.5">
                    <span className="text-amber-400 font-bold">•</span>
                    <span>{flag}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Recommended Countermeasure */}
          <div className="p-3 rounded-xl bg-emerald-950/40 border border-emerald-500/30 text-xs text-emerald-200 space-y-1">
            <strong className="text-emerald-300">🛡️ Recommended Negotiation Countermeasure:</strong>
            <p className="leading-relaxed">{result.countermeasure}</p>
          </div>

          {/* Action button to file feedback if rip-off */}
          {onOpenFeedbackWithPrice && (
            <div className="pt-2 flex justify-end">
              <button
                onClick={() => onOpenFeedbackWithPrice(result.serviceOrItem, result.averageFairPrice, result.quotedPrice || parseFloat(quotedPrice) || 0)}
                className="px-3.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <span>Report this Vendor in Community Feedback</span>
                <ArrowRight className="h-3 w-3" />
              </button>
            </div>
          )}
        </div>
      )}

    </div>
  );
};
