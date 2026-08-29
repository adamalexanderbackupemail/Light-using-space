export interface LatLon {
  lat: number;
  lon: number;
}

export interface EclipseTimeWindow {
  startPartial: string; // UTC HH:MM:SS
  startTotality: string; // UTC HH:MM:SS
  peakTotality: string; // UTC HH:MM:SS
  endTotality: string; // UTC HH:MM:SS
  endPartial: string; // UTC HH:MM:SS
  durationSeconds: number; // Duration of totality in seconds
}

export interface ObservationStation {
  id: string;
  name: string;
  country: 'Greenland' | 'Iceland' | 'Spain' | 'Ocean' | 'Custom' | 'United States' | 'European Union' | 'France' | 'International' | string;
  countryCode: 'GL' | 'IS' | 'ES' | 'US' | 'EU' | 'FR' | 'INTL' | 'CUSTOM' | string;
  coords: LatLon;
  elevationMeters?: number;
  description: string;
  weatherProspects: string;
  eclipseTimes: EclipseTimeWindow;
  maxSunAltitude: number; // Degrees at peak
  isCustom?: boolean;
}

export interface EclipseMilestone {
  id: string;
  timeUTC: string; // HH:MM:SS
  timeSeconds: number; // Seconds since midnight UTC
  title: string;
  country: 'Greenland' | 'Iceland' | 'Spain' | 'Global';
  description: string;
  targetCoords?: LatLon;
  stationId?: string;
}

export interface SimulationState {
  currentTimestamp: number; // Seconds since midnight Aug 12, 2026 UTC
  isPlaying: boolean;
  speedMultiplier: number; // 1, 5, 20, 60, 300, 600, 1800
  selectedStationId: string;
  customStation: ObservationStation | null;
  cameraMode: 'free' | 'follow-shadow' | 'focused-station' | 'top-down' | 'spain-fixed';
  showPathLine: boolean;
  showPenumbra: boolean;
  showDayNightTerminator: boolean;
  showCelestialIcons?: boolean;
  showSkyView: boolean;
}

export interface TelemetryReadout {
  obscurationPercentage: number; // 0 to 100
  sunAltitudeDegrees: number;
  currentPhase: 'No Eclipse' | 'Partial (Ingress)' | 'Diamond Ring!' | 'TOTALITY!' | 'Partial (Egress)' | 'Sunset During Eclipse';
  timeToNextPhase: string;
  distanceToUmbraKm: number;
}

export interface CountryTimeInfo {
  country: string;
  code: string;
  timezoneName: string;
  utcOffsetHours: number;
  localTimeFormatted: string;
  isEclipseActiveNow: boolean;
  isTotalityNow: boolean;
  flagEmoji: string;
}

export interface PilotCapture {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  altitude: string;
  visualType: 'orbital_shadow' | 'stratosphere_corona' | 'cockpit_hud' | 'diamond_ring' | 'curved_earth_shadow';
  focalLength: string;
  iso: string;
  aspectRatio?: string;
  accentColor?: string;
}

export interface CockpitTelemetry {
  pitch: number; // degrees
  roll: number; // degrees
  heading: number; // degrees
  gForce: number;
  o2CabinPsi: number;
  sunTrackerAngle: number;
  machNumber: number;
  altitudeFt: number;
  airspeedKmh: number;
  verticalSpeedFpm: number;
}

export interface SpacePilot {
  id: string;
  name: string;
  callsign: string;
  role: string;
  category: 'orbital' | 'supersonic' | 'stratospheric' | 'arctic';
  agency: string;
  country: string;
  countryCode: 'US' | 'EU' | 'IS' | 'ES' | 'FR' | 'INTL';
  flagEmoji: string;
  vesselName: string;
  vesselType: string;
  vesselIcon: string;
  flightAltitudeKm: number;
  altitudeDisplay: string;
  speedDisplay: string;
  machNumber: number;
  interceptCoordinates: LatLon;
  interceptTimeSeconds: number;
  interceptTimeUTC: string;
  interceptTotalityDuration: string;
  missionBriefing: string;
  pilotBio: string;
  keyInstruments: string[];
  flightLogEntry: string;
  audioChatterText?: string;
  flightTrajectory?: LatLon[];
  galleryCaptures: PilotCapture[];
  cockpitTelemetry: CockpitTelemetry;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'oracle';
  text: string;
  timestamp: string;
}

// -------------------------------------------------------------
// AI-VISION & LIGHT PROTOCOL SUITE INTERFACES (Stage 1 & Stage 2)
// -------------------------------------------------------------

export type OpticalFilterBand = 
  | 'broadband'
  | 'h_alpha'
  | 'fe_xiv_green'
  | 'fe_x_red'
  | 'he_ii_uv'
  | 'wavelet_streamers'
  | 'shadow_bands';

export interface SpectralChannelFlux {
  nm380_450_violet: number; // W/m^2/nm
  nm450_550_blue_green: number;
  nm550_650_yellow_red: number;
  nm650_750_deep_red: number;
  nm750_900_near_ir: number;
}

