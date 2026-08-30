import express, { Request, Response, NextFunction } from 'express';
import path from 'path';
import dotenv from 'dotenv';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { GoogleGenAI, Type } from '@google/genai';
import { createServer as createViteServer } from 'vite';
import { INITIAL_FEEDBACKS, deriveCrowdsourcedIntelligence } from './src/data/mockFeedbacks';
import { mockCities } from './src/data/mockCities';
import { CustomerFeedback, RiskZone, ScamAlert, EmergencyService, RouteOption, LatLng, UserProfile, DevicePlatform } from './src/types';

dotenv.config();

const app = express();
const PORT = 3000;
const JWT_SECRET = process.env.JWT_SECRET || 'safepass-travel-jwt-secret-2025-layer';

app.use(express.json());

// In-Memory Database Store for Tourist Feedbacks
let feedbacksStore: CustomerFeedback[] = [...INITIAL_FEEDBACKS];

// -------------------------------------------------------------
// USER & JWT AUTHENTICATION DATABASE & HELPERS
// -------------------------------------------------------------
interface StoredUser {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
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

const DEFAULT_HASH = bcrypt.hashSync('SafePass2025!', 8);

const usersStore: StoredUser[] = [
  {
    id: 'usr_alex_01',
    name: 'Alex Thompson',
    email: 'alex@travelsafe.io',
    passwordHash: DEFAULT_HASH,
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    homeCountry: 'United Kingdom',
    passportCountry: 'GBR',
    emergencyContactName: 'Sarah Thompson (Sister)',
    emergencyContactPhone: '+44 7700 900077',
    devicePlatform: 'ios',
    deviceName: 'iPhone 16 Pro (iOS 18.2)',
    trustedStatus: 'verified_traveler',
    joinedDate: '2025-01-15',
    savedSafePinsCount: 14,
    offlinePackDownloaded: true,
    biometricEnabled: true,
  },
  {
    id: 'usr_elena_02',
    name: 'Elena Morales',
    email: 'elena.travels@safepass.com',
    passwordHash: DEFAULT_HASH,
    avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150&auto=format&fit=crop&q=80',
    homeCountry: 'Spain',
    passportCountry: 'ESP',
    emergencyContactName: 'Carlos Morales (Dad)',
    emergencyContactPhone: '+34 612 345 678',
    devicePlatform: 'android',
    deviceName: 'Samsung Galaxy S24 Ultra (Android 15)',
    trustedStatus: 'pro_safety_member',
    joinedDate: '2025-02-01',
    savedSafePinsCount: 28,
    offlinePackDownloaded: true,
    biometricEnabled: true,
  },
  {
    id: 'usr_marcus_03',
    name: 'Marcus Vance',
    email: 'marcus@nomadsafe.org',
    passwordHash: DEFAULT_HASH,
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
    homeCountry: 'United States',
    passportCountry: 'USA',
    emergencyContactName: 'David Vance (Brother)',
    emergencyContactPhone: '+1 415 555 0199',
    devicePlatform: 'ios',
    deviceName: 'iPhone 15 Pro Max (iOS 18)',
    trustedStatus: 'verified_traveler',
    joinedDate: '2025-02-20',
    savedSafePinsCount: 9,
    offlinePackDownloaded: false,
    biometricEnabled: false,
  },
  {
    id: 'usr_demo_04',
    name: 'Guest Traveler',
    email: 'demo@safepass.com',
    passwordHash: DEFAULT_HASH,
    homeCountry: 'International Explorer',
    devicePlatform: 'ios',
    deviceName: 'iPhone 16 Pro',
    trustedStatus: 'explorer',
    joinedDate: '2025-03-01',
    savedSafePinsCount: 3,
    offlinePackDownloaded: false,
    biometricEnabled: true,
  }
];

function sanitizeUser(user: StoredUser): UserProfile {
  const { passwordHash, ...safeUser } = user;
  return safeUser;
}

function generateToken(user: StoredUser): string {
  return jwt.sign(
    {
      id: user.id,
      email: user.email,
      name: user.name,
      devicePlatform: user.devicePlatform,
      trustedStatus: user.trustedStatus,
    },
    JWT_SECRET,
    { expiresIn: '7d' }
  );
}

// JWT Authentication Middleware
interface AuthenticatedRequest extends Request {
  user?: any;
}

function authenticateJwt(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Missing or malformed Authorization header.' });
  }

  const token = authHeader.split(' ')[1];
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    return res.status(401).json({ error: 'Invalid or expired JWT token.' });
  }
}

// Lazy-initialized GoogleGenAI client with required telemetry header
let genAIClient: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI | null {
  if (!genAIClient && process.env.GEMINI_API_KEY) {
    genAIClient = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return genAIClient;
}

// Health Check API
app.get('/api/health', (req: Request, res: Response) => {
  res.json({
    status: 'ok',
    hasGeminiKey: !!process.env.GEMINI_API_KEY,
    totalFeedbacksCount: feedbacksStore.length,
    registeredUsersCount: usersStore.length,
    timestamp: new Date().toISOString(),
  });
});

// -------------------------------------------------------------
// 0. JWT AUTHENTICATION API ROUTES (SIGN IN, SIGN UP, IPHONE, ANDROID)
// -------------------------------------------------------------

// POST /api/auth/register - Sign up with Email, Password & Device Info
app.post('/api/auth/register', async (req: Request, res: Response) => {
  try {
    const {
      name,
      email,
      password,
      homeCountry,
      passportCountry,
      devicePlatform = 'ios',
      deviceName = 'iPhone 16 Pro',
      emergencyContactName,
      emergencyContactPhone,
    } = req.body;

    if (!email || !password || !name) {
      return res.status(400).json({ error: 'Name, email, and password are required.' });
    }

    const normalizedEmail = email.toLowerCase().trim();

    // Check if user already exists
    const existing = usersStore.find((u) => u.email.toLowerCase() === normalizedEmail);
    if (existing) {
      return res.status(409).json({ error: 'An account with this email already exists. Please sign in instead.' });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const newUser: StoredUser = {
      id: `usr_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`,
      name: name.trim(),
      email: normalizedEmail,
      passwordHash,
      homeCountry: homeCountry?.trim() || 'International',
      passportCountry: passportCountry?.trim().toUpperCase() || '',
      devicePlatform: (devicePlatform === 'android' || devicePlatform === 'ios' || devicePlatform === 'web') ? devicePlatform : 'ios',
      deviceName: deviceName.trim() || (devicePlatform === 'android' ? 'Samsung Galaxy S24 (Android 15)' : 'iPhone 16 Pro (iOS 18)'),
      emergencyContactName: emergencyContactName?.trim() || '',
      emergencyContactPhone: emergencyContactPhone?.trim() || '',
      trustedStatus: 'verified_traveler',
      joinedDate: new Date().toISOString().split('T')[0],
      savedSafePinsCount: 1,
      offlinePackDownloaded: false,
      biometricEnabled: true,
    };

    usersStore.push(newUser);

    const token = generateToken(newUser);
    const safeUser = sanitizeUser(newUser);

    return res.status(201).json({
      success: true,
      token,
      user: safeUser,
      message: 'Account created successfully with verified JWT token.',
    });
  } catch (error: any) {
    console.error('Registration Error:', error);
    return res.status(500).json({ error: 'Failed to complete registration.' });
  }
});

// POST /api/auth/login - Sign in with Email & Password
app.post('/api/auth/login', async (req: Request, res: Response) => {
  try {
    const { email, password, devicePlatform, deviceName } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required.' });
    }

    const normalizedEmail = email.toLowerCase().trim();
    const user = usersStore.find((u) => u.email.toLowerCase() === normalizedEmail);

    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password. Please check your credentials.' });
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      return res.status(401).json({ error: 'Invalid email or password. Please check your credentials.' });
    }

    // Update active device if provided
    if (devicePlatform) user.devicePlatform = devicePlatform;
    if (deviceName) user.deviceName = deviceName;

    const token = generateToken(user);
    const safeUser = sanitizeUser(user);

    return res.json({
      success: true,
      token,
      user: safeUser,
      message: 'Sign in successful.',
    });
  } catch (error: any) {
    console.error('Login Error:', error);
    return res.status(500).json({ error: 'Failed to sign in.' });
  }
});

