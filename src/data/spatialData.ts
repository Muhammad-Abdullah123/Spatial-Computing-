export type AppView = 'overview' | 'platform' | 'lab3d' | 'interfaces' | 'developers';

export interface SpatialLayer {
  id: string;
  indexLabel: string;
  kicker: string;
  title: string;
  summary: string;
  bullets: string[];
  image: string;
  imageAlt: string;
  targetView: AppView;
  actionLabel: string;
  accentMetric: string;
}

export interface BenchmarkStat {
  value: string;
  unit: string;
  label: string;
  detail: string;
}

export interface HardwareHotspot {
  id: string;
  name: string;
  subsystem: string;
  xPct: number;
  yPct: number;
  latency: string;
  description: string;
  specs: string[];
}

export interface EditorialEssay {
  id: string;
  title: string;
  category: 'Interface Design' | 'Hardware Sensors' | 'Visual Identity' | 'Spatial Audio';
  readTime: string;
  published: string;
  summary: string;
  image: string;
  imageAlt: string;
  paragraphs: string[];
  keyTakeaway: string;
}

export interface SdkSpecRow {
  subsystem: string;
  module: string;
  targetLatency: string;
  refreshRate: string;
  notes: string;
}

export const HERO_BENCHMARKS: BenchmarkStat[] = [
  {
    value: '4.0',
    unit: 'ms',
    label: 'Motion-to-Photon',
    detail: 'Zero-blur optical pass synchronization',
  },
  {
    value: '110',
    unit: 'deg',
    label: 'Wide-Field FOV',
    detail: 'Dual-stage collimated waveguide optics',
  },
  {
    value: '32',
    unit: 'pts',
    label: 'Hand Articulation',
    detail: 'Sub-millimeter skeletal gesture tracking',
  },
  {
    value: '120',
    unit: 'Hz',
    label: 'Spatial Mesh Sync',
    detail: 'Continuous SLAM room reconstruction',
  },
];

