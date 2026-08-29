import {
  AiVisionTelemetry,
  LightProtocolStage1,
  LightProtocolStage2,
  OpticalFilterBand,
  SpectralChannelFlux,
  BeadCentroid,
  ProminenceFeature
} from '../types';

/**
 * Filter metadata for Stage 2 Optical pipeline
 */
export const FILTER_METADATA: Record<OpticalFilterBand, {
  name: string;
  wavelength: string;
  spectralTarget: string;
  description: string;
  palette: { primary: string; secondary: string; bgTint: string };
}> = {
  broadband: {
    name: 'Broadband Natural Spectrum',
    wavelength: '390 - 720 nm',
    spectralTarget: 'Total Coronal Streamers & Photosphere',
    description: 'Direct optical band capturing true human-eye perception of outer K & F coronal filament geometry.',
    palette: { primary: '#e2e8f0', secondary: '#94a3b8', bgTint: 'rgba(15, 23, 42, 0.4)' }
  },
  h_alpha: {
    name: 'Hydrogen-Alpha Narrowband',
    wavelength: '656.28 nm (FWHM 0.5Å)',
    spectralTarget: 'Chromospheric Spicules & Plasma Prominences',
    description: 'Isolates neutral hydrogen Balmer line emission, revealing eruptive prominences and active region magnetic arches.',
    palette: { primary: '#f43f5e', secondary: '#fb7185', bgTint: 'rgba(136, 19, 55, 0.35)' }
  },
  fe_xiv_green: {
    name: 'Fe XIV Coronal Green Line',
    wavelength: '530.3 nm (13-ionized Iron)',
    spectralTarget: '2,000,000K Inner Magnetized Corona',
    description: 'Historic Grotrian green forbidden line tracing high-temperature coronal magnetic flux ropes and helmet streamers.',
    palette: { primary: '#10b981', secondary: '#34d399', bgTint: 'rgba(6, 78, 59, 0.35)' }
  },
  fe_x_red: {
    name: 'Fe X Low-Corona Red Line',
    wavelength: '637.4 nm (9-ionized Iron)',
    spectralTarget: '1,000,000K Coronal Holes & Open Field Footpoints',
    description: 'Highlights cool coronal hole boundaries and low-density open magnetic field funnels driving solar wind acceleration.',
    palette: { primary: '#ef4444', secondary: '#f87171', bgTint: 'rgba(127, 29, 29, 0.35)' }
  },
  he_ii_uv: {
    name: 'He II Extreme UV Band',
    wavelength: '30.4 nm (Ionized Helium)',
    spectralTarget: '80,000K Upper Chromosphere Transition Zone',
    description: 'Deep EUV transition layer imaging solar flare kernels and macro-spicule base attachments.',
    palette: { primary: '#8b5cf6', secondary: '#a78bfa', bgTint: 'rgba(76, 29, 149, 0.35)' }
  },
  wavelet_streamers: {
    name: 'Wavelet Contrast Gradient Tracing',
    wavelength: 'Adaptive Multi-scale Gradient',
    spectralTarget: 'Sub-arcsecond Coronal Filament Edges',
    description: 'High-pass mathematical Laplacian-of-Gaussian spatial filter unveiling magnetic streamer striations to 5 solar radii.',
    palette: { primary: '#06b6d4', secondary: '#22d3ee', bgTint: 'rgba(21, 94, 117, 0.35)' }
  },
  shadow_bands: {
    name: 'Atmospheric Scintillometer (Shadow Bands)',
    wavelength: 'Diffraction Wave Band (400 - 600 nm)',
    spectralTarget: 'Turbulent Boundary Layer Density Waves',
    description: 'High-frequency optical scintillation detector tracking atmospheric wave patterns 60 seconds prior to C2 and post C3.',
    palette: { primary: '#f59e0b', secondary: '#fbbf24', bgTint: 'rgba(120, 53, 15, 0.35)' }
  }
};

/**
 * Lunar limb topographic feature labels for Baily's beads ray-tracing
 */
const LUNAR_FEATURES = [
  'Mare Crisium Ridge',
  'Leibnitz Mountain Peak β',
  'Doerfel Crater Rim',
  'Mare Orientale Outer Ring',
  'Cabeus Basin Crater Gap',
  'Clavius South Wall Spire',
  'Shackleton Rim Notches',
  'Curtius Gap Valley'
];

/**
 * Compute real-time Light Protocol Stage 1 & Stage 2 Telemetry
 */