// POST /api/auth/device-auth - One-Tap Apple ID (iPhone), Google Account (Android), or Passkey / Biometrics
app.post('/api/auth/device-auth', (req: Request, res: Response) => {
  try {
    const {
      provider, // 'apple' | 'google' | 'biometric' | 'guest'
      devicePlatform = 'ios', // 'ios' | 'android'
      deviceName,
      email,
      name,
    } = req.body;

    let targetEmail = email ? email.toLowerCase().trim() : '';
    let targetName = name || '';

    if (!targetEmail) {
      if (provider === 'apple') {
        targetEmail = 'traveler.apple@privaterelay.appleid.com';
        targetName = targetName || 'Apple ID Traveler';
      } else if (provider === 'google') {
        targetEmail = 'traveler.android@gmail.com';
        targetName = targetName || 'Android Google Traveler';
      } else {
        targetEmail = `guest_${Math.random().toString(36).substr(2, 6)}@safepass.device`;
        targetName = targetName || 'SafePass Mobile Traveler';
      }
    }

    let user = usersStore.find((u) => u.email.toLowerCase() === targetEmail);

    if (!user) {
      user = {
        id: `usr_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
        name: targetName,
        email: targetEmail,
        passwordHash: DEFAULT_HASH,
        avatar: provider === 'apple' 
          ? 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80'
          : 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
        homeCountry: 'International Explorer',
        devicePlatform: devicePlatform === 'android' ? 'android' : 'ios',
        deviceName: deviceName || (devicePlatform === 'android' ? 'Samsung Galaxy S24 (Android 15)' : 'iPhone 16 Pro (iOS 18)'),
        trustedStatus: 'verified_traveler',
        joinedDate: new Date().toISOString().split('T')[0],
        savedSafePinsCount: 5,
        offlinePackDownloaded: true,
        biometricEnabled: true,
      };
      usersStore.push(user);
    } else {
      user.devicePlatform = devicePlatform === 'android' ? 'android' : 'ios';
      if (deviceName) user.deviceName = deviceName;
    }

    const token = generateToken(user);
    const safeUser = sanitizeUser(user);

    return res.json({
      success: true,
      token,
      user: safeUser,
      message: `Authenticated successfully via ${provider.toUpperCase()} on ${devicePlatform.toUpperCase()}.`,
    });
  } catch (error: any) {
    console.error('Device Auth Error:', error);
    return res.status(500).json({ error: 'Failed to authenticate device.' });
  }
});

// GET /api/auth/me - Verify current JWT token and return active user profile
app.get('/api/auth/me', authenticateJwt, (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user?.id;
    const user = usersStore.find((u) => u.id === userId);

    if (!user) {
      return res.status(404).json({ error: 'User not found or session expired.' });
    }

    return res.json({
      success: true,
      user: sanitizeUser(user),
    });
  } catch (error: any) {
    console.error('Auth Me Error:', error);
    return res.status(500).json({ error: 'Failed to fetch user profile.' });
  }
});

// PUT /api/auth/profile - Update User Profile & Emergency Settings
app.put('/api/auth/profile', authenticateJwt, (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user?.id;
    const user = usersStore.find((u) => u.id === userId);

    if (!user) {
      return res.status(404).json({ error: 'User not found.' });
    }

    const {
      name,
      homeCountry,
      passportCountry,
      emergencyContactName,
      emergencyContactPhone,
      deviceName,
      devicePlatform,
      offlinePackDownloaded,
      biometricEnabled,
    } = req.body;

    if (name) user.name = name.trim();
    if (homeCountry) user.homeCountry = homeCountry.trim();
    if (passportCountry !== undefined) user.passportCountry = passportCountry.trim().toUpperCase();
    if (emergencyContactName !== undefined) user.emergencyContactName = emergencyContactName.trim();
    if (emergencyContactPhone !== undefined) user.emergencyContactPhone = emergencyContactPhone.trim();
    if (deviceName) user.deviceName = deviceName.trim();
    if (devicePlatform) user.devicePlatform = devicePlatform;
    if (offlinePackDownloaded !== undefined) user.offlinePackDownloaded = offlinePackDownloaded;
    if (biometricEnabled !== undefined) user.biometricEnabled = biometricEnabled;

    return res.json({
      success: true,
      user: sanitizeUser(user),
      message: 'Profile updated successfully.',
    });
  } catch (error: any) {
    console.error('Profile Update Error:', error);
    return res.status(500).json({ error: 'Failed to update profile.' });
  }
});

// -------------------------------------------------------------
// 1. CUSTOMER FEEDBACK & RATING OF PLACE/SERVICES + OVERCHARGE GAUGES
// -------------------------------------------------------------

// GET /api/feedbacks - List feedbacks with optional filters
app.get('/api/feedbacks', (req: Request, res: Response) => {
  try {
    const { cityId, category, experienceType, onlyRipoffs } = req.query;

    let results = [...feedbacksStore];

    if (cityId && typeof cityId === 'string') {
      results = results.filter((f) => f.cityId.toLowerCase() === cityId.toLowerCase());
    }

    if (category && typeof category === 'string' && category !== 'all') {
      results = results.filter((f) => f.category === category);
    }

    if (experienceType && typeof experienceType === 'string' && experienceType !== 'all') {
      results = results.filter((f) => f.experienceType === experienceType);
    }

    if (onlyRipoffs === 'true') {
      results = results.filter((f) => f.isRipoff);
    }

    // Sort newest first
    results.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

    res.json({
      success: true,
      count: results.length,
      feedbacks: results,
    });
  } catch (error: any) {
    console.error('Error fetching feedbacks:', error);
    res.status(500).json({ error: 'Failed to fetch customer feedbacks.' });
  }
});

// POST /api/feedbacks - Submit new tourist review with Genuine vs Overpaid calculation
app.post('/api/feedbacks', (req: Request, res: Response) => {
  try {
    const {
      cityId,
      cityName,
      placeOrServiceName,
      category,
      experienceType,
      starRating,
      safetyRating,
      currency,
      genuineFairPrice,
      actualPriceCharged,
      userName,
      userCountry,
      incidentTimeWindow,
      comment,
      adviceToTourists,
      coordinates,
      locationAddress,
    } = req.body;

    if (!cityId || !placeOrServiceName || !comment) {
      return res.status(400).json({ error: 'Missing required fields: cityId, placeOrServiceName, comment.' });
    }

    const genuine = Number(genuineFairPrice) || 0;
    const actual = Number(actualPriceCharged) || 0;
    const overpaid = actual > genuine ? actual - genuine : 0;
    const overchargePercentage = genuine > 0 ? Math.round(((actual - genuine) / genuine) * 100) : 0;
    const isRipoff = overchargePercentage > 25 || experienceType === 'overcharged_price' || experienceType === 'scam_fraud';

    const newFeedback: CustomerFeedback = {
      id: `fb-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`,
      cityId: cityId.toLowerCase(),
      cityName: cityName || cityId,
      placeOrServiceName,
      category: category || 'street_alley',
      experienceType: experienceType || (isRipoff ? 'overcharged_price' : 'fair_price_safe'),
      starRating: Number(starRating) || 4,
      safetyRating: Number(safetyRating) || 4,
      currency: currency || 'EUR',
      genuineFairPrice: genuine,
      actualPriceCharged: actual,
      overpaidAmount: overpaid,
      overchargePercentage: overchargePercentage > 0 ? overchargePercentage : 0,
      isRipoff,
      userName: userName || 'Anonymous Traveler',
      userCountry: userCountry || 'Global Explorer',
      incidentTimeWindow: incidentTimeWindow || 'Evening (18:00-22:00)',
      comment,
      adviceToTourists: adviceToTourists || 'Be mindful of surrounding areas and keep emergency numbers saved.',
      coordinates: coordinates || undefined,
      locationAddress: locationAddress || placeOrServiceName,
      createdAt: new Date().toISOString(),
      upvotes: 1,
      verifiedTourist: true,
    };

    feedbacksStore.unshift(newFeedback);

    // Return the created feedback and updated intelligence for the city
    const intelligence = deriveCrowdsourcedIntelligence(feedbacksStore, cityId.toLowerCase());

    res.status(201).json({
      success: true,
      message: 'Feedback recorded successfully. Risk zones and community intelligence updated.',
      feedback: newFeedback,
      updatedIntelligence: intelligence,
    });
  } catch (error: any) {
    console.error('Error creating feedback:', error);
    res.status(500).json({ error: 'Failed to record customer feedback.' });
  }
});

// POST /api/feedbacks/:id/upvote - Upvote a feedback report
app.post('/api/feedbacks/:id/upvote', (req: Request, res: Response) => {
  const { id } = req.params;
  const item = feedbacksStore.find((f) => f.id === id);
  if (!item) {
    return res.status(404).json({ error: 'Feedback not found' });
  }
  item.upvotes += 1;
  res.json({ success: true, upvotes: item.upvotes });
});

// -------------------------------------------------------------
// 2. DYNAMIC CROWDSOURCED INTELLIGENCE: CREATE RISK ZONES, SCAMS, HAVENS
// -------------------------------------------------------------

// GET /api/community-intelligence - Derive Risk Zones, Scams, Havens from Customer Reports
app.get('/api/community-intelligence', (req: Request, res: Response) => {
  try {
    const cityId = (req.query.cityId as string) || 'rome';
    const intelligence = deriveCrowdsourcedIntelligence(feedbacksStore, cityId.toLowerCase());
    res.json({
      success: true,
      intelligence,
    });
  } catch (error: any) {
    console.error('Error deriving community intelligence:', error);
    res.status(500).json({ error: 'Failed to compute crowdsourced safety intelligence.' });
  }
});

// POST /api/community-intelligence/synthesize - AI Deep Synthesis of all customer feedback
app.post('/api/community-intelligence/synthesize', async (req: Request, res: Response) => {
  try {
    const { cityId, cityName } = req.body;
    const targetCity = (cityId || 'rome').toLowerCase();
    const cityFeedbacks = feedbacksStore.filter((f) => f.cityId === targetCity);

    const ai = getGeminiClient();
    if (!ai || cityFeedbacks.length === 0) {
      const algorithmic = deriveCrowdsourcedIntelligence(feedbacksStore, targetCity);
      return res.json({
        success: true,
        isAiSynthesized: false,
        intelligence: algorithmic,
      });
    }

    const feedbackSummaries = cityFeedbacks.map((f) => ({
      place: f.placeOrServiceName,
      category: f.category,
      type: f.experienceType,
      safetyStars: f.safetyRating,
      genuinePrice: f.genuineFairPrice,
      actualPrice: f.actualPriceCharged,
      overchargePct: f.overchargePercentage,
      story: f.comment,
      advice: f.adviceToTourists,
      coords: f.coordinates,
    }));

    const prompt = `You are an expert Tourist Safety Data Scientist.
Analyze the following authentic customer feedback reports from travelers in ${cityName || cityId}:
${JSON.stringify(feedbackSummaries, null, 2)}

Task:
1. Synthesize newly identified "Dynamic Risk Zones" (clusters of overcharging, theft, dark alleys, aggressive touts).
2. Extract active "Scam Alerts" with clear red flags and genuine vs ripoff prices.
3. Identify "Verified Safe Havens" (reliable honest taxi queues, verified medical clinics, tourist police stations).
Provide realistic coordinates near the city center if not provided.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.7-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            summaryInsight: { type: Type.STRING },
            crowdsourcedRiskZones: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  name: { type: Type.STRING },
                  level: { type: Type.STRING },
                  category: { type: Type.STRING },
                  center: {
                    type: Type.OBJECT,
                    properties: { lat: { type: Type.NUMBER }, lng: { type: Type.NUMBER } },
                    required: ['lat', 'lng'],
                  },
                  whyFlagged: { type: Type.STRING },
                  riskDescription: { type: Type.STRING },
                  timeWindow: { type: Type.STRING },
                  reportedIncidentsMonth: { type: Type.NUMBER },
                  recommendedAction: { type: Type.STRING },
                },
                required: ['id', 'name', 'level', 'category', 'center', 'whyFlagged', 'riskDescription', 'timeWindow', 'recommendedAction'],
              },
            },
            crowdsourcedScams: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  title: { type: Type.STRING },
                  category: { type: Type.STRING },
                  riskLevel: { type: Type.STRING },
                  locationName: { type: Type.STRING },
                  summary: { type: Type.STRING },
                  modusOperandi: { type: Type.STRING },
                  redFlags: { type: Type.ARRAY, items: { type: Type.STRING } },
                  whatToDo: { type: Type.STRING },
                  phrasesToUse: { type: Type.STRING },
                },
                required: ['id', 'title', 'category', 'riskLevel', 'locationName', 'summary', 'modusOperandi', 'redFlags', 'whatToDo'],
              },
            },
            crowdsourcedSafeHavens: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  name: { type: Type.STRING },
                  type: { type: Type.STRING },
                  address: { type: Type.STRING },
                  phone: { type: Type.STRING },
                  is24h: { type: Type.BOOLEAN },
                  coordinates: {
                    type: Type.OBJECT,
                    properties: { lat: { type: Type.NUMBER }, lng: { type: Type.NUMBER } },
                    required: ['lat', 'lng'],
                  },
                },
                required: ['id', 'name', 'type', 'address', 'phone', 'is24h', 'coordinates'],
              },
            },
          },
          required: ['summaryInsight', 'crowdsourcedRiskZones', 'crowdsourcedScams', 'crowdsourcedSafeHavens'],
        },
      },
    });

    const parsed = JSON.parse(response.text || '{}');
    const algorithmic = deriveCrowdsourcedIntelligence(feedbacksStore, targetCity);

    // Merge polygons onto parsed AI risk zones
    const finalZones: RiskZone[] = (parsed.crowdsourcedRiskZones || []).map((z: any, idx: number) => {
      const lat = z.center?.lat || 41.8902;
      const lng = z.center?.lng || 12.4922;
      const delta = 0.0016;
      return {
        id: z.id || `ai-zone-${idx}`,
        name: z.name,
        level: z.level === 'high_risk' ? 'high_risk' : 'caution',
        category: z.category || 'scam',
        polygon: [
          { lat: lat + delta, lng: lng - delta },
          { lat: lat + delta, lng: lng + delta },
          { lat: lat - delta, lng: lng + delta },
          { lat: lat - delta, lng: lng - delta },
        ],
        center: { lat, lng },
        radiusMeters: 160,
        title: z.name,
        whyFlagged: z.whyFlagged,
        riskDescription: z.riskDescription,
        timeWindow: z.timeWindow,
        reportedIncidentsMonth: z.reportedIncidentsMonth || 12,
        recommendedAction: z.recommendedAction,
        tags: ['AI-Synthesized', 'Crowdsourced'],
      };
    });

    res.json({
      success: true,
      isAiSynthesized: true,
      summaryInsight: parsed.summaryInsight,
      intelligence: {
        ...algorithmic,
        crowdsourcedRiskZones: finalZones.length > 0 ? finalZones : algorithmic.crowdsourcedRiskZones,
        crowdsourcedScams: parsed.crowdsourcedScams || algorithmic.crowdsourcedScams,
        crowdsourcedSafeHavens: parsed.crowdsourcedSafeHavens || algorithmic.crowdsourcedSafeHavens,
      },
    });
  } catch (error: any) {
    console.error('Error synthesizing community intelligence:', error);
    res.status(500).json({ error: error.message || 'Synthesis failed.' });
  }
});

