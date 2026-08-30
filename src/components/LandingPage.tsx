import React from 'react';
import { Shield, Sparkles, MapPin, Navigation, Smartphone, Lock, CheckCircle, ArrowRight, PhoneCall, X, Activity, AlertTriangle, ChevronRight, Camera } from 'lucide-react';
import { UserProfile } from '../types';

interface LandingPageProps {
  onGoToLogin: () => void;
  onQuickDemo: () => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({ onGoToLogin, onQuickDemo }) => {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col selection:bg-emerald-500/30 selection:text-emerald-200">
      
      {/* Top Header Navigation */}
      <header className="border-b border-slate-800 bg-slate-900/90 backdrop-blur-md sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="p-2.5 bg-gradient-to-tr from-emerald-600 to-teal-500 rounded-xl shadow-lg shadow-emerald-500/20 border border-emerald-400/30">
              <Shield className="w-6 h-6 text-white" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="font-extrabold text-xl tracking-tight text-white">SafePass</span>
                <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 font-semibold border border-emerald-500/30">
                  HOME PAGE 1 OF 3
                </span>
              </div>
              <p className="text-[11px] text-slate-400 font-mono hidden sm:block">AI Tourist Safety & Overcharge Prevention Layer</p>
            </div>
          </div>

          <div className="flex items-center space-x-3">
            <button
              onClick={onQuickDemo}
              className="px-4 py-2 text-xs font-semibold text-slate-300 bg-slate-800/90 hover:bg-slate-800 hover:text-white rounded-xl border border-slate-700 transition flex items-center space-x-1.5 shadow-sm cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              <span>Instant Guest Demo</span>
            </button>
            
            <button
              onClick={onGoToLogin}
              className="px-5 py-2.5 text-xs font-extrabold text-slate-950 bg-gradient-to-r from-emerald-400 to-teal-400 hover:from-emerald-300 hover:to-teal-300 rounded-xl transition shadow-md shadow-emerald-500/20 flex items-center space-x-1.5 cursor-pointer"
            >
              <Lock className="w-3.5 h-3.5" />
              <span>Sign In / Login Page →</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Hero Section */}
      <section className="relative overflow-hidden pt-12 pb-24 border-b border-slate-800/80 bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950">
        {/* Background Radial Glow */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[400px] bg-emerald-500/10 blur-[130px] rounded-full pointer-events-none" />
        <div className="absolute top-1/3 right-10 w-[350px] h-[350px] bg-teal-500/10 blur-[110px] rounded-full pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            
            {/* Left Column: Headline & Action Buttons */}
            <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
              <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs font-semibold">
                <Shield className="w-4 h-4 text-emerald-400 animate-pulse" />
                <span>Spring Boot & MySQL Authenticated Safety Layer</span>
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-white tracking-tight leading-[1.15]">
                Travel Any City <br className="hidden sm:inline" />
                <span className="bg-gradient-to-r from-emerald-400 via-teal-300 to-cyan-400 bg-clip-text text-transparent">
                  With Complete Peace of Mind
                </span>
              </h1>

              <p className="text-base sm:text-lg text-slate-300 max-w-2xl mx-auto lg:mx-0 font-normal leading-relaxed">
                The world's first AI-powered personal safety layer for tourists. Access real-time pickpocket risk zone maps, taxi overcharge protection, language emergency driver cards, and 1-tap tourist police SOS.
              </p>

              {/* Action CTA Buttons */}
              <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4 pt-2">
                <button
                  onClick={onGoToLogin}
                  className="w-full sm:w-auto px-8 py-3.5 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-extrabold text-sm rounded-xl shadow-xl shadow-emerald-500/25 transition transform hover:-translate-y-0.5 flex items-center justify-center space-x-2 cursor-pointer"
                >
                  <Lock className="w-4 h-4" />
                  <span>Go to Sign In / Login Page</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                <button
                  onClick={onGoToLogin}
                  className="w-full sm:w-auto px-6 py-3.5 bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white font-semibold text-sm rounded-xl border border-slate-700 hover:border-slate-600 transition shadow-lg flex items-center justify-center space-x-2 cursor-pointer"
                >
                  <Camera className="w-4 h-4 text-emerald-400" />
                  <span>Camera & Biometric Passkey</span>
                </button>
              </div>

              {/* Trust Badges */}
              <div className="pt-4 flex items-center justify-center lg:justify-start space-x-6 text-xs text-slate-400 font-mono">
                <div className="flex items-center space-x-1.5">
                  <Lock className="w-3.5 h-3.5 text-emerald-400" />
                  <span>JWT Encrypted Session</span>
                </div>
                <div className="flex items-center space-x-1.5">
                  <CheckCircle className="w-3.5 h-3.5 text-teal-400" />
                  <span>Verified Tourist Network</span>
                </div>
              </div>
            </div>

            {/* Right Column: Interactive Safety Preview Display Card */}
            <div className="lg:col-span-5 w-full">
              <div className="bg-slate-900/90 backdrop-blur-xl border border-slate-800 rounded-3xl p-6 shadow-2xl space-y-6 relative overflow-hidden">
                <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                  <div className="flex items-center space-x-3">
                    <span className="text-2xl">🇮🇹</span>
                    <div>
                      <h3 className="font-bold text-white text-base">Rome Tourist Safety Telemetry</h3>
                      <p className="text-xs text-slate-400 font-mono">Piazza Navona & Termini Arcades</p>
                    </div>
                  </div>
                  <span className="px-3 py-1 bg-emerald-500/20 text-emerald-300 font-mono font-bold text-xs rounded-full border border-emerald-500/30 flex items-center space-x-1">
                    <Activity className="w-3 h-3 animate-pulse" />
                    <span>Live 94/100</span>
                  </span>
                </div>

                {/* Live Feature Preview Chips */}
                <div className="space-y-3">
                  <div className="p-3.5 rounded-xl bg-slate-950/80 border border-slate-800 flex items-start space-x-3">
                    <div className="p-2 rounded-lg bg-emerald-500/10 text-emerald-400 shrink-0">
                      <Navigation className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-xs font-bold text-white">Verified Safe Walking Corridor</div>
                      <div className="text-[11px] text-slate-400 mt-0.5">Via Cavour brightly lit boulevard (CCTV Active & Open Cafés)</div>
                    </div>
                  </div>

                  <div className="p-3.5 rounded-xl bg-slate-950/80 border border-slate-800 flex items-start space-x-3">
                    <div className="p-2 rounded-lg bg-amber-500/10 text-amber-400 shrink-0">
                      <Sparkles className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-xs font-bold text-white">Price Gouging Prevention</div>
                      <div className="text-[11px] text-slate-400 mt-0.5">Municipal taxi rate check: €12.00 fair estimated fare</div>
                    </div>
                  </div>

                  <div className="p-3.5 rounded-xl bg-slate-950/80 border border-slate-800 flex items-start space-x-3">
                    <div className="p-2 rounded-lg bg-rose-500/10 text-rose-400 shrink-0">
                      <PhoneCall className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-xs font-bold text-white">Carabinieri Police Safe Haven</div>
                      <div className="text-[11px] text-slate-400 mt-0.5">0.2 km away • 24/7 Emergency Dispatch Active</div>
                    </div>
                  </div>
                </div>

                {/* Prompt CTA to open Sign In Page */}
                <button
                  onClick={onGoToLogin}
                  className="w-full py-3.5 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 text-xs font-extrabold rounded-xl transition flex items-center justify-center space-x-2 cursor-pointer shadow-lg"
                >
                  <span>Go to Sign In / Login Page (Page 2)</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* Feature Showcase Grid */}
      <section className="py-16 bg-slate-900/50 border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-12">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              Four Core Safety Pillars Built for International Travelers
            </h2>
            <p className="text-sm text-slate-400 mt-2">
              Designed to protect you from pickpockets, taxi gouging, unlit alleys, and language barriers.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-slate-900 border border-slate-800 hover:border-emerald-500/40 rounded-xl p-6 transition duration-300 shadow-lg group">
              <div className="w-12 h-12 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400 mb-4 group-hover:scale-110 transition transform">
                <MapPin className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-white mb-2">Live Risk Zone Radar</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Color-coded heatmaps marking pickpocket rings, unlit corridors, and distraction theft hotspots with time windows.
              </p>
            </div>

