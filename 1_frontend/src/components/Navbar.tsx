import React from 'react';
import { Shield, ShieldAlert, Navigation, Compass, AlertTriangle, Languages, MapPin, Sparkles, MessageSquare, User, Lock, Smartphone, LogIn } from 'lucide-react';
import { CityPreset, UserProfile } from '../types';

interface NavbarProps {
  currentCity: CityPreset;
  allCities: CityPreset[];
  onSelectCity: (city: CityPreset) => void;
  activeTab: 'navigation' | 'community-feedback' | 'scam-radar' | 'language-shield' | 'location-share';
  setActiveTab: (tab: 'navigation' | 'community-feedback' | 'scam-radar' | 'language-shield' | 'location-share') => void;
  onOpenEmergency: () => void;
  feedbackCount?: number;
  currentUser?: UserProfile | null;
  onOpenAuth: () => void;
  onOpenProfile: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentCity,
  allCities,
  onSelectCity,
  activeTab,
  setActiveTab,
  onOpenEmergency,
  feedbackCount = 0,
  currentUser,
  onOpenAuth,
  onOpenProfile,
}) => {
  return (
    <header className="sticky top-0 z-40 bg-slate-900/95 backdrop-blur-md border-b border-slate-800 shadow-xl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-3">
          
          {/* Logo & Brand Pitch */}
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-500 flex items-center justify-center shadow-lg shadow-emerald-950/50 border border-emerald-400/30">
              <Shield className="h-5 w-5 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-lg text-white tracking-tight">SafePass</span>
                <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 flex items-center gap-1">
                  <Sparkles className="h-2.5 w-2.5" /> AI Safety Layer
                </span>
              </div>
              <p className="text-xs text-slate-400 hidden sm:block">
                Location-Aware Tourist Intelligence & Safer Routing
              </p>
            </div>
          </div>

          {/* City Selector */}
          <div className="flex items-center gap-2 bg-slate-800/80 p-1.5 rounded-xl border border-slate-700/70">
            <MapPin className="h-4 w-4 text-emerald-400 ml-1" />
            <select
              value={currentCity.id}
              onChange={(e) => {
                const found = allCities.find((c) => c.id === e.target.value);
                if (found) onSelectCity(found);
              }}
              aria-label="Select destination city"
              className="bg-transparent text-sm font-semibold text-slate-200 focus:outline-none cursor-pointer pr-2"
            >
              {allCities.map((city) => (
                <option key={city.id} value={city.id} className="bg-slate-900 text-slate-200">
                  {city.flag} {city.name}, {city.country}
                </option>
              ))}
            </select>
            <span className="text-xs font-mono px-2 py-0.5 rounded bg-slate-950/60 text-slate-300 border border-slate-700/50 hidden md:inline">
              Score: <strong className="text-emerald-400">{currentCity.overallSafetyScore}/100</strong>
            </span>
          </div>

          {/* Desktop Navigation Tabs */}
          <nav className="hidden lg:flex items-center gap-1 bg-slate-950/60 p-1 rounded-xl border border-slate-800">
            <button
              onClick={() => setActiveTab('navigation')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all ${
                activeTab === 'navigation'
                  ? 'bg-emerald-500 text-slate-950 shadow-md font-bold'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
              }`}
            >
              <Navigation className="h-3.5 w-3.5" />
              Safety Navigator
            </button>
            <button
              onClick={() => setActiveTab('community-feedback')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all ${
                activeTab === 'community-feedback'
                  ? 'bg-emerald-500 text-slate-950 shadow-md font-bold'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
              }`}
            >
              <MessageSquare className="h-3.5 w-3.5" />
              Feedback & Fair Price ({feedbackCount})
            </button>
            <button
              onClick={() => setActiveTab('scam-radar')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all ${
                activeTab === 'scam-radar'
                  ? 'bg-emerald-500 text-slate-950 shadow-md font-bold'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
              }`}
            >
              <AlertTriangle className="h-3.5 w-3.5" />
              Scam Radar ({currentCity.scamAlerts.length})
            </button>
            <button
              onClick={() => setActiveTab('language-shield')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all ${
                activeTab === 'language-shield'
                  ? 'bg-emerald-500 text-slate-950 shadow-md font-bold'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
              }`}
            >
              <Languages className="h-3.5 w-3.5" />
              Language Shield
            </button>
            <button
              onClick={() => setActiveTab('location-share')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all ${
                activeTab === 'location-share'
                  ? 'bg-emerald-500 text-slate-950 shadow-md font-bold'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
              }`}
            >
              <Compass className="h-3.5 w-3.5" />
              Share Pin
            </button>
          </nav>

          {/* Right Controls: User Profile / Login Board + SOS Button */}
          <div className="flex items-center gap-2.5">
            
            {/* User Profile / Login Trigger */}
            {currentUser ? (
              <button
                type="button"
                onClick={onOpenProfile}
                className="flex items-center gap-2.5 px-3 py-1.5 rounded-xl bg-slate-800/90 hover:bg-slate-700/90 border border-emerald-500/50 text-left transition-all cursor-pointer group shadow-md shrink-0"
                title="Click to view User Profile & Security Details"
              >
                <div className="relative shrink-0">
                  <img
                    src={currentUser.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80'}
                    alt={currentUser.name}
                    className="h-8 w-8 rounded-lg object-cover border-2 border-emerald-400/80 shadow-sm"
                    referrerPolicy="no-referrer"
                  />
                  <span className="absolute -bottom-1 -right-1 text-[10px] leading-none bg-slate-900 rounded-full p-0.5 border border-slate-700">
                    {currentUser.devicePlatform === 'android' ? '🤖' : '🍏'}
                  </span>
                </div>
                <div className="flex flex-col justify-center leading-none">
                  <div className="text-xs font-bold text-white group-hover:text-emerald-300 flex items-center gap-1.5">
                    <span className="truncate max-w-[90px]">{currentUser.name}</span>
                    <span className="h-2 w-2 rounded-full bg-emerald-400 inline-block animate-pulse shadow-sm shadow-emerald-400"></span>
                  </div>
                  <div className="text-[10px] text-emerald-400 font-mono font-semibold flex items-center gap-1 mt-0.5">
                    <Lock className="h-3 w-3 text-emerald-400" />
                    <span>JWT Active</span>
                  </div>
                </div>
              </button>
            ) : (
              <button
                type="button"
                onClick={onOpenAuth}
                className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 text-emerald-300 font-bold text-xs transition-all cursor-pointer"
              >
                <LogIn className="h-3.5 w-3.5 text-emerald-400" />
                <span className="hidden sm:inline">Sign In / Register</span>
                <span className="sm:hidden">Login</span>
              </button>
            )}

            {/* Big SOS "I NEED HELP" Emergency Button */}
            <button
              id="sos-emergency-button"
              onClick={onOpenEmergency}
              className="relative group flex items-center gap-2 px-3.5 sm:px-4 py-2 rounded-xl bg-gradient-to-r from-rose-600 via-red-600 to-amber-600 text-white font-extrabold text-xs sm:text-sm tracking-wide shadow-lg shadow-rose-950/60 hover:shadow-rose-600/30 hover:scale-[1.02] active:scale-[0.98] transition-all border border-rose-400/40"
            >
              <span className="relative flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-white"></span>
              </span>
              <ShieldAlert className="h-4 w-4" />
              <span className="hidden sm:inline">I NEED HELP</span>
              <span className="sm:hidden">SOS</span>
            </button>
          </div>
        </div>

        {/* Mobile Sub Navigation */}
        <div className="lg:hidden flex items-center justify-between py-2 border-t border-slate-800/60 gap-1 overflow-x-auto">
          <button
            onClick={() => setActiveTab('navigation')}
            className={`px-3 py-1 rounded-lg text-xs font-medium whitespace-nowrap flex items-center gap-1 ${
              activeTab === 'navigation' ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' : 'text-slate-400'
            }`}
          >
            <Navigation className="h-3.5 w-3.5" /> Map & Routes
          </button>
          <button
            onClick={() => setActiveTab('community-feedback')}
            className={`px-3 py-1 rounded-lg text-xs font-medium whitespace-nowrap flex items-center gap-1 ${
              activeTab === 'community-feedback' ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' : 'text-slate-400'
            }`}
          >
            <MessageSquare className="h-3.5 w-3.5" /> Feedback & Fair Price
          </button>
          <button
            onClick={() => setActiveTab('scam-radar')}
            className={`px-3 py-1 rounded-lg text-xs font-medium whitespace-nowrap flex items-center gap-1 ${
              activeTab === 'scam-radar' ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30' : 'text-slate-400'
            }`}
          >
            <AlertTriangle className="h-3.5 w-3.5" /> Scams ({currentCity.scamAlerts.length})
          </button>
          <button
            onClick={() => setActiveTab('language-shield')}
            className={`px-3 py-1 rounded-lg text-xs font-medium whitespace-nowrap flex items-center gap-1 ${
              activeTab === 'language-shield' ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/30' : 'text-slate-400'
            }`}
          >
            <Languages className="h-3.5 w-3.5" /> Language
          </button>
          <button
            onClick={() => setActiveTab('location-share')}
            className={`px-3 py-1 rounded-lg text-xs font-medium whitespace-nowrap flex items-center gap-1 ${
              activeTab === 'location-share' ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' : 'text-slate-400'
            }`}
          >
            <Compass className="h-3.5 w-3.5" /> Location
          </button>
        </div>
      </div>
    </header>
  );
};