export const SPATIAL_LAYERS: SpatialLayer[] = [
  {
    id: 'hardware',
    indexLabel: '01',
    kicker: 'Sensory Input',
    title: 'Hardware and Sensory Array',
    summary:
      'High-frequency LiDAR depth arrays and wide-angle gesture cameras capture room geometry and articulated hand motion in real time.',
    bullets: [
      'Volumetric scanning with millimeter-accurate LiDAR point clouds',
      'Sub-millimeter optical hand and finger joint tracking',
      'Synchronized IMU fusion for drift-free head pose estimation',
    ],
    image: '/assets/aistudio/image-30-1024x683_5a89beeb.webp',
    imageAlt: 'Industrial facility mapped with real-time spatial computing depth telemetry',
    targetView: 'platform',
    actionLabel: 'Inspect Hardware Unit',
    accentMetric: '1.2M pts/sec',
  },
  {
    id: 'software',
    indexLabel: '02',
    kicker: 'The Software Brain',
    title: 'Spatial Mapping and Tracking',
    summary:
      'Continuous SLAM algorithms fuse optical frames and inertial telemetry into a persistent semantic mesh of your physical environment.',
    bullets: [
      'Real-time semantic surface segmentation for walls, desks, and seating',
      'Persistent world-locked anchors across multi-day sessions',
      'Predictive trajectory filtering for zero-jitter window placement',
    ],
    image: '/assets/aistudio/header_braindiseases_dbf94fe7.webp',
    imageAlt: 'Neural processor microchip powering real-time spatial mapping',
    targetView: 'platform',
    actionLabel: 'Explore Neural Core',
    accentMetric: '120 Hz SLAM',
  },
  {
    id: 'optics',
    indexLabel: '03',
    kicker: 'Photonics Engine',
    title: 'Display and Optics Engine',
    summary:
      'Adaptive multi-element waveguides collimate light fields directly along the retinal axis for crisp typography and natural depth cues.',
    bullets: [
      'Dynamic foveated rendering concentrated along gaze vectors',
      'Adaptive optical focus reducing vergence-accommodation fatigue',
      'High-contrast micro-OLED projection with minimal stray glare',
    ],
    image: '/assets/aistudio/pngtree-futuristic-ai_f4e5a8c5.webp',
    imageAlt: 'Collimated optical rings and adaptive spatial waveguide projection',
    targetView: 'lab3d',
    actionLabel: 'Open 3D Optics Lab',
    accentMetric: '4,200 nits',
  },
  {
    id: 'interfaces',
    indexLabel: '04',
    kicker: 'Natural Interaction',
    title: 'Next-Gen User Interfaces',
    summary:
      'Volumetric interfaces replace flat rectangles with gaze-aware glass surfaces, micro-pinch gestures, and context-adaptive ergonomics.',
    bullets: [
      'Gaze-then-pinch targeting without outstretched arm fatigue',
      'Surface-aware window snapping onto physical tables and walls',
      'Legible depth hierarchy calibrated for both bright and dark rooms',
    ],
    image: '/assets/aistudio/futuristic-user-interface_9a01cde8.jpg',
    imageAlt: 'Hands interacting with a transparent spatial computing interface panel',
    targetView: 'interfaces',
    actionLabel: 'Read Interface Essays',
    accentMetric: '99.4% Gaze Lock',
  },
  {
    id: 'audio',
    indexLabel: '05',
    kicker: 'Acoustic Field',
    title: 'Spatial Audio Soundstage',
    summary:
      'Ray-traced acoustic simulation models room reflections and head-related transfer functions so digital audio anchors to physical space.',
    bullets: [
      'Binaural HRTF soundfields anchored to 3D coordinates',
      'Real-time acoustic material occlusion based on room mesh',
      'Near-field directional drivers with ambient pass-through clarity',
    ],
    image: '/assets/aistudio/audio_ef4fff99.jpeg',
    imageAlt: 'Listener surrounded by directional 3D spatial audio wavefronts',
    targetView: 'interfaces',
    actionLabel: 'Test Audio Stage',
    accentMetric: '64 Acoustic Rays',
  },
];

export const HARDWARE_HOTSPOTS: HardwareHotspot[] = [
  {
    id: 'lidar',
    name: 'LiDAR Depth Array',
    subsystem: 'Volumetric Geometry',
    xPct: 24,
    yPct: 30,
    latency: '1.8 ms',
    description:
      'Time-of-flight infrared emitters project an invisible structured grid across the room, reconstructing walls, desks, and obstacles into a live 3D collision mesh.',
    specs: ['Range: 0.2m – 8.0m', 'Resolution: 640 x 480 depth', 'Refresh: 90 Hz synchronized'],
  },
  {
    id: 'gesture',
    name: 'Dual Gesture Cameras',
    subsystem: 'Articulated Tracking',
    xPct: 76,
    yPct: 44,
    latency: '2.1 ms',
    description:
      'Downward-canted global shutter cameras track 32 skeletal landmarks across both hands even when resting naturally on your lap or desk.',
    specs: ['Tracking Volume: 160 deg', 'Joint Precision: 0.4 mm', 'Pinch Detection: < 10 ms'],
  },
  {
    id: 'audio-pod',
    name: 'Spatial Audio Pods',
    subsystem: 'Directional Acoustics',
    xPct: 50,
    yPct: 76,
    latency: '0.9 ms',
    description:
      'Dual-driver acoustic pods positioned near the temple beam phase-aligned soundwaves while preserving full awareness of your physical surroundings.',
    specs: ['Drivers: Dual opposing', 'Frequency: 40 Hz – 22 kHz', 'HRTF Calibration: Personalized'],
  },
  {
    id: 'waveguide',
    name: 'Optical Waveguide Visor',
    subsystem: 'Retinal Projection',
    xPct: 50,
    yPct: 26,
    latency: '4.0 ms',
    description:
      'Multi-layer diffractive glass waveguides bend micro-OLED illumination into your line of sight while letting real-world light pass cleanly through.',
    specs: ['Transmission: 82% ambient', 'FOV: 110 deg diagonal', 'Pixel Density: 48 PPD'],
  },
];

