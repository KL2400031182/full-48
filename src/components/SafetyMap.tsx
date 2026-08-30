// Source: Google Maps Platform Code Assist
// Usage Attribution ID: gmp_mcp_codeassist_v1_aistudio
import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import { CityPreset, RiskZone, RouteOption, LatLng } from '../types';
import {
  Layers,
  MapPin,
  Eye,
  ExternalLink,
  Share2,
  Info,
  Compass,
  CheckCircle2,
  Satellite,
  Navigation,
  Shield,
  AlertTriangle,
  Flame,
  Radio,
  Maximize2,
  X,
  Crosshair,
  Volume2,
  Sparkles
} from 'lucide-react';

interface SafetyMapProps {
  city: CityPreset;
  selectedRoute: RouteOption;
  onSelectRiskZone: (zone: RiskZone) => void;
  activeRiskZone: RiskZone | null;
  onShareLocation: () => void;
  onOpenGoogleMapsDirections: () => void;
}

type BasemapStyle = 'google-hybrid' | 'google-roadmap' | 'google-terrain' | 'night-safety';

export const SafetyMap: React.FC<SafetyMapProps> = ({
  city,
  selectedRoute,
  onSelectRiskZone,
  activeRiskZone,
  onShareLocation,
  onOpenGoogleMapsDirections,
}) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const baseTileLayerRef = useRef<L.TileLayer | null>(null);
  const trafficTileLayerRef = useRef<L.TileLayer | null>(null);

  const layersRef = useRef<{
    polygons: L.Polygon[];
    routes: L.Polyline[];
    markers: L.Marker[];
    userLocationMarker: L.Marker | null;
  }>({
    polygons: [],
    routes: [],
    markers: [],
    userLocationMarker: null,
  });

  // Layer toggles
  const [currentBasemap, setCurrentBasemap] = useState<BasemapStyle>('google-hybrid');
  const [showRiskZones, setShowRiskZones] = useState(true);
  const [showScamMarkers, setShowScamMarkers] = useState(true);
  const [showEmergencyServices, setShowEmergencyServices] = useState(true);
  const [showTrafficLayer, setShowTrafficLayer] = useState(false);
  const [showSafeCorridor, setShowSafeCorridor] = useState(true);

  // Interaction & Modal states
  const [streetViewTarget, setStreetViewTarget] = useState<{ name: string; coordinates: LatLng; reason: string } | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);
  const [userGpsActive, setUserGpsActive] = useState(false);
  const [gpsError, setGpsError] = useState<string | null>(null);

  // Basemap Tile URLs
  const getTileConfig = (style: BasemapStyle) => {
    switch (style) {
      case 'google-hybrid':
        return {
          url: 'https://mt1.google.com/vt/lyrs=y&x={x}&y={y}&z={z}',
          attribution: '&copy; Google Maps Imagery',
          maxZoom: 20,
        };
      case 'google-roadmap':
        return {
          url: 'https://mt1.google.com/vt/lyrs=m&x={x}&y={y}&z={z}',
          attribution: '&copy; Google Maps',
          maxZoom: 20,
        };
      case 'google-terrain':
        return {
          url: 'https://mt1.google.com/vt/lyrs=p&x={x}&y={y}&z={z}',
          attribution: '&copy; Google Maps Terrain',
          maxZoom: 20,
        };
      case 'night-safety':
      default:
        return {
          url: 'https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png',
          attribution: '&copy; OpenStreetMap &copy; CARTO',
          maxZoom: 19,
        };
    }
  };

  // 1. Initialize Leaflet Map Instance
  useEffect(() => {
    if (!mapContainerRef.current) return;

    if (mapInstanceRef.current) {
      mapInstanceRef.current.remove();
      mapInstanceRef.current = null;
    }

    const map = L.map(mapContainerRef.current, {
      center: [city.center.lat, city.center.lng],
      zoom: city.zoom,
      zoomControl: false,
    });

    const config = getTileConfig(currentBasemap);
    const tileLayer = L.tileLayer(config.url, {
      attribution: config.attribution,
      maxZoom: config.maxZoom,
      subdomains: ['mt0', 'mt1', 'mt2', 'mt3'],
    }).addTo(map);

    baseTileLayerRef.current = tileLayer;

    L.control.zoom({ position: 'bottomright' }).addTo(map);

    mapInstanceRef.current = map;

    return () => {
      map.remove();
      mapInstanceRef.current = null;
    };
  }, [city.id]);

  // 1.5 Smoothly fly map to city/village center coordinates when location updates
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map || !city.center) return;
    map.flyTo([city.center.lat, city.center.lng], city.zoom || 14, {
      duration: 1.5,
      easeLinearity: 0.25,
    });
  }, [city.center.lat, city.center.lng, city.zoom]);

  // 2. Change Basemap Tile Layer dynamically
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    if (baseTileLayerRef.current) {
      baseTileLayerRef.current.remove();
    }

    const config = getTileConfig(currentBasemap);
    baseTileLayerRef.current = L.tileLayer(config.url, {
      attribution: config.attribution,
      maxZoom: config.maxZoom,
      subdomains: ['mt0', 'mt1', 'mt2', 'mt3'],
    }).addTo(map);

    // Bring vector layers to front
    layersRef.current.polygons.forEach((p) => p.bringToFront());
    layersRef.current.routes.forEach((r) => r.bringToFront());
  }, [currentBasemap]);

  // 3. Real-Time Google Traffic Layer Toggle
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    if (trafficTileLayerRef.current) {
      trafficTileLayerRef.current.remove();
      trafficTileLayerRef.current = null;
    }

    if (showTrafficLayer) {
      trafficTileLayerRef.current = L.tileLayer('https://mt1.google.com/vt/lyrs=h,traffic&x={x}&y={y}&z={z}', {
        attribution: '&copy; Google Traffic Data',
        maxZoom: 20,
        opacity: 0.85,
        subdomains: ['mt0', 'mt1', 'mt2', 'mt3'],
      }).addTo(map);
      trafficTileLayerRef.current.bringToFront();
    }
  }, [showTrafficLayer]);

  // 4. Update Map Data Layers (Risk Polygons, Routes, Scam Markers, Safe Havens)
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    // Clear previous elements
    layersRef.current.polygons.forEach((p) => p.remove());
    layersRef.current.routes.forEach((r) => r.remove());
    layersRef.current.markers.forEach((m) => m.remove());
    layersRef.current.polygons = [];
    layersRef.current.routes = [];
    layersRef.current.markers = [];

    // Layer 1: Flagged Risk & Dark Alley Polygons
    if (showRiskZones) {
      (city.riskZones || []).forEach((zone) => {
        const isRed = zone.level === 'high_risk';
        const isYellow = zone.level === 'caution';
        const color = isRed ? '#ef4444' : isYellow ? '#f59e0b' : '#10b981';
        const fillColor = isRed ? '#f87171' : isYellow ? '#fbbf24' : '#34d399';

        const latLngs = zone.polygon.map((p) => [p.lat, p.lng] as [number, number]);
        const polygon = L.polygon(latLngs, {
          color: color,
          weight: 2.5,
          opacity: 0.9,
          fillColor: fillColor,
          fillOpacity: 0.28,
          dashArray: isRed ? '6, 6' : undefined,
        }).addTo(map);

        const googleMapsPanoUrl = `https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=${zone.center.lat},${zone.center.lng}&heading=-45&pitch=10&fov=80`;

        const popupContent = `
          <div style="font-family: sans-serif; padding: 4px; min-width: 220px;">
            <div style="display: flex; align-items: center; justify-content: space-between; gap: 6px; margin-bottom: 4px;">
              <span style="display: inline-flex; align-items: center; gap: 4px; font-weight: 800; font-size: 13px; color: #0f172a;">
                <span style="display: inline-block; width: 8px; height: 8px; border-radius: 50%; background-color: ${color};"></span>
                ${zone.name}
              </span>
              <span style="font-size: 10px; font-weight: bold; padding: 2px 6px; border-radius: 4px; background: ${color}20; color: ${color};">
                ${zone.level.replace('_', ' ').toUpperCase()}
              </span>
            </div>
            <p style="font-size: 11px; color: #475569; margin: 0 0 6px 0;">${zone.title}</p>
            <div style="background: #f8fafc; padding: 6px 8px; border-radius: 6px; font-size: 11px; color: #1e293b; border-left: 3px solid ${color}; margin-bottom: 6px;">
              <strong>⚠️ Why Flagged:</strong> ${zone.whyFlagged}
            </div>
            <div style="font-size: 10px; color: #059669; margin-bottom: 8px;">
              <strong>🛡️ Bypass:</strong> ${zone.saferAlternative}
            </div>
            <div style="display: flex; gap: 6px; border-top: 1px solid #e2e8f0; padding-top: 6px;">
              <a href="${googleMapsPanoUrl}" target="_blank" rel="noopener noreferrer" style="flex: 1; text-align: center; font-size: 11px; font-weight: bold; background: #0f172a; color: #ffffff; padding: 5px 8px; border-radius: 6px; text-decoration: none;">
                🛰️ Street View 360°
              </a>
              <a href="https://www.google.com/maps/search/?api=1&query=${zone.center.lat},${zone.center.lng}" target="_blank" rel="noopener noreferrer" style="text-align: center; font-size: 11px; font-weight: bold; background: #e2e8f0; color: #1e293b; padding: 5px 8px; border-radius: 6px; text-decoration: none;">
                🗺️ G-Maps
              </a>
            </div>
          </div>
        `;

        polygon.bindPopup(popupContent);
        polygon.on('click', () => {
          onSelectRiskZone(zone);
        });

        layersRef.current.polygons.push(polygon);
      });
    }

    // Layer 2: Real-World Safe Illuminated Corridor vs Direct Path
    if (showSafeCorridor) {
      // Fastest Route Line (Dashed Amber/Orange)
      const fastestCoords = (city.fastestRoute.coordinates || []).map((c) => [c.lat, c.lng] as [number, number]);
      if (fastestCoords.length > 0) {
        const fastestPolyline = L.polyline(fastestCoords, {
          color: selectedRoute.id === city.fastestRoute.id ? '#ea580c' : '#fdba74',
          weight: selectedRoute.id === city.fastestRoute.id ? 5 : 3,
          opacity: selectedRoute.id === city.fastestRoute.id ? 0.95 : 0.45,
          dashArray: '8, 8',
        }).addTo(map);

        fastestPolyline.bindTooltip(`Fastest Direct: ${city.fastestRoute.durationMinutes} min (Safety: ${city.fastestRoute.safetyScore}/100 ⚠️)`, {
          sticky: true,
          className: 'bg-slate-900 text-amber-200 text-xs font-semibold px-2 py-1 rounded shadow-lg border border-amber-500/40',
        });
        layersRef.current.routes.push(fastestPolyline);
      }

      // Safer Route Line (Solid Emerald Green with Glowing Border)
      const saferCoords = (city.saferRoute.coordinates || []).map((c) => [c.lat, c.lng] as [number, number]);
      if (saferCoords.length > 0) {
        const saferPolyline = L.polyline(saferCoords, {
          color: selectedRoute.id === city.saferRoute.id ? '#059669' : '#6ee7b7',
          weight: selectedRoute.id === city.saferRoute.id ? 6 : 4,
          opacity: selectedRoute.id === city.saferRoute.id ? 1 : 0.6,
        }).addTo(map);

        saferPolyline.bindTooltip(`🛡️ SafePass Illuminated Corridor: ${city.saferRoute.durationMinutes} min (Safety: ${city.saferRoute.safetyScore}/100 ⭐)`, {
          sticky: true,
          className: 'bg-slate-900 text-emerald-300 text-xs font-bold px-2.5 py-1.5 rounded shadow-lg border border-emerald-500/50',
        });
        layersRef.current.routes.push(saferPolyline);
      }
    }

    // Layer 3: Origin & Destination Real-World Markers
    const userIcon = L.divIcon({
      className: 'custom-user-marker',
      html: `
        <div class="relative flex items-center justify-center">
          <span class="animate-ping absolute inline-flex h-8 w-8 rounded-full bg-emerald-400 opacity-60"></span>
          <div class="relative h-7 w-7 rounded-full bg-emerald-600 border-2 border-white shadow-xl flex items-center justify-center text-white text-[10px] font-black">
            YOU
          </div>
        </div>
      `,
      iconSize: [32, 32],
      iconAnchor: [16, 16],
    });

    const originMarker = L.marker([city.defaultOrigin.coordinates.lat, city.defaultOrigin.coordinates.lng], {
      icon: userIcon,
    }).addTo(map);
    originMarker.bindPopup(`
      <div style="font-family: sans-serif; padding: 4px;">
        <strong style="color: #059669; font-size: 13px;">📍 Current Origin:</strong>
        <p style="margin: 3px 0 6px; font-weight: bold; color: #0f172a;">${city.defaultOrigin.name}</p>
        <a href="https://www.google.com/maps/search/?api=1&query=${city.defaultOrigin.coordinates.lat},${city.defaultOrigin.coordinates.lng}" target="_blank" rel="noopener noreferrer" style="display: inline-block; font-size: 11px; font-weight: bold; background: #059669; color: #ffffff; padding: 4px 8px; border-radius: 4px; text-decoration: none;">
          Open in Google Maps
        </a>
      </div>
    `);
    layersRef.current.markers.push(originMarker);

    // Destination Marker
    const destIcon = L.divIcon({
      className: 'custom-dest-marker',
      html: `
        <div class="relative flex items-center justify-center cursor-pointer">
          <div class="h-8 w-8 rounded-xl bg-slate-950 border-2 border-emerald-400 shadow-2xl flex items-center justify-center text-emerald-400 text-sm font-bold">
            🎯
          </div>
        </div>
      `,
      iconSize: [32, 32],
      iconAnchor: [16, 16],
    });

    const destMarker = L.marker([city.defaultDestination.coordinates.lat, city.defaultDestination.coordinates.lng], {
      icon: destIcon,
    }).addTo(map);
    destMarker.bindPopup(`
      <div style="font-family: sans-serif; padding: 4px;">
        <strong style="color: #0f172a; font-size: 13px;">🎯 Destination:</strong>
        <p style="margin: 3px 0 6px; font-weight: bold; color: #0f172a;">${city.defaultDestination.name}</p>
        <a href="https://www.google.com/maps/dir/?api=1&origin=${city.defaultOrigin.coordinates.lat},${city.defaultOrigin.coordinates.lng}&destination=${city.defaultDestination.coordinates.lat},${city.defaultDestination.coordinates.lng}&travelmode=walking" target="_blank" rel="noopener noreferrer" style="display: inline-block; font-size: 11px; font-weight: bold; background: #0f172a; color: #ffffff; padding: 5px 8px; border-radius: 4px; text-decoration: none;">
          🚀 Start Google Walking Route
        </a>
      </div>
    `);
    layersRef.current.markers.push(destMarker);

    // Layer 4: Scam Hotspot Markers
    if (showScamMarkers) {
      (city.scamAlerts || []).forEach((scam) => {
        const scamCoords = scam.coordinates || city.center;
        const scamIcon = L.divIcon({
          className: 'custom-scam-marker',
          html: `
            <div class="h-6 w-6 rounded-full bg-amber-500 border border-slate-900 shadow-lg flex items-center justify-center text-slate-950 text-xs font-black cursor-pointer hover:scale-125 transition-transform" title="${scam.title}">
              ⚠️
            </div>
          `,
          iconSize: [24, 24],
          iconAnchor: [12, 12],
        });

        const m = L.marker([scamCoords.lat, scamCoords.lng], { icon: scamIcon }).addTo(map);
        m.bindPopup(`
          <div style="font-family: sans-serif; font-size: 12px; width: 220px;">
            <strong style="color: #d97706; display: flex; align-items: center; gap: 4px;">
              <span>🚨</span> Scam Alert (${(scam.riskLevel || 'caution').toUpperCase()})
            </strong>
            <p style="margin: 3px 0 6px; font-weight: bold; color: #0f172a;">${scam.title}</p>
            <p style="font-size: 11px; color: #475569; margin-bottom: 6px;">${scam.summary}</p>
            <div style="font-size: 11px; color: #059669; background: #ecfdf5; padding: 4px 6px; border-radius: 4px; margin-bottom: 6px;">
              <strong>🛡️ Advice:</strong> ${scam.whatToDo}
            </div>
            <a href="https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=${scamCoords.lat},${scamCoords.lng}" target="_blank" rel="noopener noreferrer" style="display: block; text-align: center; font-size: 10px; font-weight: bold; background: #0f172a; color: #fff; padding: 4px; border-radius: 4px; text-decoration: none;">
              🛰️ View 360° Street View
            </a>
          </div>
        `);
        layersRef.current.markers.push(m);
      });
    }

    // Layer 5: Emergency Safe Havens
    if (showEmergencyServices) {
      (city.emergencyServices || []).forEach((service) => {
        if (!service.coordinates) return;
        const isPolice = service.type === 'police' || service.type === 'tourist_police';
        const iconChar = isPolice ? '👮' : service.type === 'hospital' ? '🏥' : '💊';
        const serviceIcon = L.divIcon({
          className: 'custom-service-marker',
          html: `
            <div class="h-6 w-6 rounded-lg bg-blue-600 border border-white shadow-md flex items-center justify-center text-xs text-white" title="${service.name}">
              ${iconChar}
            </div>
          `,
          iconSize: [24, 24],
          iconAnchor: [12, 12],
        });

        const m = L.marker([service.coordinates.lat, service.coordinates.lng], { icon: serviceIcon }).addTo(map);
        m.bindPopup(`
          <div style="font-family: sans-serif; font-size: 12px; width: 210px;">
            <strong style="color: #2563eb;">${isPolice ? '👮 Official Police Post' : '🏥 Emergency Medical'}</strong>
            <div style="font-weight: bold; margin: 2px 0; color: #0f172a;">${service.name}</div>
            <div style="font-size: 11px; color: #64748b; margin-bottom: 4px;">${service.address}</div>
            <div style="font-size: 11px; color: #059669; font-weight: bold; margin-bottom: 6px;">📞 ${service.phone} (24/7)</div>
            <a href="https://www.google.com/maps/dir/?api=1&destination=${service.coordinates.lat},${service.coordinates.lng}" target="_blank" rel="noopener noreferrer" style="display: block; text-align: center; font-size: 10px; font-weight: bold; background: #2563eb; color: #fff; padding: 4px; border-radius: 4px; text-decoration: none;">
              🗺️ Route to Haven
            </a>
          </div>
        `);
        layersRef.current.markers.push(m);
      });
    }

    // Fit route bounds
    const routeCoords = (selectedRoute.coordinates || []).map((c) => [c.lat, c.lng] as [number, number]);
    if (routeCoords.length > 0) {
      map.fitBounds(L.latLngBounds(routeCoords), { padding: [40, 40] });
    }
  }, [city, selectedRoute, showRiskZones, showScamMarkers, showEmergencyServices, showSafeCorridor]);

  // Pan to Active Risk Zone
  useEffect(() => {
    if (activeRiskZone && mapInstanceRef.current) {
      mapInstanceRef.current.setView([activeRiskZone.center.lat, activeRiskZone.center.lng], 16, {
        animate: true,
      });
    }
  }, [activeRiskZone]);

  // Handle Real-World Device Geolocation Tracking
  const handleLocateMe = () => {
    if (!navigator.geolocation) {
      setGpsError('Geolocation is not supported by your browser.');
      return;
    }

    setGpsError(null);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const userLat = position.coords.latitude;
        const userLng = position.coords.longitude;
        setUserGpsActive(true);

        const map = mapInstanceRef.current;
        if (map) {
          map.setView([userLat, userLng], 16, { animate: true });

          if (layersRef.current.userLocationMarker) {
            layersRef.current.userLocationMarker.setLatLng([userLat, userLng]);
          } else {
            const gpsIcon = L.divIcon({
              className: 'custom-live-gps',
              html: `
                <div class="relative flex items-center justify-center">
                  <span class="animate-ping absolute inline-flex h-10 w-10 rounded-full bg-cyan-400 opacity-75"></span>
                  <div class="relative h-6 w-6 rounded-full bg-cyan-500 border-2 border-white shadow-2xl flex items-center justify-center text-slate-950 text-[9px] font-black">
                    GPS
                  </div>
                </div>
              `,
              iconSize: [36, 36],
              iconAnchor: [18, 18],
            });

            const marker = L.marker([userLat, userLng], { icon: gpsIcon }).addTo(map);
            marker.bindPopup(`<strong>Your Live GPS Position:</strong><br/>Lat: ${userLat.toFixed(5)}, Lng: ${userLng.toFixed(5)}`);
            layersRef.current.userLocationMarker = marker;
          }
        }
      },
      (error) => {
        console.warn('Geolocation error:', error);
        setGpsError('Unable to retrieve GPS coordinates. Check location permissions.');
        setTimeout(() => setGpsError(null), 4000);
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const handleCopyLocation = () => {
    const link = `https://www.google.com/maps/search/?api=1&query=${city.defaultOrigin.coordinates.lat},${city.defaultOrigin.coordinates.lng}`;
    navigator.clipboard.writeText(link);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2500);
    onShareLocation();
  };

  // Google Maps Universal Direct Directions URL
  const googleMapsDirectionsUrl = `https://www.google.com/maps/dir/?api=1&origin=${city.defaultOrigin.coordinates.lat},${city.defaultOrigin.coordinates.lng}&destination=${city.defaultDestination.coordinates.lat},${city.defaultDestination.coordinates.lng}&travelmode=walking`;

  return (
    <div className="relative w-full h-[540px] lg:h-[640px] rounded-2xl overflow-hidden border border-slate-800 shadow-2xl bg-slate-900 flex flex-col">
      
      {/* Real-World Map Target Element */}
      <div id="safety-leaflet-map" ref={mapContainerRef} className="w-full h-full z-0" />

      {/* Floating HUD Top Bar: Google Maps Layer Switcher & Filters */}
      <div className="absolute top-3 left-3 right-3 z-10 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
        
        {/* Layer & Basemap Switcher */}
        <div className="flex flex-wrap items-center gap-1.5 bg-slate-900/95 backdrop-blur-md p-1.5 rounded-xl border border-slate-700/90 shadow-xl pointer-events-auto text-xs">
          
          {/* Basemap Style Selector */}
          <div className="flex items-center gap-1 bg-slate-950 px-2 py-1 rounded-lg border border-slate-800 text-slate-300">
            <Satellite className="h-3.5 w-3.5 text-emerald-400" />
            <select
              value={currentBasemap}
              onChange={(e) => setCurrentBasemap(e.target.value as BasemapStyle)}
              className="bg-transparent text-xs font-semibold text-slate-200 focus:outline-none cursor-pointer"
            >
              <option value="google-hybrid" className="bg-slate-900 text-white">Google Hybrid (Satellite + Roads)</option>
              <option value="google-roadmap" className="bg-slate-900 text-white">Google Standard Roadmap</option>
              <option value="google-terrain" className="bg-slate-900 text-white">Google Terrain (Topographic)</option>
              <option value="night-safety" className="bg-slate-900 text-white">Safety Dark Canvas</option>
            </select>
          </div>

          <div className="h-4 w-px bg-slate-700 mx-0.5 hidden sm:block"></div>

          {/* Layer Checkbox Buttons */}
          <button
            type="button"
            onClick={() => setShowSafeCorridor(!showSafeCorridor)}
            className={`px-2 py-1 rounded-lg font-medium transition-all flex items-center gap-1 cursor-pointer ${
              showSafeCorridor ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40' : 'text-slate-500 hover:text-slate-300'
            }`}
          >
            <span className="h-2 w-2 rounded-full bg-emerald-500"></span>
            Safe Corridors
          </button>

          <button
            type="button"
            onClick={() => setShowRiskZones(!showRiskZones)}
            className={`px-2 py-1 rounded-lg font-medium transition-all flex items-center gap-1 cursor-pointer ${
              showRiskZones ? 'bg-red-500/20 text-red-300 border border-red-500/40' : 'text-slate-500 hover:text-slate-300'
            }`}
          >
            <span className="h-2 w-2 rounded-full bg-red-500"></span>
            Risk Zones
          </button>

          <button
            type="button"
            onClick={() => setShowScamMarkers(!showScamMarkers)}
            className={`px-2 py-1 rounded-lg font-medium transition-all flex items-center gap-1 cursor-pointer ${
              showScamMarkers ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40' : 'text-slate-500 hover:text-slate-300'
            }`}
          >
            <span className="h-2 w-2 rounded-full bg-amber-500"></span>
            Scam Radar
          </button>

          <button
            type="button"
            onClick={() => setShowEmergencyServices(!showEmergencyServices)}
            className={`px-2 py-1 rounded-lg font-medium transition-all flex items-center gap-1 cursor-pointer ${
              showEmergencyServices ? 'bg-blue-500/20 text-blue-300 border border-blue-500/40' : 'text-slate-500 hover:text-slate-300'
            }`}
          >
            <span className="h-2 w-2 rounded-full bg-blue-500"></span>
            Havens
          </button>

          <button
            type="button"
            onClick={() => setShowTrafficLayer(!showTrafficLayer)}
            className={`px-2 py-1 rounded-lg font-medium transition-all flex items-center gap-1 cursor-pointer ${
              showTrafficLayer ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40' : 'text-slate-500 hover:text-slate-300'
            }`}
            title="Google Live Traffic & Density Layer"
          >
            <span className="h-2 w-2 rounded-full bg-cyan-400 animate-pulse"></span>
            Google Traffic
          </button>
        </div>

        {/* Real-World Google Maps & GPS Action Buttons */}
        <div className="flex items-center gap-2 pointer-events-auto">
          <button
            type="button"
            onClick={handleLocateMe}
            className="p-2 rounded-xl bg-slate-900/95 hover:bg-slate-800 backdrop-blur-md border border-slate-700 text-cyan-400 shadow-xl transition-all cursor-pointer"
            title="Find My Real-World GPS Location"
          >
            <Crosshair className="h-4 w-4" />
          </button>

          <a
            href={googleMapsDirectionsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900/95 hover:bg-slate-800 backdrop-blur-md border border-slate-700 text-slate-200 text-xs font-semibold shadow-xl hover:border-emerald-500/50 transition-all cursor-pointer"
            title="Launch Real-World Google Maps Turn-by-Turn Navigation"
          >
            <Navigation className="h-3.5 w-3.5 text-emerald-400" />
            <span className="hidden md:inline">Open in Google Maps</span>
          </a>

          <button
            type="button"
            onClick={handleCopyLocation}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold shadow-xl shadow-emerald-950/60 transition-all cursor-pointer"
          >
            {copiedLink ? <CheckCircle2 className="h-3.5 w-3.5" /> : <Share2 className="h-3.5 w-3.5" />}
            <span>{copiedLink ? 'Link Copied!' : 'Share Live GPS'}</span>
          </button>
        </div>
      </div>

      {/* GPS Error Notification if Geolocation Denied */}
      {gpsError && (
        <div className="absolute top-16 left-1/2 -translate-x-1/2 z-20 bg-rose-950/95 border border-rose-500 text-rose-200 px-3.5 py-1.5 rounded-xl text-xs shadow-2xl flex items-center gap-2">
          <AlertTriangle className="h-3.5 w-3.5 text-rose-400 shrink-0" />
          <span>{gpsError}</span>
        </div>
      )}

      {/* Floating Bottom Route Badge & Corridor Intelligence */}
      <div className="absolute bottom-3 left-3 z-10 max-w-sm pointer-events-auto">
        <div className="bg-slate-900/95 backdrop-blur-md p-3 rounded-xl border border-slate-700/80 shadow-2xl text-xs space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <span className="font-bold text-slate-200 flex items-center gap-1.5">
              <span className={`h-2.5 w-2.5 rounded-full ${selectedRoute.type === 'safer' ? 'bg-emerald-500' : 'bg-amber-500'}`}></span>
              Active: {selectedRoute.name}
            </span>
            <span className={`font-mono font-bold px-2 py-0.5 rounded text-[11px] ${
              selectedRoute.safetyScore >= 80 ? 'bg-emerald-500/20 text-emerald-300' : 'bg-amber-500/20 text-amber-300'
            }`}>
              Safety: {selectedRoute.safetyScore}/100
            </span>
          </div>

          <p className="text-slate-400 text-[11px] leading-relaxed">
            {selectedRoute.type === 'safer'
              ? '✨ Illuminated SafePass Corridor active. Bypasses unlit alleys and verified tout hotspots.'
              : '⚠️ Direct path cuts through flagged high-risk transit corridors.'}
          </p>

          <div className="flex items-center gap-2 pt-1 border-t border-slate-800 text-[10px] text-slate-400">
            <span>⏱️ {selectedRoute.durationMinutes} min walk</span>
            <span>•</span>
            <span>📏 {selectedRoute.distanceKm} km</span>
            <span>•</span>
            <span className="text-emerald-400 font-semibold">{selectedRoute.lightingQuality} Lighting</span>
          </div>
        </div>
      </div>

      {/* Map Legend Overlay */}
      <div className="absolute bottom-3 right-12 z-10 hidden sm:block pointer-events-none">
        <div className="bg-slate-950/90 backdrop-blur-md p-2.5 rounded-xl border border-slate-800 text-[10px] space-y-1 text-slate-300 shadow-xl">
          <div className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-emerald-500"></span>
            <span>Green: Verified Safe Corridor</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-amber-500"></span>
            <span>Yellow: Caution / Tout Zones</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-red-500"></span>
            <span>Red: High Risk / Unlit Alleys</span>
          </div>
          <div className="flex items-center gap-1.5 text-slate-400 pt-0.5 border-t border-slate-800">
            <Satellite className="h-3 w-3 text-emerald-400" />
            <span>Google Maps Platform Hybrid Connected</span>
          </div>
        </div>
      </div>

    </div>
  );
};

