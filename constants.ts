

export const COLORS = {
  CYAN: '#007AFF',     // Samadhi (Deep Blue/Teal - Clinical)
  RED: '#FF3B30',      // Restlessness (Vivid Red - Warning)
  NOISE_RED: '#FF0000', // High Freq Red
  DARK_RED: '#8B0000', 
  PINK: '#FF2D55',     
  GRAY: '#8E8E93',     
  DARK_MATTER: '#1D1D1F', // Solid Core (Dark Charcoal/Black)
  ROCK_PLATE: '#2C2C2E', // Rock
  BACKGROUND: '#F5F5F7', // White Lab Background
  GOLD: '#B8860B',      // Luminous (Bronze/Gold)
  WHITE: '#FFFFFF',
  DIAMOND: '#E1E1E5',   // Stage 4 Desaturated
  
  // UI Specific
  TEXT_MAIN: '#1D1D1F',
  TEXT_MUTED: '#86868B',
  
  ORANGE: '#FF9500',    // Heating
  RED_HOT: '#FF3B30',   // Hot
  
  // Warm Nimitta Palette (One picked per session)
  NIMITTA_WARM_PALETTE: [
    '#FFBF00', // Deep Amber
    '#FF7E00', // Saffron Orange
    '#C71585', // Sunset Magenta
    '#DAA520', // Golden Rod
    '#E34234'  // Vermilion
  ]
};

export const PHYSICS = {
  PARTICLE_COUNT: 800,  // High-Res Data Points
  PARTICLE_SIZE: 2,     // Crisp LED Pixel size
  
  SPHERE_RADIUS: 160,   // Fallback (Active Radius)
  CORE_RADIUS: 80,      // Frozen Radius (Thina-middha)
  ORBIT_RADIUS_MAX: 600, // Max Restless Radius (Uddhacca)
  FIELD_RADIUS: 1200,    // Stage 4 Expansion
  
  // Rotation (Super-Conductor Physics)
  ROTATION_SPEED_BASE: 0.003,
  ROTATIONAL_FRICTION: 0.995, // Extremely low friction (Flywheel)
  ROTATIONAL_SENSITIVITY: 0.002, // High sensitivity to micro-movements
  
  // Localized Interaction Radii (PRECISION TUNING)
  INTERACTION_RADIUS: 50, // Reduced: Requires precise scrubbing
  GRAVITY_WELL_RADIUS: 60, // Reduced: Requires precise catching
  
  // Thresholds
  SCRUB_SPEED_THRESHOLD: 20, // Speed needed to wake up frozen particles (Viriya)
  ANCHOR_SPEED_THRESHOLD: 5,  // Speed limit to catch restless particles (Samatha)
  
  // Maintenance Mode (Samadhi)
  MAINTENANCE_SPEED_MIN: 0.1, // Maglev Threshold: Any movement triggers zero-gravity
  MAINTENANCE_SPEED_MAX: 25,  
  
  // Global Drift (Variable Entropy)
  ENTROPY_RATE_DULLNESS: 0.004, // Reduced from 0.008 to make recovery easier
  ENTROPY_RATE_SAMADHI: 0.0001, // Standard slow decay (overridden by Maglev)
  ENTROPY_RATE_DEFAULT: 0.0008,

  OVERHEAT_THRESHOLD: 45, 
  
  // Boiling Water Physics
  BOILING_AMPLITUDE: 3, 
  BOILING_FREQUENCY: 0.5,
  
  // Stage Effects
  PULSE_FREQUENCY: 0.003,
  PULSE_AMPLITUDE: 0.05,

  // Progression
  NIMITTA_GROWTH_RATE: 0.5, // Steady growth when in zone (+30 pts/sec @ 60fps)
  NIMITTA_DECAY_RATE: 2.0,  // Penalty for leaving zone
  
  // Anicca Sequence
  ANICCA_TRIGGER_DURATION: 40000, // 40 seconds limit for any high stage
  ANICCA_DECAY_RATE: 2.5,         // Forced decay rate (Faster decay)

  // Inertia
  SLIDER_INERTIA: 0.005, 
  INPUT_SMOOTHING: 0.98, 
};

export const BREATH = {
  // Frequencies (Speed of breath) - SLOWED DOWN for Meditative feel
  FREQ_SAMADHI: 0.0006,    // Deep, slow (~10s cycle)
  FREQ_RESTLESS: 0.003,    // Hyperventilation
  FREQ_DULL: 0.001,        // Shallow, sleep-like

  // Amplitudes (Visual Expansion) - Adjusted for larger base sphere
  AMP_SAMADHI: 0.10,       // 10% expansion (Prevent clipping with larger base)
  AMP_RESTLESS: 0.05,      // Shallow flutter
  AMP_DULL: 0.06,          // Weak

  // Audio Settings (Web Audio API - Bio-Organic Mode)
  BASE_VOLUME: 0.12,       // Slightly louder for Brown noise
  FILTER_MIN: 200,         // Hz (Throat Resonance Low)
  FILTER_MAX: 800,         // Hz (Throat Resonance High)
  Q_FACTOR: 1.5,           // Resonance for organic feel
};

export const STAGES = {
  ACCESS: 0,      // 0 - 400 (Stabilization)
  PITI: 400,      // 400 - 1200 (Rapture/Lock-On)
  SUKHA: 1200,    // 1200 - 2500 (Bliss/Super-Conductor)
  UPEKKHA: 2500   // > 2500 (Equanimity/Field)
};

