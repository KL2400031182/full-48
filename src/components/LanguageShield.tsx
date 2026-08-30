import React, { useState, useEffect } from 'react';
import { CityPreset, TranslatedSafetyPhrase } from '../types';
import { Languages, Volume2, Sparkles, Send, Maximize2, Minimize2, Check, AlertCircle, Copy, Car, Shield, RefreshCw } from 'lucide-react';

interface LanguageShieldProps {
  city: CityPreset;
  initialPhrase?: string;
}

export const LanguageShield: React.FC<LanguageShieldProps> = ({
  city,
  initialPhrase,
}) => {
  const [inputText, setInputText] = useState(initialPhrase || 'I think this taxi driver is charging too much.');
  const [isTranslating, setIsTranslating] = useState(false);
  const [translatedResult, setTranslatedResult] = useState<TranslatedSafetyPhrase | null>(null);
  const [isFullScreenFlashcard, setIsFullScreenFlashcard] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [copied, setCopied] = useState(false);

  const presets = [
    { label: '🚖 Taxi Overcharge', text: 'I think this taxi driver is charging too much.' },
    { label: '⏱️ Demand Taximeter', text: 'Please turn on the official taximeter. I will only pay the metered fare.' },
    { label: '🛑 Stop Vehicle Here', text: 'Please stop the vehicle here in this well-lit area. I will exit now.' },
    { label: '🧶 Refuse Forced Item', text: 'I did not ask for this bracelet/item. Please take it back immediately.' },
    { label: '🧾 Official Receipt', text: 'Can you please give me the official printed receipt before I pay?' },
    { label: '👮 Call Tourist Police', text: 'I am calling the Tourist Police to clarify this charge.' },
  ];

  // Auto-translate on mount or when initialPhrase changes
  useEffect(() => {
    if (initialPhrase) {
      setInputText(initialPhrase);
      handleTranslate(initialPhrase);
    } else {
      handleTranslate(inputText);
    }
  }, [city.id, initialPhrase]);

  const handleTranslate = async (phraseToTranslate?: string) => {
    const text = phraseToTranslate || inputText;
    if (!text.trim()) return;

    setIsTranslating(true);
    try {
      const res = await fetch('/api/translate-safety', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          phrase: text,
          city: city.name,
          targetLanguage: city.localLanguage,
          context: 'Tourist safety & dispute resolution',
        }),
      });
      const data = await res.json();
      setTranslatedResult(data);
    } catch (err) {
      console.error('Translation error:', err);
    } finally {
      setIsTranslating(false);
    }
  };

  const speakPhrase = (text: string) => {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = city.localLanguageCode || 'en-US';
    utterance.rate = 0.85; // Slightly slower for clarity
    setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);

    window.speechSynthesis.speak(utterance);
  };

  const handleCopyCard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="bg-slate-900/90 backdrop-blur-md rounded-2xl border border-slate-800 p-5 shadow-xl space-y-5">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-lg bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
              <Languages className="h-4 w-4" />
            </span>
            <h2 className="text-base font-bold text-white tracking-tight">
              AI Tourist Language Shield ({city.localLanguage})
            </h2>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            De-escalate disputes with polite, legally firm phrases and full-screen driver cards.
          </p>
        </div>

        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-950 border border-slate-800 text-slate-300 text-xs font-mono">
          <span>Target: {city.flag} <strong>{city.localLanguage}</strong></span>
        </div>
      </div>

      {/* Preset Quick Chips */}
      <div className="space-y-1.5">
        <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Quick Situations:</span>
        <div className="flex flex-wrap gap-1.5">
          {presets.map((preset, idx) => (
            <button
              key={idx}
              onClick={() => {
                setInputText(preset.text);
                handleTranslate(preset.text);
              }}
              className="px-2.5 py-1.5 rounded-xl bg-slate-950/70 hover:bg-slate-800 border border-slate-800 text-slate-300 hover:text-white text-xs font-medium transition-all flex items-center gap-1 cursor-pointer"
            >
              <span>{preset.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Input Field */}
      <div className="space-y-2">
        <label htmlFor="custom-dispute-input" className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
          Custom Situation / Concern:
        </label>
        <div className="flex items-center gap-2">
          <input
            id="custom-dispute-input"
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleTranslate()}
            placeholder="Type what is happening (e.g., The meter is running too fast...)"
            className="flex-1 bg-slate-950 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500 transition-colors"
          />
          <button
            onClick={() => handleTranslate()}
            disabled={isTranslating || !inputText.trim()}
            className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-cyan-600 to-teal-500 hover:from-cyan-500 hover:to-teal-400 text-slate-950 font-bold text-xs flex items-center gap-1.5 shadow-lg transition-all disabled:opacity-50 cursor-pointer"
          >
            {isTranslating ? <RefreshCw className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
            <span>Translate</span>
          </button>
        </div>
      </div>

      {/* Translation & High-Contrast Polite Driver Card Output */}
      {translatedResult && (
        <div className="space-y-4 pt-2">
          
          {/* Main Card: "SHOW THIS TO DRIVER / CLERK" */}
          <div className="relative rounded-2xl bg-gradient-to-b from-amber-400 to-amber-500 text-slate-950 p-5 shadow-2xl border-4 border-amber-300">
            
            <div className="flex items-center justify-between gap-2 mb-3">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-950 text-amber-300 text-xs font-black tracking-wider uppercase shadow">
                <Car className="h-3.5 w-3.5" /> SHOW SCREEN TO DRIVER / LOCAL
              </span>

              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => speakPhrase(translatedResult.translatedText || translatedResult.politeDriverCard)}
                  className="p-2 rounded-xl bg-slate-950/80 hover:bg-slate-950 text-amber-300 hover:text-white transition-all shadow cursor-pointer"
                  title="Play audio pronunciation"
                >
                  <Volume2 className={`h-4 w-4 ${isSpeaking ? 'animate-bounce text-emerald-400' : ''}`} />
                </button>
                <button
                  onClick={() => setIsFullScreenFlashcard(true)}
                  className="p-2 rounded-xl bg-slate-950/80 hover:bg-slate-950 text-amber-300 hover:text-white transition-all shadow cursor-pointer"
                  title="Open giant full-screen flashcard mode"
                >
                  <Maximize2 className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Giant Local Script Typography */}
            <div className="my-3">
              <p className="text-xl sm:text-2xl font-black leading-snug tracking-tight text-slate-950 select-all">
                "{translatedResult.politeDriverCard || translatedResult.translatedText}"
              </p>
            </div>

            {/* Romanization / Pronunciation Guide */}
            {translatedResult.romanization && (
              <div className="mt-3 pt-2.5 border-t border-slate-950/20 text-xs text-slate-900 font-mono">
                <span className="font-bold uppercase text-[10px] text-slate-800">Phonetic Guide: </span>
                <span className="italic font-semibold">{translatedResult.romanization}</span>
              </div>
            )}

            {/* English Meaning Reference */}
            <div className="mt-2 text-[11px] text-slate-800 font-medium">
              <strong>English:</strong> "{translatedResult.originalText}"
            </div>
          </div>

          {/* AI Strategy & Action Recommendation */}
          <div className="bg-slate-950/80 rounded-xl border border-slate-800 p-4 space-y-2 text-xs">
            <div className="flex items-center gap-1.5 text-cyan-400 font-bold">
              <Shield className="h-4 w-4" />
              <span>De-escalation & Action Advice:</span>
            </div>
            <p className="text-slate-300 leading-relaxed">
              {translatedResult.contextExplanation}
            </p>
            <div className="pt-2 border-t border-slate-800/80 text-emerald-300 font-medium">
              💡 <strong>Action to take:</strong> {translatedResult.suggestedAction}
            </div>
          </div>
        </div>
      )}

      {/* FULLSCREEN FLASHCARD MODAL */}
      {isFullScreenFlashcard && translatedResult && (
        <div className="fixed inset-0 z-50 bg-amber-400 text-slate-950 flex flex-col justify-between p-6 sm:p-12 animate-in fade-in zoom-in-95">
          <div className="flex items-center justify-between">
            <span className="px-4 py-1.5 rounded-full bg-slate-950 text-amber-300 font-black text-sm uppercase tracking-wider">
              {city.flag} {city.localLanguage} • SafePass Driver Card
            </span>
            <div className="flex items-center gap-2">
              <button
                onClick={() => speakPhrase(translatedResult.translatedText || translatedResult.politeDriverCard)}
                className="px-4 py-2 rounded-2xl bg-slate-950 text-amber-300 font-bold text-sm flex items-center gap-2"
              >
                <Volume2 className="h-5 w-5" /> Speak
              </button>
              <button
                onClick={() => setIsFullScreenFlashcard(false)}
                className="p-2.5 rounded-2xl bg-slate-950 text-white font-bold"
              >
                <Minimize2 className="h-6 w-6" />
              </button>
            </div>
          </div>

          <div className="my-auto max-w-4xl mx-auto text-center space-y-6">
            <div className="text-3xl sm:text-5xl md:text-6xl font-black leading-tight tracking-tight">
              "{translatedResult.politeDriverCard || translatedResult.translatedText}"
            </div>
            {translatedResult.romanization && (
              <div className="text-lg sm:text-2xl font-mono italic text-slate-900">
                {translatedResult.romanization}
              </div>
            )}
          </div>

          <div className="flex items-center justify-between text-xs sm:text-sm font-bold text-slate-900 border-t-2 border-slate-950/20 pt-4">
            <span>Tap close (top right) or press ESC to return</span>
            <span>English: "{translatedResult.originalText}"</span>
          </div>
        </div>
      )}
    </div>
  );
};