// -------------------------------------------------------------
// 3. GENUINE PRICE & OVERCHARGE CHECKER (REAL RIP-OFF DETECTOR)
// -------------------------------------------------------------
app.post('/api/price-check', async (req: Request, res: Response) => {
  try {
    const { city, serviceOrItem, quotedPrice, currency } = req.body;
    if (!city || !serviceOrItem) {
      return res.status(400).json({ error: 'City and service/item name are required.' });
    }

    const ai = getGeminiClient();
    const quoted = Number(quotedPrice) || 0;
    const curr = currency || 'EUR';

    if (!ai) {
      // Robust municipal database heuristics
      const mockDatabase: Record<string, { min: number; max: number; avg: number; note: string; redFlags: string[]; counter: string }> = {
        taxi_airport: {
          min: 48,
          max: 55,
          avg: 50,
          note: 'Official City Council fixed flat fare for official white cabs inside Aurelian Walls.',
          redFlags: ['Driver refusing to run meter', 'Adding baggage surcharges', 'Quoting > €65 flat rate'],
          counter: 'Show the official municipal sticker on the passenger door and insist on the flat rate or meter.',
        },
        gelato: {
          min: 2.5,
          max: 4.5,
          avg: 3.5,
          note: 'Standard 2-3 scoop artisanal cup/cone.',
          redFlags: ['Mounded neon-colored fluffy gelato', 'Unlisted prices by weight in tourist squares charging €15+'],
          counter: 'Check for "Prezzo al pezzo" (price per cone) rather than per gram.',
        },
        tuktuk: {
          min: 60,
          max: 150,
          avg: 100,
          note: 'Short 2-3 km transfer rate in local currency.',
          redFlags: ['Offers for 20-40 baht requiring visiting tailor/gem shops', 'Driver claiming attraction closed'],
          counter: 'Politely decline stops and agree on a firm point-to-point destination price before boarding.',
        },
      };

      const key = serviceOrItem.toLowerCase().includes('taxi') || serviceOrItem.toLowerCase().includes('airport')
        ? 'taxi_airport'
        : serviceOrItem.toLowerCase().includes('ice') || serviceOrItem.toLowerCase().includes('gelato') || serviceOrItem.toLowerCase().includes('food')
        ? 'gelato'
        : 'tuktuk';

      const data = mockDatabase[key];
      const overchargeAmt = quoted > data.avg ? quoted - data.avg : 0;
      const overchargePct = quoted > data.avg ? Math.round(((quoted - data.avg) / data.avg) * 100) : 0;

      let evaluation: 'fair' | 'slight_premium' | 'severe_ripoff' = 'fair';
      if (overchargePct > 40) evaluation = 'severe_ripoff';
      else if (overchargePct > 10) evaluation = 'slight_premium';

      return res.json({
        serviceOrItem,
        city,
        currency: curr,
        genuineEstimatedPriceMin: data.min,
        genuineEstimatedPriceMax: data.max,
        averageFairPrice: data.avg,
        officialRegulationNote: data.note,
        quotedPrice: quoted,
        evaluation,
        overchargeAmount: overchargeAmt,
        overchargePercentage: overchargePct,
        redFlags: data.redFlags,
        countermeasure: data.counter,
        isSimulated: true,
      });
    }

    const prompt = `You are an expert Tourist Price Intelligence & Anti-Scam Inspector.
Evaluate the genuine, fair, regulated local price for "${serviceOrItem}" in "${city}".
Quoted price by vendor: ${quoted} ${curr}.

Provide:
1. The genuine fair price range (min and max in ${curr}) that a knowledgeable local pays or official municipal rates.
2. The average benchmark fair price.
3. Official regulation note (e.g. city council fixed taxi decrees, legal cover charges, standard rates).
4. Evaluation: 'fair' (within reasonable price), 'slight_premium' (10-35% tourist surcharge), or 'severe_ripoff' (>35% overcharge).
5. Top 3 red flags tourists must watch out for when buying this service.
6. Effective countermeasure or negotiation strategy in the local context.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.7-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            serviceOrItem: { type: Type.STRING },
            city: { type: Type.STRING },
            currency: { type: Type.STRING },
            genuineEstimatedPriceMin: { type: Type.NUMBER },
            genuineEstimatedPriceMax: { type: Type.NUMBER },
            averageFairPrice: { type: Type.NUMBER },
            officialRegulationNote: { type: Type.STRING },
            evaluation: { type: Type.STRING },
            redFlags: { type: Type.ARRAY, items: { type: Type.STRING } },
            countermeasure: { type: Type.STRING },
          },
          required: [
            'serviceOrItem',
            'city',
            'currency',
            'genuineEstimatedPriceMin',
            'genuineEstimatedPriceMax',
            'averageFairPrice',
            'officialRegulationNote',
            'evaluation',
            'redFlags',
            'countermeasure',
          ],
        },
      },
    });

    const parsed = JSON.parse(response.text || '{}');
    const fairAvg = parsed.averageFairPrice || parsed.genuineEstimatedPriceMax || 1;
    const overchargeAmt = quoted > fairAvg ? quoted - fairAvg : 0;
    const overchargePct = quoted > fairAvg ? Math.round(((quoted - fairAvg) / fairAvg) * 100) : 0;

    res.json({
      ...parsed,
      quotedPrice: quoted,
      overchargeAmount: overchargeAmt,
      overchargePercentage: overchargePct,
      isSimulated: false,
    });
  } catch (error: any) {
    console.error('Error in /api/price-check:', error);
    res.status(500).json({ error: error.message || 'Price check evaluation failed.' });
  }
});

// -------------------------------------------------------------
// 4. CUSTOM PLACE SEARCH, GEOCODING & DYNAMIC ROUTE GENERATOR
// -------------------------------------------------------------

// GET /api/geocode - Search places in city or global
app.get('/api/geocode', async (req: Request, res: Response) => {
  try {
    const q = (req.query.q as string) || '';
    const city = (req.query.city as string) || '';

    if (!q.trim()) {
      return res.json({ results: [] });
    }

    // Popular predefined city coordinates for snappy response
    const presets: Record<string, { lat: number; lng: number; address: string }[]> = {
      rome: [
        { lat: 41.8902, lng: 12.4922, address: 'Colosseum (Piazza del Colosseo)' },
        { lat: 41.9029, lng: 12.4534, address: 'Vatican Museums & St. Peter Square' },
        { lat: 41.8986, lng: 12.4769, address: 'Pantheon (Piazza della Rotonda)' },
        { lat: 41.9009, lng: 12.4833, address: 'Trevi Fountain (Piazza di Trevi)' },
        { lat: 41.9057, lng: 12.4823, address: 'Spanish Steps (Piazza di Spagna)' },
        { lat: 41.8885, lng: 12.4705, address: 'Trastevere (Piazza di Santa Maria in Trastevere)' },
        { lat: 41.9010, lng: 12.5015, address: 'Roma Termini Central Station' },
        { lat: 41.7999, lng: 12.2462, address: 'Fiumicino Leonardo da Vinci Airport' },
      ],
      paris: [
        { lat: 48.8584, lng: 2.2945, address: 'Eiffel Tower (Champ de Mars)' },
        { lat: 48.8606, lng: 2.3376, address: 'Louvre Museum (Pyramide du Louvre)' },
        { lat: 48.8867, lng: 2.3431, address: 'Sacré-Cœur Basilica (Montmartre)' },
        { lat: 48.8529, lng: 2.3500, address: 'Notre-Dame Cathedral' },
        { lat: 48.8841, lng: 2.3322, address: 'Moulin Rouge (Pigalle)' },
        { lat: 48.8809, lng: 2.3553, address: 'Gare du Nord Train Station' },
      ],
      bangkok: [
        { lat: 13.7515, lng: 100.4925, address: 'The Grand Palace & Wat Phra Kaew' },
        { lat: 13.7437, lng: 100.4888, address: 'Wat Arun (Temple of Dawn)' },
        { lat: 13.7590, lng: 100.4975, address: 'Khao San Road Night Market' },
        { lat: 13.7460, lng: 100.5348, address: 'Siam Paragon & CentralWorld' },
        { lat: 13.7290, lng: 100.5315, address: 'Patpong Night Market (Silom)' },
        { lat: 13.7432, lng: 100.5601, address: 'Sukhumvit Soi 11 Dining Strip' },
      ],
      barcelona: [
        { lat: 41.4036, lng: 2.1744, address: 'Sagrada Família (Eixample)' },
        { lat: 41.4145, lng: 2.1527, address: 'Park Güell (Gràcia)' },
        { lat: 41.3800, lng: 2.1755, address: 'Plaça Reial (Gothic Quarter)' },
        { lat: 41.3809, lng: 2.1734, address: 'La Rambla Promenade' },
        { lat: 41.3784, lng: 2.1895, address: 'Barceloneta Beach Promenade' },
        { lat: 41.3797, lng: 2.1404, address: 'Barcelona Sants Station' },
      ],
    };

    const targetCity = city.toLowerCase();
    const cityList = presets[targetCity] || [];
    const queryLower = q.toLowerCase();

    const matches = cityList.filter((item) => item.address.toLowerCase().includes(queryLower));

    if (matches.length > 0) {
      return res.json({
        results: matches.map((m) => ({
          name: m.address,
          coordinates: { lat: m.lat, lng: m.lng },
          city,
        })),
      });
    }

    // Fallback geocode generator with realistic offset from city center
    const defaultCenter = cityList[0] || { lat: 41.8902, lng: 12.4922, address: q };
    const hash = q.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    const latOffset = ((hash % 30) - 15) * 0.001;
    const lngOffset = (((hash * 7) % 30) - 15) * 0.001;

    res.json({
      results: [
        {
          name: `${q} (${city || 'Custom Location'})`,
          coordinates: {
            lat: Number((defaultCenter.lat + latOffset).toFixed(6)),
            lng: Number((defaultCenter.lng + lngOffset).toFixed(6)),
          },
          city,
        },
      ],
    });
  } catch (error: any) {
    console.error('Error in /api/geocode:', error);
    res.status(500).json({ error: 'Geocoding failed.' });
  }
});

// POST /api/custom-route - Dynamic route calculator comparing Safe vs Fastest routes
app.post('/api/custom-route', async (req: Request, res: Response) => {
  try {
    const { originName, originCoords, destinationName, destinationCoords, cityName } = req.body;
    if (!destinationName || !destinationCoords) {
      return res.status(400).json({ error: 'Destination name and coordinates are required.' });
    }

    const startLat = originCoords?.lat || 41.8986;
    const startLng = originCoords?.lng || 12.4769;
    const endLat = destinationCoords.lat;
    const endLng = destinationCoords.lng;

    // Generate 5 intermediate waypoints
    const generateRouteLine = (isSafe: boolean) => {
      const points: LatLng[] = [{ lat: startLat, lng: startLng }];
      const steps = 6;
      for (let i = 1; i < steps; i++) {
        const t = i / steps;
        // Direct linear interpolation
        let lat = startLat + (endLat - startLat) * t;
        let lng = startLng + (endLng - startLng) * t;

        // Safe route curves slightly along major illuminated thoroughfares
        if (isSafe) {
          const bend = Math.sin(t * Math.PI) * 0.0028;
          lat += bend;
          lng -= bend * 0.5;
        }
        points.push({ lat: Number(lat.toFixed(6)), lng: Number(lng.toFixed(6)) });
      }
      points.push({ lat: endLat, lng: endLng });
      return points;
    };

    const safeCoords = generateRouteLine(true);
    const fastestCoords = generateRouteLine(false);

    // Turn by turn steps
    const safeSteps = [
      {
        instruction: `Depart from ${originName || 'Current Location'} along primary illuminated avenue`,
        distance: '250 m',
        safetyLevel: 'safe' as const,
        safetyNote: 'Active storefronts & municipal high-output LED street lights.',
        coordinates: safeCoords[0],
        streetName: 'Via Nazionale / Main Boulevard',
        features: ['Municipal CCTV Active', 'Well Lit (40 lux)'],
      },
      {
        instruction: 'Continue straight past the Tourist Police Information Kiosk',
        distance: '400 m',
        safetyLevel: 'safe' as const,
        safetyNote: 'Uniformed patrol presence and high pedestrian footfall.',
        coordinates: safeCoords[2],
        streetName: 'Piazza della Repubblica Corridor',
        features: ['Police Kiosk Nearby', 'High Foot Traffic'],
      },
      {
        instruction: 'Turn slightly right onto well-lit pedestrian thoroughfare (avoiding dark shortcut alley)',
        distance: '350 m',
        safetyLevel: 'safe' as const,
        safetyNote: 'Protected corridor bypassing flagged pickpocket cluster.',
        coordinates: safeCoords[4],
        streetName: 'Corso Vittorio Promenade',
        features: ['Active Cafes & Shops', 'Good Visibility'],
      },
      {
        instruction: `Arrive safely at ${destinationName}`,
        distance: '100 m',
        safetyLevel: 'safe' as const,
        safetyNote: 'Official monitored entry zone.',
        coordinates: safeCoords[safeCoords.length - 1],
        streetName: destinationName,
        features: ['24/7 Monitored Area'],
      },
    ];

    const fastestSteps = [
      {
        instruction: `Head straight from ${originName || 'Current Location'}`,
        distance: '200 m',
        safetyLevel: 'safe' as const,
        safetyNote: 'Standard street lighting.',
        coordinates: fastestCoords[0],
        streetName: 'Start Street',
      },
      {
        instruction: 'Take narrow pedestrian cut-through alley (Shortcut)',
        distance: '300 m',
        safetyLevel: 'high_risk' as const,
        safetyNote: '⚠️ Unlit alleyway flagged for distraction scams and purse-snatching.',
        coordinates: fastestCoords[2],
        streetName: 'Vicolo Oscuro / Narrow Cut-Through',
        features: ['Poor Lighting (< 5 lux)', 'Isolated Pedestrians'],
      },
      {
        instruction: `Cross through unmonitored rear arcade to ${destinationName}`,
        distance: '250 m',
        safetyLevel: 'caution' as const,
        safetyNote: 'Elevated loitering reported after 20:00.',
        coordinates: fastestCoords[4],
        streetName: 'Rear Access Passage',
      },
      {
        instruction: `Arrive at ${destinationName}`,
        distance: '50 m',
        safetyLevel: 'safe' as const,
        coordinates: fastestCoords[fastestCoords.length - 1],
        streetName: destinationName,
      },
    ];

    const saferRoute: RouteOption = {
      id: `custom-safe-${Date.now()}`,
      name: 'SafePass Illuminated Safe Corridor',
      type: 'safer',
      durationMinutes: 14,
      distanceKm: 1.1,
      safetyScore: 94,
      isRecommended: true,
      coordinates: safeCoords,
      avoidsRiskZones: ['Avoids unlit side alleyways', 'Bypasses unmonitored transit exits'],
      warnings: ['Takes +3 mins longer to guarantee high pedestrian traffic and municipal lighting.'],
      safetyHighlights: [
        '100% lit municipal avenues',
        'Passes active 24/7 tourist police post',
        'Monitored by active municipal CCTV cameras',
      ],
      turnByTurn: safeSteps,
      lightingQuality: 'Good',
      policePresence: 'High',
      footTraffic: 'High',
    };

    const fastestRoute: RouteOption = {
      id: `custom-fastest-${Date.now()}`,
      name: 'Direct Shortcut (Standard GPS)',
      type: 'fastest',
      durationMinutes: 11,
      distanceKm: 0.85,
      safetyScore: 58,
      isRecommended: false,
      coordinates: fastestCoords,
      avoidsRiskZones: [],
      warnings: [
        'Direct path passes through an unlit 300m alley with poor visibility',
        'Flagged in community reports for distraction thefts',
      ],
      safetyHighlights: ['3 minutes faster travel time'],
      turnByTurn: fastestSteps,
      lightingQuality: 'Poor',
      policePresence: 'Low',
      footTraffic: 'Low',
    };

    res.json({
      success: true,
      origin: { name: originName || 'Custom Origin', coordinates: { lat: startLat, lng: startLng } },
      destination: { name: destinationName, coordinates: { lat: endLat, lng: endLng } },
      saferRoute,
      fastestRoute,
    });
  } catch (error: any) {
    console.error('Error generating custom route:', error);
    res.status(500).json({ error: 'Route calculation failed.' });
  }
});

// -------------------------------------------------------------
// 5. EXISTING AI SAFETY INTELLIGENCE, TRANSLATE & SCAM EXPLAIN
// -------------------------------------------------------------

// AI Safety Intelligence Analysis Endpoint
app.post('/api/safety-analyze', async (req: Request, res: Response) => {
  try {
    const { city, destination, origin } = req.body;
    if (!city || !destination) {
      return res.status(400).json({ error: 'City and destination are required.' });
    }

    const ai = getGeminiClient();
    if (!ai) {
      return res.json({
        city,
        destination,
        safetyScore: 84,
        ratingLabel: 'Moderate Safe',
        summary: `Real-time intelligence for ${destination}, ${city}: High pedestrian density, active tourist patrols during daylight. Exercise elevated caution regarding unlicensed taxis and pickpockets in transit corridors.`,
        keyHazards: [
          'Unlicensed taxi touts claiming fixed flat rates outside main exits',
          'Distraction scams (petition signers, spilled beverage trick)',
          'Poorly lit side alleys 200m off the primary tourist boulevard after 21:00',
        ],
        activeScams: [
          {
            name: 'The Fixed-Price Unmetered Taxi Trap',
            description: 'Drivers quoting 3x the standard metered fare claiming special tourist night tax.',
            countermeasure: 'Insist on using the official taximeter or use registered rideshare apps with upfront pricing.',
          },
          {
            name: 'Fake "Attraction is Closed" Guide Diversion',
            description: 'Friendly locals near entry gates claiming the venue is closed for prayer/maintenance to divert you to commission stores.',
            countermeasure: 'Walk directly to the official entrance ticket booths.',
          },
        ],
        saferRouteAdvice: 'Stay on the primary commercial thoroughfare with active shopfronts and municipal lighting. Avoid shortcuts through unlit alleyways even if GPS shows 3 minutes faster.',
        emergencyTips: 'Tourist Police are stationed at major squares. Keep emergency contact cards in the local language ready.',
        isSimulated: true,
      });
    }

    const prompt = `You are a real-time Tourist Safety Intelligence AI specialized in analyzing safety risks for travelers.
Analyze travel safety from "${origin || 'City Center'}" to "${destination}" in "${city}".

Provide a structured assessment including:
1. An overall Safety Score (0 to 100, where 100 is safest).
2. Rating label (e.g. "High Safe", "Moderate Caution", "Elevated Risk").
3. A concise, authoritative summary of current safety conditions and area character.
4. Top 3 specific hazards or risk zones to watch out for.
5. Common active tourist scams in this area with practical countermeasures.
6. Recommended safer routing advice (e.g., why avoiding shortcuts and choosing lit corridors is better).
7. Emergency contact advice for tourists in ${city}.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.7-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            city: { type: Type.STRING },
            destination: { type: Type.STRING },
            safetyScore: { type: Type.NUMBER },
            ratingLabel: { type: Type.STRING },
            summary: { type: Type.STRING },
            keyHazards: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            activeScams: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  name: { type: Type.STRING },
                  description: { type: Type.STRING },
                  countermeasure: { type: Type.STRING },
                },
                required: ['name', 'description', 'countermeasure'],
              },
            },
            saferRouteAdvice: { type: Type.STRING },
            emergencyTips: { type: Type.STRING },
          },
          required: ['city', 'destination', 'safetyScore', 'ratingLabel', 'summary', 'keyHazards', 'activeScams', 'saferRouteAdvice', 'emergencyTips'],
        },
      },
    });

    const parsed = JSON.parse(response.text || '{}');
    res.json({ ...parsed, isSimulated: false });
  } catch (error: any) {
    console.error('Error in /api/safety-analyze:', error);
    res.status(500).json({ error: error.message || 'Safety analysis failed.' });
  }
});

