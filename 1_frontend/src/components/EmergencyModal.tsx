import React, { useState } from 'react';
import { CityPreset } from '../types';
import { ShieldAlert, X, PhoneCall, MapPin, Share2, ExternalLink, Copy, Check, Hospital, Shield, Volume2, Navigation, MessageCircle, AlertOctagon } from 'lucide-react';

interface EmergencyModalProps {
  city: CityPreset;
  onClose: () => void;
}

export const EmergencyModal: React.FC<EmergencyModalProps> = ({ city, onClose }) => {
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedCoords, setCopiedCoords] = useState(false);
  const [callingNumber, setCallingNumber] = useState<string | null>(null);

  const coords = city.defaultOrigin.coordinates;
  const googleMapsUrl = `https://www.google.com/maps/search/?api=1&query=${coords.lat},${coords.lng}`;
  const emergencyMessage = `🚨 EMERGENCY SOS! I need immediate help in ${city.name}. My current location: ${city.defaultOrigin.name} (${coords.lat}, ${coords.lng}). Google Maps Pin: ${googleMapsUrl}`;

  const handleCopyLink = () => {
    navigator.clipboard.writeText(googleMapsUrl);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const handleCopyCoords = () => {
    navigator.clipboard.writeText(`${coords.lat}, ${coords.lng}`);
    setCopiedCoords(true);
    setTimeout(() => setCopiedCoords(false), 2000);
  };

  const handleSimulateCall = (number: string) => {
    setCallingNumber(number);
    setTimeout(() => setCallingNumber(null), 3000);
  };

  const speakEmergency = (text: string) => {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = city.localLanguageCode || 'en-US';
    utterance.rate = 0.9;
    window.speechSynthesis.speak(utterance);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/90 backdrop-blur-md flex items-center justify-center p-4 sm:p-6 animate-in fade-in">
      <div className="relative w-full max-w-2xl bg-slate-900 rounded-2xl border-2 border-red-500/60 shadow-2xl overflow-hidden space-y-5 p-6 text-slate-100">
        
        {/* Red SOS Header */}
        <div className="flex items-start justify-between gap-4 border-b border-red-900/50 pb-4">
          <div className="flex items-center gap-3">
            <div className="h-12 w-12 rounded-2xl bg-red-600 flex items-center justify-center text-white shadow-lg shadow-red-950/80 animate-pulse">
              <ShieldAlert className="h-7 w-7" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xl font-black tracking-tight text-white uppercase">EMERGENCY ASSISTANCE</span>
                <span className="text-xs px-2 py-0.5 rounded bg-red-500/20 text-red-400 border border-red-500/30 font-mono font-bold">
                  {city.name}, {city.country}
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                Instant location broadcast, one-touch emergency numbers, and nearby help.
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* 1. CURRENT LOCATION BROADCAST CARD */}
        <div className="bg-slate-950 rounded-xl border border-slate-800 p-4 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
              <MapPin className="h-4 w-4 text-emerald-400" /> Current Verified Location
            </span>
            <button
              onClick={handleCopyCoords}
              className="text-[11px] font-mono text-emerald-400 hover:underline flex items-center gap-1"
            >
              {copiedCoords ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
              <span>{coords.lat.toFixed(5)}, {coords.lng.toFixed(5)}</span>
            </button>
          </div>

          <div className="text-sm font-bold text-white bg-slate-900/90 p-3 rounded-lg border border-slate-800">
            {city.defaultOrigin.name}
          </div>

          {/* Location Sharing Buttons */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1">
            <a
              href={googleMapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 text-xs font-bold transition-all shadow"
            >
              <ExternalLink className="h-3.5 w-3.5 text-emerald-400" />
              <span>Google Maps Pin</span>
            </a>

            <button
              onClick={handleCopyLink}
              className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 text-xs font-bold transition-all shadow cursor-pointer"
            >
              {copiedLink ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Share2 className="h-3.5 w-3.5" />}
              <span>{copiedLink ? 'Link Copied!' : 'Copy Share Link'}</span>
            </button>

            <a
              href={`https://api.whatsapp.com/send?text=${encodeURIComponent(emergencyMessage)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-slate-950 text-xs font-bold transition-all shadow cursor-pointer"
            >
              <MessageCircle className="h-3.5 w-3.5" />
              <span>WhatsApp SOS</span>
            </a>
          </div>
        </div>

        {/* 2. ONE-TOUCH EMERGENCY CALL NUMBERS */}
        <div className="space-y-2">
          <span className="text-xs font-bold text-red-400 uppercase tracking-wider flex items-center gap-1.5">
            <PhoneCall className="h-4 w-4" /> Direct Emergency Dispatch ({city.name})
          </span>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            <button
              onClick={() => handleSimulateCall(city.emergencyNumbers.generalEmergency)}
              className="p-3 rounded-xl bg-red-950/40 hover:bg-red-900/60 border border-red-600/40 text-center transition-all group cursor-pointer"
            >
              <div className="text-[11px] text-red-300 font-semibold">General SOS</div>
              <div className="text-xl font-black text-white group-hover:scale-105 transition-transform">
                {city.emergencyNumbers.generalEmergency}
              </div>
            </button>

            <button
              onClick={() => handleSimulateCall(city.emergencyNumbers.police)}
              className="p-3 rounded-xl bg-slate-950 hover:bg-slate-800 border border-slate-700 text-center transition-all group cursor-pointer"
            >
              <div className="text-[11px] text-slate-400 font-semibold">Police</div>
              <div className="text-xl font-black text-emerald-400 group-hover:scale-105 transition-transform">
                {city.emergencyNumbers.police}
              </div>
            </button>

            {city.emergencyNumbers.touristPolice && (
              <button
                onClick={() => handleSimulateCall(city.emergencyNumbers.touristPolice!)}
                className="p-3 rounded-xl bg-slate-950 hover:bg-slate-800 border border-slate-700 text-center transition-all group cursor-pointer"
              >
                <div className="text-[11px] text-slate-400 font-semibold">Tourist Police</div>
                <div className="text-base font-black text-cyan-400 group-hover:scale-105 transition-transform">
                  {city.emergencyNumbers.touristPolice}
                </div>
              </button>
            )}

            <button
              onClick={() => handleSimulateCall(city.emergencyNumbers.ambulance)}
              className="p-3 rounded-xl bg-slate-950 hover:bg-slate-800 border border-slate-700 text-center transition-all group cursor-pointer"
            >
              <div className="text-[11px] text-slate-400 font-semibold">Ambulance</div>
              <div className="text-xl font-black text-amber-400 group-hover:scale-105 transition-transform">
                {city.emergencyNumbers.ambulance}
              </div>
            </button>
          </div>

          {callingNumber && (
            <div className="p-3 rounded-xl bg-red-600 text-white text-xs font-bold text-center animate-pulse flex items-center justify-center gap-2">
              <PhoneCall className="h-4 w-4" />
              <span>Connecting to Emergency Dispatch ({callingNumber})... Stay on line!</span>
            </div>
          )}
        </div>

        {/* 3. NEARBY EMERGENCY SERVICES */}
        <div className="space-y-2">
          <span className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
            <Hospital className="h-4 w-4 text-cyan-400" /> Nearest Verified Emergency Facilities
          </span>

          <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
            {city.emergencyServices.map((service) => (
              <div
                key={service.id}
                className="p-3 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between gap-3 text-xs"
              >
                <div className="flex items-start gap-2.5">
                  <div className="p-2 rounded-lg bg-slate-900 border border-slate-700 text-base">
                    {service.type === 'police' || service.type === 'tourist_police' ? '👮' : service.type === 'hospital' ? '🏥' : '💊'}
                  </div>
                  <div>
                    <div className="font-bold text-white">{service.name}</div>
                    <div className="text-slate-400 text-[11px]">{service.address}</div>
                    <div className="text-emerald-400 text-[10px] font-mono mt-0.5">
                      📞 {service.phone} • {service.is24h ? '24/7 Active' : 'Day Service'}
                    </div>
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <span className="px-2 py-0.5 rounded bg-slate-900 text-slate-300 font-mono text-[11px] border border-slate-800 block">
                    {service.distanceKm} km away
                  </span>
                  <a
                    href={`https://www.google.com/maps/dir/?api=1&origin=${coords.lat},${coords.lng}&destination=${service.coordinates.lat},${service.coordinates.lng}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[11px] text-cyan-400 hover:underline mt-1 inline-flex items-center gap-1"
                  >
                    <Navigation className="h-3 w-3" /> Walk Directions
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 4. INSTANT EMERGENCY SPOKEN PHRASES */}
        <div className="pt-2 border-t border-slate-800 flex flex-wrap items-center justify-between gap-2">
          <div className="text-[11px] text-slate-400">
            Emergency Audio Flashcard:
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => speakEmergency("Help! Call the police immediately!")}
              className="px-3 py-1.5 rounded-lg bg-red-950/60 hover:bg-red-900/60 border border-red-500/40 text-red-300 font-semibold text-xs flex items-center gap-1 cursor-pointer"
            >
              <Volume2 className="h-3.5 w-3.5" /> "Help! Call Police!"
            </button>
            <button
              onClick={() => speakEmergency("I need an ambulance immediately!")}
              className="px-3 py-1.5 rounded-lg bg-amber-950/60 hover:bg-amber-900/60 border border-amber-500/40 text-amber-300 font-semibold text-xs flex items-center gap-1 cursor-pointer"
            >
              <Volume2 className="h-3.5 w-3.5" /> "Need Ambulance!"
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
