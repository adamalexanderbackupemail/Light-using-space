import React, { useState, useEffect } from 'react';
import { RotateCcw, Maximize2, Minimize2, Info, Rocket, Eye, Atom } from 'lucide-react';

interface HeaderClocksProps {
  currentTimestamp: number;
  onResetCamera?: () => void;
  onOpenInfo?: () => void;
  onOpenPilotsGallery?: () => void;
  onOpenAiVision?: () => void;
  onOpenFrontier?: () => void;
  activePilotCallsign?: string | null;
  obscurationPercentage?: number;
}

interface TimeComponent {
  timeStr: string;
  ampm: string;
}

function getTimeComponentsForOffset(utcSeconds: number, offsetHours: number): TimeComponent {
  const localSeconds = ((utcSeconds + offsetHours * 3600) % 86400 + 86400) % 86400;
  const h24 = Math.floor(localSeconds / 3600) % 24;
  const mins = Math.floor((localSeconds % 3600) / 60);

  const ampm = h24 >= 12 ? 'PM' : 'AM';
  const h12 = h24 % 12 || 12;

  return {
    timeStr: `${h12}:${String(mins).padStart(2, '0')}`,
    ampm,
  };
}

export const HeaderClocks: React.FC<HeaderClocksProps> = ({
  currentTimestamp,
  onResetCamera,
  onOpenInfo,
  onOpenPilotsGallery,
  onOpenAiVision,
  onOpenFrontier,
  activePilotCallsign,
  obscurationPercentage = 0,
}) => {
  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
    };
  }, []);

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
    } else {
      document.exitFullscreen().catch(() => {});
    }
  };

  // Greenland (East Greenland / Totality Path on Aug 12 is GMT-1 / UTC-1)
  const greenlandTime = getTimeComponentsForOffset(currentTimestamp, -1);
  // Iceland (GMT / UTC+0)
  const icelandTime = getTimeComponentsForOffset(currentTimestamp, 0);
  // Spain (CEST / UTC+2)
  const spainTime = getTimeComponentsForOffset(currentTimestamp, 2);

  const isTotality = obscurationPercentage >= 99.85;

  return (
    <header className="w-full bg-black border-b border-white/15 px-2 py-2 sm:px-4 sm:py-2.5 flex items-center justify-between z-30 text-white font-sans select-none shrink-0 shadow-2xl relative">
      {/* Left Area: Space Pilot Gallery Button, AI Vision & Light Frontier */}
      <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
        {onOpenPilotsGallery && (
          <button
            onClick={onOpenPilotsGallery}
            className={`flex items-center gap-1.5 px-2 py-1 sm:px-3 sm:py-1.5 rounded-sm transition-all text-[10px] sm:text-xs uppercase tracking-wider font-bold font-mono border ${
              activePilotCallsign
                ? 'bg-gradient-to-r from-cyan-950/90 to-blue-900/90 text-cyan-300 border-cyan-400 shadow-[0_0_15px_rgba(0,242,254,0.3)] animate-pulse'
                : 'bg-white/10 hover:bg-white/20 text-white border-cyan-500/50 hover:border-cyan-400 shadow-sm'
            }`}
            title="Open Space Pilot & Intercept Chase Gallery"
          >
            <Rocket className="w-3.5 h-3.5 text-cyan-400" />
            <span className="hidden sm:inline">
              {activePilotCallsign ? `Pilot: ${activePilotCallsign}` : 'Space Pilots'}
            </span>
            <span className="px-1.5 py-0.2 rounded-full bg-cyan-500/20 text-cyan-300 text-[9px] font-extrabold hidden md:inline">
              7
            </span>
          </button>
        )}

        {onOpenAiVision && (
          <button
            onClick={onOpenAiVision}
            className={`flex items-center gap-1.5 px-2 py-1 sm:px-2.5 sm:py-1.5 rounded-sm transition-all text-[10px] sm:text-xs uppercase tracking-wider font-bold font-mono border ${
              isTotality
                ? 'bg-purple-950/90 text-purple-200 border-purple-400 shadow-[0_0_15px_rgba(168,85,247,0.4)] animate-pulse'
                : 'bg-cyan-950/60 hover:bg-cyan-900/70 text-cyan-300 border-cyan-500/40 hover:border-cyan-400'
            }`}
            title="Open AI Vision: Light Protocol Suite (Stage 1 & Stage 2 Optical Telemetry)"
          >
            <Eye className="w-3.5 h-3.5 text-cyan-400 animate-pulse" />
            <span className="hidden md:inline">AI Vision</span>
            <span className="px-1 py-0.2 rounded bg-cyan-500/20 text-cyan-200 text-[9px] font-extrabold">
              {isTotality ? 'CORONA' : 'OPTICAL'}
            </span>
          </button>
        )}

        {onOpenFrontier && (
          <button
            onClick={onOpenFrontier}
            className="flex items-center gap-1.5 px-2 py-1 sm:px-2.5 sm:py-1.5 rounded-sm transition-all text-[10px] sm:text-xs uppercase tracking-wider font-bold font-mono border bg-indigo-950/70 hover:bg-indigo-900/80 text-indigo-200 border-indigo-500/40 hover:border-indigo-400 shadow-sm"
            title="Open LIGHT-FRONTIER: Einstein General Relativity Deflection & Stokes Polarimetry Suite"
          >
            <Atom className="w-3.5 h-3.5 text-indigo-400" />
            <span className="hidden md:inline">Frontier</span>
            <span className="px-1 py-0.2 rounded bg-indigo-500/20 text-indigo-200 text-[9px] font-extrabold hidden lg:inline">
              GR / DoLP
            </span>
          </button>
        )}
      </div>

      {/* Main Centered Clocks Bar: responsive, non-wrapping, jitter-free with tight unified units */}
      <div className="flex-1 flex items-center justify-center flex-nowrap gap-2 sm:gap-5 md:gap-8 lg:gap-12 min-w-0">
        {/* Date: AUG 12, 2026 */}
        <div className="shrink-0 text-[10px] sm:text-xs md:text-sm lg:text-base font-semibold text-slate-200 tracking-wider uppercase whitespace-nowrap">
          AUG 12, 2026
        </div>

        {/* 1. Greenland: 🇬🇱 3:00 PM WGST (GMT-1) */}
        <div className="flex items-center shrink-0">
          <span className="text-sm sm:text-lg md:text-2xl lg:text-3xl leading-none select-none drop-shadow-sm mr-1 sm:mr-1.5" role="img" aria-label="Greenland flag">
            🇬🇱
          </span>
          <span className="text-sm sm:text-lg md:text-2xl lg:text-3xl font-bold text-white tracking-tight leading-none tabular-nums font-mono sm:font-sans">
            {greenlandTime.timeStr}
          </span>
          <div className="ml-1 flex flex-col justify-center text-left leading-[1.05] shrink-0">
            <span className="text-[8px] sm:text-[9px] md:text-[11px] lg:text-xs font-bold text-white tracking-tight uppercase leading-none">
              {greenlandTime.ampm}
            </span>
            <span className="text-[7px] sm:text-[8px] md:text-[9px] lg:text-[10px] font-semibold text-slate-300 tracking-tight uppercase leading-none mt-0.5">
              WGST
            </span>
          </div>
        </div>

        {/* 2. Iceland: 🇮🇸 4:00 PM GMT (GMT+0) */}
        <div className="flex items-center shrink-0">
          <span className="text-sm sm:text-lg md:text-2xl lg:text-3xl leading-none select-none drop-shadow-sm mr-1 sm:mr-1.5" role="img" aria-label="Iceland flag">
            🇮🇸
          </span>
          <span className="text-sm sm:text-lg md:text-2xl lg:text-3xl font-bold text-white tracking-tight leading-none tabular-nums font-mono sm:font-sans">
            {icelandTime.timeStr}
          </span>
          <div className="ml-1 flex flex-col justify-center text-left leading-[1.05] shrink-0">
            <span className="text-[8px] sm:text-[9px] md:text-[11px] lg:text-xs font-bold text-white tracking-tight uppercase leading-none">
              {icelandTime.ampm}
            </span>
            <span className="text-[7px] sm:text-[8px] md:text-[9px] lg:text-[10px] font-semibold text-slate-300 tracking-tight uppercase leading-none mt-0.5">
              GMT
            </span>
          </div>
        </div>

        {/* 3. Spain: 🇪🇸 6:00 PM CEST (GMT+2) */}
        <div className="flex items-center shrink-0">
          <span className="text-sm sm:text-lg md:text-2xl lg:text-3xl leading-none select-none drop-shadow-sm mr-1 sm:mr-1.5" role="img" aria-label="Spain flag">
            🇪🇸
          </span>
          <span className="text-sm sm:text-lg md:text-2xl lg:text-3xl font-bold text-white tracking-tight leading-none tabular-nums font-mono sm:font-sans">
            {spainTime.timeStr}
          </span>
          <div className="ml-1 flex flex-col justify-center text-left leading-[1.05] shrink-0">
            <span className="text-[8px] sm:text-[9px] md:text-[11px] lg:text-xs font-bold text-white tracking-tight uppercase leading-none">
              {spainTime.ampm}
            </span>
            <span className="text-[7px] sm:text-[8px] md:text-[9px] lg:text-[10px] font-semibold text-slate-300 tracking-tight uppercase leading-none mt-0.5">
              CEST
            </span>
          </div>
        </div>
      </div>

      {/* Right Controls: Info Button, Reset Button and Toggle Fullscreen Button */}
      <div className="flex items-center justify-end gap-1.5 sm:gap-2 shrink-0">
        {onOpenInfo && (
          <button
            onClick={onOpenInfo}
            className="flex items-center gap-1.5 px-2 py-1 sm:px-2.5 sm:py-1.5 rounded-sm bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white border border-white/15 hover:border-white/30 transition-all text-[10px] sm:text-[11px] uppercase tracking-wider font-medium font-mono"
            title="Data Sources & Attributions"
          >
            <Info className="w-3 h-3 text-cyan-400" />
            <span className="hidden sm:inline">Info</span>
          </button>
        )}

        {onResetCamera && (
          <button
            onClick={onResetCamera}
            className="flex items-center gap-1.5 px-2 py-1 sm:px-2.5 sm:py-1.5 rounded-sm bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white border border-white/15 hover:border-white/30 transition-all text-[10px] sm:text-[11px] uppercase tracking-wider font-medium font-mono"
            title="Reset Camera & Auto-tracking"
          >
            <RotateCcw className="w-3 h-3 text-cyan-400" />
            <span className="hidden sm:inline">Reset</span>
          </button>
        )}

        <button
          onClick={toggleFullscreen}
          className="flex items-center gap-1.5 px-2 py-1 sm:px-2.5 sm:py-1.5 rounded-sm bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white border border-white/15 hover:border-white/30 transition-all text-[10px] sm:text-[11px] uppercase tracking-wider font-medium font-mono"
          title={isFullscreen ? 'Exit Fullscreen' : 'Toggle Fullscreen'}
        >
          {isFullscreen ? (
            <Minimize2 className="w-3 h-3 text-amber-400" />
          ) : (
            <Maximize2 className="w-3 h-3 text-amber-400" />
          )}
          <span className="hidden sm:inline">{isFullscreen ? 'Exit' : 'Fullscreen'}</span>
        </button>
      </div>
    </header>
  );
};