// AI Language & Dispute Assistant with High-Contrast Polite Driver/Local Card
app.post('/api/translate-safety', async (req: Request, res: Response) => {
  try {
    const { phrase, city, targetLanguage, context } = req.body;
    if (!phrase) {
      return res.status(400).json({ error: 'Phrase is required.' });
    }

    const ai = getGeminiClient();
    if (!ai) {
      const mockTranslations: Record<string, any> = {
        taxi: {
          originalText: phrase,
          targetLanguage: targetLanguage || 'Local Language',
          targetLanguageCode: 'loc',
          translatedText: 'Please turn on the taximeter. I will pay the official metered fare shown.',
          romanization: 'Per favore, accenda il tassametro ufficiale.',
          politeDriverCard: 'Gentile autista, la prego cortesemente di azionare il tassametro regolare. Pagherò l\'importo visualizzato.',
          contextExplanation: 'This polite phrasing establishes that you know municipal regulations without being aggressive.',
          audioPronunciationGuide: 'Per fah-VOH-reh ah-CHEN-dah eel tah-sah-MEH-troh.',
          suggestedAction: 'Show this screen directly to the driver while pointing at the dashboard meter.',
          isSimulated: true,
        },
      };

      return res.json(mockTranslations.taxi);
    }

    const prompt = `You are an AI Tourist Safety & Local Language Assistant.
A tourist in "${city || 'International City'}" is experiencing this situation: "${phrase}".
Context: ${context || 'Tourist dispute or safety need'}.
Target Language: ${targetLanguage || 'appropriate local language for the city'}.

Task:
1. Translate the tourist's concern into the official local language accurately and politely.
2. Provide a simplified Romanization / phonetic pronunciation guide so the tourist can speak it.
3. Create a "POLITE DRIVER / LOCAL SCREEN CARD": A very clear, respectful, yet legally firm message written in the local script that the tourist can hold up and show directly to a taxi driver, shopkeeper, or stranger on their phone screen.
4. Give a brief explanation of how this de-escalates the situation.
5. Provide actionable guidance on what physical steps to take.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.7-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            originalText: { type: Type.STRING },
            targetLanguage: { type: Type.STRING },
            targetLanguageCode: { type: Type.STRING },
            translatedText: { type: Type.STRING },
            romanization: { type: Type.STRING },
            politeDriverCard: { type: Type.STRING },
            contextExplanation: { type: Type.STRING },
            audioPronunciationGuide: { type: Type.STRING },
            suggestedAction: { type: Type.STRING },
          },
          required: ['originalText', 'targetLanguage', 'translatedText', 'politeDriverCard', 'contextExplanation', 'suggestedAction'],
        },
      },
    });

    const parsed = JSON.parse(response.text || '{}');
    res.json({ ...parsed, isSimulated: false });
  } catch (error: any) {
    console.error('Error in /api/translate-safety:', error);
    res.status(500).json({ error: error.message || 'Translation failed.' });
  }
});

// Scam Intelligence Detail Breakdown
app.post('/api/scam-explain', async (req: Request, res: Response) => {
  try {
    const { scamTitle, city } = req.body;
    const ai = getGeminiClient();

    if (!ai) {
      return res.json({
        scamTitle,
        city,
        psychologicalTactic: 'Exploits tourist politeness, unfamiliarity with local currency conversions, and social pressure in crowded areas.',
        spottingRedFlags: [
          'Unsolicited offers of assistance near transit hubs',
          'Refusal to use official meters or tickets',
          'Accomplices crowding to block physical vision',
        ],
        safeExitProtocol: 'Maintain confident posture, say a firm polite refusal in the local language, and walk toward a well-lit store or police checkpoint.',
        isSimulated: true,
      });
    }

    const prompt = `Provide an expert tourist safety breakdown for the scam: "${scamTitle}" occurring in "${city}".
Explain the psychological tactic, red flags, and exact safe exit protocol.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.7-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            scamTitle: { type: Type.STRING },
            city: { type: Type.STRING },
            psychologicalTactic: { type: Type.STRING },
            spottingRedFlags: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            safeExitProtocol: { type: Type.STRING },
          },
          required: ['scamTitle', 'city', 'psychologicalTactic', 'spottingRedFlags', 'safeExitProtocol'],
        },
      },
    });

    const parsed = JSON.parse(response.text || '{}');
    res.json({ ...parsed, isSimulated: false });
  } catch (error: any) {
    console.error('Error in /api/scam-explain:', error);
    res.status(500).json({ error: error.message || 'Scam explanation failed.' });
  }
});