export const SOFTWARE_HOTSPOTS: HardwareHotspot[] = [
  {
    id: 'slam',
    name: 'SLAM Localization Logic',
    subsystem: 'Pose Estimation',
    xPct: 22,
    yPct: 26,
    latency: '1.4 ms',
    description:
      'Visual-inertial Simultaneous Localization and Mapping fuses 1,000 Hz gyroscope samples with stereo keyframe features for rock-solid six-degree-of-freedom tracking.',
    specs: ['IMU Polling: 1,000 Hz', 'Drift: < 0.08 deg/min', 'Relocalization: 45 ms'],
  },
  {
    id: 'semantic',
    name: 'Semantic Mesh Classifier',
    subsystem: 'Scene Understanding',
    xPct: 78,
    yPct: 46,
    latency: '6.2 ms',
    description:
      'On-device transformer vision networks label physical surfaces—tables, monitors, walls, and doorways—so virtual workspaces snap naturally onto real furniture.',
    specs: ['Classes: 42 indoor surfaces', 'Inference: On-chip NPU', 'Memory Footprint: 180 MB'],
  },
  {
    id: 'persistence',
    name: 'Spatial Persistence Store',
    subsystem: 'World Anchors',
    xPct: 50,
    yPct: 78,
    latency: '3.0 ms',
    description:
      'Encrypted spatial feature hashes store exact 3D anchor coordinates locally so windows, notes, and 3D models stay anchored where you left them.',
    specs: ['Anchor Drift: < 1.5 mm', 'Local Storage: Zero cloud upload', 'Multi-room Map: Up to 12 zones'],
  },
];