export function computeLightProtocolTelemetry(
  obscurationPercentage: number,
  sunAltitudeDegrees: number,
  altitudeKm: number = 0,
  activeFilter: OpticalFilterBand = 'broadband'
): AiVisionTelemetry {
  const obscurationNorm = Math.max(0, Math.min(1, obscurationPercentage / 100));
  const isTotality = obscurationPercentage >= 99.85;
  const isNearTotality = obscurationPercentage >= 98.0;
  const isDiamondRingPhase = obscurationPercentage >= 99.0 && obscurationPercentage < 99.9;

  // Unobscured daylight irradiance at given sun altitude (Kasten-Young airmass model)
  const sinAlt = Math.max(0.01, Math.sin((Math.max(0.5, sunAltitudeDegrees) * Math.PI) / 180));
  const airmass = 1 / (sinAlt + 0.50572 * Math.pow(Math.max(0.5, sunAltitudeDegrees) + 6.07995, -1.6364));
  
  // Altitude air density reduction
  const altExtinctionFactor = Math.exp(-altitudeKm / 8.4);
  const atmosphericExtinction = +(0.14 * airmass * altExtinctionFactor).toFixed(4);

  // Baseline daylight flux at surface
  const baselineIrradiance = 1000 * Math.pow(0.7, Math.max(0.2, airmass * altExtinctionFactor)); // W/m^2
  const baselineLux = 115000 * Math.pow(0.72, Math.max(0.2, airmass * altExtinctionFactor));

  // Limb darkening non-linear radiance drop
  const uncoveredFraction = 1 - obscurationNorm;
  // Deep totality flux is the corona (approx 10^-6 of solar disk + sky glow)
  const coronalFloorWm2 = altitudeKm > 15 ? 0.0025 : 0.0045;
  const coronalFloorLux = altitudeKm > 15 ? 0.12 : 0.25;

  let irradianceWm2: number;
  let luxPhotopic: number;

  if (isTotality) {
    irradianceWm2 = +(coronalFloorWm2 + (100 - obscurationPercentage) * 0.008).toFixed(4);
    luxPhotopic = +(coronalFloorLux + (100 - obscurationPercentage) * 0.3).toFixed(2);
  } else {
    // Non-linear limb curve: uncovered fraction ^ 1.35
    const limbCurve = Math.pow(uncoveredFraction, 1.28);
    irradianceWm2 = +(baselineIrradiance * limbCurve + coronalFloorWm2).toFixed(2);
    luxPhotopic = +(baselineLux * limbCurve + coronalFloorLux).toFixed(1);
  }

  // Coronal radiance ratio (in units of 10^-6 B_sun)
  const coronalRadianceRatio = isTotality 
    ? +(1.35 + Math.sin(Date.now() / 3000) * 0.12).toFixed(2)
    : +(1.35 * Math.min(1, Math.max(0.01, uncoveredFraction * 20))).toFixed(2);

  // UV Index calculation
  const uvIndex = isTotality 
    ? 0.0 
    : +Math.max(0, (10 * sinAlt * uncoveredFraction * Math.exp(-0.25 * airmass))).toFixed(1);

  // Color temperature shift (Kelvin)
  // Rayleigh daylight 5800K down to 4200K totality sky
  const colorTemperatureK = Math.round(
    isTotality 
      ? 4150 + (altitudeKm * 30)
      : 5800 - (obscurationNorm * 1650)
  );

  // Spectral flux multi-band breakdown
  const specBase = Math.max(0.0001, irradianceWm2 / 1000);
  const spectralChannels: SpectralChannelFlux = {
    nm380_450_violet: +(0.16 * specBase * (isTotality ? 0.8 : 1.0)).toFixed(4),
    nm450_550_blue_green: +(0.28 * specBase * (isTotality ? 1.15 : 1.0)).toFixed(4),
    nm550_650_yellow_red: +(0.31 * specBase).toFixed(4),
    nm650_750_deep_red: +(0.15 * specBase * (isNearTotality ? 1.2 : 1.0)).toFixed(4),
    nm750_900_near_ir: +(0.10 * specBase * (isNearTotality ? 1.3 : 1.0)).toFixed(4)
  };

  const nirBandFluxWm2 = +(spectralChannels.nm750_900_near_ir * 1000).toFixed(2);

  // Protocol status string
  let protocolStatus: LightProtocolStage1['protocolStatus'] = 'NOMINAL_DAYLIGHT';
  if (isTotality) {
    protocolStatus = 'TOTALITY_CORONA_LOCK';
  } else if (obscurationPercentage >= 95.0) {
    protocolStatus = 'LUM_CRITICAL_DROP';
  } else if (obscurationPercentage >= 5.0) {
    protocolStatus = 'INGRESS_ATTENUATION';
  }

  const stage1: LightProtocolStage1 = {
    irradianceWm2,
    luxPhotopic,
    coronalRadianceRatio,
    uvIndex,
    colorTemperatureK,
    nirBandFluxWm2,
    atmosphericExtinction,
    spectralChannels,
    protocolStatus
  };

  // ---------------------------------------------
  // STAGE 2: OPTICAL PHENOMENON & AI METRICS
  // ---------------------------------------------

  // Baily's Beads Detection
  const beadsDetected = isNearTotality && !isTotality;
  const beadCount = beadsDetected ? Math.max(2, Math.min(8, Math.round((99.9 - obscurationPercentage) * 5))) : 0;
  const beads: BeadCentroid[] = [];
  if (beadsDetected) {
    for (let i = 0; i < beadCount; i++) {
      const angleDeg = (210 + i * 22 + Math.sin(i) * 5) % 360;
      beads.push({
        angleDeg,
        intensity: +(0.4 + (i % 3) * 0.25).toFixed(2),
        lunarFeatureName: LUNAR_FEATURES[i % LUNAR_FEATURES.length]
      });
    }
  }

  // Diamond Ring Detection
  const diamondRingDetected = isDiamondRingPhase;
  const diamondContact = diamondRingDetected 
    ? (obscurationPercentage < 99.5 ? 'C2_INGRESS' : 'C3_EGRESS') 
    : 'NONE';

  // Solar Prominences (Visible in H-alpha and totality)
  const prominencesDetected = isTotality || isNearTotality;
  const prominenceFeatures: ProminenceFeature[] = prominencesDetected ? [
    {
      angleDeg: 42,
      prominenceType: 'Loop',
      heightMm: 48.5,
      plasmaVelocityKms: 180
    },
    {
      angleDeg: 128,
      prominenceType: 'Hedgerow',
      heightMm: 62.0,
      plasmaVelocityKms: 95
    },
    {
      angleDeg: 284,
      prominenceType: 'Eruptive Spicule',
      heightMm: 36.2,
      plasmaVelocityKms: 320
    },
    {
      angleDeg: 340,
      prominenceType: 'Quiescent Arc',
      heightMm: 52.8,
      plasmaVelocityKms: 60
    }
  ] : [];

  // Shadow Bands Scintillation
  const shadowBandsActive = (obscurationPercentage >= 97.0 && obscurationPercentage <= 99.8) && altitudeKm < 12;
  const shadowBands = {
    active: shadowBandsActive,
    waveVelocityMs: shadowBandsActive ? +(3.2 + Math.cos(Date.now() / 2000) * 0.8).toFixed(1) : 0,
    waveSpacingCm: shadowBandsActive ? +(4.5 + Math.sin(Date.now() / 1500) * 1.2).toFixed(1) : 0,
    scintillationIndex: shadowBandsActive ? +(0.78 - altitudeKm * 0.05).toFixed(3) : 0.012,
    frequencyHz: shadowBandsActive ? 8.4 : 0,
    turbulenceLevel: shadowBandsActive ? (altitudeKm < 3 ? 'VORTEX' as const : 'MODERATE' as const) : 'QUIESCENT' as const
  };

  const stage2: LightProtocolStage2 = {
    activeFilter,
    filterWavelengthNm: FILTER_METADATA[activeFilter].wavelength,
    bailysBeads: {
      detected: beadsDetected,
      count: beadCount,
      beads,
      flashDurationRemainingSec: beadsDetected ? +(12 - (obscurationPercentage - 98.0) * 6).toFixed(1) : 0
    },
    diamondRing: {
      detected: diamondRingDetected,
      contactType: diamondContact,
      flashIntensity: diamondRingDetected ? +(75 + Math.random() * 20).toFixed(1) : 0,
      glareApertureStop: diamondRingDetected ? 4.5 : 0
    },
    prominences: {
      detected: prominencesDetected,
      count: prominenceFeatures.length,
      maxHeightKm: prominencesDetected ? 62000 : 0,
      features: prominenceFeatures
    },
    shadowBands,
    coronalMagneticTopology: {
      dipoleTiltDeg: 11.4,
      streamerCount: 6,
      cmeThreatLevel: 'LOW',
      fieldSymmetry: 'High Solar Minimum Dipole + Quadrupole Flaring'
    },
    neuralMetrics: {
      inferenceFps: 59.8,
      neuralConfidence: +(97.8 + Math.sin(Date.now() / 4000) * 1.5).toFixed(1),
      latencyMs: 14.2,
      activeModel: 'Light-Protocol-CNN-v2.8-FP16'
    }
  };

  return {
    timestamp: Date.now(),
    stage1,
    stage2
  };
}
