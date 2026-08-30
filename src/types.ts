export type RiskLevel = 'safe' | 'caution' | 'high_risk';

export interface LatLng {
  lat: number;
  lng: number;
}

export interface RiskZone {
  id: string;
  name: string;
  level: RiskLevel;
  category: 'pickpocket' | 'scam' | 'unlit_alley' | 'transport_trap' | 'isolated' | 'crowd_surge' | 'bracelet_forcing' | string;
  polygon: LatLng[];
  center: LatLng;
  radiusMeters?: number;
  title: string;
  whyFlagged: string;
  riskDescription: string;
  timeWindow: string; // e.g., "Peak risk: 20:00 - 04:00"
  reportedIncidentsMonth: number;
  recommendedAction: string;
  tags: string[];
}

export interface ScamAlert {
  id: string;
  title: string;
  category: 'taxi_overcharge' | 'distraction_theft' | 'fake_attraction_closed' | 'bracelet_forcing' | 'counterfeit_currency' | 'fake_police_check' | string;
  riskLevel: RiskLevel;
  locationName: string;
  coordinates?: LatLng;
  summary: string;
  modusOperandi: string;
  redFlags: string[];
  whatToDo: string;
  phrasesToUse?: string;
  reportedRecently: string;
}

export interface TurnByTurnStep {
  instruction: string;
  distance: string;
  safetyLevel: RiskLevel;
  safetyNote?: string;
  coordinates: LatLng;
  streetName: string;
  features?: string[]; // e.g., ["CCTV Active", "Police Kiosk nearby", "High foot traffic"]
}

export interface RouteOption {
  id: string;
  name: string;
  type: 'fastest' | 'safer' | 'alternative';
  durationMinutes: number;
  distanceKm: number;
  safetyScore: number; // 0 - 100
  isRecommended: boolean;
  coordinates: LatLng[];
  avoidsRiskZones: string[];
  warnings: string[];
  safetyHighlights: string[];
  turnByTurn: TurnByTurnStep[];
  lightingQuality: 'Good' | 'Moderate' | 'Poor';
  policePresence: 'High' | 'Medium' | 'Low';
  footTraffic: 'High' | 'Medium' | 'Low';
}

export interface EmergencyService {
  id: string;
  name: string;
  type: 'police' | 'tourist_police' | 'hospital' | 'embassy' | 'pharmacy';
  address: string;
  localAddress?: string;
  phone: string;
  distanceKm: number;
  is24h: boolean;
  coordinates: LatLng;
}

export interface CityPreset {
  id: string;
  name: string;
  country: string;
  flag: string;
  center: LatLng;
  zoom: number;
  localLanguage: string;
  localLanguageCode: string;
  currency: string;
  emergencyNumbers: {
    police: string;
    touristPolice?: string;
    ambulance: string;
    generalEmergency: string;
  };
  defaultOrigin: {
    name: string;
    coordinates: LatLng;
  };
  defaultDestination: {
    name: string;
    coordinates: LatLng;
  };
  description: string;
  overallSafetyScore: number;
  riskZones: RiskZone[];
  scamAlerts: ScamAlert[];
  emergencyServices: EmergencyService[];
  fastestRoute: RouteOption;
  saferRoute: RouteOption;
}

export interface SafetyIntelligenceReport {
  city: string;
  destination: string;
  safetyScore: number;
  ratingLabel: string;
  summary: string;
  keyHazards: string[];
  activeScams: {
    name: string;
    description: string;
    countermeasure: string;
  }[];
  saferRouteAdvice: string;
  emergencyTips: string;
}

export interface TranslatedSafetyPhrase {
  originalText: string;
  targetLanguage: string;
  targetLanguageCode: string;
  translatedText: string;
  romanization?: string;
  politeDriverCard: string;
  contextExplanation: string;
  audioPronunciationGuide: string;
  suggestedAction: string;
}

export type FeedbackCategory =
  | 'taxi_transport'
  | 'dining_food'
  | 'attraction_tour'
  | 'shopping_vendor'
  | 'nightlife_bar'
  | 'lodging_hotel'
  | 'street_alley'
  | 'emergency_haven';

export type FeedbackExperienceType =
  | 'scam_fraud'
  | 'overcharged_price'
  | 'unsafe_area'
  | 'pickpocket_theft'
  | 'fair_price_safe'
  | 'safe_haven_hero';

export interface CustomerFeedback {
  id: string;
  cityId: string;
  cityName: string;
  placeOrServiceName: string;
  category: FeedbackCategory;
  experienceType: FeedbackExperienceType;
  starRating: number; // 1 - 5 for service quality
  safetyRating: number; // 1 - 5 for personal safety
  
  // Price Transparency & Overcharge Analysis
  currency: string;
  genuineFairPrice: number; // The fair / genuine municipal price
  actualPriceCharged: number; // What the tourist was pressured / charged to pay
  overpaidAmount: number; // actual - genuine
  overchargePercentage: number; // ((actual - genuine) / genuine) * 100
  isRipoff: boolean; // true if overpaid > 25%

  userName: string;
  userCountry?: string;
  incidentTimeWindow: 'Daylight' | 'Evening (18:00-22:00)' | 'Late Night (22:00-04:00)' | 'Early Morning';
  comment: string;
  adviceToTourists: string;
  coordinates?: LatLng;
  locationAddress?: string;
  createdAt: string;
  upvotes: number;
  verifiedTourist: boolean;
}

export interface PriceCheckQuery {
  city: string;
  serviceOrItem: string;
  location?: string;
  quotedPrice?: number;
  currency?: string;
}

export interface PriceCheckResult {
  serviceOrItem: string;
  city: string;
  currency: string;
  genuineEstimatedPriceMin: number;
  genuineEstimatedPriceMax: number;
  averageFairPrice: number;
  officialRegulationNote: string;
  quotedPrice?: number;
  evaluation?: 'fair' | 'slight_premium' | 'severe_ripoff' | 'unregulated';
  overchargeAmount?: number;
  overchargePercentage?: number;
  redFlags: string[];
  countermeasure: string;
}

export interface CommunityIntelligenceSummary {
  cityId: string;
  cityName: string;
  totalReports: number;
  scamCount: number;
  overchargeCount: number;
  safeHavenCount: number;
  avgOverchargePercent: number;
  totalMoneySavedOrReported: number;
  crowdsourcedRiskZones: RiskZone[];
  crowdsourcedScams: ScamAlert[];
  crowdsourcedSafeHavens: EmergencyService[];
  recentFeedbacks: CustomerFeedback[];
}

export type DevicePlatform = 'ios' | 'android' | 'web';

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  homeCountry: string;
  passportCountry?: string;
  emergencyContactName?: string;
  emergencyContactPhone?: string;
  devicePlatform: DevicePlatform;
  deviceName: string;
  trustedStatus: 'verified_traveler' | 'pro_safety_member' | 'explorer';
  joinedDate: string;
  savedSafePinsCount: number;
  offlinePackDownloaded: boolean;
  biometricEnabled?: boolean;
}

export interface AuthResponse {
  success: boolean;
  token: string;
  user: UserProfile;
  message?: string;
}