export const EDITORIAL_ESSAYS: EditorialEssay[] = [
  {
    id: 'end-of-flat-screens',
    title: 'The End of Flat Screens and the Rise of Depth Hierarchy',
    category: 'Interface Design',
    readTime: '5 min read',
    published: 'Nov 2026',
    summary:
      'How adding true Z-axis separation, calibrated shadows, and legible surface contrast turns physical rooms into calm, distraction-free workspaces.',
    image: '/assets/aistudio/Spatial_b75e18cb.jpg',
    imageAlt: 'Two designers collaborating around a shared 3D holographic table workspace',
    paragraphs: [
      'For forty years, software design has been constrained to a luminous rectangle inches away from our fingertips. Every button, modal, and notification fought for the same two-dimensional real estate.',
      'Spatial interfaces introduce the Z-axis as a primary organizational tool. Active documents rest comfortably at arm’s reach with high typographic clarity, while ambient calendars and reference models recede naturally into peripheral depth.',
      'The most effective spatial applications avoid theatrical neon clutter. Instead, they rely on quiet structural contrast, measured optical scrims, and respectful spacing so digital layers coexist effortlessly with wood, glass, and daylight.',
    ],
    keyTakeaway: 'Reserve high contrast and sharp elevation exclusively for the user’s focal plane.',
  },
  {
    id: 'eye-tracking-pointer',
    title: 'Eye Tracking as an Effortless Spatial Pointer',
    category: 'Hardware Sensors',
    readTime: '4 min read',
    published: 'Nov 2026',
    summary:
      'Why combining sub-degree gaze vectors with relaxed micro-pinch gestures eliminates arm fatigue and speeds up complex 3D manipulation.',
    image: '/assets/aistudio/istockphoto_3cb3515d.jpg',
    imageAlt: 'Close-up biometric optical sensor grid capturing precision identity markers',
    paragraphs: [
      'Early augmented reality prototypes forced users to hold their arms aloft like conductors, leading to rapid shoulder fatigue within minutes. Gaze-first interaction solves that ergonomic bottleneck completely.',
      'Before your fingers ever move, your eyes naturally fixate on the target control. Infrared illuminators inside the optical cavity sample corneal reflections at 120 Hz, predicting intent without requiring conscious aiming.',
      'Pairing gaze selection with a subtle finger pinch resting on a desk or lap keeps physical effort near zero while achieving desktop-grade pointing precision.',
    ],
    keyTakeaway: 'Eyes select the target effortlessly; hands confirm and sculpt in place.',
  },
  {
    id: 'adaptive-glass-contrast',
    title: 'Mastering Adaptive Surfaces in Bright and Dark Rooms',
    category: 'Visual Identity',
    readTime: '6 min read',
    published: 'Oct 2026',
    summary:
      'Designing translucent surfaces that remain crisp over sunlit architecture as well as low-light evening studios without losing contrast.',
    image: '/assets/aistudio/digital-brain-_a333a437.webp',
    imageAlt: 'Luminous neural network geometry illustrating adaptive visual contrast',
    paragraphs: [
      'Translucent glass looks effortless in controlled studio renders, yet real-world environments shift constantly between bright south-facing windows and dim evening lounges.',
      'Production spatial design systems pair dynamic luminance sensing with calibrated light and dark surface palettes. In bright daylight, crisp matte slate and opaque ink guarantee 4.5:1 legibility; in dark rooms, deep carbon surfaces prevent blinding glare.',
      'Never rely on raw transparency alone. Always pair translucent layers with measured contrast scrims and subtle hairline borders so controls remain legible regardless of background texture.',
    ],
    keyTakeaway: 'Dual-theme surface calibration is mandatory when real environments vary.',
  },
  {
    id: 'spatial-acoustics-presence',
    title: 'Ray-Traced Acoustics and Room-Aware Presence',
    category: 'Spatial Audio',
    readTime: '4 min read',
    published: 'Oct 2026',
    summary:
      'How real-time acoustic ray-tracing anchors sound cues to physical geometry so spatial notifications feel natural rather than intrusive.',
    image: '/assets/aistudio/1-tinywhisperi_c0e81bc4.jpg',
    imageAlt: 'Developer inspecting a holographic assistant interface above a laptop',
    paragraphs: [
      'Sight defines where objects sit in a room, but sound anchors whether they feel genuinely present. When a colleague speaks from a virtual seat across a conference table, your auditory cortex expects subtle early reflections from the tabletop.',
      'Using the live SLAM room mesh, SpatialCore traces dozens of primary acoustic rays per source, attenuating high frequencies behind walls and blending subtle reverberation tuned to room volume.',
      'The result is lower cognitive load during multi-participant calls: your brain separates voices spatially just as effortlessly as it does in a real room.',
    ],
    keyTakeaway: 'Acoustic occlusion turns flat audio streams into unmistakable spatial presence.',
  },
];

export const SDK_SPEC_ROWS: SdkSpecRow[] = [
  {
    subsystem: 'Optics & Compositor',
    module: 'FoveatedWarpPass',
    targetLatency: '2.1 ms',
    refreshRate: '120 Hz',
    notes: 'Reprojects head pose right before photon emission.',
  },
  {
    subsystem: 'SLAM Tracking',
    module: 'VisualInertialOdometry',
    targetLatency: '1.4 ms',
    refreshRate: '1000 Hz IMU',
    notes: 'Fuses stereo monochrome frames with high-rate gyro.',
  },
  {
    subsystem: 'Hand Articulation',
    module: 'SkeletalPoseSolver',
    targetLatency: '3.2 ms',
    refreshRate: '90 Hz',
    notes: 'Outputs 32-joint confidence-weighted hand skeletons.',
  },
  {
    subsystem: 'Semantic Scene',
    module: 'SurfaceMeshClassifier',
    targetLatency: '6.2 ms',
    refreshRate: '15 Hz',
    notes: 'Tags desks, walls, floors, and seating for snapping.',
  },
  {
    subsystem: 'Spatial Audio',
    module: 'BinauralRayTracer',
    targetLatency: '0.9 ms',
    refreshRate: '48 kHz',
    notes: 'Computes HRTF + early room reflections on NPU.',
  },
];
