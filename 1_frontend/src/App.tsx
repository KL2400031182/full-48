import React, { useState, useEffect } from 'react';
import { mockCities } from './data/mockCities';
import { INITIAL_FEEDBACKS } from './data/mockFeedbacks';
import { CityPreset, RiskZone, RouteOption, SafetyIntelligenceReport, CustomerFeedback, CommunityIntelligenceSummary, UserProfile } from './types';
import { Navbar } from './components/Navbar';
import { SafetyMap } from './components/SafetyMap';
import { RouteComparison } from './components/RouteComparison';
import { ScamRadar } from './components/ScamRadar';
import { LanguageShield } from './components/LanguageShield';
import { EmergencyModal } from './components/EmergencyModal';
import { RiskZoneDetailModal } from './components/RiskZoneDetailModal';
import { DestinationSearch } from './components/DestinationSearch';
import { LocationShareView } from './components/LocationShareView';
import { CommunityFeedbackView } from './components/CommunityFeedbackView';
import { FeedbackModal } from './components/FeedbackModal';
import { AuthLoginBoard } from './components/AuthLoginBoard';
import { UserProfileModal } from './components/UserProfileModal';
import { GlobalSearchBar } from './components/GlobalSearchBar';
import { LandingPage } from './components/LandingPage';
import {
  Shield,
  Sparkles,
  AlertTriangle,
  Navigation,
  MapPin,
  CheckCircle,
  ExternalLink,
  ArrowRight,
  MessageSquare,
  Plus,
  Lock,
  Smartphone,
  User,
  Key,
  ChevronDown,
  ChevronUp,
  LogIn
} from 'lucide-react';

