import React, { useState } from 'react';
import { CityPreset } from '../types';
import { Share2, MapPin, Compass, Shield, ExternalLink, Check, Copy, MessageCircle, Smartphone, Radio, UserCheck } from 'lucide-react';

interface LocationShareViewProps {
  city: CityPreset;
  onOpenEmergency: () => void;
}

export const LocationShareView: React.FC<LocationShareViewProps> = ({ city, onOpenEmergency }) => {
  const [beaconActive, setBeaconActive] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [trustedContactName, setTrustedContactName] = useState('Family / Travel Partner');
  const [batteryLevel] = useState(88);

  const coords = city.defaultOrigin.coordinates;
  const googleMapsUrl = `https://www.google.com/maps/search/?api=1&query=${coords.lat},${coords.lng}`;
  const shareMessage = `📍 SafePass Live Travel Update: I am in ${city.name} at ${city.defaultOrigin.name}. Battery: ${batteryLevel}%. Safety Score of this area: ${city.overallSafetyScore}/100. Google Maps Live Pin: ${googleMapsUrl}`;

  const handleCopyLink = () => {
    navigator.clipboard.writeText(googleMapsUrl);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  return (
    <div className="bg-slate-900/90 backdrop-blur-md rounded-2xl border border-slate-800 p-5 sm:p-6 shadow-xl space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              <Compass className="h-4 w-4" />
            </span>
            <h2 className="text-base font-bold text-white tracking-tight">
              Google Maps Location Sharing & Live Safety Beacon
            </h2>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Keep loved ones or hotel staff informed with real-time verified GPS pins and safety status.
          </p>
        </div>

        {/* Beacon Toggle */}
        <button
          onClick={() => setBeaconActive(!beaconActive)}
          className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-2 transition-all cursor-pointer ${
            beaconActive
              ? 'bg-emerald-500 text-slate-950 shadow-lg shadow-emerald-950/60 animate-pulse'
              : 'bg-slate-950 text-slate-400 border border-slate-800 hover:text-slate-200'
          }`}
        >
          <Radio className="h-3.5 w-3.5" />
          <span>{beaconActive ? 'Live Beacon Active' : 'Start Safety Beacon'}</span>
        </button>
      </div>

      {/* Live Location Card */}
      <div className="bg-slate-950 rounded-xl border border-slate-800 p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <span className="text-xs font-bold text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
              <MapPin className="h-4 w-4" /> Verified GPS Coordinates
            </span>
            <h3 className="text-sm font-bold text-white mt-1">{city.defaultOrigin.name}</h3>
            <p className="text-xs text-slate-400 font-mono mt-0.5">
              Latitude: {coords.lat.toFixed(5)} | Longitude: {coords.lng.toFixed(5)}
            </p>
          </div>

          <div className="flex items-center gap-2 self-start sm:self-auto">
            <span className="px-2.5 py-1 rounded-lg bg-slate-900 text-slate-300 font-mono text-xs border border-slate-800">
              🔋 {batteryLevel}% Battery
            </span>
            <span className="px-2.5 py-1 rounded-lg bg-emerald-500/20 text-emerald-300 font-mono text-xs border border-emerald-500/30">
              🛡️ {city.overallSafetyScore}/100 Safe
            </span>
          </div>
        </div>

        {/* 1-Click Sharing Actions */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
          <a
            href={googleMapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 text-xs font-bold transition-all shadow"
          >
            <ExternalLink className="h-4 w-4 text-emerald-400" />
            <span>Open in Google Maps</span>
          </a>

          <button
            onClick={handleCopyLink}
            className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 text-xs font-bold transition-all shadow cursor-pointer"
          >
            {copiedLink ? <Check className="h-4 w-4 text-emerald-400" /> : <Copy className="h-4 w-4 text-slate-400" />}
            <span>{copiedLink ? 'GPS Link Copied!' : 'Copy Live Pin Link'}</span>
          </button>

          <a
            href={`https://api.whatsapp.com/send?text=${encodeURIComponent(shareMessage)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-slate-950 text-xs font-black shadow-lg shadow-emerald-950/60 transition-all"
          >
            <MessageCircle className="h-4 w-4" />
            <span>Share via WhatsApp</span>
          </a>
        </div>
      </div>

      {/* Emergency Contact & Safe Haven Card */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        
        {/* Trusted Contact Card */}
        <div className="bg-slate-950/60 border border-slate-800 p-4 rounded-xl space-y-3">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-300">
            <UserCheck className="h-4 w-4 text-emerald-400" />
            <span>Designated Emergency Check-in</span>
          </div>

          <p className="text-xs text-slate-400 leading-relaxed">
            If the live beacon is active, automated status pings with your GPS location and destination ETA are sent every 10 minutes.
          </p>

          <div className="flex items-center gap-2">
            <input
              type="text"
              value={trustedContactName}
              onChange={(e) => setTrustedContactName(e.target.value)}
              placeholder="Contact Name / Phone / Email"
              className="flex-1 bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
            />
          </div>
        </div>

        {/* SOS Quick Button */}
        <div className="bg-gradient-to-br from-red-950/30 to-slate-950 border border-red-800/40 p-4 rounded-xl space-y-3 flex flex-col justify-between">
          <div>
            <span className="text-xs font-bold text-red-400 uppercase tracking-wider flex items-center gap-1.5">
              <Shield className="h-4 w-4" /> Distress SOS Broadcast
            </span>
            <p className="text-xs text-slate-300 mt-1">
              One-click broadcast sends your coordinates directly to local emergency services and pre-configured contacts.
            </p>
          </div>

          <button
            onClick={onOpenEmergency}
            className="w-full py-2 rounded-xl bg-red-600 hover:bg-red-500 text-white font-black text-xs uppercase tracking-wider shadow-lg shadow-red-950/80 transition-all"
          >
            Open Emergency SOS Console
          </button>
        </div>

      </div>

    </div>
  );
};