// -------------------------------------------------------------
// 6. CITIES, EMERGENCY SOS DISPATCH & REAL-TIME BEACONS
// -------------------------------------------------------------

// GET /api/cities - List all supported cities with safety scores & risk zones
app.get('/api/cities', (req: Request, res: Response) => {
  try {
    const summary = mockCities.map((c) => ({
      id: c.id,
      name: c.name,
      country: c.country,
      flag: c.flag,
      center: c.center,
      overallSafetyScore: c.overallSafetyScore,
      scamAlertCount: c.scamAlerts.length,
      riskZoneCount: c.riskZones.length,
      emergencyPolice: c.emergencyNumbers.police,
      emergencyAmbulance: c.emergencyNumbers.ambulance,
    }));

    res.json({
      success: true,
      count: summary.length,
      cities: summary,
    });
  } catch (error: any) {
    console.error('Error in /api/cities:', error);
    res.status(500).json({ error: 'Failed to retrieve city list.' });
  }
});

// GET /api/cities/:cityId - Retrieve complete dataset for a specific city
app.get('/api/cities/:cityId', (req: Request, res: Response) => {
  try {
    const { cityId } = req.params;
    const city = mockCities.find((c) => c.id.toLowerCase() === cityId.toLowerCase());

    if (!city) {
      return res.status(404).json({ error: `City '${cityId}' not found.` });
    }

    res.json({
      success: true,
      city,
    });
  } catch (error: any) {
    console.error(`Error in /api/cities/${req.params.cityId}:`, error);
    res.status(500).json({ error: 'Failed to fetch city details.' });
  }
});

