import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  ObservationStation,
  SpacePilot,
  OpticalFilterBand,
  AiVisionTelemetry
} from '../types';
import {
  computeLightProtocolTelemetry,
  FILTER_METADATA
} from '../utils/lightProtocolEngine';
import { formatSecondsToUTC } from '../utils/astronomy';
import {
  Camera,
  Activity,
  Zap,
  Sliders,
  Layers,
  Download,
  CheckCircle2,
  X,
  Crosshair,
  Maximize2,
  Sparkles,
  Waves,
  Sun,
  Flame,
  Radio,
  Cpu,
  Eye,
  Atom
} from 'lucide-react';

interface AiVisionLightProtocolModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentTimestamp: number;
  selectedStation: ObservationStation | null;
  activePilot: SpacePilot | null;
  obscurationPercentage: number;
  sunAltitudeDegrees: number;
  onOpenFrontier?: () => void;
}

export const AiVisionLightProtocolModal: React.FC<AiVisionLightProtocolModalProps> = ({
  isOpen,
  onClose,
  currentTimestamp,
  selectedStation,
  activePilot,
  obscurationPercentage,
  sunAltitudeDegrees,
  onOpenFrontier
}) => {
  const [activeStage, setActiveStage] = useState<'stage1' | 'stage2' | 'integrated'>('integrated');
  const [selectedFilter, setSelectedFilter] = useState<OpticalFilterBand>('broadband');
  const [showAiBoundingBoxes, setShowAiBoundingBoxes] = useState<boolean>(true);
  const [showMagneticVectors, setShowMagneticVectors] = useState<boolean>(true);
  const [showTopographyLabels, setShowTopographyLabels] = useState<boolean>(true);
  const [zoomLevel, setZoomLevel] = useState<number>(1);
  const [isCapturing, setIsCapturing] = useState<boolean>(false);
  const [capturedMessage, setCapturedMessage] = useState<string | null>(null);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const animFrameRef = useRef<number | null>(null);

  // Determine current effective altitude in km
  const altitudeKm = useMemo(() => {
    if (activePilot) return activePilot.flightAltitudeKm;
    if (selectedStation && selectedStation.elevationMeters) return selectedStation.elevationMeters / 1000;
    return 0;
  }, [activePilot, selectedStation]);

  // Compute live Light Protocol Telemetry
  const telemetry: AiVisionTelemetry = useMemo(() => {
    return computeLightProtocolTelemetry(
      obscurationPercentage,
      sunAltitudeDegrees,
      altitudeKm,
      selectedFilter
    );
  }, [obscurationPercentage, sunAltitudeDegrees, altitudeKm, selectedFilter]);

  const { stage1, stage2 } = telemetry;
  const currentFilterInfo = FILTER_METADATA[selectedFilter];

  // Canvas Drawing Effect for the simulated Optical Feed
  useEffect(() => {
    if (!isOpen) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animTime = 0;

    const renderOpticalFeed = () => {
      animTime += 0.02;
      const width = canvas.width;
      const height = canvas.height;
      const cx = width / 2;
      const cy = height / 2;
      const baseRadius = Math.min(width, height) * 0.22 * zoomLevel;

      ctx.clearRect(0, 0, width, height);

      // Background Sky Tint based on filter & obscuration
      const bgGrad = ctx.createRadialGradient(cx, cy, baseRadius * 0.5, cx, cy, width * 0.7);
      if (selectedFilter === 'h_alpha') {
        bgGrad.addColorStop(0, '#1c050b');
        bgGrad.addColorStop(1, '#050102');
      } else if (selectedFilter === 'fe_xiv_green') {
        bgGrad.addColorStop(0, '#021811');
        bgGrad.addColorStop(1, '#010805');
      } else if (selectedFilter === 'fe_x_red') {
        bgGrad.addColorStop(0, '#1c0505');
        bgGrad.addColorStop(1, '#050000');
      } else if (selectedFilter === 'he_ii_uv') {
        bgGrad.addColorStop(0, '#110524');
        bgGrad.addColorStop(1, '#03010a');
      } else if (selectedFilter === 'wavelet_streamers') {
        bgGrad.addColorStop(0, '#080808');
        bgGrad.addColorStop(1, '#000000');
      } else if (selectedFilter === 'shadow_bands') {
        bgGrad.addColorStop(0, '#181204');
        bgGrad.addColorStop(1, '#080400');
      } else {
        // Broadband natural sky
        const skyDarkness = Math.min(1, Math.max(0.05, (100 - obscurationPercentage) / 100));
        bgGrad.addColorStop(0, `rgba(15, 23, 42, ${1 - skyDarkness * 0.8})`);
        bgGrad.addColorStop(1, '#020617');
      }
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, width, height);

      // Shadow Bands Layer (if active or shadow_bands filter selected)
      if (stage2.shadowBands.active || selectedFilter === 'shadow_bands') {
        ctx.save();
        ctx.globalAlpha = selectedFilter === 'shadow_bands' ? 0.85 : 0.35;
        const waveSpeed = animTime * 4;
        const waveSpacing = 16 * zoomLevel;
        ctx.strokeStyle = selectedFilter === 'shadow_bands' ? '#f59e0b' : '#94a3b8';
        ctx.lineWidth = 2.5;

        for (let x = -width; x < width * 2; x += waveSpacing) {
          ctx.beginPath();
          for (let y = 0; y < height; y += 10) {
            const waveOffset = Math.sin((y * 0.04) + waveSpeed) * 8 + Math.cos((y * 0.08) - waveSpeed) * 4;
            const drawX = x + (y * 0.4) + waveOffset;
            if (y === 0) ctx.moveTo(drawX, y);
            else ctx.lineTo(drawX, y);
          }
          ctx.stroke();
        }
        ctx.restore();
      }

      // Coronal Streamer Rays
      const isTotality = obscurationPercentage >= 99.85;
      const isNearTotality = obscurationPercentage >= 97.0;

      if (isNearTotality || selectedFilter !== 'broadband') {
        const streamerCount = 14;
        for (let i = 0; i < streamerCount; i++) {
          const angle = (i / streamerCount) * Math.PI * 2 + (Math.sin(i) * 0.2);
          const streamerLen = baseRadius * (1.8 + Math.sin(i * 3 + animTime * 0.5) * 0.6 + (i % 3) * 0.8);
          
          const gradStreamer = ctx.createRadialGradient(cx, cy, baseRadius, cx, cy, streamerLen);
          if (selectedFilter === 'h_alpha') {
            gradStreamer.addColorStop(0, 'rgba(244, 63, 94, 0.7)');
            gradStreamer.addColorStop(0.5, 'rgba(225, 29, 72, 0.25)');
            gradStreamer.addColorStop(1, 'rgba(136, 19, 55, 0)');
          } else if (selectedFilter === 'fe_xiv_green') {
            gradStreamer.addColorStop(0, 'rgba(52, 211, 153, 0.7)');
            gradStreamer.addColorStop(0.6, 'rgba(16, 185, 129, 0.2)');
            gradStreamer.addColorStop(1, 'rgba(6, 78, 59, 0)');
          } else if (selectedFilter === 'fe_x_red') {
            gradStreamer.addColorStop(0, 'rgba(248, 113, 113, 0.7)');
            gradStreamer.addColorStop(0.6, 'rgba(239, 68, 68, 0.2)');
            gradStreamer.addColorStop(1, 'rgba(127, 29, 29, 0)');
          } else if (selectedFilter === 'he_ii_uv') {
            gradStreamer.addColorStop(0, 'rgba(167, 139, 250, 0.7)');
            gradStreamer.addColorStop(0.5, 'rgba(139, 92, 246, 0.25)');
            gradStreamer.addColorStop(1, 'rgba(76, 29, 149, 0)');
          } else if (selectedFilter === 'wavelet_streamers') {
            gradStreamer.addColorStop(0, 'rgba(255, 255, 255, 0.9)');
            gradStreamer.addColorStop(0.3, 'rgba(6, 182, 212, 0.6)');
            gradStreamer.addColorStop(0.8, 'rgba(14, 116, 144, 0.2)');
            gradStreamer.addColorStop(1, 'rgba(0, 0, 0, 0)');
          } else {
            gradStreamer.addColorStop(0, 'rgba(255, 255, 255, 0.75)');
            gradStreamer.addColorStop(0.4, 'rgba(226, 232, 240, 0.35)');
            gradStreamer.addColorStop(0.8, 'rgba(148, 163, 184, 0.1)');
            gradStreamer.addColorStop(1, 'rgba(30, 41, 59, 0)');
          }

          ctx.save();
          ctx.translate(cx, cy);
          ctx.rotate(angle);
          ctx.beginPath();
          ctx.moveTo(baseRadius * 0.95, -baseRadius * 0.25);
          ctx.quadraticCurveTo(streamerLen * 0.6, 0, streamerLen, 0);
          ctx.quadraticCurveTo(streamerLen * 0.6, 0, baseRadius * 0.95, baseRadius * 0.25);
          ctx.closePath();
          ctx.fillStyle = gradStreamer;
          ctx.fill();
          ctx.restore();
        }
      }

      // Outer Glow
      const coronaGlow = ctx.createRadialGradient(cx, cy, baseRadius * 0.95, cx, cy, baseRadius * 2.2);
      if (selectedFilter === 'h_alpha') {
        coronaGlow.addColorStop(0, 'rgba(251, 113, 133, 0.6)');
        coronaGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
      } else if (selectedFilter === 'fe_xiv_green') {
        coronaGlow.addColorStop(0, 'rgba(16, 185, 129, 0.55)');
        coronaGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
      } else if (selectedFilter === 'fe_x_red') {
        coronaGlow.addColorStop(0, 'rgba(239, 68, 68, 0.55)');
        coronaGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
      } else if (selectedFilter === 'he_ii_uv') {
        coronaGlow.addColorStop(0, 'rgba(139, 92, 246, 0.6)');
        coronaGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
      } else if (selectedFilter === 'wavelet_streamers') {
        coronaGlow.addColorStop(0, 'rgba(6, 182, 212, 0.5)');
        coronaGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
      } else {
        coronaGlow.addColorStop(0, 'rgba(255, 255, 255, 0.65)');
        coronaGlow.addColorStop(0.5, 'rgba(186, 230, 253, 0.2)');
        coronaGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
      }
      ctx.fillStyle = coronaGlow;
      ctx.beginPath();
      ctx.arc(cx, cy, baseRadius * 2.2, 0, Math.PI * 2);
      ctx.fill();

      // Magnetic Vector Field Streamer Lines (if toggled)
      if (showMagneticVectors) {
        ctx.save();
        ctx.strokeStyle = selectedFilter === 'wavelet_streamers' ? 'rgba(6, 182, 212, 0.5)' : 'rgba(255, 255, 255, 0.25)';
        ctx.lineWidth = 1.2;
        ctx.setLineDash([4, 4]);
        
        for (let a = 0; a < Math.PI * 2; a += Math.PI / 8) {
          ctx.beginPath();
          const r1 = baseRadius * 1.05;
          const r2 = baseRadius * 2.0;
          const x1 = cx + Math.cos(a) * r1;
          const y1 = cy + Math.sin(a) * r1;
          const x2 = cx + Math.cos(a + 0.15) * r2;
          const y2 = cy + Math.sin(a + 0.15) * r2;
          ctx.moveTo(x1, y1);
          ctx.lineTo(x2, y2);
          ctx.stroke();
        }
        ctx.restore();
      }

      // Chromosphere Ring (Thin Red / Violet Ribbon)
      if (isTotality || selectedFilter === 'h_alpha' || selectedFilter === 'he_ii_uv') {
        ctx.save();
        ctx.strokeStyle = selectedFilter === 'he_ii_uv' ? '#a78bfa' : '#f43f5e';
        ctx.lineWidth = Math.max(2, 4 * zoomLevel);
        ctx.beginPath();
        ctx.arc(cx, cy, baseRadius * 1.01, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // Solar Prominences Arcs (Plasma Loops)
      if (stage2.prominences.detected) {
        stage2.prominences.features.forEach((p, idx) => {
          const rad = (p.angleDeg * Math.PI) / 180;
          const px = cx + Math.cos(rad) * baseRadius;
          const py = cy + Math.sin(rad) * baseRadius;
          const pSize = (p.heightMm / 20) * 8 * zoomLevel;

          ctx.save();
          ctx.translate(px, py);
          ctx.rotate(rad);
          
          // Draw prominence plasma loop
          ctx.beginPath();
          ctx.moveTo(-pSize * 0.4, 0);
          ctx.bezierCurveTo(-pSize * 0.3, -pSize, pSize * 0.3, -pSize, pSize * 0.4, 0);
          ctx.fillStyle = selectedFilter === 'he_ii_uv' ? 'rgba(167, 139, 250, 0.9)' : 'rgba(244, 63, 94, 0.95)';
          ctx.shadowColor = '#f43f5e';
          ctx.shadowBlur = 12;
          ctx.fill();

          // AI Bounding Tag
          if (showAiBoundingBoxes) {
            ctx.restore();
            ctx.save();
            ctx.strokeStyle = '#f43f5e';
            ctx.lineWidth = 1;
            ctx.strokeRect(px - 14 * zoomLevel, py - 14 * zoomLevel, 28 * zoomLevel, 28 * zoomLevel);
            
            ctx.fillStyle = '#f43f5e';
            ctx.font = '10px monospace';
            ctx.fillText(`P${idx + 1}: ${p.prominenceType} [${p.heightMm}Mm]`, px + 18, py - 6);
            ctx.restore();
          } else {
            ctx.restore();
          }
        });
      }

      // Moon Dark Disk
      ctx.save();
      ctx.fillStyle = '#05070d';
      ctx.shadowColor = '#000000';
      ctx.shadowBlur = 16;
      ctx.beginPath();
      ctx.arc(cx, cy, baseRadius, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Baily's Beads (Lunar Limb Gaps)
      if (stage2.bailysBeads.detected) {
        stage2.bailysBeads.beads.forEach((bead, bIdx) => {
          const bRad = (bead.angleDeg * Math.PI) / 180;
          const bx = cx + Math.cos(bRad) * baseRadius;
          const by = cy + Math.sin(bRad) * baseRadius;
          const beadGlow = 4 * bead.intensity * zoomLevel;

          ctx.save();
          const beadGrad = ctx.createRadialGradient(bx, by, 0, bx, by, beadGlow * 3);
          beadGrad.addColorStop(0, '#ffffff');
          beadGrad.addColorStop(0.3, '#fef08a');
          beadGrad.addColorStop(0.7, '#f59e0b');
          beadGrad.addColorStop(1, 'rgba(245, 158, 11, 0)');
          
          ctx.fillStyle = beadGrad;
          ctx.beginPath();
          ctx.arc(bx, by, beadGlow * 3, 0, Math.PI * 2);
          ctx.fill();

          // Core bead
          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.arc(bx, by, beadGlow, 0, Math.PI * 2);
          ctx.fill();

          // AI Topography Annotation
          if (showTopographyLabels) {
            ctx.strokeStyle = '#38bdf8';
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(bx, by);
            ctx.lineTo(bx + 20, by - 20);
            ctx.lineTo(bx + 60, by - 20);
            ctx.stroke();

            ctx.fillStyle = '#38bdf8';
            ctx.font = '9px monospace';
            ctx.fillText(`BEAD #${bIdx + 1}: ${bead.lunarFeatureName}`, bx + 64, by - 17);
          }
          ctx.restore();
        });
      }

      // Diamond Ring Flash Effect
      if (stage2.diamondRing.detected) {
        const ringAngle = stage2.diamondRing.contactType === 'C2_INGRESS' ? Math.PI * 1.25 : Math.PI * 0.25;
        const dx = cx + Math.cos(ringAngle) * baseRadius;
        const dy = cy + Math.sin(ringAngle) * baseRadius;

        ctx.save();
        const flashRadius = baseRadius * 1.2;
        const flashGrad = ctx.createRadialGradient(dx, dy, 2, dx, dy, flashRadius);
        flashGrad.addColorStop(0, '#ffffff');
        flashGrad.addColorStop(0.1, '#fef08a');
        flashGrad.addColorStop(0.4, 'rgba(56, 189, 248, 0.4)');
        flashGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');

        ctx.fillStyle = flashGrad;
        ctx.beginPath();
        ctx.arc(dx, dy, flashRadius, 0, Math.PI * 2);
        ctx.fill();

        // Diamond Spikes (Diffraction rays)
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(dx - 60 * zoomLevel, dy);
        ctx.lineTo(dx + 60 * zoomLevel, dy);
        ctx.moveTo(dx, dy - 60 * zoomLevel);
        ctx.lineTo(dx, dy + 60 * zoomLevel);
        ctx.stroke();

        ctx.restore();
      }

      // AI Reticle & Angular Scale Overlays
      ctx.save();
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.3)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      // Center Crosshair
      ctx.moveTo(cx - 15, cy);
      ctx.lineTo(cx + 15, cy);
      ctx.moveTo(cx, cy - 15);
      ctx.lineTo(cx, cy + 15);
      ctx.stroke();

      // Outer 1.5 Solar Radii ring
      ctx.setLineDash([2, 6]);
      ctx.beginPath();
      ctx.arc(cx, cy, baseRadius * 1.5, 0, Math.PI * 2);
      ctx.stroke();

      // Scale legend
      ctx.fillStyle = 'rgba(148, 163, 184, 0.7)';
      ctx.font = '10px monospace';
      ctx.fillText(`FOV: 2.4° × 2.4° | 1.0 R☉ = ${Math.round(baseRadius)}px`, 16, height - 16);
      ctx.fillText(`AI CONFIDENCE: ${stage2.neuralMetrics.neuralConfidence}% | ${stage2.neuralMetrics.inferenceFps} FPS`, width - 260, height - 16);

      ctx.restore();

      animFrameRef.current = requestAnimationFrame(renderOpticalFeed);
    };

    renderOpticalFeed();

    return () => {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    };
  }, [
    isOpen,
    selectedFilter,
    obscurationPercentage,
    stage2,
    showAiBoundingBoxes,
    showMagneticVectors,
    showTopographyLabels,
    zoomLevel
  ]);

  // Handle Export Dataset
  const handleExportDataset = () => {
    const data = {
      simulationTimestampUtc: formatSecondsToUTC(currentTimestamp),
      targetLocation: activePilot ? activePilot.callsign : selectedStation?.name,
      altitudeKm,
      lightProtocolStage1: stage1,
      lightProtocolStage2: stage2,
      exportTimestamp: new Date().toISOString()
    };

    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `LightProtocol_Optical_Telemetry_${currentTimestamp}.json`;
    a.click();
    URL.revokeObjectURL(url);

    setCapturedMessage('Optical dataset downloaded successfully.');
    setTimeout(() => setCapturedMessage(null), 3500);
  };

  // Handle Snapshot
  const handleCaptureSnapshot = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    setIsCapturing(true);
    const dataUrl = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = `AI_Vision_Optical_${selectedFilter}_${currentTimestamp}.png`;
    a.click();
    setIsCapturing(false);
    setCapturedMessage(`Snapshot saved: [${currentFilterInfo.name}]`);
    setTimeout(() => setCapturedMessage(null), 3500);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 lg:p-6 bg-black/85 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-7xl h-[92vh] flex flex-col bg-[#080d16] border border-cyan-500/30 rounded-lg shadow-2xl shadow-cyan-950/60 overflow-hidden text-slate-100">
        
        {/* Top Header Bar */}
        <div className="flex items-center justify-between px-4 py-3 bg-gradient-to-r from-slate-950 via-[#0a1526] to-slate-950 border-b border-cyan-500/20">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded bg-cyan-500/10 border border-cyan-500/30 text-cyan-400">
              <Eye className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold tracking-wide text-cyan-200 uppercase font-mono">
                  AI-Vision: Light Protocol Suite
                </h2>
                <span className="px-2 py-0.5 text-[10px] font-mono uppercase bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 rounded">
                  Stage 1 & 2 Active
                </span>
                <span className="px-2 py-0.5 text-[10px] font-mono bg-purple-500/20 text-purple-300 border border-purple-500/30 rounded">
                  {stage2.neuralMetrics.activeModel}
                </span>
              </div>
              <p className="text-xs text-slate-400 font-mono">
                Real-Time Multi-Band Computer Vision, Photometric Flux & Coronal Waveform Telemetry
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* View Mode Switcher */}
            <div className="hidden sm:flex items-center bg-slate-900/80 border border-slate-700/60 rounded p-0.5 text-xs font-mono">
              <button
                onClick={() => setActiveStage('integrated')}
                className={`px-2.5 py-1 rounded transition-colors ${
                  activeStage === 'integrated' ? 'bg-cyan-500 text-slate-950 font-bold' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Integrated Feed
              </button>
              <button
                onClick={() => setActiveStage('stage1')}
                className={`px-2.5 py-1 rounded transition-colors ${
                  activeStage === 'stage1' ? 'bg-cyan-500 text-slate-950 font-bold' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Stage 1: Flux
              </button>
              <button
                onClick={() => setActiveStage('stage2')}
                className={`px-2.5 py-1 rounded transition-colors ${
                  activeStage === 'stage2' ? 'bg-cyan-500 text-slate-950 font-bold' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Stage 2: AI Vision
              </button>
            </div>

            <button
              onClick={handleCaptureSnapshot}
              disabled={isCapturing}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-mono font-semibold bg-slate-800 hover:bg-slate-700 text-cyan-300 border border-cyan-500/30 rounded transition-all"
              title="Capture analyzed optical frame snapshot"
            >
              <Camera className="w-3.5 h-3.5" />
              <span className="hidden md:inline">Snapshot</span>
            </button>

            <button
              onClick={handleExportDataset}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-mono font-semibold bg-cyan-600/20 hover:bg-cyan-600/30 text-cyan-200 border border-cyan-500/40 rounded transition-all"
              title="Download real-time JSON spectral dataset"
            >
              <Download className="w-3.5 h-3.5" />
              <span className="hidden md:inline">Export Data</span>
            </button>

            {onOpenFrontier && (
              <button
                onClick={() => {
                  onClose();
                  onOpenFrontier();
                }}
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-mono font-semibold bg-indigo-950/80 hover:bg-indigo-900 text-indigo-300 border border-indigo-500/40 rounded transition-all"
                title="Launch LIGHT-FRONTIER: Einstein Relativity Deflection & Stokes Polarimetry Suite"
              >
                <Atom className="w-3.5 h-3.5 text-indigo-400" />
                <span className="hidden md:inline">Frontier Deck</span>
              </button>
            )}

            <button
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-white rounded hover:bg-slate-800 transition-colors ml-1"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Status Alert Ribbon if captured */}
        {capturedMessage && (
          <div className="bg-cyan-500/20 border-b border-cyan-500/40 px-4 py-1.5 text-xs font-mono text-cyan-300 flex items-center gap-2 animate-in slide-in-from-top-1">
            <CheckCircle2 className="w-4 h-4 text-cyan-400" />
            <span>{capturedMessage}</span>
          </div>
        )}

        {/* Main Content Body */}
        <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-3 p-3 lg:p-4 overflow-y-auto no-scrollbar">
          
          {/* Left / Center Section: Simulated Telescopic Optical AI Canvas Feed */}
          <div className="lg:col-span-7 flex flex-col gap-3 min-h-[420px]">
            
            {/* Filter Selector Bar */}
            <div className="bg-[#0b1424] border border-cyan-500/20 rounded-lg p-2 flex items-center justify-between gap-1 overflow-x-auto no-scrollbar">
              <span className="text-[11px] font-mono uppercase text-slate-400 px-2 font-bold whitespace-nowrap flex items-center gap-1">
                <Sliders className="w-3.5 h-3.5 text-cyan-400" />
                Optical Filter:
              </span>
              <div className="flex items-center gap-1.5">
                {(Object.keys(FILTER_METADATA) as OpticalFilterBand[]).map((filterKey) => {
                  const fInfo = FILTER_METADATA[filterKey];
                  const isSelected = selectedFilter === filterKey;
                  return (
                    <button
                      key={filterKey}
                      onClick={() => setSelectedFilter(filterKey)}
                      className={`px-2.5 py-1 rounded text-xs font-mono whitespace-nowrap transition-all flex items-center gap-1.5 ${
                        isSelected
                          ? 'bg-cyan-500 text-slate-950 font-bold shadow-md shadow-cyan-500/20'
                          : 'bg-slate-900/90 text-slate-300 hover:bg-slate-800 border border-slate-700/60'
                      }`}
                    >
                      <span className="w-2 h-2 rounded-full" style={{ backgroundColor: fInfo.palette.primary }} />
                      <span>{fInfo.name.split(' ')[0]}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Live Canvas Viewport */}
            <div className="relative flex-1 bg-black rounded-lg border border-cyan-500/30 overflow-hidden flex items-center justify-center min-h-[320px] shadow-inner">
              <canvas
                ref={canvasRef}
                width={800}
                height={600}
                className="w-full h-full object-contain"
              />

              {/* Viewport Floating HUD Overlays */}
              <div className="absolute top-3 left-3 flex flex-col gap-1.5 pointer-events-none">
                <div className="bg-slate-950/85 backdrop-blur border border-cyan-500/40 rounded px-2.5 py-1 text-[11px] font-mono text-cyan-300">
                  <div className="font-bold flex items-center gap-1.5 text-white">
                    <Radio className="w-3 h-3 text-cyan-400 animate-ping" />
                    <span>BAND: {currentFilterInfo.name}</span>
                  </div>
                  <div className="text-slate-400 text-[10px]">
                    λ = {currentFilterInfo.wavelength} • {currentFilterInfo.spectralTarget}
                  </div>
                </div>

                <div className="bg-slate-950/85 backdrop-blur border border-slate-700/60 rounded px-2.5 py-1 text-[10px] font-mono text-slate-300">
                  <span>TARGET: </span>
                  <span className="text-amber-300 font-semibold">
                    {activePilot ? `${activePilot.callsign} [${activePilot.altitudeDisplay}]` : selectedStation?.name}
                  </span>
                  <span className="text-slate-400 ml-2">({altitudeKm > 0 ? `${altitudeKm}km MSL` : 'Surface'})</span>
                </div>
              </div>

              {/* Viewport Top Right Indicators */}
              <div className="absolute top-3 right-3 flex flex-col items-end gap-1.5 pointer-events-none">
                {stage2.bailysBeads.detected && (
                  <div className="bg-amber-500/20 border border-amber-400/60 text-amber-300 font-mono text-[10px] font-bold px-2 py-0.5 rounded flex items-center gap-1 animate-pulse">
                    <Sparkles className="w-3 h-3" />
                    <span>BAILY'S BEADS DETECTED ({stage2.bailysBeads.count} PEAKS)</span>
                  </div>
                )}

                {stage2.diamondRing.detected && (
                  <div className="bg-cyan-500/20 border border-cyan-400/60 text-cyan-300 font-mono text-[10px] font-bold px-2 py-0.5 rounded flex items-center gap-1 animate-pulse">
                    <Zap className="w-3 h-3" />
                    <span>DIAMOND RING FLASH ({stage2.diamondRing.contactType})</span>
                  </div>
                )}

                {stage2.shadowBands.active && (
                  <div className="bg-orange-500/20 border border-orange-400/60 text-orange-300 font-mono text-[10px] font-bold px-2 py-0.5 rounded flex items-center gap-1">
                    <Waves className="w-3 h-3" />
                    <span>ATMOSPHERIC SHADOW BANDS ACTIVE</span>
                  </div>
                )}
              </div>

              {/* Viewport Bottom Controls Toolbar */}
              <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between pointer-events-auto">
                <div className="flex items-center gap-1.5 bg-slate-950/80 backdrop-blur border border-slate-700/60 rounded p-1 text-[11px] font-mono">
                  <button
                    onClick={() => setShowAiBoundingBoxes((prev) => !prev)}
                    className={`px-2 py-0.5 rounded text-[10px] transition-colors ${
                      showAiBoundingBoxes ? 'bg-cyan-500/30 text-cyan-200 border border-cyan-500/50' : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    AI Boxes
                  </button>
                  <button
                    onClick={() => setShowMagneticVectors((prev) => !prev)}
                    className={`px-2 py-0.5 rounded text-[10px] transition-colors ${
                      showMagneticVectors ? 'bg-cyan-500/30 text-cyan-200 border border-cyan-500/50' : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    Magnetic Vectors
                  </button>
                  <button
                    onClick={() => setShowTopographyLabels((prev) => !prev)}
                    className={`px-2 py-0.5 rounded text-[10px] transition-colors ${
                      showTopographyLabels ? 'bg-cyan-500/30 text-cyan-200 border border-cyan-500/50' : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    Limb Topography
                  </button>
                </div>

                <div className="flex items-center gap-1 bg-slate-950/80 backdrop-blur border border-slate-700/60 rounded p-1 text-[11px] font-mono">
                  <button
                    onClick={() => setZoomLevel((prev) => Math.max(0.75, prev - 0.25))}
                    className="px-2 py-0.5 text-slate-300 hover:text-white"
                  >
                    -
                  </button>
                  <span className="text-cyan-300 text-[10px] px-1 font-bold">{Math.round(zoomLevel * 100)}%</span>
                  <button
                    onClick={() => setZoomLevel((prev) => Math.min(2.5, prev + 0.25))}
                    className="px-2 py-0.5 text-slate-300 hover:text-white"
                  >
                    +
                  </button>
                </div>
              </div>
            </div>

            {/* Filter Scientific Description Card */}
            <div className="bg-[#0b1424] border border-cyan-500/20 rounded-lg p-2.5 text-xs text-slate-300 font-sans">
              <span className="text-cyan-400 font-mono font-bold">{currentFilterInfo.name}: </span>
              <span>{currentFilterInfo.description}</span>
            </div>

          </div>

          {/* Right Section: Stage 1 & Stage 2 Telemetry & Spectral Analytics */}
          <div className="lg:col-span-5 flex flex-col gap-3">
            
            {/* STAGE 1: Solar Flux & Photometric Telemetry Card */}
            <div className="bg-[#0b1424] border border-cyan-500/25 rounded-lg p-3.5 flex flex-col gap-3">
              <div className="flex items-center justify-between border-b border-cyan-500/20 pb-2">
                <div className="flex items-center gap-2">
                  <Sun className="w-4 h-4 text-amber-400" />
                  <h3 className="text-xs font-bold font-mono tracking-wider uppercase text-cyan-200">
                    Stage 1: Solar Spectral Flux Telemetry
                  </h3>
                </div>
                <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded border ${
                  stage1.protocolStatus === 'TOTALITY_CORONA_LOCK'
                    ? 'bg-purple-500/20 text-purple-300 border-purple-500/40'
                    : stage1.protocolStatus === 'LUM_CRITICAL_DROP'
                    ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                    : 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                }`}>
                  {stage1.protocolStatus.replace(/_/g, ' ')}
                </span>
              </div>

              {/* 4-Box Telemetry Metrics Grid */}
              <div className="grid grid-cols-2 gap-2">
                <div className="bg-slate-950/70 border border-slate-800 rounded p-2.5">
                  <div className="text-[10px] font-mono text-slate-400 uppercase">Direct Irradiance</div>
                  <div className="text-lg font-bold font-mono text-cyan-300 flex items-baseline gap-1">
                    <span>{stage1.irradianceWm2}</span>
                    <span className="text-xs text-slate-400 font-normal">W/m²</span>
                  </div>
                  <div className="text-[10px] text-slate-500 font-mono">Normal incident flux</div>
                </div>

                <div className="bg-slate-950/70 border border-slate-800 rounded p-2.5">
                  <div className="text-[10px] font-mono text-slate-400 uppercase">Photopic Illuminance</div>
                  <div className="text-lg font-bold font-mono text-amber-300 flex items-baseline gap-1">
                    <span>{stage1.luxPhotopic.toLocaleString()}</span>
                    <span className="text-xs text-slate-400 font-normal">lux</span>
                  </div>
                  <div className="text-[10px] text-slate-500 font-mono">Eye-perceived daylight</div>
                </div>

                <div className="bg-slate-950/70 border border-slate-800 rounded p-2.5">
                  <div className="text-[10px] font-mono text-slate-400 uppercase">Color Temperature</div>
                  <div className="text-lg font-bold font-mono text-indigo-300 flex items-baseline gap-1">
                    <span>{stage1.colorTemperatureK}</span>
                    <span className="text-xs text-slate-400 font-normal">K</span>
                  </div>
                  <div className="text-[10px] text-slate-500 font-mono">Rayleigh shift index</div>
                </div>

                <div className="bg-slate-950/70 border border-slate-800 rounded p-2.5">
                  <div className="text-[10px] font-mono text-slate-400 uppercase">Coronal Radiance</div>
                  <div className="text-lg font-bold font-mono text-purple-300 flex items-baseline gap-1">
                    <span>{stage1.coronalRadianceRatio}</span>
                    <span className="text-xs text-slate-400 font-normal">×10⁻⁶ B☉</span>
                  </div>
                  <div className="text-[10px] text-slate-500 font-mono">Outer K-corona emission</div>
                </div>
              </div>

              {/* Multi-Band Spectral Channels Bar Graph */}
              <div className="bg-slate-950/70 border border-slate-800 rounded p-2.5 flex flex-col gap-1.5">
                <div className="text-[10px] font-mono text-slate-400 flex items-center justify-between">
                  <span>SPECTRAL CHANNEL FLUX INTENSITY (W/m²/nm)</span>
                  <span className="text-cyan-400 font-bold">NIR: {stage1.nirBandFluxWm2} W/m²</span>
                </div>
                <div className="flex flex-col gap-1 text-[10px] font-mono">
                  <div className="flex items-center gap-2">
                    <span className="w-16 text-slate-400 text-[9px]">380-450nm</span>
                    <div className="flex-1 bg-slate-900 rounded-full h-2 overflow-hidden border border-slate-700">
                      <div
                        className="bg-indigo-500 h-full rounded-full transition-all duration-300"
                        style={{ width: `${Math.min(100, (stage1.spectralChannels.nm380_450_violet / 0.16) * 100)}%` }}
                      />
                    </div>
                    <span className="text-indigo-300 w-12 text-right">{stage1.spectralChannels.nm380_450_violet}</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="w-16 text-slate-400 text-[9px]">450-550nm</span>
                    <div className="flex-1 bg-slate-900 rounded-full h-2 overflow-hidden border border-slate-700">
                      <div
                        className="bg-cyan-500 h-full rounded-full transition-all duration-300"
                        style={{ width: `${Math.min(100, (stage1.spectralChannels.nm450_550_blue_green / 0.28) * 100)}%` }}
                      />
                    </div>
                    <span className="text-cyan-300 w-12 text-right">{stage1.spectralChannels.nm450_550_blue_green}</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="w-16 text-slate-400 text-[9px]">550-650nm</span>
                    <div className="flex-1 bg-slate-900 rounded-full h-2 overflow-hidden border border-slate-700">
                      <div
                        className="bg-amber-500 h-full rounded-full transition-all duration-300"
                        style={{ width: `${Math.min(100, (stage1.spectralChannels.nm550_650_yellow_red / 0.31) * 100)}%` }}
                      />
                    </div>
                    <span className="text-amber-300 w-12 text-right">{stage1.spectralChannels.nm550_650_yellow_red}</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="w-16 text-slate-400 text-[9px]">650-750nm</span>
                    <div className="flex-1 bg-slate-900 rounded-full h-2 overflow-hidden border border-slate-700">
                      <div
                        className="bg-rose-500 h-full rounded-full transition-all duration-300"
                        style={{ width: `${Math.min(100, (stage1.spectralChannels.nm650_750_deep_red / 0.15) * 100)}%` }}
                      />
                    </div>
                    <span className="text-rose-300 w-12 text-right">{stage1.spectralChannels.nm650_750_deep_red}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* STAGE 2: AI Neural Optical Detections Card */}
            <div className="bg-[#0b1424] border border-cyan-500/25 rounded-lg p-3.5 flex flex-col gap-3 flex-1">
              <div className="flex items-center justify-between border-b border-cyan-500/20 pb-2">
                <div className="flex items-center gap-2">
                  <Cpu className="w-4 h-4 text-cyan-400" />
                  <h3 className="text-xs font-bold font-mono tracking-wider uppercase text-cyan-200">
                    Stage 2: AI Computer Vision & Plasma Diagnostics
                  </h3>
                </div>
                <div className="flex items-center gap-1.5 text-[10px] font-mono text-cyan-300">
                  <Activity className="w-3.5 h-3.5 text-cyan-400" />
                  <span>{stage2.neuralMetrics.latencyMs}ms LATENCY</span>
                </div>
              </div>

              {/* Baily's Beads & Diamond Ring Diagnostics */}
              <div className="bg-slate-950/70 border border-slate-800 rounded p-2.5 flex flex-col gap-1.5">
                <div className="flex items-center justify-between text-xs font-mono">
                  <span className="text-slate-400 font-bold">LUNAR LIMB RAY-TRACING</span>
                  <span className="text-amber-400">
                    {stage2.bailysBeads.detected ? `${stage2.bailysBeads.count} Active Beads` : 'Limb Quiescent'}
                  </span>
                </div>
                {stage2.bailysBeads.detected ? (
                  <div className="text-[11px] font-mono text-slate-300 flex flex-wrap gap-1">
                    {stage2.bailysBeads.beads.map((b, i) => (
                      <span key={i} className="bg-amber-500/10 border border-amber-500/30 px-1.5 py-0.5 rounded text-[10px] text-amber-200">
                        {b.lunarFeatureName} ({b.angleDeg}°)
                      </span>
                    ))}
                  </div>
                ) : (
                  <div className="text-[11px] font-mono text-slate-500">
                    Ray-tracing active. Waiting for lunar valley alignment within 98.0% - 99.8% totality boundary.
                  </div>
                )}
              </div>

              {/* Solar Prominences Plasma Dynamics */}
              <div className="bg-slate-950/70 border border-slate-800 rounded p-2.5 flex flex-col gap-1.5">
                <div className="flex items-center justify-between text-xs font-mono">
                  <span className="text-slate-400 font-bold flex items-center gap-1">
                    <Flame className="w-3.5 h-3.5 text-rose-400" />
                    H-ALPHA PROMINENCE DETECTION
                  </span>
                  <span className="text-rose-400 font-bold">{stage2.prominences.count} Identified</span>
                </div>
                <div className="grid grid-cols-2 gap-1.5 text-[10px] font-mono">
                  {stage2.prominences.features.map((prom, idx) => (
                    <div key={idx} className="bg-rose-950/30 border border-rose-500/20 rounded p-1.5 flex flex-col">
                      <span className="text-rose-300 font-bold">{prom.prominenceType} (θ = {prom.angleDeg}°)</span>
                      <span className="text-slate-400">Height: {prom.heightMm} Mm • {prom.plasmaVelocityKms} km/s</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Atmospheric Shadow Band Scintillometer */}
              <div className="bg-slate-950/70 border border-slate-800 rounded p-2.5 flex flex-col gap-1.5">
                <div className="flex items-center justify-between text-xs font-mono">
                  <span className="text-slate-400 font-bold flex items-center gap-1">
                    <Waves className="w-3.5 h-3.5 text-amber-400" />
                    SHADOW BAND SCINTILLOMETER
                  </span>
                  <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded border ${
                    stage2.shadowBands.active
                      ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                      : 'bg-slate-800 text-slate-400 border-slate-700'
                  }`}>
                    {stage2.shadowBands.turbulenceLevel}
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-1.5 text-[10px] font-mono">
                  <div className="bg-slate-900/80 rounded p-1 border border-slate-800">
                    <span className="text-slate-500 block">Velocity</span>
                    <span className="text-slate-200 font-bold">{stage2.shadowBands.waveVelocityMs} m/s</span>
                  </div>
                  <div className="bg-slate-900/80 rounded p-1 border border-slate-800">
                    <span className="text-slate-500 block">Wave Spacing</span>
                    <span className="text-slate-200 font-bold">{stage2.shadowBands.waveSpacingCm} cm</span>
                  </div>
                  <div className="bg-slate-900/80 rounded p-1 border border-slate-800">
                    <span className="text-slate-500 block">Scintillation σ²</span>
                    <span className="text-slate-200 font-bold">{stage2.shadowBands.scintillationIndex}</span>
                  </div>
                </div>
              </div>

            </div>

          </div>

        </div>

      </div>
    </div>
  );
};
