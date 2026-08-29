import { SpacePilot } from '../types';

export const SPACE_PILOTS: SpacePilot[] = [
  {
    id: 'pilot-iss-rostova',
    name: 'Commander Elena Rostova',
    callsign: 'ORBITAL-75',
    role: 'ISS Expedition 75 Commander',
    category: 'orbital',
    agency: 'ESA / NASA International Space Station',
    country: 'European Union / International',
    countryCode: 'EU',
    flagEmoji: '🇪🇺',
    vesselName: 'ISS Cupola Observation Pod (Expedition 75)',
    vesselType: 'Low Earth Orbit Microgravity Laboratory',
    vesselIcon: '🛰️',
    flightAltitudeKm: 418,
    altitudeDisplay: '418 km (LEO Orbit)',
    speedDisplay: '27,600 km/h (7.67 km/s / Mach 22.4)',
    machNumber: 22.4,
    interceptCoordinates: { lat: 62.2, lon: -23.8 },
    interceptTimeSeconds: 17 * 3600 + 48 * 60, // 17:48:00 UTC
    interceptTimeUTC: '5:48:00 PM (UTS)',
    interceptTotalityDuration: '2m 45s (Orbital Transit)',
    missionBriefing:
      'Position the International Space Station over the North Atlantic to capture high-resolution multispectral imagery of the Moon’s 100km umbral shadow spot as it races across Greenland’s ice sheet and Iceland’s volcanic coastline.',
    pilotBio:
      'Aerospace engineer and veteran of three long-duration spaceflights with over 450 cumulative days in orbit. Specializes in orbital astrophysics observation, optical payloads, and robotic arm rendezvous operations.',
    keyInstruments: [
      'Nikon Z9 + Nikkor 800mm f/5.6E FL ED VR Optical Pod',
      'Multispectral Atmospheric Limb Spectrometer',
      'Cupola 7-Window Optical Array with Quartz Solar Filters',
      'High-Speed CMOS Shadow Edge Photometer'
    ],
    flightLogEntry:
      '"At 17:48 UTC, the Moon’s umbral shadow emerged into our Cupola view like a deep abyss sliding across the bright blue curve of Earth. The contrast against the Arctic ice sheet is breathtaking—a complete hole in daylight surrounded by an unbroken 360° orange sunset twilight ring."',
    audioChatterText: 'Houston, Station on Space-to-Ground 1. Visual contact on the umbra over the North Atlantic. Shadow edge is crisp and dark. Initiating high-speed corona sequence now.',
    flightTrajectory: [
      { lat: 66.5, lon: -35.0 },
      { lat: 64.0, lon: -29.0 },
      { lat: 62.2, lon: -23.8 },
      { lat: 59.8, lon: -18.2 },
      { lat: 56.5, lon: -12.0 }
    ],
    cockpitTelemetry: {
      pitch: -12.5,
      roll: 2.1,
      heading: 135.0,
      gForce: 0.0,
      o2CabinPsi: 14.7,
      sunTrackerAngle: 28.4,
      machNumber: 22.4,
      altitudeFt: 1371391,
      airspeedKmh: 27600,
      verticalSpeedFpm: 0
    },
    galleryCaptures: [
      {
        id: 'iss-cap-1',
        title: 'Umbral Core Over Iceland & North Atlantic',
        subtitle: 'Expedition 75 Cupola Capture (418 km Altitude)',
        description: 'The pitch-black ellipse of totality spans ~110km across the ocean waters south of Reykjavík, enveloped in an unbroken circular atmospheric twilight horizon.',
        altitude: '418 km LEO',
        visualType: 'orbital_shadow',
        focalLength: '50mm f/4.0',
        iso: 'ISO 200',
        accentColor: '#38bdf8'
      },
      {
        id: 'iss-cap-2',
        title: 'Solar Corona Above the Earth Limb',
        subtitle: 'Space-Based Telephoto Observation',
        description: 'Free from atmospheric turbulence and water vapor, the delicate streamers of the solar corona extend over 4 solar radii into deep space.',
        altitude: '418 km LEO',
        visualType: 'stratosphere_corona',
        focalLength: '800mm f/5.6',
        iso: 'ISO 800',
        accentColor: '#f59e0b'
      },
      {
        id: 'iss-cap-3',
        title: 'Shadow Egress Across Cantabrian Sea',
        subtitle: 'Orbital Wide-Field Sensor',
        description: 'The shadow sweeps toward northern Spain at 2,400 km/h as the ISS orbits southeast towards the Mediterranean terminator line.',
        altitude: '415 km LEO',
        visualType: 'curved_earth_shadow',
        focalLength: '24mm f/2.8',
        iso: 'ISO 400',
        accentColor: '#00f2fe'
      }
    ]
  },
  {
    id: 'pilot-wb57-sterling',
    name: 'Col. Jack "Vapor" Sterling',
    callsign: 'VAPOR-01',
    role: 'NASA Stratospheric Research Pilot',
    category: 'stratospheric',
    agency: 'NASA Airborne Science Program',
    country: 'United States',
    countryCode: 'US',
    flagEmoji: '🇺🇸',
    vesselName: 'NASA WB-57F Canberra (N926NA)',
    vesselType: 'Twin-Turbofan High-Altitude Research Aircraft',
    vesselIcon: '✈️',
    flightAltitudeKm: 18.3,
    altitudeDisplay: '18.3 km (60,000 ft / FL600)',
    speedDisplay: '820 km/h (Mach 0.78)',
    machNumber: 0.78,
    interceptCoordinates: { lat: 56.5, lon: -20.3 },
    interceptTimeSeconds: 18 * 3600 + 5 * 60, // 18:05:00 UTC
    interceptTimeUTC: '6:05:00 PM (UTS)',
    interceptTotalityDuration: '4m 15s (Extended Airborne Track)',
    missionBriefing:
      'Execute high-altitude stratospheric transect at Flight Level 600 along the eclipse center line in the North Atlantic. Keep the nose-mounted stabilized camera package locked onto the Sun to analyze the inner corona and solar polar magnetic field in mid-infrared wavelengths.',
    pilotBio:
      'Former USAF U-2 test pilot and veteran of 3,200 flight hours in the WB-57 and ER-2 high-altitude platforms. Has flown scientific sorties studying polar vortex dynamics, cosmic dust collection, and three previous total solar eclipse airborne chases.',
    keyInstruments: [
      'Dual-Axis Stabilized Gimbaled Solar Coronagraph',
      'High-Speed SWIR Corona Spectropolarimeter',
      'Mid-IR Stratospheric Photometer',
      'Full-Cockpit HD HUD Video System'
    ],
    flightLogEntry:
      '"At FL600 the sky is deep indigo-black even before totality hits. As the umbra overtook us from behind, the aircraft was engulfed in an ethereal twilight calm. The corona snapped into view with razor sharpness—completely free of 90% of Earth’s atmosphere and moisture."',
    audioChatterText: 'Shadow Control, Vapor-01 is established on heading 142 at FL600, Mach .78. Sun acquisition locked on gimbal channel Alpha. Totality intercept in 30 seconds.',
    flightTrajectory: [
      { lat: 59.0, lon: -22.5 },
      { lat: 57.8, lon: -21.4 },
      { lat: 56.5, lon: -20.3 },
      { lat: 55.2, lon: -19.1 },
      { lat: 53.9, lon: -17.9 }
    ],
    cockpitTelemetry: {
      pitch: 1.8,
      roll: 0.0,
      heading: 142.0,
      gForce: 1.02,
      o2CabinPsi: 4.2,
      sunTrackerAngle: 18.2,
      machNumber: 0.78,
      altitudeFt: 60000,
      airspeedKmh: 820,
      verticalSpeedFpm: 0
    },
    galleryCaptures: [
      {
        id: 'wb57-cap-1',
        title: 'Corona & Solar Prominences at 60,000 Ft',
        subtitle: 'NASA Airborne Science Payload',
        description: 'Dramatic ruby-red solar prominences leaping from the Moon’s limb captured through the nose-mounted stabilized H-Alpha coronagraph.',
        altitude: '60,000 ft (FL600)',
        visualType: 'stratosphere_corona',
        focalLength: '1200mm f/8.0',
        iso: 'ISO 100',
        accentColor: '#f59e0b'
      },
      {
        id: 'wb57-cap-2',
        title: 'Cockpit View: Entering the Umbral Darkness',
        subtitle: 'Pilot Left Window Perspective',
        description: 'The curvature of the stratosphere glows in a golden amber twilight while the core sky overhead turns to midnight black.',
        altitude: '60,000 ft (FL600)',
        visualType: 'cockpit_hud',
        focalLength: '35mm f/2.0',
        iso: 'ISO 640',
        accentColor: '#00f2fe'
      },
      {
        id: 'wb57-cap-3',
        title: 'Diamond Ring Sparkle Across the Jet Wing',
        subtitle: 'Second Contact (C2) Airborne Transition',
        description: 'A single bead of sunlight explodes through a lunar valley, casting metallic reflections across the WB-57’s long research wing.',
        altitude: '60,000 ft (FL600)',
        visualType: 'diamond_ring',
        focalLength: '70mm f/4.0',
        iso: 'ISO 200',
        accentColor: '#fbbf24'
      }
    ]
  },
  {
    id: 'pilot-concorde-deville',
    name: 'Capt. Pierre Deville',
    callsign: 'ECLIPSE CHASER-001',
    role: 'Supersonic Intercept Commander',
    category: 'supersonic',
    agency: 'Supersonic Astrophysics Heritage & Modern Mach 2.0 Flight',
    country: 'France',
    countryCode: 'FR',
    flagEmoji: '🇫🇷',
    vesselName: 'Concorde Mach 2.05 Research Interceptor ("Alpha-Foxtrot")',
    vesselType: 'Supersonic Commercial Transport / High-Altitude Research Variant',
    vesselIcon: '⚡',
    flightAltitudeKm: 17.7,
    altitudeDisplay: '17.7 km (58,000 ft / FL580)',
    speedDisplay: '2,180 km/h (Mach 2.05)',
    machNumber: 2.05,
    interceptCoordinates: { lat: 65.8, lon: -25.5 },
    interceptTimeSeconds: 17 * 3600 + 45 * 60, // 17:45:00 UTC
    interceptTimeUTC: '5:45:00 PM (UTS)',
    interceptTotalityDuration: '48m 30s (Supersonic Shadow Ride)',
    missionBriefing:
      'Honor the legendary 1973 Concorde 001 solar eclipse flight by flying along the 2026 track off the coast of Iceland at Mach 2.05. By flying at supersonic speed in the direction of the shadow, the team extends totality from 2 minutes on the ground to over 48 minutes of continuous scientific observation.',
    pilotBio:
      'Veteran French Air Force fighter pilot and supersonic flight instructor with over 4,000 hours in supersonic airframes. Dedicated astronomical flight coordinator who computed the exact geodesic interception vector off Iceland’s Westfjords.',
    keyInstruments: [
      'Crown-Mounted Optical Quartz Roof Portholes',
      'Dual High-Cadence Solar Magnetographs',
      'Gyro-Stabilized 4K High-Speed Solar Prominence Camera',
      'Cabin Altitude & Mach Telemetry Logging Suite'
    ],
    flightLogEntry:
      '"At Mach 2.05, the aircraft feels like a time machine. The shadow, which travels at over 3,000 km/h, catches us slowly rather than instantly. We rode the umbral core for nearly three quarters of an hour—long enough to observe dynamic plasma ejections in the corona in real-time."',
    audioChatterText: 'Reykjavik Radar, Chaser-01 is supersonic, Mach 2.05 at FL580. Shadow contact confirmed. We are locked in the center line for the next 45 minutes.',
    flightTrajectory: [
      { lat: 68.2, lon: -26.4 },
      { lat: 67.0, lon: -26.0 },
      { lat: 65.8, lon: -25.5 },
      { lat: 64.5, lon: -25.0 },
      { lat: 63.2, lon: -24.3 }
    ],
    cockpitTelemetry: {
      pitch: 2.5,
      roll: -0.5,
      heading: 168.0,
      gForce: 1.05,
      o2CabinPsi: 11.2,
      sunTrackerAngle: 24.8,
      machNumber: 2.05,
      altitudeFt: 58000,
      airspeedKmh: 2180,
      verticalSpeedFpm: 0
    },
    galleryCaptures: [
      {
        id: 'concorde-cap-1',
        title: '48-Minute Totality: Extended Corona Streamers',
        subtitle: 'Roof Porthole Multi-Exposure Composite',
        description: 'Deep exposures reveal faint, outer coronal magnetic loops extending millions of miles into interplanetary space.',
        altitude: '58,000 ft (FL580)',
        visualType: 'stratosphere_corona',
        focalLength: '400mm f/4.0',
        iso: 'ISO 400',
        accentColor: '#f59e0b'
      },
      {
        id: 'concorde-cap-2',
        title: 'Mach 2.05 Shockwave in Moon Shadow',
        subtitle: 'Stratospheric Condensation & Twilight Ring',
        description: 'Vapor condensation over the delta wings illuminated by the 360° sunset glow at the boundary of the umbral shadow.',
        altitude: '58,000 ft (FL580)',
        visualType: 'cockpit_hud',
        focalLength: '28mm f/2.8',
        iso: 'ISO 800',
        accentColor: '#38bdf8'
      },
      {
        id: 'concorde-cap-3',
        title: 'Icelandic Coastline Under Deep Shadow',
        subtitle: 'Forward Visor View Towards Snæfellsnes',
        description: 'Looking forward as the shadow plunges the glaciers and volcanic peaks of western Iceland into sudden twilight.',
        altitude: '58,000 ft (FL580)',
        visualType: 'curved_earth_shadow',
        focalLength: '50mm f/1.8',
        iso: 'ISO 200',
        accentColor: '#00f2fe'
      }
    ]
  },
  {
    id: 'pilot-typhoon-mendez',
    name: 'Major Carlos "Halcón" Mendez',
    callsign: 'HALCÓN-12',
    role: 'Spanish Air & Space Force Interceptor',
    category: 'supersonic',
    agency: 'Ejército del Aire y del Espacio (Ala 14)',
    country: 'Spain',
    countryCode: 'ES',
    flagEmoji: '🇪🇸',
    vesselName: 'Eurofighter EF-2000 Typhoon ("C.16")',
    vesselType: 'Twin-Engine Canard-Delta Multirole Interceptor',
    vesselIcon: '✈️',
    flightAltitudeKm: 14.6,
    altitudeDisplay: '14.6 km (48,000 ft / FL480)',
    speedDisplay: '1,920 km/h (Mach 1.82)',
    machNumber: 1.82,
    interceptCoordinates: { lat: 43.5, lon: -4.8 },
    interceptTimeSeconds: 18 * 3600 + 28 * 60, // 18:28:00 UTC
    interceptTimeUTC: '6:28:00 PM (UTS)',
    interceptTotalityDuration: '3m 50s (High-Altitude Dash)',
    missionBriefing:
      'Fly high-altitude supersonic CAP across the Bay of Biscay and Cantabrian mountain range as the umbral shadow makes landfall on mainland Spain. Utilize modified FLIR optical tracking systems to measure atmospheric temperature drops and ionospheric disturbances during rapid totality onset.',
    pilotBio:
      'Senior fighter weapons instructor with 2,400 hours in the Eurofighter Typhoon and F/A-18 Hornet. Stationed at Los Llanos Air Base in Albacete, specializing in high-altitude performance profiles and advanced electro-optical sensor integration.',
    keyInstruments: [
      'Litening V Electro-Optical / Infrared Solar Pod',
      'PIRATE Forward-Looking Infrared Thermal Sensor',
      'Multi-Function Cockpit Color Display Telemetry Suite',
      'Helmet-Mounted Symbology System (HMSS)'
    ],
    flightLogEntry:
      '"Crossing into totality over the Picos de Europa at Mach 1.8 was unforgettable. The shadow looked like an immense dark cylinder dropping from space straight into the Iberian plateau. In seconds, the cockpit exterior ambient temp dropped by 18°C."',
    audioChatterText: 'Pegaso Control, Halcon-12 is supersonic FL480 passing A Coruña radial. Shadow edge contact visually confirmed. Corona is brilliant on our HUD.',
    flightTrajectory: [
      { lat: 45.0, lon: -7.5 },
      { lat: 44.2, lon: -6.1 },
      { lat: 43.5, lon: -4.8 },
      { lat: 42.6, lon: -3.4 },
      { lat: 41.8, lon: -1.9 }
    ],
    cockpitTelemetry: {
      pitch: 3.2,
      roll: 1.4,
      heading: 128.0,
      gForce: 1.4,
      o2CabinPsi: 8.9,
      sunTrackerAngle: 7.8,
      machNumber: 1.82,
      altitudeFt: 48000,
      airspeedKmh: 1920,
      verticalSpeedFpm: 450
    },
    galleryCaptures: [
      {
        id: 'typhoon-cap-1',
        title: 'Eurofighter HUD: Solar Corona Over Spain',
        subtitle: 'Head-Up Display Overlay (FL480)',
        description: 'Flight telemetry reticle framing the brilliant silver corona with the Cantabrian coastline visible below under golden twilight.',
        altitude: '48,000 ft (FL480)',
        visualType: 'cockpit_hud',
        focalLength: '50mm HUD Pod',
        iso: 'ISO 320',
        accentColor: '#38bdf8'
      },
      {
        id: 'typhoon-cap-2',
        title: 'Sunset Totality Over the Pyrenees & Ebro Basin',
        subtitle: 'High-Speed Telephoto Capture',
        description: 'The eclipsed sun hovers just above the western mountain horizon, casting long dramatic purple shadows across northern Spain.',
        altitude: '48,000 ft (FL480)',
        visualType: 'stratosphere_corona',
        focalLength: '300mm f/2.8',
        iso: 'ISO 160',
        accentColor: '#f59e0b'
      },
      {
        id: 'typhoon-cap-3',
        title: 'Diamond Ring Flash Over Basque Country',
        subtitle: 'Third Contact (C3) Re-emergence',
        description: 'The return of sunlight blinds the forward FLIR sensor with intense photonic flare as the Typhoon cruises southeast towards Zaragoza.',
        altitude: '48,000 ft (FL480)',
        visualType: 'diamond_ring',
        focalLength: '85mm f/1.4',
        iso: 'ISO 100',
        accentColor: '#fbbf24'
      }
    ]
  },
  {
    id: 'pilot-perlan-lindqvist',
    name: 'Dr. Soren Lindqvist',
    callsign: 'PERLAN-STRATO',
    role: 'High-Altitude Stratospheric Glider Pilot',
    category: 'stratospheric',
    agency: 'Airbus Perlan Mission II / Arctic Aero-Science',
    country: 'Iceland / Scandinavia',
    countryCode: 'IS',
    flagEmoji: '🇮🇸',
    vesselName: 'Perlan II Pressurized High-Altitude Wave Glider',
    vesselType: 'Zero-Emission High-Altitude Stratospheric Sailplane',
    vesselIcon: '🪂',
    flightAltitudeKm: 21.3,
    altitudeDisplay: '21.3 km (70,000 ft / FL700)',
    speedDisplay: '650 km/h (Mach 0.62 at FL700)',
    machNumber: 0.62,
    interceptCoordinates: { lat: 71.2, lon: -22.5 },
    interceptTimeSeconds: 17 * 3600 + 36 * 60, // 17:36:00 UTC
    interceptTimeUTC: '5:36:00 PM (UTS)',
    interceptTotalityDuration: '2m 35s (Pure Silent Glide)',
    missionBriefing:
      'Ride the stratospheric mountain waves over Greenland’s eastern fjords to reach 70,000 feet. Conduct zero-vibration, zero-emission scientific measurements of atmospheric gravity wave disruption caused by rapid cooling under the Moon’s shadow.',
    pilotBio:
      'Atmospheric physicist and record-setting glider pilot with multiple flights above 60,000 feet in the polar stratosphere. Pioneer of clean-air astronomical observation using unpowered high-altitude sailplanes.',
    keyInstruments: [
      'Cryogenic Infrared Shadow-Edge Spectrometer',
      'Atmospheric Gravity Wave Micro-Barometer Array',
      'Zero-Vibration Optical Solar Prominence Sensor',
      'Pressurized Dual-Dome Cockpit Optical Window'
    ],
    flightLogEntry:
      '"At 70,000 feet there is no engine sound—only the whisper of thin air over composite wings. When the shadow enveloped us over Scoresby Sund, the silence was total. The stars and planets burned with steady, unblinking intensity in the black stratosphere."',
    audioChatterText: 'Kulusuk Flight Service, Perlan-2 is soaring on polar wave at FL700. True airspeed 350 knots. Barometer logging shadow pressure drop.',
    flightTrajectory: [
      { lat: 73.0, lon: -24.0 },
      { lat: 72.1, lon: -23.2 },
      { lat: 71.2, lon: -22.5 },
      { lat: 70.3, lon: -21.8 },
      { lat: 69.4, lon: -21.0 }
    ],
    cockpitTelemetry: {
      pitch: 0.8,
      roll: 3.5,
      heading: 155.0,
      gForce: 1.0,
      o2CabinPsi: 14.5,
      sunTrackerAngle: 25.4,
      machNumber: 0.62,
      altitudeFt: 70000,
      airspeedKmh: 650,
      verticalSpeedFpm: 120
    },
    galleryCaptures: [
      {
        id: 'perlan-cap-1',
        title: 'Scoresby Sund Icebergs Beneath Totality',
        subtitle: '70,000 Ft Stratospheric Glider View',
        description: 'Immense icebergs in Greenland’s deepest fjord rendered in an otherworldly indigo twilight beneath the shining solar corona.',
        altitude: '70,000 ft (FL700)',
        visualType: 'orbital_shadow',
        focalLength: '35mm f/2.8',
        iso: 'ISO 400',
        accentColor: '#38bdf8'
      },
      {
        id: 'perlan-cap-2',
        title: 'Unfiltered Solar Corona from FL700',
        subtitle: 'Zero-Vibration Optical Bench',
        description: 'Ultra-fine filamentary detail in the solar corona captured without engine vibration or atmospheric distortion.',
        altitude: '70,000 ft (FL700)',
        visualType: 'stratosphere_corona',
        focalLength: '600mm f/4.0',
        iso: 'ISO 100',
        accentColor: '#f59e0b'
      }
    ]
  },
  {
    id: 'pilot-dragon-lin',
    name: 'Payload Specialist Maya Lin',
    callsign: 'POLARIS-ECLIPSE',
    role: 'Commercial Orbital Astronaut & Solar Astronomer',
    category: 'orbital',
    agency: 'Polaris Commercial Orbital Science Mission',
    country: 'United States',
    countryCode: 'US',
    flagEmoji: '🇺🇸',
    vesselName: 'Crew Dragon "Resilience" (Astronomy Cupola Edition)',
    vesselType: 'Commercial Crewed Orbital Spacecraft',
    vesselIcon: '🚀',
    flightAltitudeKm: 340,
    altitudeDisplay: '340 km (Low Earth Orbit)',
    speedDisplay: '27,550 km/h (Mach 22.3)',
    machNumber: 22.3,
    interceptCoordinates: { lat: 48.5, lon: -13.5 },
    interceptTimeSeconds: 18 * 3600 + 20 * 60, // 18:20:00 UTC
    interceptTimeUTC: '6:20:00 PM (UTS)',
    interceptTotalityDuration: '3m 10s (Orbital Crossing)',
    missionBriefing:
      'Fly a dedicated high-inclination polar orbit intersecting the eclipse path over the Bay of Biscay. Perform ultraviolet and extreme-UV imaging of the corona using an external robotic boom while broadcasting 8K 360° video to classrooms worldwide.',
    pilotBio:
      'Astrophysicist and private commercial astronaut. Led development of the orbital solar UV coronagraph and trained for two years in EVA and high-G spacecraft rendezvous dynamics.',
    keyInstruments: [
      'External Boom UV/EUV Solar Coronagraph',
      '8K 360-Degree Spherical Space Dome Camera',
      'Laser Gyro Satellite Attitude Reference Unit',
      'Touchscreen Flight Navigation & Solar Targeting Console'
    ],
    flightLogEntry:
      '"Looking through the 360° forward dome as we crossed the umbra over the Atlantic was sublime. The Moon looked like a black shield floating in front of an incandescent star, with Earth glowing below in twilight blues and golds."',
    audioChatterText: 'Hawthorne, Dragon Eclipse is nominal. Boom camera fully deployed and streaming UV corona data. Visuals are stunning.',
    flightTrajectory: [
      { lat: 53.0, lon: -20.0 },
      { lat: 50.8, lon: -16.8 },
      { lat: 48.5, lon: -13.5 },
      { lat: 46.2, lon: -10.1 },
      { lat: 43.8, lon: -6.5 }
    ],
    cockpitTelemetry: {
      pitch: -15.0,
      roll: 0.0,
      heading: 138.0,
      gForce: 0.0,
      o2CabinPsi: 14.7,
      sunTrackerAngle: 12.5,
      machNumber: 22.3,
      altitudeFt: 1115485,
      airspeedKmh: 27550,
      verticalSpeedFpm: 0
    },
    galleryCaptures: [
      {
        id: 'dragon-cap-1',
        title: '360° Space Dome: The Umbra Over Western Europe',
        subtitle: 'Orbital Panoramic Sensor (340 km)',
        description: 'The black circle of totality touches the coastline of France and Spain with the deep blue Atlantic wrapping around the horizon.',
        altitude: '340 km LEO',
        visualType: 'curved_earth_shadow',
        focalLength: '15mm Fisheye',
        iso: 'ISO 200',
        accentColor: '#38bdf8'
      },
      {
        id: 'dragon-cap-2',
        title: 'Extreme UV Corona Streamers',
        subtitle: 'Robotic Boom Solar Imager',
        description: 'False-color extreme ultraviolet imagery revealing coronal magnetic heating channels above solar active regions.',
        altitude: '340 km LEO',
        visualType: 'stratosphere_corona',
        focalLength: 'UV Coronagraph',
        iso: 'EUV Sensor',
        accentColor: '#a855f7'
      }
    ]
  },
  {
    id: 'pilot-falcon-sigurdardottir',
    name: 'Capt. Freja Sigurdardóttir',
    callsign: 'AURORA-CHASE',
    role: 'Arctic Twilight Research Commander',
    category: 'arctic',
    agency: 'Icelandic Atmospheric & Space Institute (IASA)',
    country: 'Iceland',
    countryCode: 'IS',
    flagEmoji: '🇮🇸',
    vesselName: 'Dassault Falcon 900LX Stratospheric Observatory',
    vesselType: 'Trijet Long-Range Airborne Astronomy Platform',
    vesselIcon: '❄️',
    flightAltitudeKm: 15.5,
    altitudeDisplay: '15.5 km (51,000 ft / FL510)',
    speedDisplay: '920 km/h (Mach 0.86)',
    machNumber: 0.86,
    interceptCoordinates: { lat: 64.5, lon: -24.2 },
    interceptTimeSeconds: 17 * 3600 + 47 * 60, // 17:47:00 UTC
    interceptTimeUTC: '5:47:00 PM (UTS)',
    interceptTotalityDuration: '3m 30s (Arctic Coast Run)',
    missionBriefing:
      'Fly high-altitude racetrack intercept over Snæfellsnes and Faxaflói Bay. Measure solar polarization and daytime aurora excitation caused by rapid upper-atmospheric de-ionization during totality.',
    pilotBio:
      'Chief research pilot for IASA with 15 years of Arctic flying experience. Expert in polar navigation, high-altitude research flights, and airborne volcanic ash plume sampling.',
    keyInstruments: [
      'Side-Fuselage Optical Polarimeter Window',
      'Ultra-Low-Light Aurora Intensified Photometer',
      'Stabilized Solar Eclipse Tele-Spectrograph',
      'High-Latitude GPS & Inertial Navigation Reference'
    ],
    flightLogEntry:
      '"At FL510 over Faxaflói, the low sun altitude (25°) created incredible perspective. The shadow raced across the ocean like a wall of night, turning the volcanic peaks of Snæfellsjökull glacier purple and deep magenta."',
    audioChatterText: 'Keflavik Control, Aurora-Chase is level FL510. Spectrograph online and tracking. Totality entry in 10 seconds.',
    flightTrajectory: [
      { lat: 66.0, lon: -25.5 },
      { lat: 65.2, lon: -24.8 },
      { lat: 64.5, lon: -24.2 },
      { lat: 63.8, lon: -23.5 },
      { lat: 63.0, lon: -22.8 }
    ],
    cockpitTelemetry: {
      pitch: 1.5,
      roll: 0.0,
      heading: 152.0,
      gForce: 1.01,
      o2CabinPsi: 10.5,
      sunTrackerAngle: 25.0,
      machNumber: 0.86,
      altitudeFt: 51000,
      airspeedKmh: 920,
      verticalSpeedFpm: 0
    },
    galleryCaptures: [
      {
        id: 'falcon-cap-1',
        title: 'Snæfellsjökull Glacier in Umbral Twilight',
        subtitle: 'Arctic Altitude Perspective (51,000 Ft)',
        description: 'Iceland’s iconic ice-capped volcano glows with pale ethereal light beneath the pitch-black sky of totality.',
        altitude: '51,000 ft (FL510)',
        visualType: 'orbital_shadow',
        focalLength: '85mm f/1.4',
        iso: 'ISO 500',
        accentColor: '#38bdf8'
      },
      {
        id: 'falcon-cap-2',
        title: 'Polarization of the Solar Corona',
        subtitle: 'Optical Polarimeter Channel 1',
        description: 'False-color polarization vectors mapping the magnetic field orientation of coronal plasma electrons.',
        altitude: '51,000 ft (FL510)',
        visualType: 'stratosphere_corona',
        focalLength: '500mm f/5.6',
        iso: 'ISO 200',
        accentColor: '#f59e0b'
      }
    ]
  }
];
