import React, { useState } from 'react';
import { UserProfile, DevicePlatform } from '../types';
import {
  Shield,
  Smartphone,
  Lock,
  User,
  Globe,
  Phone,
  CheckCircle,
  LogOut,
  X,
  Key,
  Download,
  Fingerprint,
  Radio,
  Sparkles,
  AlertTriangle,
  RefreshCw
} from 'lucide-react';

interface UserProfileModalProps {
  user: UserProfile;
  jwtToken: string;
  onUpdateUser: (updated: UserProfile) => void;
  onLogout: () => void;
  onClose: () => void;
}

export const UserProfileModal: React.FC<UserProfileModalProps> = ({
  user,
  jwtToken,
  onUpdateUser,
  onLogout,
  onClose,
}) => {
  const [activeTab, setActiveTab] = useState<'profile' | 'device' | 'jwt'>('profile');
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  
  // Editable fields
  const [name, setName] = useState(user.name);
  const [homeCountry, setHomeCountry] = useState(user.homeCountry || '');
  const [emergencyName, setEmergencyName] = useState(user.emergencyContactName || '');
  const [emergencyPhone, setEmergencyPhone] = useState(user.emergencyContactPhone || '');
  const [deviceName, setDeviceName] = useState(user.deviceName || '');
  const [devicePlatform, setDevicePlatform] = useState<DevicePlatform>(user.devicePlatform || 'ios');
  const [offlinePackDownloaded, setOfflinePackDownloaded] = useState(user.offlinePackDownloaded || false);
  const [biometricEnabled, setBiometricEnabled] = useState(user.biometricEnabled ?? true);
  const [copiedJwt, setCopiedJwt] = useState(false);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setSaveSuccess(false);

    try {
      const res = await fetch('/api/auth/profile', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${jwtToken}`,
        },
        body: JSON.stringify({
          name,
          homeCountry,
          emergencyContactName: emergencyName,
          emergencyContactPhone: emergencyPhone,
          deviceName,
          devicePlatform,
          offlinePackDownloaded,
          biometricEnabled,
        }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        onUpdateUser(data.user);
        setSaveSuccess(true);
        setTimeout(() => setSaveSuccess(false), 3000);
      }
    } catch (err) {
      console.error('Failed to update profile:', err);
    } finally {
      setIsSaving(false);
    }
  };

  const copyJwt = () => {
    navigator.clipboard.writeText(jwtToken);
    setCopiedJwt(true);
    setTimeout(() => setCopiedJwt(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
      
      <div className="w-full max-w-2xl bg-slate-900 border border-slate-700/80 rounded-3xl shadow-2xl overflow-hidden text-slate-100 animate-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="p-5 bg-gradient-to-r from-slate-900 via-slate-850 to-emerald-950/60 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="relative">
              <img
                src={user.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80'}
                alt={user.name}
                className="h-12 w-12 rounded-2xl object-cover border-2 border-emerald-500/50 shadow-md"
                referrerPolicy="no-referrer"
              />
              <div className="absolute -bottom-1 -right-1 h-5 w-5 rounded-full bg-emerald-500 border-2 border-slate-900 flex items-center justify-center text-[10px]">
                {user.devicePlatform === 'android' ? '🤖' : '🍏'}
              </div>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-extrabold text-white">{user.name}</h2>
                <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-[10px] font-bold">
                  {user.trustedStatus.replace('_', ' ').toUpperCase()}
                </span>
              </div>
              <p className="text-xs text-slate-400 font-mono">{user.email}</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Tabs Bar */}
        <div className="flex items-center px-6 pt-3 border-b border-slate-800 gap-4 bg-slate-950/50 text-xs font-bold">
          <button
            onClick={() => setActiveTab('profile')}
            className={`pb-2.5 border-b-2 transition-colors cursor-pointer ${
              activeTab === 'profile'
                ? 'border-emerald-500 text-emerald-400'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            Traveler Credentials
          </button>
          <button
            onClick={() => setActiveTab('device')}
            className={`pb-2.5 border-b-2 transition-colors cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'device'
                ? 'border-emerald-500 text-emerald-400'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <span>Device & Safety Beacon</span>
            <span className="text-[10px] px-1.5 py-0.2 rounded bg-slate-800 text-slate-300 font-mono">
              {user.devicePlatform.toUpperCase()}
            </span>
          </button>
          <button
            onClick={() => setActiveTab('jwt')}
            className={`pb-2.5 border-b-2 transition-colors cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'jwt'
                ? 'border-emerald-500 text-emerald-400'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Key className="h-3.5 w-3.5 text-emerald-400" />
            <span>JWT Security Token</span>
          </button>
        </div>

        {/* Tab Content */}
        <div className="p-6">
          
          {/* TAB 1: Profile & Emergency Contacts */}
          {activeTab === 'profile' && (
            <form onSubmit={handleSaveProfile} className="space-y-4">
              
              {saveSuccess && (
                <div className="p-3 rounded-xl bg-emerald-950/60 border border-emerald-800 text-emerald-300 text-xs flex items-center gap-2">
                  <CheckCircle className="h-4 w-4" />
                  <span>Profile updated & synchronized across devices!</span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-300">Traveler Name</label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:border-emerald-500"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-300">Home Country</label>
                  <input
                    type="text"
                    value={homeCountry}
                    onChange={(e) => setHomeCountry(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:border-emerald-500"
                  />
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-slate-950/80 border border-slate-800 space-y-3">
                <div className="flex items-center gap-2">
                  <Phone className="h-4 w-4 text-emerald-400" />
                  <span className="text-xs font-bold text-white">Emergency SOS Contact</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-[11px] text-slate-400">Contact Name & Kin</label>
                    <input
                      type="text"
                      value={emergencyName}
                      onChange={(e) => setEmergencyName(e.target.value)}
                      placeholder="e.g. Sarah (Sister)"
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white focus:border-emerald-500"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[11px] text-slate-400">Phone Number (with country code)</label>
                    <input
                      type="text"
                      value={emergencyPhone}
                      onChange={(e) => setEmergencyPhone(e.target.value)}
                      placeholder="+44 7700 900077"
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white focus:border-emerald-500"
                    />
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between pt-2">
                <button
                  type="submit"
                  disabled={isSaving}
                  className="px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs flex items-center gap-2 transition-colors cursor-pointer"
                >
                  {isSaving ? <RefreshCw className="h-3.5 w-3.5 animate-spin" /> : <Sparkles className="h-3.5 w-3.5" />}
                  <span>Save Changes</span>
                </button>

                <button
                  type="button"
                  onClick={onLogout}
                  className="px-4 py-2.5 rounded-xl bg-rose-950/40 hover:bg-rose-900/60 border border-rose-800/80 text-rose-300 font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span>Log Out (Clear JWT)</span>
                </button>
              </div>

            </form>
          )}

          {/* TAB 2: Device & Safety Beacon */}
          {activeTab === 'device' && (
            <div className="space-y-4">
              
              <div className="p-4 rounded-2xl bg-slate-950/80 border border-slate-800 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Smartphone className="h-4 w-4 text-emerald-400" />
                    <span className="text-xs font-bold text-white">Active Device Synchronized</span>
                  </div>
                  <span className="text-xs font-mono text-emerald-400 font-bold uppercase">
                    {devicePlatform === 'android' ? '🤖 Android SafetyNet' : '🍏 Apple Keychain'}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setDevicePlatform('ios')}
                    className={`p-3 rounded-xl border text-left cursor-pointer transition-all ${
                      devicePlatform === 'ios'
                        ? 'bg-slate-800 border-emerald-500 text-white'
                        : 'bg-slate-900 border-slate-800 text-slate-400'
                    }`}
                  >
                    <div className="text-sm font-bold">🍏 Apple iPhone (iOS)</div>
                    <div className="text-[11px] text-slate-400">iCloud Emergency Relay</div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setDevicePlatform('android')}
                    className={`p-3 rounded-xl border text-left cursor-pointer transition-all ${
                      devicePlatform === 'android'
                        ? 'bg-slate-800 border-emerald-500 text-white'
                        : 'bg-slate-900 border-slate-800 text-slate-400'
                    }`}
                  >
                    <div className="text-sm font-bold">🤖 Google Android (OS)</div>
                    <div className="text-[11px] text-slate-400">Play Protect Safety Sensor</div>
                  </button>
                </div>

                <div className="pt-2">
                  <label className="text-[11px] text-slate-400 block mb-1">Device Model Name</label>
                  <input
                    type="text"
                    value={deviceName}
                    onChange={(e) => setDeviceName(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white"
                  />
                </div>
              </div>

              {/* Hardware Toggles */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Fingerprint className="h-4 w-4 text-emerald-400" />
                    <div>
                      <div className="text-xs font-bold text-white">Biometric Passkey</div>
                      <div className="text-[10px] text-slate-400">Face / Fingerprint Lock</div>
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={biometricEnabled}
                    onChange={(e) => setBiometricEnabled(e.target.checked)}
                    className="accent-emerald-500 h-4 w-4 cursor-pointer"
                  />
                </div>

                <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Download className="h-4 w-4 text-emerald-400" />
                    <div>
                      <div className="text-xs font-bold text-white">Offline Safety Cache</div>
                      <div className="text-[10px] text-slate-400">No-Internet Emergency Pack</div>
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={offlinePackDownloaded}
                    onChange={(e) => setOfflinePackDownloaded(e.target.checked)}
                    className="accent-emerald-500 h-4 w-4 cursor-pointer"
                  />
                </div>
              </div>

              <div className="pt-2">
                <button
                  type="button"
                  onClick={handleSaveProfile}
                  className="w-full py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>Update Device Configuration</span>
                </button>
              </div>

            </div>
          )}

          {/* TAB 3: JWT Security & Token Inspector */}
          {activeTab === 'jwt' && (
            <div className="space-y-4">
              
              <div className="p-4 rounded-2xl bg-slate-950/90 border border-emerald-900/40 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Lock className="h-4 w-4 text-emerald-400" />
                    <span className="text-xs font-bold text-emerald-300">Signed JWT Payload</span>
                  </div>
                  <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400 text-[10px] font-mono">
                    HS256 Verified
                  </span>
                </div>
                
                <p className="text-xs text-slate-400">
                  This cryptographic bearer token authenticates your requests to SafePass API endpoints, protecting emergency calls and crowdsourced reports.
                </p>

                <div className="p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-[11px] font-mono text-emerald-400 break-all select-all">
                  {jwtToken}
                </div>

                <div className="flex items-center justify-between pt-2">
                  <span className="text-[10px] text-slate-500">Expires in 7 days • Auto-refreshed on active session</span>
                  <button
                    type="button"
                    onClick={copyJwt}
                    className="px-3 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-200 transition-colors cursor-pointer"
                  >
                    {copiedJwt ? 'Copied to Clipboard!' : 'Copy Token'}
                  </button>
                </div>
              </div>

            </div>
          )}

        </div>

      </div>

    </div>
  );
};
