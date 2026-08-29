import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  ObservationStation,
  SpacePilot,
  LightFrontierTelemetry,
  EinsteinDeflectionStar,
  FrontierObservatoryTarget
} from '../types';
import {
  computeLightFrontierTelemetry,
  coronalAudio
} from '../utils/lightFrontierEngine';
import { formatSecondsToUTC } from '../utils/astronomy';
import {
  Sparkles,
  Globe2,
  Volume2,
  VolumeX,
  Compass,
  Zap,
  Download,
  CheckCircle2,
  X,
  Crosshair,
  Maximize2,
  Sliders,
  Layers,
  Radio,
  Share2,
  Atom,
  Orbit,
  Eye,
  Rocket
} from 'lucide-react';

interface LightFrontierModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentTimestamp: number;
  selectedStation: ObservationStation | null;
  activePilot: SpacePilot | null;
  obscurationPercentage: number;
  sunAltitudeDegrees: number;
}

export const LightFrontierModal: React.FC<LightFrontierModalProps> = ({
  isOpen,
  onClose,
  currentTimestamp,
  selectedStation,
  activePilot,
  obscurationPercentage,
  sunAltitudeDegrees
}) => {
  const [activeTab, setActiveTab] = useState<'relativity' | 'polarimetry' | 'observatories'>('relativity');
  const [selectedStarId, setSelectedStarId] = useState<string>('regulus-alpha-leo');
  const [selectedObsId, setSelectedObsId] = useState<string>('proba-3-aspiics');
  const [isAudioActive, setIsAudioActive] = useState<boolean>(false);
  const [vectorExaggeration, setVectorExaggeration] = useState<number>(350); // Visual multiplier for arcseconds
  const [showStarLabels, setShowStarLabels] = useState<boolean>(true);
  const [showUndeflectedGhost, setShowUndeflectedGhost] = useState<boolean>(true);
  const [capturedMessage, setCapturedMessage] = useState<string | null>(null);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const animFrameRef = useRef<number | null>(null);

  // Compute altitude
  const altitudeKm = useMemo(() => {
    if (activePilot) return activePilot.flightAltitudeKm;
    if (selectedStation && selectedStation.elevationMeters) return selectedStation.elevationMeters / 1000;
    return 0;
  }, [activePilot, selectedStation]);

  // Compute live Light Frontier Telemetry
  const frontierTelemetry: LightFrontierTelemetry = useMemo(() => {
    return computeLightFrontierTelemetry(
      obscurationPercentage,
      sunAltitudeDegrees,
      altitudeKm
    );
  }, [obscurationPercentage, sunAltitudeDegrees, altitudeKm]);

  const { polarimetry, einsteinRelativity, observatories, radioSonification } = frontierTelemetry;

  const selectedStar = useMemo(() => {
    return einsteinRelativity.stars.find(s => s.id === selectedStarId) || einsteinRelativity.stars[0];
  }, [einsteinRelativity.stars, selectedStarId]);

  const selectedObservatory = useMemo(() => {
    return observatories.find(o => o.id === selectedObsId) || observatories[0];
  }, [observatories, selectedObsId]);

  // Handle Coronal Audio Toggle
  const handleToggleAudio = () => {
    const newState = !isAudioActive;
    setIsAudioActive(newState);
    coronalAudio.toggle(newState, radioSonification.alfvenFrequencyHz);
  };

  // Turn off audio on unmount / modal close
  useEffect(() => {
    return () => {
      coronalAudio.stop();
    };
  }, []);

  // Render Interactive Canvas for Einstein Relativity & Stokes Polarimetry
  useEffect(() => {
    if (!isOpen) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animTime = 0;

    const renderFrontierCanvas = () => {
      animTime += 0.025;
      const width = canvas.width;
      const height = canvas.height;
      const cx = width / 2;
      const cy = height / 2;
      const sunRadius = Math.min(width, height) * 0.16;

      ctx.clearRect(0, 0, width, height);

      // Deep space canvas background with subtle gravitational curvature grid
      const spaceGrad = ctx.createRadialGradient(cx, cy, sunRadius * 0.5, cx, cy, width * 0.7);
      spaceGrad.addColorStop(0, '#030712');
      spaceGrad.addColorStop(0.5, '#02040a');
      spaceGrad.addColorStop(1, '#000000');
      ctx.fillStyle = spaceGrad;
      ctx.fillRect(0, 0, width, height);

      // Space Curvature Grid Lines
      ctx.save();
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.08)';
      ctx.lineWidth = 1;
      const gridSpacing = 40;
      for (let x = 0; x < width; x += gridSpacing) {
        ctx.beginPath();
        for (let y = 0; y < height; y += 10) {
          const dx = x - cx;
          const dy = y - cy;
          const dist = Math.sqrt(dx * dx + dy * dy);
          const warp = dist > 0 ? (1200 / (dist + 60)) : 0;
          const drawX = x - (dx / (dist + 1)) * warp;
          if (y === 0) ctx.moveTo(drawX, y);
          else ctx.lineTo(drawX, y);
        }
        ctx.stroke();
      }
      for (let y = 0; y < height; y += gridSpacing) {
        ctx.beginPath();
        for (let x = 0; x < width; x += 10) {
          const dx = x - cx;
          const dy = y - cy;
          const dist = Math.sqrt(dx * dx + dy * dy);
          const warp = dist > 0 ? (1200 / (dist + 60)) : 0;
          const drawY = y - (dy / (dist + 1)) * warp;
          if (x === 0) ctx.moveTo(x, drawY);
          else ctx.lineTo(x, drawY);
        }
        ctx.stroke();
      }
      ctx.restore();

      // Coronal Streamer Base Layer
      const isTotality = obscurationPercentage >= 99.85;
      const streamerAlpha = isTotality ? 0.45 : 0.15;
      const streamerGrad = ctx.createRadialGradient(cx, cy, sunRadius, cx, cy, sunRadius * 2.8);
      streamerGrad.addColorStop(0, `rgba(226, 232, 240, ${streamerAlpha})`);
      streamerGrad.addColorStop(0.4, `rgba(56, 189, 248, ${streamerAlpha * 0.4})`);
      streamerGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = streamerGrad;
      ctx.beginPath();
      ctx.arc(cx, cy, sunRadius * 2.8, 0, Math.PI * 2);
      ctx.fill();

      // =========================================================
      // MODE 1: RELATIVITY & EINSTEIN LIGHT DEFLECTION
      // =========================================================
      if (activeTab === 'relativity') {
        // Draw Solar Mass Center Marker
        ctx.save();
        ctx.fillStyle = '#05070f';
        ctx.shadowColor = '#00f2fe';
        ctx.shadowBlur = 18;
        ctx.beginPath();
        ctx.arc(cx, cy, sunRadius, 0, Math.PI * 2);
        ctx.fill();

        // Limiting circle at 1 R_sun
        ctx.strokeStyle = 'rgba(244, 63, 94, 0.4)';
        ctx.lineWidth = 1.5;
        ctx.setLineDash([4, 4]);
        ctx.stroke();
        ctx.restore();

        // Draw Reference Stars & Deflection Vectors
        einsteinRelativity.stars.forEach((star) => {
          const rad = (star.positionAngleDeg * Math.PI) / 180;
          const distPx = star.radialDistanceSolarRadii * sunRadius;

          // Undeflected True Position (Ghost)
          const trueX = cx + Math.cos(rad) * distPx;
          const trueY = cy + Math.sin(rad) * distPx;

          // Deflection delta vector: Radially OUTWARD away from Sun
          // delta_r in pixels = deflectionArcsec * (vectorExaggeration / 10)
          const deltaPx = star.theoreticalDeflectionArcsec * (vectorExaggeration / 20);
          const apparentX = trueX + Math.cos(rad) * deltaPx;
          const apparentY = trueY + Math.sin(rad) * deltaPx;

          const isSelected = star.id === selectedStarId;

          // Undeflected Ghost Position
          if (showUndeflectedGhost) {
            ctx.save();
            ctx.strokeStyle = 'rgba(148, 163, 184, 0.4)';
            ctx.lineWidth = 1;
            ctx.setLineDash([2, 3]);
            ctx.beginPath();
            ctx.arc(trueX, trueY, 3, 0, Math.PI * 2);
            ctx.stroke();
            ctx.restore();
          }

          // Deflection Vector Arrow Line
          ctx.save();
          ctx.strokeStyle = isSelected ? '#38bdf8' : '#f59e0b';
          ctx.lineWidth = isSelected ? 2.5 : 1.5;
          ctx.beginPath();
          ctx.moveTo(trueX, trueY);
          ctx.lineTo(apparentX, apparentY);
          ctx.stroke();

          // Arrow Head
          const arrowAngle = rad;
          const headLen = 6;
          ctx.fillStyle = isSelected ? '#38bdf8' : '#f59e0b';
          ctx.beginPath();
          ctx.moveTo(apparentX, apparentY);
          ctx.lineTo(
            apparentX - headLen * Math.cos(arrowAngle - Math.PI / 6),
            apparentY - headLen * Math.sin(arrowAngle - Math.PI / 6)
          );
          ctx.lineTo(
            apparentX - headLen * Math.cos(arrowAngle + Math.PI / 6),
            apparentY - headLen * Math.sin(arrowAngle + Math.PI / 6)
          );
          ctx.closePath();
          ctx.fill();
          ctx.restore();

          // Apparent Star Marker
          ctx.save();
          const starRadius = Math.max(2.5, 7.5 - star.apparentMagnitude * 0.7);
          const starGrad = ctx.createRadialGradient(apparentX, apparentY, 0, apparentX, apparentY, starRadius * 2.5);
          starGrad.addColorStop(0, '#ffffff');
          starGrad.addColorStop(0.3, isSelected ? '#38bdf8' : '#fef08a');
          starGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
          
          ctx.fillStyle = starGrad;
          ctx.beginPath();
          ctx.arc(apparentX, apparentY, starRadius * 2.5, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.arc(apparentX, apparentY, starRadius * 0.7, 0, Math.PI * 2);
          ctx.fill();

          // Star Reticle / Selector Target
          if (isSelected) {
            ctx.strokeStyle = '#38bdf8';
            ctx.lineWidth = 1.2;
            ctx.beginPath();
            ctx.arc(apparentX, apparentY, starRadius + 7, 0, Math.PI * 2);
            ctx.stroke();
          }

          // Labels
          if (showStarLabels) {
            ctx.fillStyle = isSelected ? '#38bdf8' : '#e2e8f0';
            ctx.font = isSelected ? 'bold 11px monospace' : '10px monospace';
            ctx.fillText(`${star.name}`, apparentX + 12, apparentY - 4);
            ctx.fillStyle = '#94a3b8';
            ctx.font = '9px monospace';
            ctx.fillText(`δθ = +${star.theoreticalDeflectionArcsec}" (${star.radialDistanceSolarRadii} R☉)`, apparentX + 12, apparentY + 9);
          }
          ctx.restore();
        });

        // Legend scale overlay
        ctx.save();
        ctx.fillStyle = 'rgba(148, 163, 184, 0.8)';
        ctx.font = '10px monospace';
        ctx.fillText(`EINSTEIN RELATIVITY: δθ = 4GM☉/(c²b) = 1.751" · (R☉/b)`, 16, height - 20);
        ctx.fillText(`VECTOR EXAGGERATION: ×${vectorExaggeration}`, width - 200, height - 20);
        ctx.restore();
      }

      // =========================================================
      // MODE 2: STOKES POLARIMETRY & MAGNETIC VECTOR FIELD
      // =========================================================
      if (activeTab === 'polarimetry') {
        // Moon Dark Disk
        ctx.save();
        ctx.fillStyle = '#05070f';
        ctx.beginPath();
        ctx.arc(cx, cy, sunRadius, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        // Draw Thomson Scattering Degree of Linear Polarization Vector Field
        const rings = [1.2, 1.6, 2.1, 2.6];
        rings.forEach((ringMul, rIdx) => {
          const r = sunRadius * ringMul;
          const numVectors = 12 + rIdx * 6;
          
          for (let i = 0; i < numVectors; i++) {
            const angle = (i / numVectors) * Math.PI * 2;
            const vx = cx + Math.cos(angle) * r;
            const vy = cy + Math.sin(angle) * r;

            // Polarization direction is tangential to the solar radius (Thomson 90 deg)
            const polarAngle = angle + Math.PI / 2 + (Math.sin(animTime + i) * 0.08);
            const vecLen = 8 + (polarimetry.degreeOfLinearPolarization / 100) * 14;

            ctx.save();
            ctx.translate(vx, vy);
            ctx.rotate(polarAngle);
            ctx.strokeStyle = ringMul === 1.6 ? '#38bdf8' : 'rgba(56, 189, 248, 0.6)';
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.moveTo(-vecLen, 0);
            ctx.lineTo(vecLen, 0);
            ctx.stroke();

            // Tiny center tick
            ctx.fillStyle = '#ffffff';
            ctx.beginPath();
            ctx.arc(0, 0, 1.2, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          }
        });

        // DoLP Heatmap Contour Rings
        ctx.save();
        ctx.strokeStyle = 'rgba(168, 85, 247, 0.35)';
        ctx.lineWidth = 1;
        ctx.setLineDash([4, 4]);
        [1.3, 1.8, 2.4].forEach((rMul) => {
          ctx.beginPath();
          ctx.arc(cx, cy, sunRadius * rMul, 0, Math.PI * 2);
          ctx.stroke();
        });

        // Polarimetry stats legend
        ctx.fillStyle = 'rgba(148, 163, 184, 0.8)';
        ctx.font = '10px monospace';
        ctx.fillText(`STOKES: I=${polarimetry.stokesI} | Q=${polarimetry.stokesQ} | U=${polarimetry.stokesU} | V=${polarimetry.stokesV}`, 16, height - 20);
        ctx.fillText(`DoLP: ${polarimetry.degreeOfLinearPolarization}% | θ_p = ${polarimetry.polarizationAngleDeg}°`, width - 210, height - 20);
        ctx.restore();
      }

      // =========================================================
      // MODE 3: OBSERVATORIES & FORMATION FLYING CORONAGRAPHS
      // =========================================================
      if (activeTab === 'observatories') {
        // Draw Occulter & Instrument Geometry for Proba-3 ASPIICS
        ctx.save();
        const occulterRadius = sunRadius * 1.08;
        
        // ASPIICS Coronagraph virtual shadow cone
        const coneGrad = ctx.createRadialGradient(cx, cy, sunRadius, cx, cy, width * 0.45);
        coneGrad.addColorStop(0, 'rgba(6, 182, 212, 0.25)');
        coneGrad.addColorStop(0.5, 'rgba(14, 116, 144, 0.1)');
        coneGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = coneGrad;
        ctx.beginPath();
        ctx.arc(cx, cy, width * 0.45, 0, Math.PI * 2);
        ctx.fill();

        // 144-meter virtual occulter disc
        ctx.fillStyle = '#050b14';
        ctx.beginPath();
        ctx.arc(cx, cy, occulterRadius, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = '#06b6d4';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(cx, cy, occulterRadius, 0, Math.PI * 2);
        ctx.stroke();

        // Inner Coronagraph Inner FOV Boundary (1.08 R_sun)
        ctx.fillStyle = '#06b6d4';
        ctx.font = '10px monospace';
        ctx.fillText('ASPIICS OCCULTER LIMB (1.08 R☉)', cx + occulterRadius + 8, cy - 8);
        ctx.fillText('144.3m OCCULTER SEPARATION', cx + occulterRadius + 8, cy + 8);

        // Outer FOV Ring (3.0 R_sun)
        const outerFov = sunRadius * 3.0;
        ctx.strokeStyle = 'rgba(6, 182, 212, 0.4)';
        ctx.setLineDash([6, 6]);
        ctx.beginPath();
        ctx.arc(cx, cy, outerFov, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillText('OUTER DETECTOR FOV (3.0 R☉)', cx + outerFov - 160, cy - outerFov + 20);

        ctx.restore();
      }

      animFrameRef.current = requestAnimationFrame(renderFrontierCanvas);
    };

    renderFrontierCanvas();

    return () => {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    };
  }, [
    isOpen,
    activeTab,
    selectedStarId,
    einsteinRelativity,
    polarimetry,
    vectorExaggeration,
    showStarLabels,
    showUndeflectedGhost,
    obscurationPercentage
  ]);

  // Handle Export Light Frontier Dataset
  const handleExportDataset = () => {
    const data = {
      mission: 'LIGHT-FRONTIER: 2026 Total Solar Eclipse Deep Physics Suite',
      simulationTimestampUtc: formatSecondsToUTC(currentTimestamp),
      targetLocation: activePilot ? activePilot.callsign : selectedStation?.name,
      altitudeKm,
      generalRelativityEinsteinTest: einsteinRelativity,
      coronalStokesPolarimetry: polarimetry,
      frontierObservatoryNetwork: observatories,
      radioSonification: radioSonification,
      exportTimestamp: new Date().toISOString()
    };

    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `LIGHT_FRONTIER_Relativity_Polarimetry_${currentTimestamp}.json`;
    a.click();
    URL.revokeObjectURL(url);

    setCapturedMessage('Light Frontier deep physics dataset exported.');
    setTimeout(() => setCapturedMessage(null), 3500);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 lg:p-6 bg-black/90 backdrop-blur-lg animate-in fade-in duration-200">
      <div className="relative w-full max-w-7xl h-[94vh] flex flex-col bg-[#050811] border border-cyan-500/40 rounded-xl shadow-2xl shadow-cyan-950/70 overflow-hidden text-slate-100 font-sans">
        
        {/* Header Ribbon */}
        <div className="flex items-center justify-between px-4 py-3 bg-gradient-to-r from-slate-950 via-[#071322] to-slate-950 border-b border-cyan-500/25">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-cyan-500/10 border border-cyan-500/30 text-cyan-400">
              <Atom className="w-5 h-5 animate-spin" style={{ animationDuration: '12s' }} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold tracking-wider text-cyan-200 uppercase font-mono">
                  LIGHT-FRONTIER: Deep Solar Physics & Relativity Deck
                </h2>
                <span className="px-2 py-0.5 text-[10px] font-mono uppercase bg-purple-500/20 text-purple-300 border border-purple-500/40 rounded">
                  GR-1919/2026 Test
                </span>
                <span className="px-2 py-0.5 text-[10px] font-mono uppercase bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 rounded">
                  Stokes Polarimetry
                </span>
              </div>
              <p className="text-xs text-slate-400 font-mono">
                Gravitational Light Bending, Thomson Coronal Vector Polarimetry & Coordinated Deep Space Telescopes
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Coronal Audio Synthesizer Toggle */}
            <button
              onClick={handleToggleAudio}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono font-semibold border transition-all ${
                isAudioActive
                  ? 'bg-cyan-500/20 text-cyan-300 border-cyan-400 shadow-[0_0_12px_rgba(6,182,212,0.3)] animate-pulse'
                  : 'bg-slate-900/80 hover:bg-slate-800 text-slate-300 border-slate-700'
              }`}
              title="Toggle Web Audio Coronal Alfvén Wave & Radio Flux Sonification Synthesizer"
            >
              {isAudioActive ? <Volume2 className="w-4 h-4 text-cyan-400" /> : <VolumeX className="w-4 h-4 text-slate-400" />}
              <span className="hidden sm:inline">Alfvén Sonification</span>
            </button>

            <button
              onClick={handleExportDataset}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-mono font-semibold bg-cyan-600/20 hover:bg-cyan-600/30 text-cyan-200 border border-cyan-500/40 rounded-lg transition-all"
              title="Download full JSON dataset"
            >
              <Download className="w-3.5 h-3.5" />
              <span className="hidden md:inline">Export Dataset</span>
            </button>

            <button
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors ml-1"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Status Alert if exported */}
        {capturedMessage && (
          <div className="bg-cyan-500/20 border-b border-cyan-500/40 px-4 py-1.5 text-xs font-mono text-cyan-300 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-cyan-400" />
            <span>{capturedMessage}</span>
          </div>
        )}

        {/* Subsystem Navigation Tabs */}
        <div className="flex items-center justify-between px-4 py-2 bg-[#080f1e] border-b border-cyan-500/20">
          <div className="flex items-center gap-1.5">
            <button
              onClick={() => setActiveTab('relativity')}
              className={`px-3 py-1.5 rounded-md text-xs font-mono uppercase tracking-wider font-bold transition-all flex items-center gap-1.5 ${
                activeTab === 'relativity'
                  ? 'bg-cyan-500 text-slate-950 shadow-md shadow-cyan-500/20'
                  : 'bg-slate-900/80 text-slate-400 hover:text-slate-200 border border-slate-800'
              }`}
            >
              <Compass className="w-3.5 h-3.5" />
              <span>Einstein Deflection (GR)</span>
            </button>

            <button
              onClick={() => setActiveTab('polarimetry')}
              className={`px-3 py-1.5 rounded-md text-xs font-mono uppercase tracking-wider font-bold transition-all flex items-center gap-1.5 ${
                activeTab === 'polarimetry'
                  ? 'bg-cyan-500 text-slate-950 shadow-md shadow-cyan-500/20'
                  : 'bg-slate-900/80 text-slate-400 hover:text-slate-200 border border-slate-800'
              }`}
            >
              <Zap className="w-3.5 h-3.5" />
              <span>Stokes Polarimetry (DoLP)</span>
            </button>

            <button
              onClick={() => setActiveTab('observatories')}
              className={`px-3 py-1.5 rounded-md text-xs font-mono uppercase tracking-wider font-bold transition-all flex items-center gap-1.5 ${
                activeTab === 'observatories'
                  ? 'bg-cyan-500 text-slate-950 shadow-md shadow-cyan-500/20'
                  : 'bg-slate-900/80 text-slate-400 hover:text-slate-200 border border-slate-800'
              }`}
            >
              <Orbit className="w-3.5 h-3.5" />
              <span>Deep-Space Observatories</span>
            </button>
          </div>

          {/* Canvas Vector Controls */}
          {activeTab === 'relativity' && (
            <div className="hidden sm:flex items-center gap-3 text-xs font-mono text-slate-400">
              <div className="flex items-center gap-2">
                <span>Vector Scale: ×{vectorExaggeration}</span>
                <input
                  type="range"
                  min="100"
                  max="600"
                  step="25"
                  value={vectorExaggeration}
                  onChange={(e) => setVectorExaggeration(Number(e.target.value))}
                  className="w-24 accent-cyan-400 cursor-pointer h-1.5 bg-slate-800 rounded"
                />
              </div>

              <label className="flex items-center gap-1.5 cursor-pointer text-slate-300">
                <input
                  type="checkbox"
                  checked={showStarLabels}
                  onChange={(e) => setShowStarLabels(e.target.checked)}
                  className="accent-cyan-400"
                />
                <span>Star Labels</span>
              </label>

              <label className="flex items-center gap-1.5 cursor-pointer text-slate-300">
                <input
                  type="checkbox"
                  checked={showUndeflectedGhost}
                  onChange={(e) => setShowUndeflectedGhost(e.target.checked)}
                  className="accent-cyan-400"
                />
                <span>Undeflected True Pos</span>
              </label>
            </div>
          )}
        </div>

        {/* Main Workstation Layout */}
        <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-3 p-3 lg:p-4 overflow-y-auto no-scrollbar">
          
          {/* Center / Left Interactive Canvas Viewport */}
          <div className="lg:col-span-7 flex flex-col gap-3 min-h-[440px]">
            <div className="relative flex-1 bg-black rounded-lg border border-cyan-500/30 overflow-hidden flex items-center justify-center min-h-[340px] shadow-inner">
              <canvas
                ref={canvasRef}
                width={800}
                height={600}
                className="w-full h-full object-contain"
              />

              {/* Viewport Floating Badges */}
              <div className="absolute top-3 left-3 flex flex-col gap-1.5 pointer-events-none">
                <div className="bg-slate-950/85 backdrop-blur border border-cyan-500/40 rounded px-2.5 py-1 text-[11px] font-mono text-cyan-300">
                  <div className="font-bold text-white flex items-center gap-1.5">
                    <Atom className="w-3.5 h-3.5 text-cyan-400" />
                    <span>
                      {activeTab === 'relativity'
                        ? 'GENERAL RELATIVITY ASTROMETRIC GRID'
                        : activeTab === 'polarimetry'
                        ? 'THOMSON ELECTRON VECTOR POLARIZATION'
                        : 'ESA PROBA-3 FORMATION FLYING CORONAGRAPH'}
                    </span>
                  </div>
                  <div className="text-slate-400 text-[10px]">
                    {activeTab === 'relativity'
                      ? 'Target: Leo Star Cluster Background | Eddington Sigma: 5.8σ'
                      : activeTab === 'polarimetry'
                      ? `Regime: ${polarimetry.scatteringRegime}`
                      : 'ASPIICS 144m Virtual Occulter Occultation'}
                  </div>
                </div>
              </div>

              {/* Viewport Floating Status */}
              <div className="absolute top-3 right-3 flex flex-col items-end gap-1.5 pointer-events-none">
                {isAudioActive && (
                  <div className="bg-cyan-500/20 border border-cyan-400 text-cyan-300 font-mono text-[10px] font-bold px-2 py-0.5 rounded flex items-center gap-1 animate-pulse">
                    <Radio className="w-3 h-3 text-cyan-400" />
                    <span>ALFVÉN RESONANCE: {radioSonification.alfvenFrequencyHz} Hz</span>
                  </div>
                )}

                <div className="bg-slate-900/90 border border-slate-700 text-slate-300 font-mono text-[10px] px-2 py-0.5 rounded">
                  F10.7 SOLAR FLUX: {radioSonification.f10_7FluxSfu} SFU
                </div>
              </div>
            </div>

            {/* Subsystem Context Description */}
            <div className="bg-[#0b1424] border border-cyan-500/20 rounded-lg p-2.5 text-xs text-slate-300">
              {activeTab === 'relativity' && (
                <div>
                  <span className="text-cyan-300 font-bold font-mono">Einstein Gravitational Deflection (General Relativity): </span>
                  Light rays from background stars grazing the Sun's mass are bent by spacetime curvature (delta-theta = 4GM / (c² b) = 1.751 arcsec · R_sun / b). First proven in 1919 by Sir Arthur Eddington during totality, modern 2026 space/stratospheric CCD sensors yield micro-arcsecond precision.
                </div>
              )}
              {activeTab === 'polarimetry' && (
                <div>
                  <span className="text-cyan-300 font-bold font-mono">Stokes Polarization & Coronal Magnetism: </span>
                  Photospheric photons Thomson-scatter off free coronal electrons, producing high linear polarization (Degree of Linear Polarization ~45-60%) oriented tangentially to the solar limb. Hanle and Zeeman effects introduce Stokes V circular polarization tracing coronal magnetic field lines.
                </div>
              )}
              {activeTab === 'observatories' && (
                <div>
                  <span className="text-cyan-300 font-bold font-mono">Coordinated Solar Spacecraft Armada: </span>
                  Space telescopes and stratospheric balloons synchronize with the August 12, 2026 umbra. ESA Proba-3 uses millimeter-precision satellite formation flying to cast a continuous artificial solar shadow for 6 uninterrupted hours.
                </div>
              )}
            </div>

          </div>

          {/* Right Section: Telemetry, Star Selector & Observatory Feed */}
          <div className="lg:col-span-5 flex flex-col gap-3">
            
            {/* SUB-PANEL 1: Relativity Stars Table / Polarimetry Stats */}
            {activeTab === 'relativity' && (
              <div className="bg-[#0b1424] border border-cyan-500/25 rounded-lg p-3 flex flex-col gap-2.5">
                <div className="flex items-center justify-between border-b border-cyan-500/20 pb-2">
                  <div className="flex items-center gap-2">
                    <Compass className="w-4 h-4 text-cyan-400" />
                    <h3 className="text-xs font-bold font-mono uppercase text-cyan-200">
                      Leo Background Star Astrometry
                    </h3>
                  </div>
                  <span className="text-[10px] font-mono bg-cyan-500/20 text-cyan-300 px-2 py-0.5 rounded border border-cyan-500/40">
                    Max δθ = {einsteinRelativity.maxDeflectionArcsec}"
                  </span>
                </div>

                {/* Star Cards Selector List */}
                <div className="flex flex-col gap-1.5 max-h-[190px] overflow-y-auto no-scrollbar">
                  {einsteinRelativity.stars.map((star) => {
                    const isSelected = star.id === selectedStarId;
                    return (
                      <button
                        key={star.id}
                        onClick={() => setSelectedStarId(star.id)}
                        className={`text-left p-2 rounded border transition-all text-xs font-mono flex items-center justify-between ${
                          isSelected
                            ? 'bg-cyan-950/70 border-cyan-400 text-white shadow-sm'
                            : 'bg-slate-950/60 hover:bg-slate-900/80 border-slate-800 text-slate-300'
                        }`}
                      >
                        <div>
                          <div className="font-bold text-cyan-300">{star.name}</div>
                          <div className="text-[10px] text-slate-400">
                            Mag {star.apparentMagnitude} • {star.spectralType} • {star.radialDistanceSolarRadii} R☉
                          </div>
                        </div>

                        <div className="text-right">
                          <div className="text-amber-300 font-bold">+{star.theoreticalDeflectionArcsec}"</div>
                          <div className="text-[9px] text-slate-500">Δ = {star.relativityResidualMilliarcsec} mas</div>
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* Selected Star Deep Dossier */}
                <div className="bg-slate-950/80 border border-slate-800 rounded p-2.5 text-xs font-mono">
                  <div className="text-slate-400 text-[10px] uppercase font-bold border-b border-slate-800 pb-1 mb-1.5 flex items-center justify-between">
                    <span>Astrometric Target: {selectedStar.name}</span>
                    <span className="text-cyan-400">θ_pos = {selectedStar.positionAngleDeg}°</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-[11px]">
                    <div>
                      <span className="text-slate-500 block text-[10px]">Einstein Predicted δθ:</span>
                      <span className="text-cyan-300 font-bold font-mono">+{selectedStar.theoreticalDeflectionArcsec} arcsec</span>
                    </div>
                    <div>
                      <span className="text-slate-500 block text-[10px]">CCD Measured δθ:</span>
                      <span className="text-amber-300 font-bold font-mono">+{selectedStar.measuredDeflectionArcsec} arcsec</span>
                    </div>
                    <div>
                      <span className="text-slate-500 block text-[10px]">Distance from Sun center:</span>
                      <span className="text-slate-200 font-mono">{selectedStar.radialDistanceSolarRadii} R☉ ({(selectedStar.radialDistanceSolarRadii * 696340).toLocaleString()} km)</span>
                    </div>
                    <div>
                      <span className="text-slate-500 block text-[10px]">Astrometric Residual:</span>
                      <span className="text-emerald-300 font-mono">{selectedStar.relativityResidualMilliarcsec} milliarcsec (0.00{Math.abs(selectedStar.relativityResidualMilliarcsec)}″)</span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* SUB-PANEL 2: Stokes Polarimetry Metrics */}
            {activeTab === 'polarimetry' && (
              <div className="bg-[#0b1424] border border-cyan-500/25 rounded-lg p-3 flex flex-col gap-2.5">
                <div className="flex items-center justify-between border-b border-cyan-500/20 pb-2">
                  <div className="flex items-center gap-2">
                    <Zap className="w-4 h-4 text-cyan-400" />
                    <h3 className="text-xs font-bold font-mono uppercase text-cyan-200">
                      Stokes Polarimetric Decomposition
                    </h3>
                  </div>
                  <span className="text-[10px] font-mono bg-purple-500/20 text-purple-300 px-2 py-0.5 rounded border border-purple-500/40">
                    DoLP = {polarimetry.degreeOfLinearPolarization}%
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div className="bg-slate-950/70 border border-slate-800 rounded p-2.5">
                    <div className="text-[10px] font-mono text-slate-400 uppercase">Stokes I (Total Flux)</div>
                    <div className="text-lg font-bold font-mono text-cyan-300">{polarimetry.stokesI}</div>
                    <div className="text-[10px] text-slate-500 font-mono">Unpolarized + Polarized</div>
                  </div>

                  <div className="bg-slate-950/70 border border-slate-800 rounded p-2.5">
                    <div className="text-[10px] font-mono text-slate-400 uppercase">Degree of Polar. (DoLP)</div>
                    <div className="text-lg font-bold font-mono text-purple-300">{polarimetry.degreeOfLinearPolarization}%</div>
                    <div className="text-[10px] text-slate-500 font-mono">√(Q² + U²) / I</div>
                  </div>

                  <div className="bg-slate-950/70 border border-slate-800 rounded p-2.5">
                    <div className="text-[10px] font-mono text-slate-400 uppercase">Polarization Angle (χ)</div>
                    <div className="text-lg font-bold font-mono text-amber-300">{polarimetry.polarizationAngleDeg}°</div>
                    <div className="text-[10px] text-slate-500 font-mono">½ arctan(U/Q)</div>
                  </div>

                  <div className="bg-slate-950/70 border border-slate-800 rounded p-2.5">
                    <div className="text-[10px] font-mono text-slate-400 uppercase">Electron Density (Ne)</div>
                    <div className="text-sm font-bold font-mono text-emerald-300 mt-1">{polarimetry.electronDensityCm3.toExponential(2)} cm⁻³</div>
                    <div className="text-[10px] text-slate-500 font-mono">Coronal plasma density</div>
                  </div>
                </div>

                <div className="bg-slate-950/80 border border-slate-800 rounded p-2.5 text-xs font-mono flex flex-col gap-1">
                  <div className="text-slate-400 text-[10px] uppercase font-bold">Stokes Matrix Coefficients</div>
                  <div className="text-slate-300 text-[11px] grid grid-cols-3 gap-2">
                    <div>Q = <span className="text-cyan-300 font-bold">{polarimetry.stokesQ}</span></div>
                    <div>U = <span className="text-cyan-300 font-bold">{polarimetry.stokesU}</span></div>
                    <div>V = <span className="text-cyan-300 font-bold">{polarimetry.stokesV}</span></div>
                  </div>
                </div>
              </div>
            )}

            {/* SUB-PANEL 3: Coordinated Space Observatories */}
            <div className="bg-[#0b1424] border border-cyan-500/25 rounded-lg p-3 flex flex-col gap-2.5 flex-1">
              <div className="flex items-center justify-between border-b border-cyan-500/20 pb-2">
                <div className="flex items-center gap-2">
                  <Orbit className="w-4 h-4 text-cyan-400" />
                  <h3 className="text-xs font-bold font-mono uppercase text-cyan-200">
                    Frontier Coordinated Observatories
                  </h3>
                </div>
                <span className="text-[10px] font-mono text-slate-400">4 Active Assets</span>
              </div>

              {/* Observatory List */}
              <div className="grid grid-cols-2 gap-1.5">
                {observatories.map((obs) => {
                  const isSelected = obs.id === selectedObsId;
                  return (
                    <button
                      key={obs.id}
                      onClick={() => setSelectedObsId(obs.id)}
                      className={`text-left p-2 rounded border transition-all text-xs font-mono ${
                        isSelected
                          ? 'bg-cyan-950/70 border-cyan-400 text-white shadow-sm'
                          : 'bg-slate-950/60 hover:bg-slate-900 border-slate-800 text-slate-300'
                      }`}
                    >
                      <div className="font-bold text-cyan-300 truncate">{obs.name.split('(')[0]}</div>
                      <div className="text-[10px] text-slate-400">{obs.orbitType}</div>
                    </button>
                  );
                })}
              </div>

              {/* Selected Observatory Deep Telemetry */}
              <div className="bg-slate-950/80 border border-slate-800 rounded p-2.5 text-xs font-mono flex flex-col gap-1.5">
                <div className="flex items-center justify-between border-b border-slate-800 pb-1">
                  <span className="font-bold text-white text-[11px]">{selectedObservatory.name}</span>
                  <span className="text-[9px] px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
                    {selectedObservatory.status}
                  </span>
                </div>
                <div className="text-[10px] text-slate-300">{selectedObservatory.scienceFocus}</div>

                <div className="grid grid-cols-2 gap-2 pt-1 border-t border-slate-800 text-[10px]">
                  <div>
                    <span className="text-slate-500 block">Solar Wind Speed:</span>
                    <span className="text-cyan-300 font-bold">{selectedObservatory.liveDataFeed.solarWindSpeedKms} km/s</span>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Magnetic Field Bt:</span>
                    <span className="text-amber-300 font-bold">{selectedObservatory.liveDataFeed.magneticFieldBtNt} nT</span>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Coronal Temp:</span>
                    <span className="text-rose-300 font-bold">{selectedObservatory.liveDataFeed.coronalTemperatureMK} MK</span>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Instrument FOV:</span>
                    <span className="text-purple-300 font-bold">{selectedObservatory.fovSolarRadii}</span>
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