export const TEXTS = {
  TITLE: 'C-OS // CONSCIOUSNESS OPERATING SYSTEM',
  SUBTITLE: 'Mind Interface // 意识操作界面',
  
  // States (Pali / Chinese)
  LABEL_LEFT: 'THINA-MIDDHA (昏沉)',
  LABEL_RIGHT: 'UDDHACCA (掉举)',
  LABEL_CENTER: 'SAMADHI (定)',
  
  // System Messages
  MSG_DULLNESS: 'ENERGY LOW // AROUSE VIRIYA',
  MSG_FLOW: 'PASSADDHI // TRANQUILITY',
  MSG_RESTLESS: 'AGITATION // APPLY SAMATHA',
  MSG_STABILIZING: 'BALANCING...',
  MSG_PITI: 'PITI // RAPTURE',
  MSG_SUKHA: 'SUKHA // BLISS',
  MSG_UPEKKHA: 'UPEKKHA // EQUANIMITY',
  MSG_ANICCA: 'ANICCA // DECAY'
};

export const DHAMMA_NOTES = {
  DULLNESS: {
    title: 'OBSTACLE: THINA-MIDDHA (昏沉)',
    text_en: 'The mind has lost interest and withdrawn into heaviness. It feels stuck, dark, and unwilling to work.',
    text_cn: '心失去了兴趣，退缩并变得沉重。感觉凝滞、暗昧，不愿运作。',
    instruction: 'WAKE IT UP! Vigorously scrub over the stuck area to reignite interest and break the inertia. ("唤醒它！在凝滞区域猛烈摩擦，以此重燃兴趣，打破惯性。")'
  },
  RESTLESSNESS: {
    title: 'OBSTACLE: UDDHACCA (掉举)',
    text_en: 'The mind is over-excited, unable to settle. It chases every passing thought like a leaf in the wind.',
    text_cn: '心过度兴奋，无法安住。如风中落叶般追逐每一个经过的念头。',
    instruction: 'DO NOT CHASE. Hold the cursor still in their path. Let the thoughts come to you and settle down. ("切勿追逐。将光标静止于其路径中。让念头自来，并由此平息。")'
  },
  STAGE_1: {
    title: 'STAGE: ACCESS (近行)',
    text_en: 'The mind is trying to stay with the breath, but the connection is still slippery and dry.',
    text_cn: '心试图安住于呼吸，但连接尚显滑脱与干涩。',
    instruction: 'PATIENT CONTINUITY. Keep a gentle, continuous circular motion to maintain the connection. ("耐心的绵密。保持轻柔且连续的画圆移动，以维持连接。")'
  },
  STAGE_2: {
    title: 'FACTOR: PITI (喜)',
    text_en: 'Interest grows strong. Waves of joy or thrill may arise, shaking the body and mind.',
    text_cn: '兴趣转强。喜悦或激动的浪潮涌现，可能震动身心。',
    instruction: 'STAY CALM. Observe the excitement without getting carried away. Anchor in the center. ("保持冷静。观察这份激动，但不随之而去。锚定于中心。")'
  },
  STAGE_3: {
    title: 'FACTOR: SUKHA (乐)',
    text_en: 'The shaking stops. A deep, contented happiness fills the mind. It feels safe and complete.',
    text_cn: '震动停止。深沉而满足的快乐充满内心。感觉安全且圆满。',
    instruction: 'RELAX EFFORT. The struggle is over. Just lightly touch to guide the flow. ("放松勤勇。挣扎已逝。轻触以引导流注即可。")'
  },
  STAGE_4: {
    title: 'FACTOR: UPEKKHA (舍)',
    text_en: "The observer disappears. There is no 'I' watching, only the knowing of the vast space.",
    text_cn: '观察者消失。无“我”在看，唯有对广阔空间的“了知”。',
    instruction: 'LET GO COMPLETELY. Do not hold the center. Be the space. ("彻底放下。勿守中心。成为虚空。")'
  },
  
  // --- ANICCA SEQUENCES ---
  ANICCA_PITI: {
    title: 'INSIGHT: IMPERMANENCE (无常)',
    text_en: 'The waves of joy are receding. Energy is not infinite. It arises and passes away.',
    text_cn: '喜悦的浪潮正在消退。能量并非无限。它生起，然后灭去。',
    instruction: 'DO NOT CHASE THE WAVE. Let it go. Return to the breath. ("切勿追逐浪潮。让它去。回到呼吸。")'
  },
  ANICCA_SUKHA: {
    title: 'INSIGHT: IMPERMANENCE (无常)',
    text_en: 'Even deep comfort is constructed. The shelter is dissolving.',
    text_cn: '即使是深层的舒适也是被构建的。庇护所正在消融。',
    instruction: 'DO NOT GRIEF. Comfort is a guest, not the host. Watch it leave. ("切勿悲伤。舒适是客，非主。看着它离开。")'
  },
  ANICCA_UPEKKHA: {
    title: 'INSIGHT: ANATTA (无我)',
    text_en: 'The state of oneness was also a temporary formation. It breaks apart.',
    text_cn: '合一的状态亦是暂时的聚合。它分崩离析。',
    instruction: 'DO NOT STRUGGLE. You do not own this state. Return to zero. ("切勿挣扎。你并不拥有此境界。归零。")'
  }
};