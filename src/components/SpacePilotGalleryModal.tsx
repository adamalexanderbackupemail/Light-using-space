import React, { useState, useEffect } from 'react';
import { SpacePilot, PilotCapture } from '../types';
import { SPACE_PILOTS } from '../data/spacePilotsData';
import { 
  X, 
  Rocket, 
  Plane, 
  Compass, 
  Clock, 
  Gauge, 
  Volume2, 
  VolumeX, 
  Camera, 
  Radio, 
  Crosshair, 
  ExternalLink,
  ChevronRight,
  Shield,
  Layers,
  Sparkles,
  Maximize2
} from 'lucide-react';

interface SpacePilotGalleryModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectPilotIntercept: (pilot: SpacePilot, enableCockpitHud?: boolean) => void;
  activePilotId?: string | null;
}

type FilterCategory = 'all' | 'orbital' | 'supersonic' | 'stratospheric' | 'arctic';

export const SpacePilotGalleryModal: React.FC<SpacePilotGalleryModalProps> = ({
  isOpen,
  onClose,
  onSelectPilotIntercept,
  activePilotId
}) => {
  const [selectedCategory, setSelectedCategory] = useState<FilterCategory>('all');
  const [selectedPilot, setSelectedPilot] = useState<SpacePilot>(() => {
    if (activePilotId) {
      const found = SPACE_PILOTS.find((p) => p.id === activePilotId);
      if (found) return found;
    }
    return SPACE_PILOTS[0];
  });

  const [activePhoto, setActivePhoto] = useState<PilotCapture | null>(null);
  const [isPlayingAudio, setIsPlayingAudio] = useState<boolean>(false);
  const [audioTranscript, setAudioTranscript] = useState<string | null>(null);

  // Sync selected pilot if activePilotId changes
  useEffect(() => {
    if (activePilotId) {
      const found = SPACE_PILOTS.find((p) => p.id === activePilotId);
      if (found) setSelectedPilot(found);
    }
  }, [activePilotId]);

  // Handle escape key
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (activePhoto) {
          setActivePhoto(null);
        } else {
          onClose();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, activePhoto, onClose]);

  // Filtered pilots list
  const filteredPilots = SPACE_PILOTS.filter((pilot) => {
    if (selectedCategory === 'all') return true;
    return pilot.category === selectedCategory;
  });

  // Simulated Web Audio API radio chatter beeps and synthesis
  const handlePlayRadioChatter = (pilot: SpacePilot) => {
    setIsPlayingAudio(true);
    setAudioTranscript(pilot.audioChatterText || pilot.flightLogEntry);

    try {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      if (AudioContextClass) {
        const ctx = new AudioContextClass();
        
        // Aviation radio squelch burst (white noise burst)
        const bufferSize = ctx.sampleRate * 0.08;
        const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
        const output = noiseBuffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
          output[i] = (Math.random() * 2 - 1) * 0.15;
        }
        const whiteNoise = ctx.createBufferSource();
        whiteNoise.buffer = noiseBuffer;

        const filter = ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.value = 1800;
        filter.Q.value = 3.0;

        whiteNoise.connect(filter);
        filter.connect(ctx.destination);
        whiteNoise.start();

        // Roger beep tone
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(1050, ctx.currentTime + 0.1);
        osc.frequency.setValueAtTime(1450, ctx.currentTime + 0.18);
        gain.gain.setValueAtTime(0.08, ctx.currentTime + 0.1);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.35);

        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(ctx.currentTime + 0.1);
        osc.stop(ctx.currentTime + 0.36);
      }
    } catch (err) {
      // audio synthesis fallback
    }

    setTimeout(() => {
      setIsPlayingAudio(false);
    }, 6000);
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 md:p-6 bg-black/85 backdrop-blur-md animate-in fade-in duration-200 font-sans select-none"
      onClick={onClose}
    >
      <div
        className="bg-[#05070d] border border-cyan-500/30 rounded-lg shadow-[0_0_50px_rgba(0,242,254,0.15)] w-full max-w-6xl max-h-[92vh] flex flex-col text-slate-200 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Top Header */}
        <div className="flex items-center justify-between px-4 py-3 sm:px-6 sm:py-3.5 border-b border-white/15 bg-black/80 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-sm bg-cyan-950/80 border border-cyan-400/50 flex items-center justify-center text-cyan-300 shadow-[0_0_12px_rgba(0,242,254,0.3)]">
              <Rocket className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-sm sm:text-base font-mono font-bold tracking-wider text-white uppercase flex items-center gap-2">
                  <span>SPACE PILOT & INTERCEPT GALLERY</span>
                  <span className="text-[10px] bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 px-2 py-0.5 rounded font-mono font-bold">
                    AUGUST 12, 2026
                  </span>
                </h2>
              </div>
              <p className="text-[11px] text-slate-400 font-mono hidden sm:block">
                Orbital spaceflights, supersonic chase jets & stratospheric research aircraft intercepting the Moon’s shadow
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={onClose}
              className="p-1.5 rounded text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
              title="Close (Esc)"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Category Filters Bar */}
        <div className="px-4 py-2 sm:px-6 sm:py-2.5 bg-black/60 border-b border-white/10 flex items-center gap-1.5 sm:gap-2 overflow-x-auto no-scrollbar font-mono text-xs shrink-0">
          <span className="text-slate-400 uppercase tracking-widest text-[10px] mr-1 hidden md:inline">
            FLEET:
          </span>
          <button
            onClick={() => setSelectedCategory('all')}
            className={`px-3 py-1 rounded transition-all whitespace-nowrap uppercase tracking-wider font-bold text-[11px] ${
              selectedCategory === 'all'
                ? 'bg-cyan-500/25 text-cyan-300 border border-cyan-500/60 shadow-[0_0_10px_rgba(0,242,254,0.2)]'
                : 'text-slate-400 hover:text-white hover:bg-white/5 border border-transparent'
            }`}
          >
            All Vessels ({SPACE_PILOTS.length})
          </button>
          <button
            onClick={() => setSelectedCategory('orbital')}
            className={`px-3 py-1 rounded transition-all whitespace-nowrap uppercase tracking-wider font-bold text-[11px] flex items-center gap-1.5 ${
              selectedCategory === 'orbital'
                ? 'bg-purple-500/25 text-purple-300 border border-purple-500/60 shadow-[0_0_10px_rgba(168,85,247,0.2)]'
                : 'text-slate-400 hover:text-white hover:bg-white/5 border border-transparent'
            }`}
          >
            <span>🛰️</span>
            <span>Orbital LEO (2)</span>
          </button>
          <button
            onClick={() => setSelectedCategory('supersonic')}
            className={`px-3 py-1 rounded transition-all whitespace-nowrap uppercase tracking-wider font-bold text-[11px] flex items-center gap-1.5 ${
              selectedCategory === 'supersonic'
                ? 'bg-amber-500/25 text-amber-300 border border-amber-500/60 shadow-[0_0_10px_rgba(245,158,11,0.2)]'
                : 'text-slate-400 hover:text-white hover:bg-white/5 border border-transparent'
            }`}
          >
            <span>⚡</span>
            <span>Supersonic Jets (2)</span>
          </button>
          <button
            onClick={() => setSelectedCategory('stratospheric')}
            className={`px-3 py-1 rounded transition-all whitespace-nowrap uppercase tracking-wider font-bold text-[11px] flex items-center gap-1.5 ${
              selectedCategory === 'stratospheric'
                ? 'bg-emerald-500/25 text-emerald-300 border border-emerald-500/60 shadow-[0_0_10px_rgba(16,185,129,0.2)]'
                : 'text-slate-400 hover:text-white hover:bg-white/5 border border-transparent'
            }`}
          >
            <span>✈️</span>
            <span>Stratospheric (2)</span>
          </button>
          <button
            onClick={() => setSelectedCategory('arctic')}
            className={`px-3 py-1 rounded transition-all whitespace-nowrap uppercase tracking-wider font-bold text-[11px] flex items-center gap-1.5 ${
              selectedCategory === 'arctic'
                ? 'bg-sky-500/25 text-sky-300 border border-sky-500/60 shadow-[0_0_10px_rgba(56,189,248,0.2)]'
                : 'text-slate-400 hover:text-white hover:bg-white/5 border border-transparent'
            }`}
          >
            <span>❄️</span>
            <span>Arctic Wing (1)</span>
          </button>
        </div>

        {/* Main Content Area: Master (Roster) - Detail (Pilot Profile & Vessels) */}
        <div className="flex-1 flex flex-col md:flex-row overflow-hidden">
          {/* Left Roster Column (List of Pilots) */}
          <div className="w-full md:w-80 lg:w-96 border-b md:border-b-0 md:border-r border-white/10 bg-black/40 overflow-y-auto no-scrollbar p-3 space-y-2 shrink-0">
            <div className="text-[11px] font-mono text-slate-400 uppercase tracking-wider px-2 py-1 flex items-center justify-between">
              <span>SELECT PILOT PROFILE</span>
              <span className="text-cyan-400 font-bold">{filteredPilots.length} ACTIVE</span>
            </div>

            {filteredPilots.map((pilot) => {
              const isSelected = selectedPilot.id === pilot.id;
              const isCurrentlyBoarded = activePilotId === pilot.id;

              return (
                <div
                  key={pilot.id}
                  onClick={() => setSelectedPilot(pilot)}
                  className={`p-3 rounded-lg border transition-all cursor-pointer font-sans ${
                    isSelected
                      ? 'bg-gradient-to-r from-cyan-950/70 to-slate-900/90 border-cyan-500/60 shadow-[0_0_15px_rgba(0,242,254,0.15)] text-white'
                      : 'bg-black/40 hover:bg-white/5 border-white/10 text-slate-300 hover:border-white/20'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2 mb-1.5">
                    <div className="flex items-center gap-2">
                      <span className="text-lg leading-none">{pilot.flagEmoji}</span>
                      <div>
                        <div className="text-xs font-mono font-bold tracking-wider text-cyan-300 flex items-center gap-1.5">
                          <span>{pilot.callsign}</span>
                          {isCurrentlyBoarded && (
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                          )}
                        </div>
                        <h3 className="text-sm font-bold text-white leading-tight">{pilot.name}</h3>
                      </div>
                    </div>

                    <span className="px-1.5 py-0.5 rounded bg-white/10 text-[10px] font-mono font-semibold uppercase tracking-wider text-slate-300">
                      {pilot.vesselIcon} {pilot.category}
                    </span>
                  </div>

                  <div className="text-xs text-slate-400 font-mono truncate mb-2">
                    {pilot.vesselName}
                  </div>

                  <div className="flex items-center justify-between text-[11px] font-mono border-t border-white/10 pt-2 text-slate-400">
                    <span className="text-amber-300 font-semibold">{pilot.altitudeDisplay.split(' ')[0]} {pilot.altitudeDisplay.split(' ')[1]}</span>
                    <span className="text-slate-300 font-bold">{pilot.speedDisplay.split(' ')[0]}</span>
                    <span className="text-cyan-400">{pilot.interceptTotalityDuration.split(' ')[0]}</span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Right Detail Pane: Full Pilot & Vessel Dossier */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-7 space-y-6 bg-gradient-to-b from-[#060912] to-[#04060a]">
            {/* Header Hero Area */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-white/15">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
                  <span className="px-2.5 py-1 rounded bg-cyan-950/80 border border-cyan-500/50 text-cyan-300 font-bold uppercase tracking-wider shadow-sm flex items-center gap-1">
                    <Radio className="w-3 h-3 text-cyan-400 animate-pulse" />
                    <span>CALLSIGN: {selectedPilot.callsign}</span>
                  </span>
                  <span className="text-slate-400">{selectedPilot.agency}</span>
                  <span className="text-slate-500">•</span>
                  <span className="text-slate-300">{selectedPilot.country} {selectedPilot.flagEmoji}</span>
                </div>

                <h1 className="text-xl sm:text-2xl lg:text-3xl font-extrabold text-white tracking-tight">
                  {selectedPilot.name}
                </h1>
                <p className="text-xs sm:text-sm text-cyan-300/90 font-mono font-medium">
                  {selectedPilot.role} — <span className="text-white">{selectedPilot.vesselName}</span>
                </p>
              </div>

              {/* Action Buttons: Board Vessel & Cockpit HUD */}
              <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                <button
                  onClick={() => {
                    handlePlayRadioChatter(selectedPilot);
                  }}
                  className="px-3 py-2 rounded bg-white/10 hover:bg-white/15 text-slate-200 hover:text-white border border-white/20 transition-all font-mono text-xs font-bold uppercase tracking-wider flex items-center gap-2"
                  title="Play Simulated Radio Comms"
                >
                  <Volume2 className={`w-4 h-4 ${isPlayingAudio ? 'text-amber-400 animate-bounce' : 'text-slate-400'}`} />
                  <span>Radio Log</span>
                </button>

                <button
                  onClick={() => {
                    onSelectPilotIntercept(selectedPilot, true);
                    onClose();
                  }}
                  className="px-4 py-2 sm:px-5 sm:py-2.5 rounded bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-black font-extrabold font-mono text-xs sm:text-sm tracking-wider uppercase transition-all shadow-[0_0_20px_rgba(0,242,254,0.4)] flex items-center gap-2 hover:scale-105 active:scale-95"
                  title="Intercept Shadow & Launch Cockpit HUD"
                >
                  <Crosshair className="w-4 h-4" />
                  <span>Board Vessel & Cockpit HUD</span>
                </button>
              </div>
            </div>

            {/* Audio Transcript Banner if active */}
            {isPlayingAudio && audioTranscript && (
              <div className="p-3 bg-amber-950/40 border border-amber-500/50 rounded flex items-start gap-3 text-xs font-mono text-amber-200 animate-pulse">
                <Radio className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <div>
                  <div className="font-bold text-amber-400 uppercase tracking-wider text-[10px] mb-0.5">
                    TRANSMITTING LIVE FLIGHT COMMS [{selectedPilot.callsign}]:
                  </div>
                  <div>{audioTranscript}</div>
                </div>
              </div>
            )}

            {/* Vessel Flight Telemetry Grid */}
            <div>
              <div className="text-xs font-mono font-bold text-slate-400 uppercase tracking-wider mb-3 flex items-center gap-2">
                <Gauge className="w-3.5 h-3.5 text-cyan-400" />
                <span>INTERCEPT TELEMETRY & FLIGHT PROFILE</span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 font-mono">
                <div className="p-3 bg-black/60 border border-white/10 rounded">
                  <div className="text-[10px] text-slate-400 uppercase tracking-wider">Flight Altitude</div>
                  <div className="text-sm sm:text-base font-bold text-white mt-1">{selectedPilot.altitudeDisplay}</div>
                </div>

                <div className="p-3 bg-black/60 border border-white/10 rounded">
                  <div className="text-[10px] text-slate-400 uppercase tracking-wider">Speed / Mach</div>
                  <div className="text-sm sm:text-base font-bold text-amber-400 mt-1">{selectedPilot.speedDisplay}</div>
                </div>

                <div className="p-3 bg-black/60 border border-white/10 rounded">
                  <div className="text-[10px] text-slate-400 uppercase tracking-wider">Totality In View</div>
                  <div className="text-sm sm:text-base font-bold text-cyan-400 mt-1">{selectedPilot.interceptTotalityDuration}</div>
                </div>

                <div className="p-3 bg-black/60 border border-white/10 rounded">
                  <div className="text-[10px] text-slate-400 uppercase tracking-wider">Target UTC</div>
                  <div className="text-sm sm:text-base font-bold text-emerald-400 mt-1">{selectedPilot.interceptTimeUTC}</div>
                </div>
              </div>
            </div>

            {/* Mission Briefing & Pilot Bio */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 text-xs sm:text-sm">
              <div className="p-4 bg-black/50 border border-white/10 rounded space-y-2">
                <div className="font-mono font-bold text-cyan-400 uppercase tracking-wider text-xs flex items-center gap-2">
                  <Shield className="w-3.5 h-3.5" />
                  <span>MISSION BRIEFING & OBJECTIVE</span>
                </div>
                <p className="text-slate-300 leading-relaxed">{selectedPilot.missionBriefing}</p>
              </div>

              <div className="p-4 bg-black/50 border border-white/10 rounded space-y-2">
                <div className="font-mono font-bold text-amber-400 uppercase tracking-wider text-xs flex items-center gap-2">
                  <Compass className="w-3.5 h-3.5" />
                  <span>PILOT PROFILE & FLIGHT BACKGROUND</span>
                </div>
                <p className="text-slate-300 leading-relaxed">{selectedPilot.pilotBio}</p>
              </div>
            </div>

            {/* Scientific Instruments Payload */}
            <div className="p-4 bg-black/50 border border-white/10 rounded">
              <div className="font-mono font-bold text-slate-300 uppercase tracking-wider text-xs mb-3 flex items-center gap-2">
                <Layers className="w-3.5 h-3.5 text-cyan-400" />
                <span>ONBOARD SCIENTIFIC INSTRUMENTATION & SENSORS</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs font-mono">
                {selectedPilot.keyInstruments.map((instrument, idx) => (
                  <div key={idx} className="flex items-center gap-2 p-2 rounded bg-white/5 border border-white/10 text-slate-200">
                    <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 shrink-0" />
                    <span className="truncate">{instrument}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Pilot Flight Log Transcript */}
            <div className="p-4 bg-gradient-to-r from-cyan-950/30 to-blue-950/20 border border-cyan-800/40 rounded">
              <div className="font-mono text-[11px] font-bold text-cyan-400 uppercase tracking-widest mb-1.5 flex items-center gap-2">
                <Sparkles className="w-3.5 h-3.5" />
                <span>PILOT LOGBOOK TRANSCRIPT</span>
              </div>
              <p className="text-slate-200 italic leading-relaxed text-xs sm:text-sm font-sans">
                {selectedPilot.flightLogEntry}
              </p>
            </div>

            {/* Photo & High-Altitude Captures Gallery */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <div className="font-mono font-bold text-slate-300 uppercase tracking-wider text-xs flex items-center gap-2">
                  <Camera className="w-3.5 h-3.5 text-amber-400" />
                  <span>MISSION CAPTURES & STRATOSPHERIC PHOTOGRAPHY</span>
                </div>
                <span className="text-[11px] font-mono text-slate-400">
                  {selectedPilot.galleryCaptures.length} CAPTURES
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {selectedPilot.galleryCaptures.map((capture) => (
                  <div
                    key={capture.id}
                    onClick={() => setActivePhoto(capture)}
                    className="group relative p-3 bg-black/70 border border-white/15 hover:border-cyan-400/60 rounded-lg transition-all cursor-pointer overflow-hidden shadow-lg flex flex-col justify-between"
                  >
                    {/* Visual Card simulation */}
                    <div className="relative h-32 w-full rounded bg-gradient-to-b from-[#0d1527] to-[#050811] border border-white/10 overflow-hidden mb-2.5 flex items-center justify-center">
                      {/* Generative Visual Art for capture preview */}
                      {capture.visualType === 'stratosphere_corona' && (
                        <div className="relative flex items-center justify-center">
                          <div className="w-16 h-16 rounded-full bg-black border border-white/40 shadow-[0_0_20px_#fff]" />
                          <div className="absolute w-28 h-28 rounded-full bg-[radial-gradient(circle,rgba(255,255,255,0.4)_0%,rgba(245,158,11,0.15)_50%,transparent_70%)] animate-pulse" />
                          <span className="absolute text-[10px] font-mono font-bold text-amber-300 bottom-1">CORONA STREAMERS</span>
                        </div>
                      )}

                      {capture.visualType === 'orbital_shadow' && (
                        <div className="relative w-full h-full flex items-center justify-center overflow-hidden">
                          {/* Earth curvature */}
                          <div className="absolute -bottom-16 w-56 h-36 rounded-[50%] bg-[#0e2b4c] border-t-2 border-cyan-400/80 shadow-[0_0_15px_#38bdf8]" />
                          {/* Moon shadow ellipse */}
                          <div className="absolute w-12 h-6 rounded-[50%] bg-black/90 shadow-[0_0_12px_rgba(245,158,11,0.5)] border border-amber-400/40" />
                          <span className="absolute text-[10px] font-mono font-bold text-cyan-300 top-2">UMBRAL SPOT</span>
                        </div>
                      )}

                      {capture.visualType === 'cockpit_hud' && (
                        <div className="relative w-full h-full flex flex-col items-center justify-center p-2 font-mono text-[9px] text-cyan-400 border border-cyan-500/20">
                          <div className="w-16 h-[1px] bg-cyan-400/60 mb-1" />
                          <div className="flex justify-between w-24 text-[8px] text-slate-400">
                            <span>M 1.82</span>
                            <span>FL480</span>
                          </div>
                          <div className="w-8 h-8 rounded-full border border-dashed border-cyan-400/60 flex items-center justify-center my-1">
                            <span className="text-[7px]">☀️</span>
                          </div>
                          <div className="w-16 h-[1px] bg-cyan-400/60 mt-1" />
                        </div>
                      )}

                      {capture.visualType === 'diamond_ring' && (
                        <div className="relative flex items-center justify-center">
                          <div className="w-14 h-14 rounded-full bg-black border border-white/50" />
                          <div className="absolute top-1 left-2 w-3.5 h-3.5 rounded-full bg-white shadow-[0_0_20px_#fff,0_0_35px_#fbbf24]" />
                          <div className="absolute w-16 h-[1px] bg-white top-2 left-0" />
                          <span className="absolute text-[10px] font-mono font-bold text-yellow-300 bottom-1">DIAMOND RING</span>
                        </div>
                      )}

                      {capture.visualType === 'curved_earth_shadow' && (
                        <div className="relative w-full h-full flex items-center justify-center overflow-hidden">
                          <div className="absolute -bottom-10 w-60 h-32 rounded-[50%] bg-[#08182b] border-t border-sky-300" />
                          <div className="absolute w-14 h-7 rounded-[50%] bg-black shadow-[0_0_15px_#f59e0b]" />
                          <span className="absolute text-[10px] font-mono font-bold text-sky-300 top-2">EARTH LIMB</span>
                        </div>
                      )}

                      <div className="absolute top-1.5 right-1.5 p-1 rounded bg-black/70 text-slate-300 group-hover:text-cyan-300 transition-colors">
                        <Maximize2 className="w-3 h-3" />
                      </div>
                    </div>

                    <div>
                      <h4 className="text-xs font-bold text-white group-hover:text-cyan-300 transition-colors line-clamp-1">
                        {capture.title}
                      </h4>
                      <p className="text-[11px] text-slate-400 line-clamp-2 mt-1 leading-snug">
                        {capture.description}
                      </p>

                      <div className="mt-2.5 pt-2 border-t border-white/10 flex items-center justify-between text-[10px] font-mono text-slate-400">
                        <span className="text-amber-400 font-semibold">{capture.altitude}</span>
                        <span>{capture.focalLength}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Lightbox / High-Resolution Photo Detail View */}
      {activePhoto && (
        <div
          className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-black/95 backdrop-blur-xl animate-in fade-in"
          onClick={() => setActivePhoto(null)}
        >
          <div
            className="bg-[#05070d] border border-cyan-500/50 rounded-lg p-5 max-w-2xl w-full text-slate-200 shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-white/15 pb-3">
              <div>
                <span className="text-[10px] font-mono font-bold text-cyan-400 uppercase tracking-widest">
                  HIGH-ALTITUDE MISSION CAPTURE
                </span>
                <h3 className="text-lg font-bold text-white">{activePhoto.title}</h3>
              </div>
              <button
                onClick={() => setActivePhoto(null)}
                className="p-1 rounded text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Simulation Canvas Feature View */}
            <div className="h-64 sm:h-72 w-full rounded bg-gradient-to-b from-[#060b18] via-[#0b172d] to-[#03060c] border border-white/15 relative flex items-center justify-center overflow-hidden">
              <div className="absolute inset-0 bg-[radial-gradient(#fff_1px,transparent_1px)] [background-size:20px_20px] opacity-10" />
              
              {activePhoto.visualType === 'stratosphere_corona' && (
                <div className="relative flex items-center justify-center">
                  <div className="w-24 h-24 rounded-full bg-black border-2 border-white shadow-[0_0_40px_#fff]" />
                  <div className="absolute w-48 h-48 rounded-full bg-[radial-gradient(circle,rgba(255,255,255,0.6)_0%,rgba(245,158,11,0.25)_50%,transparent_75%)] animate-pulse" />
                  <div className="absolute -top-4 -right-4 text-xs font-mono text-amber-300 font-bold bg-black/80 px-2 py-0.5 rounded border border-amber-500/40">
                    H-ALPHA EMISSION
                  </div>
                </div>
              )}

              {activePhoto.visualType === 'orbital_shadow' && (
                <div className="relative w-full h-full flex items-center justify-center">
                  <div className="absolute -bottom-28 w-96 h-56 rounded-[50%] bg-[#0f2e52] border-t-2 border-cyan-300 shadow-[0_0_30px_#38bdf8]" />
                  <div className="absolute w-24 h-12 rounded-[50%] bg-black/95 shadow-[0_0_20px_rgba(245,158,11,0.8)] border border-amber-400" />
                </div>
              )}

              {activePhoto.visualType === 'cockpit_hud' && (
                <div className="relative w-full h-full flex flex-col items-center justify-center font-mono text-cyan-300">
                  <div className="w-32 h-[1px] bg-cyan-400 mb-2" />
                  <div className="text-sm font-bold text-white">HUD TRACKING LOCK • SOLAR VECTOR</div>
                  <div className="text-xs text-amber-400 mt-1">{selectedPilot.speedDisplay} • {selectedPilot.altitudeDisplay}</div>
                  <div className="w-32 h-[1px] bg-cyan-400 mt-2" />
                </div>
              )}

              {activePhoto.visualType === 'diamond_ring' && (
                <div className="relative flex items-center justify-center">
                  <div className="w-24 h-24 rounded-full bg-black border border-white/60" />
                  <div className="absolute top-1 left-2 w-6 h-6 rounded-full bg-white shadow-[0_0_30px_#fff,0_0_60px_#fbbf24]" />
                  <div className="absolute w-36 h-[2px] bg-gradient-to-r from-transparent via-white to-transparent" />
                </div>
              )}

              {activePhoto.visualType === 'curved_earth_shadow' && (
                <div className="relative w-full h-full flex items-center justify-center">
                  <div className="absolute -bottom-20 w-96 h-48 rounded-[50%] bg-[#08182b] border-t-2 border-sky-300" />
                  <div className="absolute w-20 h-10 rounded-[50%] bg-black shadow-[0_0_20px_#f59e0b]" />
                </div>
              )}

              <div className="absolute bottom-2 left-2 text-[10px] font-mono text-slate-300 bg-black/80 px-2.5 py-1 rounded border border-white/20">
                {activePhoto.subtitle}
              </div>
            </div>

            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              {activePhoto.description}
            </p>

            <div className="grid grid-cols-3 gap-2 font-mono text-xs border-t border-white/10 pt-3 text-slate-400">
              <div>
                <span className="text-[10px] text-slate-500 uppercase block">Altitude</span>
                <span className="text-amber-400 font-bold">{activePhoto.altitude}</span>
              </div>
              <div>
                <span className="text-[10px] text-slate-500 uppercase block">Optics</span>
                <span className="text-white font-bold">{activePhoto.focalLength}</span>
              </div>
              <div>
                <span className="text-[10px] text-slate-500 uppercase block">Sensitivity</span>
                <span className="text-cyan-400 font-bold">{activePhoto.iso}</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