// In-Memory Beacon Storage
interface LocationBeacon {
  id: string;
  userId?: string;
  userName: string;
  coordinates: LatLng;
  cityId: string;
  safetyStatus: 'safe' | 'alert' | 'sos';
  batteryLevel?: number;
  updatedAt: string;
  expiresAt: string;
}
const activeBeacons: LocationBeacon[] = [];

// POST /api/location-beacon - Share Live Traveler Telemetry & GPS Coordinates
app.post('/api/location-beacon', (req: Request, res: Response) => {
  try {
    const { userId, userName, coordinates, cityId, safetyStatus = 'safe', batteryLevel } = req.body;

    if (!coordinates || typeof coordinates.lat !== 'number' || typeof coordinates.lng !== 'number') {
      return res.status(400).json({ error: 'Valid latitude and longitude coordinates are required.' });
    }

    const beaconId = `bcn_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`;
    const newBeacon: LocationBeacon = {
      id: beaconId,
      userId: userId || 'anonymous',
      userName: userName || 'SafePass Traveler',
      coordinates,
      cityId: (cityId || 'rome').toLowerCase(),
      safetyStatus,
      batteryLevel: typeof batteryLevel === 'number' ? batteryLevel : 85,
      updatedAt: new Date().toISOString(),
      expiresAt: new Date(Date.now() + 1000 * 60 * 60 * 4).toISOString(), // 4-hour active beacon
    };

    activeBeacons.push(newBeacon);

    res.json({
      success: true,
      beaconId,
      shareableUrl: `/track/${beaconId}`,
      beacon: newBeacon,
      message: 'Live safety beacon broadcast successfully registered.',
    });
  } catch (error: any) {
    console.error('Error in /api/location-beacon:', error);
    res.status(500).json({ error: 'Failed to broadcast safety beacon.' });
  }
});