            <div className="bg-slate-900 border border-slate-800 hover:border-teal-500/40 rounded-xl p-6 transition duration-300 shadow-lg group">
              <div className="w-12 h-12 rounded-xl bg-teal-500/10 border border-teal-500/30 flex items-center justify-center text-teal-400 mb-4 group-hover:scale-110 transition transform">
                <Navigation className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-white mb-2">Safer Route Engine</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Evaluates shortest paths versus brightly lit, police-patrolled walking corridors with turn-by-turn guidance.
              </p>
            </div>

            <div className="bg-slate-900 border border-slate-800 hover:border-amber-500/40 rounded-xl p-6 transition duration-300 shadow-lg group">
              <div className="w-12 h-12 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400 mb-4 group-hover:scale-110 transition transform">
                <Sparkles className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-white mb-2">Price Transparency Check</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Instantly check quoted taxi fares and gelato prices against official municipal rates to prevent ripoffs.
              </p>
            </div>

            <div className="bg-slate-900 border border-slate-800 hover:border-rose-500/40 rounded-xl p-6 transition duration-300 shadow-lg group">
              <div className="w-12 h-12 rounded-xl bg-rose-500/10 border border-rose-500/30 flex items-center justify-center text-rose-400 mb-4 group-hover:scale-110 transition transform">
                <PhoneCall className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-white mb-2">1-Tap Emergency SOS</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Broadcast distress alerts and live GPS beacons directly to local tourist police kiosks and emergency contacts.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Global Stat Banner */}
      <section className="py-12 bg-slate-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
            <div className="p-4 bg-slate-900/60 rounded-xl border border-slate-800">
              <div className="text-3xl font-extrabold text-emerald-400">50+</div>
              <div className="text-xs text-slate-400 mt-1 font-mono">Global Preset Cities</div>
            </div>
            <div className="p-4 bg-slate-900/60 rounded-xl border border-slate-800">
              <div className="text-3xl font-extrabold text-teal-400">98.4%</div>
              <div className="text-xs text-slate-400 mt-1 font-mono">Safer Route Score</div>
            </div>
            <div className="p-4 bg-slate-900/60 rounded-xl border border-slate-800">
              <div className="text-3xl font-extrabold text-amber-400">120K+</div>
              <div className="text-xs text-slate-400 mt-1 font-mono">Tourist Feedbacks</div>
            </div>
            <div className="p-4 bg-slate-900/60 rounded-xl border border-slate-800">
              <div className="text-3xl font-extrabold text-cyan-400">24/7</div>
              <div className="text-xs text-slate-400 mt-1 font-mono">Police SOS Dispatch</div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="mt-auto border-t border-slate-800 bg-slate-950 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between text-xs text-slate-500">
          <div className="flex items-center space-x-2 mb-4 md:mb-0">
            <Shield className="w-4 h-4 text-emerald-500" />
            <span className="font-semibold text-slate-400">SafePass Tourist Safety Intelligence</span>
            <span>&copy; 2026. All rights reserved.</span>
          </div>
          <div className="flex space-x-6">
            <button onClick={onGoToLogin} className="hover:text-slate-300 transition">Sign In / Login Page (Page 2)</button>
            <button onClick={onQuickDemo} className="hover:text-slate-300 transition">Guest Demo Login</button>
            <span className="text-slate-600">Spring Boot & MySQL Enabled</span>
          </div>
        </div>
      </footer>

    </div>
  );
};
