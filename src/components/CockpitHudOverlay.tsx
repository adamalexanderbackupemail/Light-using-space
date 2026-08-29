import React, { useState, useEffect } from 'react';
import { SpacePilot, TelemetryReadout } from '../types';
import { 
  Crosshair, 
  Compass, 
  Gauge, 
  Sun, 
  Radio, 
  X, 
  Eye, 
  Layers, 
  ShieldAlert, 
  Volume2, 
  Sparkles,
  ChevronDown,
  Atom
} from 'lucide-react';

interface CockpitHudOverlayProps {
  pilot: SpacePilot;
  currentTimestamp: number;
  telemetry: TelemetryReadout;
  onExitHud: () => void;
  onOpenPilotGallery: () => void;
  onOpenAiVision?: () => void;
  onOpenFrontier?: () => void;
}

type HudColorMode = 'cyan' | 'amber' | 'emerald';

export const CockpitHudOverlay: React.FC<CockpitHudOverlayProps> = ({
  pilot,
  currentTimestamp,
  telemetry,
  onExitHud,
  onOpenPilotGallery,
  onOpenAiVision,
  onOpenFrontier
}) => {
  const [hudColor, setHudColor] = useState<HudColorMode>('cyan');
  const [radioActive, setRadioActive] = useState<boolean>(false);

  const colors = {
    cyan: {
      primary: 'text-cyan-400',
      border: 'border-cyan-500/40',
      borderStrong: 'border-cyan-400',
      bg: 'bg-cyan-950/40',
      glow: 'shadow-[0_0_15px_rgba(0,242,254,0.3)]',
      fill: 'fill-cyan-400'
    },
    amber: {
      primary: 'text-amber-400',
      border: 'border-amber-500/40',
      borderStrong: 'border-amber-400',
      bg: 'bg-amber-950/40',
      glow: 'shadow-[0_0_15px_rgba(245,158,11,0.3)]',
      fill: 'fill-amber-400'
    },
    emerald: {
      primary: 'text-emerald-400',
      border: 'border-emerald-500/40',
      borderStrong: 'border-emerald-400',
      bg: 'bg-emerald-950/40',
      glow: 'shadow-[0_0_15px_rgba(16,185,129,0.3)]',
      fill: 'fill-emerald-400'
    }
  }[hudColor];

  const timeDiff = pilot.interceptTimeSeconds - currentTimestamp;
  const isAtIntercept = Math.abs(timeDiff) <= 180; // within 3 min

  return (
    <div className="absolute inset-0 pointer-events-none z-30 font-mono select-none flex flex-col justify-between p-3 sm:p-5 overflow-hidden">
      {/* Top Cockpit Frame & Navigation Heading Tape */}
      <div className="flex items-start justify-between gap-4 pointer-events-auto">
        {/* Vessel Badge & Callsign Info */}
        <div className={`p-2.5 sm:p-3 rounded bg-black/80 backdrop-blur-md border ${colors.border} ${colors.glow} flex items-center gap-3`}>
          <div className="text-xl sm:text-2xl leading-none">{pilot.vesselIcon}</div>
          <div>
            <div className="flex items-center gap-2">
              <span className={`text-xs sm:text-sm font-extrabold uppercase tracking-wider ${colors.primary}`}>
                {pilot.callsign}
              </span>
              <span className="text-[10px] bg-white/10 px-1.5 py-0.5 rounded text-slate-300">
                {pilot.flagEmoji} {pilot.countryCode}
              </span>
            </div>
            <div className="text-[11px] text-slate-300 font-bold truncate max-w-[200px] sm:max-w-[280px]">
              {pilot.vesselName}
            </div>
          </div>
        </div>

        {/* Center Heading Compass Tape */}
        <div className="hidden md:flex flex-col items-center">
          <div className={`px-4 py-1.5 rounded-t bg-black/80 backdrop-blur-md border ${colors.border} flex items-center gap-3 text-xs`}>
            <span className="text-slate-400">HDG</span>
            <span className={`text-sm font-bold ${colors.primary}`}>
              {String(Math.round(pilot.cockpitTelemetry.heading)).padStart(3, '0')}° MAG
            </span>
            <span className="text-slate-400">PITCH: {pilot.cockpitTelemetry.pitch > 0 ? `+${pilot.cockpitTelemetry.pitch}` : pilot.cockpitTelemetry.pitch}°</span>
          </div>

          {/* Graphical Heading Scale */}
          <div className={`w-64 h-4 bg-black/80 border-x border-b ${colors.border} flex items-center justify-between px-2 text-[9px] text-slate-400`}>
            <span>120</span>
            <span>130</span>
            <span className={`font-bold ${colors.primary}`}>▼ 140</span>
            <span>150</span>
            <span>160</span>
          </div>
        </div>

        {/* HUD Controls & Exit Button */}
        <div className={`p-2 rounded bg-black/80 backdrop-blur-md border ${colors.border} flex items-center gap-2`}>
          {/* Color Mode Switcher */}
          <div className="flex items-center gap-1 bg-black/60 p-1 rounded border border-white/10 text-[10px]">
            <button
              onClick={() => setHudColor('cyan')}
              className={`w-4 h-4 rounded-full bg-cyan-400 ${hudColor === 'cyan' ? 'ring-2 ring-white scale-110' : 'opacity-60'}`}
              title="Cyan Tactical HUD"
            />
            <button
              onClick={() => setHudColor('amber')}
              className={`w-4 h-4 rounded-full bg-amber-400 ${hudColor === 'amber' ? 'ring-2 ring-white scale-110' : 'opacity-60'}`}
              title="Amber Night HUD"
            />
            <button
              onClick={() => setHudColor('emerald')}
              className={`w-4 h-4 rounded-full bg-emerald-400 ${hudColor === 'emerald' ? 'ring-2 ring-white scale-110' : 'opacity-60'}`}
              title="Emerald NVG HUD"
            />
          </div>

          {onOpenAiVision && (
            <button
              onClick={onOpenAiVision}
              className="px-2.5 py-1 rounded bg-cyan-950/80 hover:bg-cyan-900/90 text-cyan-300 border border-cyan-500/40 text-xs font-bold uppercase tracking-wider transition-colors flex items-center gap-1.5 shadow-sm"
              title="Open AI Vision & Light Protocol Spectrometer"
            >
              <Eye className="w-3.5 h-3.5 text-cyan-400 animate-pulse" />
              <span className="hidden sm:inline">AI Vision</span>
            </button>
          )}

          {onOpenFrontier && (
            <button
              onClick={onOpenFrontier}
              className="px-2.5 py-1 rounded bg-indigo-950/80 hover:bg-indigo-900/90 text-indigo-300 border border-indigo-500/40 text-xs font-bold uppercase tracking-wider transition-colors flex items-center gap-1.5 shadow-sm"
              title="Open LIGHT-FRONTIER: Einstein Relativity Deflection & Polarimetry Deck"
            >
              <Atom className="w-3.5 h-3.5 text-indigo-400" />
              <span className="hidden sm:inline">Frontier</span>
            </button>
          )}

          <button
            onClick={onOpenPilotGallery}
            className="px-2.5 py-1 rounded bg-white/10 hover:bg-white/20 text-slate-200 text-xs font-bold uppercase tracking-wider transition-colors flex items-center gap-1.5"
            title="Open Space Pilot Gallery"
          >
            <span>Roster</span>
          </button>

          <button
            onClick={onExitHud}
            className="p-1 rounded bg-red-500/20 hover:bg-red-500/40 text-red-300 border border-red-500/40 transition-colors"
            title="Exit Cockpit HUD (Return to Globe View)"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Center Flight Symbology: Pitch Ladder & Solar Target Reticle */}
      <div className="relative flex-1 flex items-center justify-center my-2">
        {/* Artificial Horizon Pitch Ladder */}
        <div className="relative w-72 sm:w-96 h-48 flex flex-col items-center justify-center opacity-70">
          {/* Horizon Line */}
          <div className="w-full flex items-center justify-between">
            <div className={`w-28 sm:w-36 h-[1.5px] bg-current ${colors.primary}`} />
            <div className={`w-6 h-6 border-2 rounded-full flex items-center justify-center ${colors.borderStrong}`}>
              <div className={`w-1.5 h-1.5 rounded-full bg-current ${colors.primary}`} />
            </div>
            <div className={`w-28 sm:w-36 h-[1.5px] bg-current ${colors.primary}`} />
          </div>

          {/* +10 deg pitch line */}
          <div className={`absolute top-6 w-32 flex items-center justify-between text-[9px] ${colors.primary}`}>
            <span className="border-t border-l w-8 h-2">-- 10</span>
            <span className="border-t border-r w-8 h-2 text-right">10 --</span>
          </div>

          {/* -10 deg pitch line */}
          <div className={`absolute bottom-6 w-32 flex items-center justify-between text-[9px] ${colors.primary}`}>
            <span className="border-b border-l border-dashed w-8 h-2">-- -10</span>
            <span className="border-b border-r border-dashed w-8 h-2 text-right">-10 --</span>
          </div>
        </div>

        {/* Solar Tracking Reticle */}
        <div className={`absolute top-1/4 right-8 sm:right-24 p-3 rounded bg-black/75 border ${colors.border} ${colors.glow} flex flex-col items-center pointer-events-auto`}>
          <div className="flex items-center gap-2 mb-1.5">
            <Sun className={`w-4 h-4 animate-spin text-amber-400`} style={{ animationDuration: '12s' }} />
            <span className="text-xs font-bold text-white uppercase tracking-wider">SOLAR TARGET LOCK</span>
          </div>

          <div className="w-20 h-20 rounded-full border border-dashed border-amber-400/80 flex items-center justify-center relative mb-2">
            <Crosshair className={`w-10 h-10 ${colors.primary} animate-pulse`} />
            <span className="absolute bottom-1 text-[9px] font-bold text-amber-300">
              {telemetry.sunAltitudeDegrees}° ALT
            </span>
          </div>

          <div className="text-[11px] text-center space-y-0.5">
            <div className={`font-bold ${telemetry.obscurationPercentage >= 99.9 ? 'text-amber-400' : 'text-cyan-300'}`}>
              {telemetry.obscurationPercentage}% OBSCURATION
            </div>
            <div className="text-[10px] text-slate-400">
              {telemetry.currentPhase}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Cockpit Instrument Readout Bar */}
      <div className="flex items-end justify-between gap-4 pointer-events-auto">
        {/* Left Tape: Velocity / Mach / Airspeed */}
        <div className={`p-3 rounded bg-black/80 backdrop-blur-md border ${colors.border} ${colors.glow} space-y-1 min-w-[140px] sm:min-w-[180px]`}>
          <div className="text-[10px] text-slate-400 uppercase tracking-wider flex items-center justify-between">
            <span>VELOCITY</span>
            <Gauge className="w-3 h-3 text-amber-400" />
          </div>
          <div className={`text-base sm:text-lg font-black ${colors.primary}`}>
            {pilot.speedDisplay}
          </div>
          <div className="flex items-center justify-between text-[10px] text-slate-300 pt-1 border-t border-white/10">
            <span>MACH {pilot.machNumber.toFixed(2)}</span>
            <span>G: {pilot.cockpitTelemetry.gForce}G</span>
          </div>
        </div>

        {/* Center Intercept Countdown Status */}
        <div className={`p-3 rounded bg-black/85 backdrop-blur-md border ${colors.borderStrong} ${colors.glow} flex flex-col items-center max-w-sm text-center`}>
          <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1 flex items-center gap-1.5">
            <Sparkles className="w-3 h-3 text-amber-400" />
            <span>INTERCEPT VECTOR STATUS</span>
          </div>

          <div className={`text-xs sm:text-sm font-bold ${isAtIntercept ? 'text-emerald-400 animate-pulse' : 'text-white'}`}>
            {isAtIntercept
              ? '🎯 PRIME TOTALITY INTERCEPT WINDOW ACTIVE'
              : timeDiff > 0
              ? `T-MINUS ${Math.floor(timeDiff / 60)}m ${timeDiff % 60}s TO INTERCEPT`
              : `INTERCEPT COMPLETED (+${Math.floor(Math.abs(timeDiff) / 60)}m)`}
          </div>

          <div className="text-[10px] text-cyan-300/90 mt-1 truncate max-w-[280px]">
            Target: {pilot.interceptCoordinates.lat.toFixed(2)}°N, {Math.abs(pilot.interceptCoordinates.lon).toFixed(2)}°W • {pilot.interceptTotalityDuration}
          </div>
        </div>

        {/* Right Tape: Altitude / Flight Level */}
        <div className={`p-3 rounded bg-black/80 backdrop-blur-md border ${colors.border} ${colors.glow} space-y-1 min-w-[140px] sm:min-w-[180px] text-right`}>
          <div className="text-[10px] text-slate-400 uppercase tracking-wider flex items-center justify-between">
            <Compass className="w-3 h-3 text-cyan-400" />
            <span>ALTITUDE</span>
          </div>
          <div className={`text-base sm:text-lg font-black text-amber-400`}>
            {pilot.altitudeDisplay}
          </div>
          <div className="flex items-center justify-between text-[10px] text-slate-300 pt-1 border-t border-white/10">
            <span>CABIN: {pilot.cockpitTelemetry.o2CabinPsi} PSI</span>
            <span>FL {Math.round(pilot.flightAltitudeKm * 32.8)}</span>
          </div>
        </div>
      </div>
    </div>
  );
};