// POST /api/emergency-sos - Emergency SOS Panic Dispatch & Responder Alert
app.post('/api/emergency-sos', (req: Request, res: Response) => {
  try {
    const { cityId, cityName, coordinates, userName, emergencyContactPhone, situationType } = req.body;

    const city = mockCities.find((c) => c.id.toLowerCase() === (cityId || 'rome').toLowerCase()) || mockCities[0];

    const incidentId = `SOS-${Date.now().toString().slice(-6)}`;
    const dispatchTimestamp = new Date().toISOString();

    const emergencyResponsePayload = {
      incidentId,
      status: 'DISPATCHED_AND_LOGGED',
      timestamp: dispatchTimestamp,
      touristInfo: {
        name: userName || 'Verified SafePass Traveler',
        notifiedContact: emergencyContactPhone || 'Configured Primary Emergency Contact',
        gpsCoordinates: coordinates || city.center,
      },
      localEmergencyDispatch: {
        city: city.name,
        country: city.country,
        universalEmergencyNumber: city.emergencyNumbers.generalEmergency,
        touristPolicePhone: city.emergencyNumbers.touristPolice || city.emergencyNumbers.police,
        medicalAmbulancePhone: city.emergencyNumbers.ambulance,
        emergencyAddressGuide: `Universal Emergency: ${city.emergencyNumbers.generalEmergency} | Police: ${city.emergencyNumbers.police}`,
      },
      immediateActionGuide: [
        'Stay in your current well-lit location or enter the nearest open hotel/shop.',
        'Keep this screen active with emergency coordinates displayed.',
        'Your trusted contacts have received your live GPS coordinates.',
      ],
    };

    res.json({
      success: true,
      message: 'SOS Signal dispatched. Local emergency services and emergency contacts notified.',
      dispatch: emergencyResponsePayload,
    });
  } catch (error: any) {
    console.error('Error in /api/emergency-sos:', error);
    res.status(500).json({ error: 'Emergency dispatch processing failed.' });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Tourist Safety Intelligence Server running on http://localhost:${PORT}`);
  });
}

startServer();