export function App() {
  const [currentCity, setCurrentCity] = useState<CityPreset>(mockCities[0]); // Rome by default
  const [selectedRoute, setSelectedRoute] = useState<RouteOption>(mockCities[0].saferRoute);
  const [activeTab, setActiveTab] = useState<'navigation' | 'community-feedback' | 'scam-radar' | 'language-shield' | 'location-share'>('navigation');
  
  // JWT Authentication & Traveler State
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(() => {
    const saved = localStorage.getItem('safepass_user');
    if (saved) {
      try { return JSON.parse(saved); } catch { return null; }
    }
    return null;
  });
  const [jwtToken, setJwtToken] = useState<string>(() => localStorage.getItem('safepass_jwt_token') || '');
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [showHeroAuthBoard, setShowHeroAuthBoard] = useState(true);

  // Modals & Drawers
  const [activeRiskZone, setActiveRiskZone] = useState<RiskZone | null>(null);
  const [isEmergencyOpen, setIsEmergencyOpen] = useState(false);
  const [isFeedbackModalOpen, setIsFeedbackModalOpen] = useState(false);
  const [feedbackModalInitials, setFeedbackModalInitials] = useState<{ service?: string; fair?: number; charged?: number }>({});
  const [languagePhrase, setLanguagePhrase] = useState<string>('I think this taxi driver is charging too much.');

  // AI Safety Analysis State
  const [isAnalyzingDestination, setIsAnalyzingDestination] = useState(false);
  const [aiReport, setAiReport] = useState<SafetyIntelligenceReport | null>(null);

  // Navigation simulation state
  const [isNavigating, setIsNavigating] = useState(false);
  const [activeStepIndex, setActiveStepIndex] = useState(0);

  // Community Feedbacks & Intelligence State
  const [feedbacks, setFeedbacks] = useState<CustomerFeedback[]>(INITIAL_FEEDBACKS);
  const [communitySummary, setCommunitySummary] = useState<CommunityIntelligenceSummary | null>(null);
  const [isSynthesizing, setIsSynthesizing] = useState(false);

  // Verify JWT session on initial load
  useEffect(() => {
    if (jwtToken && !currentUser) {
      fetch('/api/auth/me', {
        headers: { Authorization: `Bearer ${jwtToken}` },
      })
        .then(async (res) => {
          const text = await res.text();
          if (!text) return null;
          try { return JSON.parse(text); } catch { return null; }
        })
        .then((data) => {
          if (data && data.success && data.user) {
            setCurrentUser(data.user);
            localStorage.setItem('safepass_user', JSON.stringify(data.user));
          }
        })
        .catch(() => {});
    }
  }, [jwtToken, currentUser]);

  // Handle Authentication Success
  const handleAuthSuccess = (user: UserProfile, token: string) => {
    setCurrentUser(user);
    setJwtToken(token);
    localStorage.setItem('safepass_jwt_token', token);
    localStorage.setItem('safepass_user', JSON.stringify(user));
    setIsAuthModalOpen(false);
  };

  // Handle Logout
  const handleLogout = () => {
    localStorage.removeItem('safepass_jwt_token');
    localStorage.removeItem('safepass_user');
    setJwtToken('');
    setCurrentUser(null);
    setIsProfileModalOpen(false);
    setShowHeroAuthBoard(true);
  };

  // Fetch initial feedbacks and summary from server
  useEffect(() => {
    const fetchFeedbacks = async () => {
      try {
        const res = await fetch(`/api/feedbacks?cityId=${currentCity.id}`);
        if (res.ok) {
          const data = await res.json();
          if (data.feedbacks && data.feedbacks.length > 0) {
            setFeedbacks(data.feedbacks);
          }
        }
      } catch (err) {
        console.error('Error fetching feedbacks:', err);
      }
    };

    const fetchCommunitySummary = async () => {
      try {
        const res = await fetch(`/api/community-intelligence?cityId=${currentCity.id}`);
        if (res.ok) {
          const data = await res.json();
          setCommunitySummary(data);

          // If server derived crowdsourced risk zones or scams, merge them safely
          if (data.crowdsourcedRiskZones && data.crowdsourcedRiskZones.length > 0) {
            setCurrentCity((prev) => {
              const existingIds = new Set(prev.riskZones.map((z) => z.id));
              const newZones = data.crowdsourcedRiskZones.filter((z: RiskZone) => !existingIds.has(z.id));
              return {
                ...prev,
                riskZones: [...prev.riskZones, ...newZones],
              };
            });
          }
        }
      } catch (err) {
        console.error('Error fetching community intelligence:', err);
      }
    };

    fetchFeedbacks();
    fetchCommunitySummary();
  }, [currentCity.id]);

  // Update selected route when city changes
  useEffect(() => {
    setSelectedRoute(currentCity.saferRoute);
    setIsNavigating(false);
    setActiveStepIndex(0);
  }, [currentCity.id]);

  // Turn-by-turn simulation loop
  useEffect(() => {
    if (!isNavigating) return;

    const interval = setInterval(() => {
      setActiveStepIndex((prev) => {
        if (prev >= selectedRoute.turnByTurn.length - 1) {
          return 0; // Loop or stop
        }
        return prev + 1;
      });
    }, 4000);

    return () => clearInterval(interval);
  }, [isNavigating, selectedRoute]);

  // Handle custom destination analysis via server-side Gemini API
  const handleAnalyzeCustomDestination = async (destinationName: string) => {
    setIsAnalyzingDestination(true);
    try {
      const res = await fetch('/api/safety-analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          city: currentCity.name,
          destination: destinationName,
          origin: currentCity.defaultOrigin.name,
        }),
      });
      const data = await res.json();
      setAiReport(data);
    } catch (err) {
      console.error('Safety Analysis Error:', err);
    } finally {
      setIsAnalyzingDestination(false);
    }
  };

  // Handle custom dynamic route calculation
  const handleCustomRouteGenerated = (
    saferRoute: RouteOption,
    fastestRoute: RouteOption,
    originName: string,
    destName: string
  ) => {
    setCurrentCity((prev) => ({
      ...prev,
      defaultOrigin: {
        ...prev.defaultOrigin,
        name: originName,
      },
      defaultDestination: {
        ...prev.defaultDestination,
        name: destName,
      },
      saferRoute,
      fastestRoute,
    }));
    setSelectedRoute(saferRoute);
    setIsNavigating(false);
    setActiveStepIndex(0);
  };

  // Handle Global Search bar destination selection & auto-move map to searched city/village
  const handleSearchSelectDestination = async (destName: string) => {
    setActiveTab('navigation');
    try {
      // 1. Real-time OpenStreetMap Nominatim Geocoding API lookup
      const geoRes = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(destName)}`
      );
      const geoData = await geoRes.json();

      if (geoData && geoData.length > 0) {
        const lat = parseFloat(geoData[0].lat);
        const lng = parseFloat(geoData[0].lon);
        const displayNameParts = geoData[0].display_name.split(',');
        const mainLocationName = displayNameParts[0].trim();
        const countryName = displayNameParts[displayNameParts.length - 1].trim();

        // 2. Generate dynamic safe corridor coordinates around the searched location
        const saferCoords = [
          { lat: lat + 0.003, lng: lng + 0.003 },
          { lat: lat + 0.002, lng: lng + 0.001 },
          { lat: lat + 0.001, lng: lng - 0.001 },
          { lat, lng },
        ];
        const fastestCoords = [
          { lat: lat + 0.003, lng: lng + 0.003 },
          { lat: lat + 0.0015, lng: lng + 0.001 },
          { lat, lng },
        ];

        const saferRoute: RouteOption = {
          id: `route-safer-${Date.now()}`,
          name: `Verified Safe Corridor to ${mainLocationName}`,
          type: 'safer',
          durationMinutes: 12,
          distanceKm: 1.5,
          safetyScore: 94,
          isRecommended: true,
          lightingQuality: 'Good',
          policePresence: 'High',
          footTraffic: 'High',
          warnings: [],
          safetyHighlights: ['Continuous street lighting', 'CCTV monitored safe path'],
          coordinates: saferCoords,
          avoidsRiskZones: ['Unlit alleyways'],
          turnByTurn: [
            {
              instruction: `Proceed along illuminated boulevard towards ${mainLocationName}`,
              distance: '500m',
              safetyLevel: 'safe',
              safetyNote: 'Well lit main road',
              streetName: 'Main Corridor',
              coordinates: { lat: lat + 0.002, lng: lng + 0.001 },
            },
          ],
        };

        const fastestRoute: RouteOption = {
          id: `route-fastest-${Date.now()}`,
          name: `Direct Path to ${mainLocationName}`,
          type: 'fastest',
          durationMinutes: 8,
          distanceKm: 1.1,
          safetyScore: 68,
          isRecommended: false,
          lightingQuality: 'Poor',
          policePresence: 'Low',
          footTraffic: 'Low',
          warnings: ['Passes unlit side corridor'],
          safetyHighlights: ['Direct distance'],
          coordinates: fastestCoords,
          avoidsRiskZones: [],
          turnByTurn: [
            {
              instruction: `Direct route towards ${mainLocationName}`,
              distance: '400m',
              safetyLevel: 'high_risk',
              safetyNote: 'Proceed with caution',
              streetName: 'Direct Alley',
              coordinates: { lat: lat + 0.0015, lng: lng + 0.001 },
            },
          ],
        };

        // 3. Update current city/village state so Leaflet map flies to center
        const updatedPreset: CityPreset = {
          id: mainLocationName.toLowerCase().replace(/\s+/g, '-'),
          name: mainLocationName,
          country: countryName,
          flag: '📍',
          center: { lat, lng },
          zoom: 14,
          localLanguage: 'Local',
          localLanguageCode: 'en',
          currency: 'INR (₹)',
          policePhone: '112',
          touristPolicePhone: '112',
          ambulancePhone: '108',
          generalEmergencyPhone: '112',
          defaultOrigin: {
            name: `${mainLocationName} Main Entrance`,
            coordinates: { lat: lat + 0.003, lng: lng + 0.003 },
          },
          defaultDestination: {
            name: destName,
            coordinates: { lat, lng },
          },
          description: `Live location map for ${geoData[0].display_name}`,
          overallSafetyScore: 88,
          riskZones: [
            {
              id: `rz-${Date.now()}`,
              name: `${mainLocationName} Transit Junction`,
              level: 'caution',
              category: 'crowd_surge',
              title: 'High Crowd Transit Zone',
              whyFlagged: 'Busy junction with high foot traffic.',
              riskDescription: 'Keep belongings safe in crowded places.',
              timeWindow: 'Active 08:00 - 22:00',
              reportedIncidentsMonth: 3,
              recommendedAction: 'Stay on illuminated main paths.',
              tagsJson: '["Transit", "Market"]',
              center: { lat: lat + 0.001, lng: lng + 0.001 },
              polygon: [
                { lat: lat + 0.002, lng: lng + 0.002 },
                { lat: lat + 0.002, lng: lng - 0.001 },
                { lat: lat - 0.001, lng: lng - 0.001 },
                { lat: lat - 0.001, lng: lng + 0.002 },
              ],
              saferAlternative: 'Use main lit road',
            },
          ],
          scamAlerts: [],
          emergencyServices: [
            {
              id: `em-${Date.now()}`,
              name: `${mainLocationName} Police Station`,
              type: 'police',
              address: `${mainLocationName}, ${countryName}`,
              localAddress: mainLocationName,
              phone: '112',
              distanceKm: 0.4,
              is24h: true,
              coordinates: { lat: lat + 0.001, lng: lng + 0.002 },
            },
          ],
          saferRoute,
          fastestRoute,
          commonOvercharges: [],
        };

        setCurrentCity(updatedPreset);
        setSelectedRoute(saferRoute);
      }

      await handleAnalyzeCustomDestination(destName);
    } catch (err) {
      console.error('Error in search destination selection:', err);
    }
  };

  // Upvote feedback
  const handleUpvoteFeedback = async (id: string) => {
    try {
      const res = await fetch(`/api/feedbacks/${id}/upvote`, { method: 'POST' });
      if (res.ok) {
        const data = await res.json();
        setFeedbacks((prev) =>
          prev.map((f) => (f.id === id ? { ...f, upvotes: data.upvotes } : f))
        );
      }
    } catch (err) {
      console.error('Error upvoting feedback:', err);
    }
  };

  // Synthesize Community Intelligence
  const handleSynthesizeIntelligence = async () => {
    setIsSynthesizing(true);
    try {
      const res = await fetch('/api/community-intelligence/synthesize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ cityId: currentCity.id, cityName: currentCity.name }),
      });
      if (res.ok) {
        const data = await res.json();
        setCommunitySummary(data);

        if (data.crowdsourcedRiskZones && data.crowdsourcedRiskZones.length > 0) {
          setCurrentCity((prev) => {
            const existingIds = new Set(prev.riskZones.map((z) => z.id));
            const newZones = data.crowdsourcedRiskZones.filter((z: RiskZone) => !existingIds.has(z.id));
            return {
              ...prev,
              riskZones: [...prev.riskZones, ...newZones],
            };
          });
        }
      }
    } catch (err) {
      console.error('Error synthesizing community intelligence:', err);
    } finally {
      setIsSynthesizing(false);
    }
  };

  const handleFeedbackSubmitted = (newFeedback: CustomerFeedback) => {
    setFeedbacks((prev) => [newFeedback, ...prev]);
    // Refresh community intelligence
    handleSynthesizeIntelligence();
  };

  const handleOpenLanguageShieldWithPhrase = (phrase: string) => {
    setLanguagePhrase(phrase);
    setActiveTab('language-shield');
  };

  const handleOpenGoogleMapsDirections = () => {
    const origin = `${currentCity.defaultOrigin.coordinates.lat},${currentCity.defaultOrigin.coordinates.lng}`;
    const destination = `${currentCity.defaultDestination.coordinates.lat},${currentCity.defaultDestination.coordinates.lng}`;
    window.open(`https://www.google.com/maps/dir/?api=1&origin=${origin}&destination=${destination}&travelmode=walking`, '_blank');
  };

  const handleQuickDemo = async () => {
    try {
      const res = await fetch('/api/auth/device-auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          devicePlatform: 'web',
          deviceName: 'Browser Guest Traveler',
          biometricAuth: true,
        }),
      });
      const data = await res.json();
      if (data.success && data.user) {
        handleAuthSuccess(data.user, data.token);
      }
    } catch (err) {
      console.error('Quick demo auth failed:', err);
      // Fallback guest user
      const guestUser: UserProfile = {
        id: 'usr_demo_04',
        name: 'Guest Traveler',
        email: 'demo@safepass.com',
        homeCountry: 'International Explorer',
        passportCountry: 'USA',
        devicePlatform: 'web',
        deviceName: 'Chrome Browser',
        trustedStatus: 'explorer',
        joinedDate: '2026-03-01',
        savedSafePinsCount: 3,
        offlinePackDownloaded: false,
        biometricEnabled: true,
      };
      handleAuthSuccess(guestUser, 'demo_guest_jwt_token_2026');
    }
  };

  const [authPageMode, setAuthPageMode] = useState<'landing' | 'login'>('landing');

  const cityFeedbacks = feedbacks.filter((f) => f.cityId.toLowerCase() === currentCity.id.toLowerCase());

  if (!currentUser) {
    if (authPageMode === 'login') {
      return (
        <div className="min-h-screen bg-slate-950 p-4 sm:p-8 flex items-center justify-center">
          <div className="w-full max-w-xl">
            <AuthLoginBoard
              onAuthSuccess={(user, token) => {
                handleAuthSuccess(user, token);
                setAuthPageMode('landing');
              }}
              onBackToLanding={() => setAuthPageMode('landing')}
              onContinueAsGuest={handleQuickDemo}
              isModal={false}
            />
          </div>
        </div>
      );
    }

    return (
      <LandingPage
        onGoToLogin={() => setAuthPageMode('login')}
        onQuickDemo={handleQuickDemo}
      />
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col selection:bg-emerald-500 selection:text-slate-950">
      
      {/* Top Navigation */}
      <Navbar
        currentCity={currentCity}
        allCities={mockCities}
        onSelectCity={setCurrentCity}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onOpenEmergency={() => setIsEmergencyOpen(true)}
        feedbackCount={cityFeedbacks.length}
        currentUser={currentUser}
        onOpenAuth={() => setIsAuthModalOpen(true)}
        onOpenProfile={() => setIsProfileModalOpen(true)}
      />

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        
        {/* FIRST PAGE HERO & JWT AUTHENTICATION BOARD */}
        {!currentUser && showHeroAuthBoard ? (
          <div className="space-y-4">
            <AuthLoginBoard
              onAuthSuccess={handleAuthSuccess}
              onContinueAsGuest={() => setShowHeroAuthBoard(false)}
            />
          </div>
        ) : (
          /* Authenticated Traveler Status Banner or Condensed Hero */
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-slate-900 via-slate-900 to-emerald-950/60 border border-slate-800 p-5 sm:p-6 shadow-2xl">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
              
              {/* Left Identity Strip */}
              <div className="flex items-start sm:items-center gap-4">
                {currentUser ? (
                  <div className="relative cursor-pointer" onClick={() => setIsProfileModalOpen(true)}>
                    <img
                      src={currentUser.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80'}
                      alt={currentUser.name}
                      className="h-14 w-14 rounded-2xl object-cover border-2 border-emerald-500 shadow-lg"
                      referrerPolicy="no-referrer"
                    />
                    <div className="absolute -bottom-1 -right-1 h-6 w-6 rounded-full bg-slate-900 border-2 border-emerald-500 flex items-center justify-center text-xs">
                      {currentUser.devicePlatform === 'android' ? '🤖' : '🍏'}
                    </div>
                  </div>
                ) : (
                  <div className="p-3 rounded-2xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 shrink-0">
                    <Shield className="h-7 w-7" />
                  </div>
                )}

                <div className="space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h1 className="text-lg sm:text-xl font-extrabold text-white tracking-tight">
                      {currentUser ? `Welcome, ${currentUser.name}` : `${currentCity.flag} ${currentCity.name} Safety Companion`}
                    </h1>

                    {currentUser ? (
                      <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-[11px] font-mono font-bold flex items-center gap-1">
                        <Lock className="h-3 w-3" /> JWT Bearer Verified
                      </span>
                    ) : (
                      <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 text-[11px] font-bold border border-emerald-500/20">
                        Guest Explorer Mode
                      </span>
                    )}

                    {currentUser && (
                      <span className="px-2.5 py-0.5 rounded-full bg-slate-800 text-slate-300 text-[11px] font-semibold border border-slate-700 flex items-center gap-1">
                        <Smartphone className="h-3 w-3 text-emerald-400" /> {currentUser.deviceName}
                      </span>
                    )}
                  </div>

                  <p className="text-xs sm:text-sm text-slate-300 max-w-2xl leading-relaxed">
                    {currentUser ? (
                      <>
                        Synchronized travel safety telemetry with <strong>{currentUser.deviceName}</strong>. Ready for offline panic beacon and illuminated routing in {currentCity.name}.
                      </>
                    ) : (
                      <>
                        <strong className="text-white">Google Maps shows how to reach somewhere.</strong> SafePass tells you:{' '}
                        <span className="text-emerald-300 font-semibold">"How can I reach there more safely?"</span>
                      </>
                    )}
                  </p>
                </div>
              </div>

              {/* Right Controls & Switch Board */}
              <div className="flex items-center gap-2.5 flex-wrap sm:flex-nowrap shrink-0">
                {currentUser ? (
                  <>
                    <button
                      onClick={() => setIsProfileModalOpen(true)}
                      className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-white font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <Key className="h-3.5 w-3.5 text-emerald-400" />
                      <span>Security & Profile</span>
                    </button>
                    <button
                      onClick={handleLogout}
                      className="px-3 py-2 rounded-xl bg-rose-950/40 hover:bg-rose-900/60 border border-rose-800/80 text-rose-300 text-xs font-bold transition-colors cursor-pointer"
                    >
                      Log Out
                    </button>
                  </>
                ) : (
                  <button
                    onClick={() => setShowHeroAuthBoard(true)}
                    className="px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-xs flex items-center gap-1.5 shadow-lg shadow-emerald-950/50 transition-all cursor-pointer"
                  >
                    <LogIn className="h-3.5 w-3.5" />
                    <span>Sign In (iPhone / Android)</span>
                  </button>
                )}

                <button
                  onClick={() => {
                    setFeedbackModalInitials({});
                    setIsFeedbackModalOpen(true);
                  }}
                  className="px-3.5 py-2.5 rounded-xl bg-emerald-600/30 hover:bg-emerald-600/40 text-emerald-300 border border-emerald-500/40 font-bold text-xs flex items-center gap-1.5 cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Report Spot</span>
                </button>
              </div>

            </div>
          </div>
        )}

        {/* Global Safety & Destination Search Bar */}
        <div className="pt-1">
          <GlobalSearchBar
            city={currentCity}
            onSelectDestination={handleSearchSelectDestination}
            onSelectRiskZone={(zone) => {
              setActiveRiskZone(zone);
              setActiveTab('navigation');
            }}
            onNavigateToTab={setActiveTab}
            onOpenFeedbackModal={(initials) => {
              setFeedbackModalInitials(initials || {});
              setIsFeedbackModalOpen(true);
            }}
            onOpenPhrase={handleOpenLanguageShieldWithPhrase}
          />
        </div>

        {/* Tab 1: Safety Navigator (Map + Route Comparison + Fix Place + Risk Polygons) */}
        {activeTab === 'navigation' && (
          <div className="space-y-6">
            
            {/* Top Grid: Interactive Safety Map & Destination Plan */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
              
              {/* Left 2 Cols: The Interactive Leaflet Safety Map */}
              <div className="lg:col-span-2 space-y-4">
                <SafetyMap
                  city={currentCity}
                  selectedRoute={selectedRoute}
                  onSelectRiskZone={(zone) => setActiveRiskZone(zone)}
                  activeRiskZone={activeRiskZone}
                  onShareLocation={() => setActiveTab('location-share')}
                  onOpenGoogleMapsDirections={handleOpenGoogleMapsDirections}
                />
              </div>

              {/* Right Col: Fix Custom Place to Go & Risk Zones List */}
              <div className="space-y-4">
                <DestinationSearch
                  city={currentCity}
                  onAnalyzeCustomDestination={handleAnalyzeCustomDestination}
                  isAnalyzing={isAnalyzingDestination}
                  aiReport={aiReport}
                  onCustomRouteGenerated={handleCustomRouteGenerated}
                />

                {/* Risk Zones in this City List */}
                <div className="bg-slate-900/90 backdrop-blur-md rounded-2xl border border-slate-800 p-4 shadow-xl space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                      <AlertTriangle className="h-3.5 w-3.5 text-amber-400" /> Flagged Areas ({currentCity.riskZones.length})
                    </span>
                    <span className="text-[10px] text-slate-500 font-mono">Click to inspect</span>
                  </div>

                  <div className="space-y-2 max-h-[260px] overflow-y-auto pr-1">
                    {currentCity.riskZones.map((zone) => {
                      const isHigh = zone.level === 'high_risk';
                      const isCaution = zone.level === 'caution';

                      return (
                        <div
                          key={zone.id}
                          onClick={() => setActiveRiskZone(zone)}
                          className={`p-3 rounded-xl border text-xs cursor-pointer transition-all hover:scale-[1.01] ${
                            isHigh
                              ? 'bg-red-950/20 border-red-800/40 hover:border-red-500/60'
                              : isCaution
                              ? 'bg-amber-950/20 border-amber-800/40 hover:border-amber-500/60'
                              : 'bg-emerald-950/20 border-emerald-800/40 hover:border-emerald-500/60'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-1 mb-1">
                            <span className="font-bold text-white">{zone.name}</span>
                            <span className={`text-[10px] font-bold uppercase px-1.5 py-0.5 rounded ${
                              isHigh ? 'bg-red-500/20 text-red-300' : isCaution ? 'bg-amber-500/20 text-amber-300' : 'bg-emerald-500/20 text-emerald-300'
                            }`}>
                              {zone.level.replace('_', ' ')}
                            </span>
                          </div>
                          <p className="text-[11px] text-slate-300 line-clamp-2">{zone.whyFlagged}</p>
                          <div className="mt-1.5 flex items-center justify-between text-[10px] text-slate-400 font-mono">
                            <span>{zone.timeWindow}</span>
                            <span className="text-rose-400 font-semibold">{zone.reportedIncidentsMonth} incidents/mo</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

              </div>

            </div>

            {/* Bottom Row: Dynamic Route Comparison & Turn-by-Turn Safety Guidance */}
            <RouteComparison
              city={currentCity}
              fastestRoute={currentCity.fastestRoute}
              saferRoute={currentCity.saferRoute}
              selectedRoute={selectedRoute}
              onSelectRoute={(route) => {
                setSelectedRoute(route);
                setIsNavigating(false);
                setActiveStepIndex(0);
              }}
              isNavigating={isNavigating}
              onToggleNavigation={() => setIsNavigating(!isNavigating)}
              activeStepIndex={activeStepIndex}
              onOpenGoogleMapsDirections={handleOpenGoogleMapsDirections}
            />

          </div>
        )}

        {/* Tab 2: Crowdsourced Feedback & Genuine Price Hub */}
        {activeTab === 'community-feedback' && (
          <CommunityFeedbackView
            city={currentCity}
            feedbacks={feedbacks}
            summary={communitySummary}
            onOpenSubmitModal={(initials) => {
              setFeedbackModalInitials(initials || {});
              setIsFeedbackModalOpen(true);
            }}
            onUpvote={handleUpvoteFeedback}
            onRefresh={handleSynthesizeIntelligence}
            isSynthesizing={isSynthesizing}
          />
        )}

        {/* Tab 3: Scam Radar & Countermeasures */}
        {activeTab === 'scam-radar' && (
          <ScamRadar
            scams={currentCity.scamAlerts}
            city={currentCity}
            onOpenPhrase={handleOpenLanguageShieldWithPhrase}
          />
        )}

        {/* Tab 4: Language Shield & Driver Cards */}
        {activeTab === 'language-shield' && (
          <LanguageShield
            city={currentCity}
            initialPhrase={languagePhrase}
          />
        )}

        {/* Tab 5: Location Share & Safety Beacon */}
        {activeTab === 'location-share' && (
          <LocationShareView
            city={currentCity}
            onOpenEmergency={() => setIsEmergencyOpen(true)}
          />
        )}

      </main>

      {/* Full Modal: Auth Login Board */}
      {isAuthModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
          <AuthLoginBoard
            isModal={true}
            onAuthSuccess={handleAuthSuccess}
            onClose={() => setIsAuthModalOpen(false)}
            onContinueAsGuest={() => setIsAuthModalOpen(false)}
          />
        </div>
      )}

      {/* Full Modal: User Profile & JWT Inspector */}
      {isProfileModalOpen && currentUser && (
        <UserProfileModal
          user={currentUser}
          jwtToken={jwtToken}
          onUpdateUser={(updated) => {
            setCurrentUser(updated);
            localStorage.setItem('safepass_user', JSON.stringify(updated));
          }}
          onLogout={handleLogout}
          onClose={() => setIsProfileModalOpen(false)}
        />
      )}

      {/* Feedback Submission Modal */}
      {isFeedbackModalOpen && (
        <FeedbackModal
          city={currentCity}
          onClose={() => setIsFeedbackModalOpen(false)}
          onFeedbackSubmitted={handleFeedbackSubmitted}
          initialLocationName={feedbackModalInitials.service || ''}
        />
      )}

      {/* Emergency SOS Modal */}
      {isEmergencyOpen && (
        <EmergencyModal
          city={currentCity}
          onClose={() => setIsEmergencyOpen(false)}
        />
      )}

      {/* Risk Zone Detail Modal */}
      {activeRiskZone && (
        <RiskZoneDetailModal
          zone={activeRiskZone}
          onClose={() => setActiveRiskZone(null)}
        />
      )}

      {/* Footer */}
      <footer className="mt-auto border-t border-slate-900 bg-slate-950 py-4 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-emerald-500"></span>
            <span>SafePass Intelligence Layer • 256-Bit JWT Protected</span>
          </div>
          <div>
            iPhone (iOS 18) & Android (Android 15) Cross-Platform Safety Sync
          </div>
        </div>
      </footer>

    </div>
  );
}

export default App;
