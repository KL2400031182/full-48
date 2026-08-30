import React, { useState, useEffect, useRef } from 'react';
import {
  Search,
  MapPin,
  AlertTriangle,
  DollarSign,
  Shield,
  Sparkles,
  ArrowRight,
  X,
  Compass,
  Navigation,
  CheckCircle2,
  ExternalLink,
  Flame,
  Clock,
  Zap
} from 'lucide-react';
import { CityPreset, RiskZone, ScamAlert, RouteOption } from '../types';

interface GlobalSearchBarProps {
  city: CityPreset;
  onSelectDestination: (destName: string) => Promise<void>;
  onSelectRiskZone: (zone: RiskZone) => void;
  onNavigateToTab: (tab: 'navigation' | 'community-feedback' | 'scam-radar' | 'language-shield' | 'location-share') => void;
  onOpenFeedbackModal?: (initials?: { service?: string; fair?: number; charged?: number }) => void;
  onOpenPhrase?: (phrase: string) => void;
}

interface SearchResultItem {
  id: string;
  type: 'place' | 'scam' | 'price' | 'risk_zone';
  title: string;
  subtitle: string;
  badge: string;
  badgeColor: string;
  icon: React.ReactNode;
  data: any;
}

export const GlobalSearchBar: React.FC<GlobalSearchBarProps> = ({
  city,
  onSelectDestination,
  onSelectRiskZone,
  onNavigateToTab,
  onOpenFeedbackModal,
  onOpenPhrase,
}) => {
  const [query, setQuery] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<'all' | 'places' | 'scams' | 'prices' | 'risk_zones'>('all');
  const [isSearchingAi, setIsSearchingAi] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Popular landmarks per city
  const popularLandmarks: Record<string, { name: string; tag: string; safety: string }[]> = {
    rome: [
      { name: 'The Colosseum', tag: 'Monument', safety: 'High foot traffic, Beware photo gladiators' },
      { name: 'Vatican Museums', tag: 'Museum', safety: 'Safe corridor, Skip-the-line ticket scalpers' },
      { name: 'Trevi Fountain', tag: 'Landmark', safety: 'Pickpocket dense at night' },
      { name: 'Trastevere Alley', tag: 'Nightlife', safety: 'Well-lit main piazza, Dim side streets' },
      { name: 'Termini Station', tag: 'Transit Hub', safety: 'Caution after 22:00, use Main Concourse' },
    ],
    paris: [
      { name: 'Eiffel Tower & Champ de Mars', tag: 'Landmark', safety: 'Friendship bracelet & ring scam hot spot' },
      { name: 'Louvre Museum', tag: 'Museum', safety: 'High security, watch crowded entry gates' },
      { name: 'Sacré-Cœur (Montmartre)', tag: 'Viewpoint', safety: 'String scam on the stairs, take the funicular' },
      { name: 'Moulin Rouge (Pigalle)', tag: 'Nightlife', safety: 'Bar tab overcharge scams, check drink prices' },
      { name: 'Gare du Nord', tag: 'Transit Hub', safety: 'High caution, maintain eye on luggage' },
    ],
    bangkok: [
      { name: 'Grand Palace', tag: 'Temple', safety: 'Tuk-tuk "Palace is Closed" gem scam active' },
      { name: 'Wat Arun', tag: 'Temple', safety: 'Official river ferry cross only (5 THB)' },
      { name: 'Khao San Road', tag: 'Nightlife', safety: 'Lively, watch out for spiked buckets' },
      { name: 'Patpong Night Market', tag: 'Market', safety: 'Ping-pong show bill inflation traps' },
      { name: 'Chatuchak Weekend Market', tag: 'Market', safety: 'Crowded, wear backpack in front' },
    ],
    barcelona: [
      { name: 'Sagrada Família', tag: 'Monument', safety: 'Safe area, ticket scalper warning' },
      { name: 'La Rambla', tag: 'Promenade', safety: 'Three-card monte & distraction pickpockets' },
      { name: 'Barceloneta Beach', tag: 'Beach', safety: 'Do not leave bags unattended while swimming' },
      { name: 'Plaça Reial (Gothic Quarter)', tag: 'Nightlife', safety: 'Keep phones in zip pockets at night' },
      { name: 'Park Güell', tag: 'Park', safety: 'Safe, unlicensed souvenir sellers' },
    ],
  };

  const currentLandmarks = popularLandmarks[city.id] || popularLandmarks.rome;

  // Build searchable index from city data
  const searchResults: SearchResultItem[] = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    const items: SearchResultItem[] = [];

    // 1. Places / Landmarks
    currentLandmarks.forEach((landmark) => {
      if (!q || landmark.name.toLowerCase().includes(q) || landmark.safety.toLowerCase().includes(q) || landmark.tag.toLowerCase().includes(q)) {
        items.push({
          id: `place_${landmark.name}`,
          type: 'place',
          title: landmark.name,
          subtitle: landmark.safety,
          badge: landmark.tag,
          badgeColor: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
          icon: <MapPin className="h-4 w-4 text-emerald-400" />,
          data: { name: landmark.name },
        });
      }
    });

    // 2. Scam Radar Alerts
    (city.scamAlerts || []).forEach((scam) => {
      const avoidText = scam.whatToDo || (scam as any).howToAvoid || scam.summary || '';
      const scamTitle = scam.title || '';
      const scamSummary = scam.summary || (scam as any).howItWorks || '';
      const scamLoc = scam.locationName || (scam as any).location || '';

      if (
        !q ||
        scamTitle.toLowerCase().includes(q) ||
        scamSummary.toLowerCase().includes(q) ||
        scamLoc.toLowerCase().includes(q)
      ) {
        const severity = scam.riskLevel || (scam as any).severity || 'caution';
        items.push({
          id: `scam_${scam.id}`,
          type: 'scam',
          title: scamTitle,
          subtitle: `📍 ${scamLoc || 'City Center'} • How to avoid: ${avoidText ? avoidText.slice(0, 70) + '...' : 'Stay vigilant in crowded areas.'}`,
          badge: severity.replace('_', ' ').toUpperCase(),
          badgeColor: severity === 'high_risk' || severity === 'high' ? 'bg-red-500/20 text-red-300 border-red-500/30' : 'bg-amber-500/20 text-amber-300 border-amber-500/30',
          icon: <AlertTriangle className="h-4 w-4 text-amber-400" />,
          data: scam,
        });
      }
    });

    // 3. Risk Zones
    (city.riskZones || []).forEach((zone) => {
      const zoneName = zone.name || zone.title || '';
      const whyFlagged = zone.whyFlagged || zone.riskDescription || '';
      const saferAlt = zone.saferAlternative || zone.recommendedAction || '';

      if (
        !q ||
        zoneName.toLowerCase().includes(q) ||
        whyFlagged.toLowerCase().includes(q) ||
        saferAlt.toLowerCase().includes(q)
      ) {
        items.push({
          id: `zone_${zone.id}`,
          type: 'risk_zone',
          title: zoneName,
          subtitle: `⚠️ ${whyFlagged} ${saferAlt ? `• Safer alternative: ${saferAlt}` : ''}`,
          badge: (zone.level || 'caution').replace('_', ' ').toUpperCase(),
          badgeColor: zone.level === 'high_risk' ? 'bg-red-500/20 text-red-300 border-red-500/30' : 'bg-amber-500/20 text-amber-300 border-amber-500/30',
          icon: <Shield className="h-4 w-4 text-rose-400" />,
          data: zone,
        });
      }
    });

    // 4. Fair Price Items
    (city.commonOvercharges || []).forEach((item, idx) => {
      const serviceName = item.service || '';
      const category = item.category || '';
      const warning = item.warningNote || '';

      if (
        !q ||
        serviceName.toLowerCase().includes(q) ||
        category.toLowerCase().includes(q) ||
        warning.toLowerCase().includes(q)
      ) {
        items.push({
          id: `price_${idx}`,
          type: 'price',
          title: serviceName,
          subtitle: `Fair: €${item.fairPrice} (Scam rate: €${item.touristTrapPrice}) • ${warning}`,
          badge: 'FAIR PRICE',
          badgeColor: 'bg-cyan-500/20 text-cyan-300 border-cyan-500/30',
          icon: <DollarSign className="h-4 w-4 text-cyan-400" />,
          data: item,
        });
      }
    });

    // Filter by selected tab category
    if (selectedCategory === 'places') return items.filter((i) => i.type === 'place');
    if (selectedCategory === 'scams') return items.filter((i) => i.type === 'scam');
    if (selectedCategory === 'prices') return items.filter((i) => i.type === 'price');
    if (selectedCategory === 'risk_zones') return items.filter((i) => i.type === 'risk_zone');

    return items;
  }, [query, city, selectedCategory, currentLandmarks]);

  // Global Keyboard Shortcut (Cmd+K / Ctrl+K or /)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setIsOpen(true);
        setTimeout(() => inputRef.current?.focus(), 50);
      } else if (e.key === '/' && document.activeElement?.tagName !== 'INPUT' && document.activeElement?.tagName !== 'TEXTAREA') {
        e.preventDefault();
        setIsOpen(true);
        setTimeout(() => inputRef.current?.focus(), 50);
      } else if (e.key === 'Escape') {
        setIsOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Handle click outside to close dropdown
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Action handlers when user selects a search item
  const handleSelectItem = async (item: SearchResultItem) => {
    setIsOpen(false);

    if (item.type === 'place') {
      setIsSearchingAi(true);
      onNavigateToTab('navigation');
      await onSelectDestination(item.data.name);
      setIsSearchingAi(false);
    } else if (item.type === 'scam') {
      onNavigateToTab('scam-radar');
    } else if (item.type === 'risk_zone') {
      onNavigateToTab('navigation');
      onSelectRiskZone(item.data);
    } else if (item.type === 'price') {
      onNavigateToTab('community-feedback');
      if (onOpenFeedbackModal) {
        onOpenFeedbackModal({
          service: item.data.service,
          fair: item.data.fairPrice,
          charged: item.data.touristTrapPrice,
        });
      }
    }
  };

  // Submit custom query for AI Safety scan and routing
  const handleCustomQuerySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;

    setIsOpen(false);
    setIsSearchingAi(true);
    onNavigateToTab('navigation');
    await onSelectDestination(query.trim());
    setIsSearchingAi(false);
  };

  return (
    <div ref={containerRef} className="relative w-full max-w-2xl mx-auto z-30">
      
      {/* Search Input Bar Trigger */}
      <div
        onClick={() => {
          setIsOpen(true);
          inputRef.current?.focus();
        }}
        className={`group relative flex items-center gap-2.5 px-3.5 sm:px-4 py-2.5 rounded-2xl border transition-all cursor-pointer shadow-lg ${
          isOpen
            ? 'bg-slate-900 border-emerald-500 ring-2 ring-emerald-500/20 shadow-emerald-950/40'
            : 'bg-slate-900/90 hover:bg-slate-900 border-slate-700/80 hover:border-slate-600'
        }`}
      >
        <Search className={`h-4 w-4 transition-colors shrink-0 ${isOpen ? 'text-emerald-400' : 'text-slate-400 group-hover:text-slate-200'}`} />

        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            if (!isOpen) setIsOpen(true);
          }}
          onFocus={() => setIsOpen(true)}
          placeholder={`Search destination in ${city.name}, scam radar, fair taxi price, or risk zones...`}
          className="w-full bg-transparent text-sm text-slate-100 placeholder:text-slate-400 focus:outline-none"
        />

        {query ? (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setQuery('');
              inputRef.current?.focus();
            }}
            className="p-1 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-slate-200"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        ) : (
          <div className="hidden sm:flex items-center gap-1 shrink-0">
            <kbd className="px-1.5 py-0.5 text-[10px] font-mono font-bold text-slate-400 bg-slate-800 border border-slate-700 rounded shadow-sm">
              ⌘K
            </kbd>
            <kbd className="px-1.5 py-0.5 text-[10px] font-mono font-bold text-slate-400 bg-slate-800 border border-slate-700 rounded shadow-sm">
              /
            </kbd>
          </div>
        )}

        <div className="hidden md:flex items-center gap-1 pl-2 border-l border-slate-800 text-[11px] text-emerald-400 font-semibold shrink-0">
          <Sparkles className="h-3 w-3" />
          <span>AI Active</span>
        </div>
      </div>

      {/* Dropdown Floating Palette */}
      {isOpen && (
        <div className="absolute top-full left-0 right-0 mt-2 bg-slate-900/98 backdrop-blur-xl rounded-2xl border border-slate-700/90 shadow-2xl overflow-hidden z-50 animate-in fade-in-50 zoom-in-95 duration-150 max-h-[80vh] flex flex-col">
          
          {/* Filter Categories Header */}
          <div className="p-3 border-b border-slate-800 bg-slate-950/60 flex items-center justify-between gap-2 overflow-x-auto">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setSelectedCategory('all')}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
                  selectedCategory === 'all'
                    ? 'bg-emerald-500 text-slate-950 font-bold'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
                }`}
              >
                All ({searchResults.length})
              </button>
              <button
                type="button"
                onClick={() => setSelectedCategory('places')}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold whitespace-nowrap flex items-center gap-1 transition-all ${
                  selectedCategory === 'places'
                    ? 'bg-emerald-500 text-slate-950 font-bold'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
                }`}
              >
                <MapPin className="h-3 w-3" /> Places
              </button>
              <button
                type="button"
                onClick={() => setSelectedCategory('scams')}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold whitespace-nowrap flex items-center gap-1 transition-all ${
                  selectedCategory === 'scams'
                    ? 'bg-amber-500 text-slate-950 font-bold'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
                }`}
              >
                <AlertTriangle className="h-3 w-3" /> Scams
              </button>
              <button
                type="button"
                onClick={() => setSelectedCategory('prices')}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold whitespace-nowrap flex items-center gap-1 transition-all ${
                  selectedCategory === 'prices'
                    ? 'bg-cyan-500 text-slate-950 font-bold'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
                }`}
              >
                <DollarSign className="h-3 w-3" /> Fair Prices
              </button>
              <button
                type="button"
                onClick={() => setSelectedCategory('risk_zones')}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold whitespace-nowrap flex items-center gap-1 transition-all ${
                  selectedCategory === 'risk_zones'
                    ? 'bg-rose-500 text-white font-bold'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
                }`}
              >
                <Shield className="h-3 w-3" /> Risk Zones
              </button>
            </div>

            <span className="text-[10px] text-slate-500 font-mono hidden sm:inline">
              Press ESC to exit
            </span>
          </div>

          {/* Search Result List */}
          <div className="overflow-y-auto p-2 space-y-1 divide-y divide-slate-800/40">
            
            {/* Direct AI Custom Route Query Option if user is typing */}
            {query.trim().length > 1 && (
              <div
                onClick={handleCustomQuerySubmit}
                className="p-3 rounded-xl bg-gradient-to-r from-emerald-950/40 to-teal-950/40 border border-emerald-500/40 hover:border-emerald-400 flex items-center justify-between gap-3 cursor-pointer transition-all mb-1 group"
              >
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-emerald-500 text-slate-950 font-bold">
                    <Sparkles className="h-4 w-4" />
                  </div>
                  <div>
                    <div className="text-xs font-extrabold text-white group-hover:text-emerald-300 flex items-center gap-2">
                      <span>Analyze Safety & Plot Route to: "{query}"</span>
                    </div>
                    <p className="text-[11px] text-emerald-200/80">
                      Scan safety hazards, unlit alleys, and calculate illuminated route in {city.name}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-1 text-xs text-emerald-400 font-bold">
                  <span>Go</span>
                  <ArrowRight className="h-3.5 w-3.5 group-hover:translate-x-1 transition-transform" />
                </div>
              </div>
            )}

            {/* Render matched items */}
            {searchResults.length > 0 ? (
              searchResults.map((item) => (
                <div
                  key={item.id}
                  onClick={() => handleSelectItem(item)}
                  className="p-2.5 rounded-xl hover:bg-slate-800/70 border border-transparent hover:border-slate-700/60 cursor-pointer transition-all flex items-start justify-between gap-3 group"
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <div className="p-2 rounded-xl bg-slate-800 text-slate-300 border border-slate-700/70 shrink-0 mt-0.5 group-hover:border-emerald-500/40">
                      {item.icon}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-xs font-bold text-white group-hover:text-emerald-300 truncate">
                          {item.title}
                        </span>
                        <span className={`text-[10px] font-bold px-1.5 py-0.2 rounded border ${item.badgeColor}`}>
                          {item.badge}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-400 line-clamp-1 mt-0.5">
                        {item.subtitle}
                      </p>
                    </div>
                  </div>

                  <div className="shrink-0 flex items-center text-xs text-slate-500 group-hover:text-emerald-400 font-semibold self-center">
                    <ArrowRight className="h-3.5 w-3.5 opacity-0 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all" />
                  </div>
                </div>
              ))
            ) : (
              <div className="py-8 text-center space-y-2">
                <Search className="h-6 w-6 text-slate-600 mx-auto" />
                <p className="text-xs text-slate-400">
                  No direct database matches for "<strong className="text-slate-200">{query}</strong>"
                </p>
                <button
                  type="button"
                  onClick={handleCustomQuerySubmit}
                  className="mt-2 px-3 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs inline-flex items-center gap-1.5 transition-colors"
                >
                  <Sparkles className="h-3 w-3" />
                  <span>Run Live AI Safety Scan</span>
                </button>
              </div>
            )}
          </div>

          {/* Quick Popular Picks Bar at bottom */}
          <div className="p-3 border-t border-slate-800 bg-slate-950/80 flex items-center justify-between text-xs text-slate-400">
            <span className="font-semibold text-[11px] text-slate-300 flex items-center gap-1">
              <Flame className="h-3 w-3 text-amber-400" /> Popular in {city.name}:
            </span>
            <div className="flex items-center gap-1.5 overflow-x-auto">
              {currentLandmarks.slice(0, 3).map((l) => (
                <button
                  key={l.name}
                  type="button"
                  onClick={async () => {
                    setIsOpen(false);
                    onNavigateToTab('navigation');
                    await onSelectDestination(l.name);
                  }}
                  className="px-2 py-0.5 rounded-md bg-slate-800 hover:bg-slate-700 text-slate-300 text-[10px] font-medium border border-slate-700 whitespace-nowrap"
                >
                  {l.name}
                </button>
              ))}
            </div>
          </div>

        </div>
      )}

    </div>
  );
};