export interface LightProtocolStage1 {
  irradianceWm2: number; // Direct normal solar irradiance (1000 down to ~0.004 W/m^2)
  luxPhotopic: number; // Photopic illuminance (120,000 down to ~0.15 lux)
  coronalRadianceRatio: number; // Relative to solar disk (10^-6 B_sun)
  uvIndex: number; // UV flux index (0 - 11+)
  colorTemperatureK: number; // Kelvin (5800K down to 4100K during totality)
  nirBandFluxWm2: number; // Near-Infrared band flux
  atmosphericExtinction: number; // Airmass extinction coefficient k_lambda
  spectralChannels: SpectralChannelFlux;
  protocolStatus: 'NOMINAL_DAYLIGHT' | 'INGRESS_ATTENUATION' | 'LUM_CRITICAL_DROP' | 'TOTALITY_CORONA_LOCK' | 'EGRESS_RECOVERY';
}

export interface BeadCentroid {
  angleDeg: number;
  intensity: number;
  lunarFeatureName: string;
}

export interface ProminenceFeature {
  angleDeg: number;
  prominenceType: 'Hedgerow' | 'Loop' | 'Quiescent Arc' | 'Eruptive Spicule';
  heightMm: number;
  plasmaVelocityKms: number;
}

export interface LightProtocolStage2 {
  activeFilter: OpticalFilterBand;
  filterWavelengthNm: string;
  bailysBeads: {
    detected: boolean;
    count: number;
    beads: BeadCentroid[];
    flashDurationRemainingSec: number;
  };
  diamondRing: {
    detected: boolean;
    contactType: 'C2_INGRESS' | 'C3_EGRESS' | 'NONE';
    flashIntensity: number; // 0 - 100%
    glareApertureStop: number; // f-stop compensation
  };
  prominences: {
    detected: boolean;
    count: number;
    maxHeightKm: number;
    features: ProminenceFeature[];
  };
  shadowBands: {
    active: boolean;
    waveVelocityMs: number;
    waveSpacingCm: number;
    scintillationIndex: number;
    frequencyHz: number;
    turbulenceLevel: 'MINIMAL' | 'MODERATE' | 'VORTEX' | 'QUIESCENT';
  };
  coronalMagneticTopology: {
    dipoleTiltDeg: number;
    streamerCount: number;
    cmeThreatLevel: 'LOW' | 'NORMAL' | 'ELEVATED';
    fieldSymmetry: string;
  };
  neuralMetrics: {
    inferenceFps: number;
    neuralConfidence: number; // 0 - 100%
    latencyMs: number;
    activeModel: string;
  };
}

export interface AiVisionTelemetry {
  timestamp: number;
  stage1: LightProtocolStage1;
  stage2: LightProtocolStage2;
}

// -------------------------------------------------------------
// LIGHT-FRONTIER: DEEP SOLAR PHYSICS & RELATIVITY SUITE
// -------------------------------------------------------------

export interface StokesPolarimetry {
  stokesI: number; // Total intensity
  stokesQ: number; // Horizontal vs Vertical Linear Polarization
  stokesU: number; // +45 vs -45 Linear Polarization
  stokesV: number; // Circular Polarization (Hanle / Zeeman magnetic effect)
  degreeOfLinearPolarization: number; // DoLP (%) 0 - 65%
  polarizationAngleDeg: number; // Chi angle (0 - 180 deg)
  scatteringRegime: 'Thomson Electron Scattering' | 'Dust Mie Scattering (F-Corona)' | 'Hanle Magnetic Resonant';
  electronDensityCm3: number; // Coronal plasma density (e.g. 2.4e8 cm^-3)
}

export interface EinsteinDeflectionStar {
  id: string;
  name: string;
  spectralType: string;
  apparentMagnitude: number;
  radialDistanceSolarRadii: number; // b / R_sun
  theoreticalDeflectionArcsec: number; // delta_theta = 1.751'' * (R_sun / b)
  measuredDeflectionArcsec: number;
  positionAngleDeg: number;
  relativityResidualMilliarcsec: number;
}

export interface FrontierObservatoryTarget {
  id: string;
  name: string;
  agency: string;
  orbitType: 'L1 Halo' | 'Heliocentric Perihelion' | 'High-Eccentric Orbit' | 'Stratospheric 38km' | 'Formation-Flying LEO';
  primaryInstrument: string;
  apertureMm: number;
  occulterDistanceM: number;
  fovSolarRadii: string;
  scienceFocus: string;
  status: 'OPERATIONAL' | 'COORDINATED_INTERCEPT' | 'TELEMETRY_SYNC';
  liveDataFeed: {
    solarWindSpeedKms: number;
    magneticFieldBtNt: number;
    coronalTemperatureMK: number; // Million Kelvin
    radioFluxSfu: number; // 10.7cm flux (SFU)
  };
}

export interface LightFrontierTelemetry {
  timestamp: number;
  polarimetry: StokesPolarimetry;
  einsteinRelativity: {
    active: boolean;
    testedStarCount: number;
    maxDeflectionArcsec: number;
    eddingtonConfirmationSigma: number;
    stars: EinsteinDeflectionStar[];
  };
  observatories: FrontierObservatoryTarget[];
  radioSonification: {
    f10_7FluxSfu: number;
    alfvenFrequencyHz: number;
    plasmaWaveMode: 'Langmuir Whistler' | 'Coronal Loop Standing Wave' | 'Fast Magnetosonic';
    coronalAudioActive: boolean;
  };
}


