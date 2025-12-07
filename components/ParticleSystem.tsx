import React, { useRef, useEffect, useMemo } from 'react';
import { Particle, CursorState, ParticleState, AniccaPhase, BreathState } from '../types';
import { COLORS, PHYSICS, STAGES, BREATH } from '../constants';

interface ParticleSystemProps {
  tunerValue: number; 
  width: number;
  height: number;
  onSystemMessage: (msg: string, type: 'neutral' | 'warning' | 'error' | 'success') => void;
  onStatsUpdate: (nimitta: number) => void;
  setTunerValue: React.Dispatch<React.SetStateAction<number>>;
  onAniccaStateChange: (isActive: boolean, phase: AniccaPhase) => void;
  onBreathStateChange: (state: BreathState) => void;
}

const ParticleSystem: React.FC<ParticleSystemProps> = ({ 
  width, 
  height, 
  onSystemMessage, 
  onStatsUpdate,
  setTunerValue,
  onAniccaStateChange,
  onBreathStateChange
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  
  // Session Nimitta Color (Persistence)
  const sessionNimittaColor = useMemo(() => {
    const palette = COLORS.NIMITTA_WARM_PALETTE;
    return palette[Math.floor(Math.random() * palette.length)];
  }, []);

  // State Refs
  const particlesRef = useRef<Particle[]>([]);
  const nimittaRef = useRef<number>(100); 
  
  // Physics Refs
  const smoothedTunerRef = useRef<number>(50); // The heavy flywheel value
  
  // Super-Conductor Rotation Refs
  const rotationalVelocity = useRef<{x: number, y: number}>({ x: 0, y: 0 });
  
  // Anicca Sequence Refs
  const stageStartTimeRef = useRef<number | null>(null);
  const currentStageRef = useRef<AniccaPhase>('NONE');
  const decayOriginRef = useRef<AniccaPhase>('NONE');
  const isDecayingRef = useRef<boolean>(false);

  // Breath Engine Refs (Visual & Audio)
  const breathPhaseRef = useRef<number>(0);
  const lastBreathStateRef = useRef<BreathState>('EXHALE');
  const audioContextRef = useRef<AudioContext | null>(null);
  const gainNodeRef = useRef<GainNode | null>(null);
  const filterNodeRef = useRef<BiquadFilterNode | null>(null);
  const isAudioInitializedRef = useRef<boolean>(false);

  // Cursor State
  const cursorRef = useRef<CursorState>({
    x: width/2,
    y: height/2,
    vx: 0,
    vy: 0,
    speed: 0,
    lastX: width/2,
    lastY: height/2
  });

  const requestRef = useRef<number>(0);
  const rotationY = useRef<number>(0);
  const rotationX = useRef<number>(0);
  
  // Initialize Particles (High-Res Data Points)
  useEffect(() => {
    // Dynamic Radius Calculation: 0.38 * min dimension
    // Provides a large sphere (76% screen size) without clipping during breath expansion
    const sphereRadius = Math.min(width, height) * 0.38;

    const p: Particle[] = [];
    for (let i = 0; i < PHYSICS.PARTICLE_COUNT; i++) {
      const phi = Math.acos(1 - 2 * (i + 0.5) / PHYSICS.PARTICLE_COUNT);
      const theta = Math.PI * (1 + Math.sqrt(5)) * i;
      
      // Calculate Orbital Position (Target)
      const baseX = sphereRadius * Math.sin(phi) * Math.cos(theta);
      const baseY = sphereRadius * Math.sin(phi) * Math.sin(theta);
      const baseZ = sphereRadius * Math.cos(phi);

      // Start in Frozen State (Collapsed)
      const startScale = 0.3; 

      p.push({
        x: baseX * startScale, 
        y: baseY * startScale, 
        z: baseZ * startScale,
        baseX, baseY, baseZ,
        vx: 0, vy: 0, vz: 0,
        phase: Math.random() * Math.PI * 2,
        state: ParticleState.FROZEN,
        color: COLORS.ROCK_PLATE
      });
    }
    particlesRef.current = p;
  }, [width, height]); // Re-initialize on resize to adjust scale

  // Initialize Audio Engine (On First Interaction)
  const initAudio = () => {
    if (isAudioInitializedRef.current) return;
    
    try {
      const Ctx = window.AudioContext || (window as any).webkitAudioContext;
      if (!Ctx) return;
      
      const ctx = new Ctx();
      audioContextRef.current = ctx;

      // 1. Generate Brown Noise Buffer (Organic, Deep)
      const bufferSize = ctx.sampleRate * 2; // 2 seconds loop
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      
      let lastOut = 0;
      for (let i = 0; i < bufferSize; i++) {
        // Brown noise algorithm: Integrate white noise
        const white = Math.random() * 2 - 1;
        lastOut = (lastOut + (0.02 * white)) / 1.02;
        data[i] = lastOut * 3.5; // Compensate for gain loss
      }

      const noiseSource = ctx.createBufferSource();
      noiseSource.buffer = buffer;
      noiseSource.loop = true;

      // 2. Create Filter (Throat Simulation: BandPass)
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass'; 
      filter.Q.value = BREATH.Q_FACTOR;
      filter.frequency.value = BREATH.FILTER_MIN; 
      filterNodeRef.current = filter;

      // 3. Create Gain (Volume Control)
      const gain = ctx.createGain();
      gain.gain.value = 0; // Start silent
      gainNodeRef.current = gain;

      // 4. Connect
      noiseSource.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);

      noiseSource.start();
      isAudioInitializedRef.current = true;
      console.log("Bio-Organic Breath Audio Engine Initialized");

    } catch (e) {
      console.warn("Audio Context Failed:", e);
    }
  };

  // Event Listeners
  useEffect(() => {
    const handleInteraction = (e: PointerEvent) => {
      cursorRef.current.x = e.clientX;
      cursorRef.current.y = e.clientY;
      
      // Initialize Audio on first interaction
      if (!isAudioInitializedRef.current) {
        initAudio();
      } else if (audioContextRef.current?.state === 'suspended') {
        audioContextRef.current.resume();
      }
    };
    window.addEventListener('pointermove', handleInteraction);
    window.addEventListener('pointerdown', handleInteraction);
    return () => {
        window.removeEventListener('pointermove', handleInteraction);
        window.removeEventListener('pointerdown', handleInteraction);
        if (audioContextRef.current) audioContextRef.current.close();
    };
  }, []);

  // Main Loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Use a simpler timestamp delta for consistent integration
    let lastTime = Date.now();

    const animate = () => {
      const now = Date.now();
      const dt = now - lastTime;
      lastTime = now;

      const cx = width / 2;
      const cy = height / 2;
      const currentNimitta = nimittaRef.current;
      const momentum = smoothedTunerRef.current;

      // --- BREATH ENGINE CALCULATIONS ---
      // 1. Determine Breath Frequency based on State
      let breathFreq = BREATH.FREQ_SAMADHI;
      let breathAmp = BREATH.AMP_SAMADHI;
      
      if (momentum < 35) { // Dullness
          breathFreq = BREATH.FREQ_DULL;
          breathAmp = BREATH.AMP_DULL;
      } else if (momentum > 65) { // Restlessness
          breathFreq = BREATH.FREQ_RESTLESS;
          breathAmp = BREATH.AMP_RESTLESS;
      }

      // 2. Integrate Phase (Continuous breathing regardless of freq change)
      breathPhaseRef.current += dt * breathFreq;
      
      // 3. Calculate Breath Factors
      // derivative of sin is cos.
      const breathVelocity = Math.cos(breathPhaseRef.current);
      
      // LOGIC INVERSION:
      // Inhale = Expanding = Sphere Growing. Occurs when sine is increasing (cos > 0).
      // Exhale = Contracting = Sphere Shrinking. Occurs when sine is decreasing (cos < 0).
      const currentBreathState: BreathState = breathVelocity > 0 ? 'INHALE' : 'EXHALE';
      
      // Detect Change for UI
      if (currentBreathState !== lastBreathStateRef.current) {
          lastBreathStateRef.current = currentBreathState;
          onBreathStateChange(currentBreathState);
      }

      const rawSine = Math.sin(breathPhaseRef.current);
      const breathScale = 1 + (rawSine * breathAmp);

      // 4. Update Audio (Bio-Organic Sync)
      if (isAudioInitializedRef.current && filterNodeRef.current && gainNodeRef.current) {
          const airFlow = Math.abs(breathVelocity); 
          const targetGain = BREATH.BASE_VOLUME * (0.5 + 0.5 * airFlow);
          
          // Freq Map Logic:
          // Inhale (Expansion, vel > 0) -> Higher Freq (Air rushing in)
          // Exhale (Contraction, vel < 0) -> Lower Freq (Relaxation)
          // Map breathVelocity [-1, 1] to [0, 1] range for frequency interpolation
          const freqNorm = (breathVelocity + 1) / 2; 
          
          const freqRange = BREATH.FILTER_MAX - BREATH.FILTER_MIN;
          const targetFreq = BREATH.FILTER_MIN + (freqNorm * freqRange);

          // Use AudioParam.setTargetAtTime for smooth organic envelope
          gainNodeRef.current.gain.setTargetAtTime(targetGain, audioContextRef.current!.currentTime, 0.2);
          filterNodeRef.current.frequency.setTargetAtTime(targetFreq, audioContextRef.current!.currentTime, 0.2);
      }

      // --- MASTER TIMELINE: JHANA STAGES ---
      const isPhase1A = currentNimitta < 800;                     
      const isPhase1B = currentNimitta >= 800 && currentNimitta < STAGES.PITI; 
      const isPhase2  = currentNimitta >= STAGES.PITI && currentNimitta < STAGES.SUKHA; 
      const isPhase3  = currentNimitta >= STAGES.SUKHA && currentNimitta < STAGES.UPEKKHA; 
      const isPhase4  = currentNimitta >= STAGES.UPEKKHA;         

      // --- UNIVERSAL ANICCA LOGIC ---
      let logicalPhase: AniccaPhase = 'NONE';
      if (isPhase4) logicalPhase = 'UPEKKHA';
      else if (isPhase3) logicalPhase = 'SUKHA';
      else if (isPhase2) logicalPhase = 'PITI';

      // Forced Decay Loop
      if (isDecayingRef.current) {
          // Drain logic
          nimittaRef.current = Math.max(0, nimittaRef.current - PHYSICS.ANICCA_DECAY_RATE);
          
          if (nimittaRef.current <= 0) {
              // Reset System after full decay
              isDecayingRef.current = false;
              stageStartTimeRef.current = null;
              currentStageRef.current = 'NONE';
              decayOriginRef.current = 'NONE';
              onAniccaStateChange(false, 'NONE');
          }
      } 
      // Active Tracking Loop
      else {
          if (logicalPhase !== currentStageRef.current) {
              currentStageRef.current = logicalPhase;
              stageStartTimeRef.current = (logicalPhase !== 'NONE') ? now : null;
          }

          if (logicalPhase !== 'NONE' && stageStartTimeRef.current !== null) {
              const elapsed = now - stageStartTimeRef.current;
              if (elapsed > PHYSICS.ANICCA_TRIGGER_DURATION) {
                  isDecayingRef.current = true;
                  decayOriginRef.current = logicalPhase;
                  onAniccaStateChange(true, logicalPhase);
              }
          } else {
              stageStartTimeRef.current = null;
          }
      }

      // --- 1. CURSOR PHYSICS (INPUT) ---
      const dx = cursorRef.current.x - cursorRef.current.lastX;
      const dy = cursorRef.current.y - cursorRef.current.lastY;
      const instantSpeed = Math.sqrt(dx*dx + dy*dy);
      
      cursorRef.current.speed = (cursorRef.current.speed * PHYSICS.INPUT_SMOOTHING) + (instantSpeed * (1 - PHYSICS.INPUT_SMOOTHING));
      cursorRef.current.lastX = cursorRef.current.x;
      cursorRef.current.lastY = cursorRef.current.y;

      // PHYSICS UPDATE: Input Gain in Dullness
      const inDullness = momentum < 30; 
      // If in Dullness, boost effective cursor speed (1.5x) to make waking particles easier
      const effectiveCursorSpeed = inDullness ? cursorRef.current.speed * 1.5 : cursorRef.current.speed;
      
      const inSamadhi = momentum >= 45 && momentum <= 55;
      const inRestlessness = momentum > 70; 

      const dynamicOverheatThreshold = (isPhase3 || isPhase4) ? 999 : (inSamadhi ? PHYSICS.MAINTENANCE_SPEED_MAX : PHYSICS.OVERHEAT_THRESHOLD);
      
      // Use effective speed for scrubbing logic
      const isScrubbing = effectiveCursorSpeed > PHYSICS.SCRUB_SPEED_THRESHOLD; 
      const isStill = effectiveCursorSpeed < PHYSICS.ANCHOR_SPEED_THRESHOLD;   
      const isOverheating = effectiveCursorSpeed > dynamicOverheatThreshold; 
      const isMicroMoving = effectiveCursorSpeed > PHYSICS.MAINTENANCE_SPEED_MIN; 

      // --- 2. GLOBAL PHYSICS ---
      
      // A. Dynamic Entropy (Gravity)
      let currentEntropyRate = PHYSICS.ENTROPY_RATE_DEFAULT;
      if ((isPhase3 || isPhase4) && !isDecayingRef.current) {
          currentEntropyRate = 0; // ZERO ENTROPY only if not decaying
      } else if (inDullness) {
          currentEntropyRate = PHYSICS.ENTROPY_RATE_DULLNESS; // Lower decay in dullness to help recovery
      } else if (inSamadhi) {
          currentEntropyRate = isMicroMoving ? 0 : PHYSICS.ENTROPY_RATE_SAMADHI;
      }
      
      // Visual chaos during decay
      if (isDecayingRef.current) {
          currentEntropyRate = PHYSICS.ENTROPY_RATE_DEFAULT * 5;
      }

      // B. Rotational Physics
      if (inSamadhi) {
          rotationalVelocity.current.x += dy * PHYSICS.ROTATIONAL_SENSITIVITY;
          rotationalVelocity.current.y += dx * PHYSICS.ROTATIONAL_SENSITIVITY;
      }
      
      let friction = PHYSICS.ROTATIONAL_FRICTION;
      // Super-Conductor Physics only if NOT decaying
      if ((isPhase3 || isPhase4) && !isDecayingRef.current) friction = 1.0; 
      
      rotationalVelocity.current.x *= friction;
      rotationalVelocity.current.y *= friction;

      rotationX.current += rotationalVelocity.current.x;
      rotationY.current += rotationalVelocity.current.y + PHYSICS.ROTATION_SPEED_BASE;

      // C. Pulsing Logic
      let pulseScale = 1.0;
      if (isPhase2) {
          // Arrhythmia during Piti Decay
          if (isDecayingRef.current && decayOriginRef.current === 'PITI') {
              pulseScale = 1.0 + (Math.random() - 0.5) * 0.2; 
          } else {
              pulseScale = 1.0 + Math.sin(now * PHYSICS.PULSE_FREQUENCY * 5) * PHYSICS.PULSE_AMPLITUDE; 
          }
      }

      const masterScale = pulseScale * breathScale;

      // --- 3. PARTICLE UPDATE LOOP ---
      let activeCount = 0;
      let frozenCount = 0;
      let restlessCount = 0;

      particlesRef.current.forEach((p, index) => {
        // --- A. STATE ENFORCEMENT ---
        if (inDullness && p.state === ParticleState.RESTLESS) {
             p.state = ParticleState.FROZEN;
        }
        if (inRestlessness && p.state === ParticleState.FROZEN) {
             p.state = ParticleState.RESTLESS;
        }

        // --- B. NATURAL TRANSITIONS ---
        if (p.state === ParticleState.ACTIVE) {
          if (Math.random() < currentEntropyRate) {
            p.state = ParticleState.FROZEN;
          }
        }

        if (p.state === ParticleState.ACTIVE && isOverheating && !isPhase3 && !isPhase4) {
             const disturbanceChance = inSamadhi ? 0.05 : 0.02;
             if (Math.random() < disturbanceChance) { 
                 p.state = ParticleState.RESTLESS;
                 const angle = Math.random() * Math.PI * 2;
                 const force = 10 + Math.random() * 5;
                 p.vx = Math.cos(angle) * force;
                 p.vy = Math.sin(angle) * force;
                 p.vz = (Math.random() - 0.5) * force;
             }
        }

        // --- C. INTERACTION & POSITION CALC ---
        let worldX = p.x; let worldY = p.y; let worldZ = p.z;
        
        if (p.state === ParticleState.RESTLESS) {
            const jitterX = Math.sin(now * PHYSICS.BOILING_FREQUENCY + p.phase) * PHYSICS.BOILING_AMPLITUDE;
            const jitterY = Math.cos(now * PHYSICS.BOILING_FREQUENCY + p.phase) * PHYSICS.BOILING_AMPLITUDE;
            const jitterZ = Math.sin(now * PHYSICS.BOILING_FREQUENCY * 1.5 + p.phase) * PHYSICS.BOILING_AMPLITUDE;
            worldX += jitterX;
            worldY += jitterY;
            worldZ += jitterZ;
        }

        if (p.state !== ParticleState.RESTLESS) {
            let tx = p.x * Math.cos(rotationY.current) - p.z * Math.sin(rotationY.current);
            let tz = p.x * Math.sin(rotationY.current) + p.z * Math.cos(rotationY.current);
            worldX = tx; worldZ = tz;
            
            let ty = p.y * Math.cos(rotationX.current) - worldZ * Math.sin(rotationX.current);
            tz = p.y * Math.sin(rotationX.current) + worldZ * Math.cos(rotationX.current);
            worldY = ty; worldZ = tz;
        }

        const scale = 400 / (400 - worldZ);
        const screenX = cx + worldX * scale;
        const screenY = cy + worldY * scale;
        const distToCursor = Math.sqrt(Math.pow(screenX - cursorRef.current.x, 2) + Math.pow(screenY - cursorRef.current.y, 2));
        
        // --- D. INTERACTION CHECKS (Localized) ---
        // Disable interactions during Decay
        if (!isDecayingRef.current) {
            if (p.state === ParticleState.FROZEN && distToCursor < PHYSICS.INTERACTION_RADIUS && isScrubbing) {
                p.state = ParticleState.ACTIVE;
            }
            if (p.state === ParticleState.RESTLESS && distToCursor < PHYSICS.GRAVITY_WELL_RADIUS && isStill) {
                p.state = ParticleState.ACTIVE;
                p.vx = 0; p.vy = 0; p.vz = 0; 
            }
        }

        // --- E. UPDATE POSITION & STATE COUNT ---
        if (p.state === ParticleState.FROZEN) {
            frozenCount++;
            const targetX = p.baseX * 0.3 * breathScale;
            const targetY = p.baseY * 0.3 * breathScale;
            const targetZ = p.baseZ * 0.3 * breathScale;
            p.x += (targetX - p.x) * 0.1;
            p.y += (targetY - p.y) * 0.1;
            p.z += (targetZ - p.z) * 0.1;
            
            p.color = COLORS.ROCK_PLATE;

        } else if (p.state === ParticleState.ACTIVE) {
            activeCount++;
            
            let radiusMultiplier = 1.0;
            if (isPhase4) radiusMultiplier = 4.0; // Field Expansion
            
            let tx = p.baseX * radiusMultiplier * masterScale;
            let ty = p.baseY * radiusMultiplier * masterScale;
            let tz = p.baseZ * radiusMultiplier * masterScale;

            p.x += (tx - p.x) * 0.05;
            p.y += (ty - p.y) * 0.05;
            p.z += (tz - p.z) * 0.05;
            
            // VISUAL RENDERING LOGIC & DECAY VISUALS
            if (isPhase1A) {
                p.color = COLORS.CYAN;
            } else if (isPhase1B) {
                const isSpark = Math.sin(p.phase * 133.7) > 0.3; 
                p.color = isSpark ? sessionNimittaColor : COLORS.CYAN;
            } else if (isPhase2 || isPhase3) {
                 // ANICCA PITI: Cooling down to Teal
                 if (isDecayingRef.current && decayOriginRef.current === 'PITI') {
                     // Flicker between Warm and Cool
                     p.color = Math.random() > 0.85 ? sessionNimittaColor : COLORS.CYAN;
                 } else {
                     p.color = sessionNimittaColor;
                 }
            } else if (isPhase4) {
                p.color = COLORS.DIAMOND;
            }

        } else if (p.state === ParticleState.RESTLESS) {
            restlessCount++;
            p.x += p.vx; p.y += p.vy; p.z += p.vz;
            
            const distSq = p.x*p.x + p.y*p.y + p.z*p.z;
            const dist = Math.sqrt(distSq);
            
            if (dist > PHYSICS.ORBIT_RADIUS_MAX) {
                const pull = 0.1;
                p.vx -= (p.x / dist) * pull;
                p.vy -= (p.y / dist) * pull;
                p.vz -= (p.z / dist) * pull;
            } else {
                const gravity = 0.001;
                p.vx -= (p.x / dist) * gravity;
                p.vy -= (p.y / dist) * gravity;
                p.vz -= (p.z / dist) * gravity;
            }
            p.vx *= 0.99; p.vy *= 0.99; p.vz *= 0.99;
            p.color = COLORS.RED;
        }
      });

      // --- 4. SLIDER & PROGRESSION ---
      const total = particlesRef.current.length;
      const frozenRatio = frozenCount / total;
      const restlessRatio = restlessCount / total;
      
      let targetTunerValue = 50 - (frozenRatio * 50) + (restlessRatio * 50);
      
      if (isPhase2 && Math.abs(targetTunerValue - 50) < 15) {
          targetTunerValue = 50; 
      }

      const diff = targetTunerValue - smoothedTunerRef.current;
      smoothedTunerRef.current += diff * PHYSICS.SLIDER_INERTIA;
      
      const finalValue = Math.max(0, Math.min(100, smoothedTunerRef.current));
      setTunerValue(finalValue);

      // --- NIMITTA ACCUMULATION ---
      if (!isDecayingRef.current) {
          if (finalValue >= 45 && finalValue <= 55) {
              nimittaRef.current = Math.min(10000, nimittaRef.current + PHYSICS.NIMITTA_GROWTH_RATE);
          } else if (finalValue < 40 || finalValue > 60) {
              nimittaRef.current = Math.max(0, nimittaRef.current - PHYSICS.NIMITTA_DECAY_RATE);
          }
      }
      
      onStatsUpdate(nimittaRef.current);

      // --- 5. RENDER ---
      // Transparent Clear - Reveals underlying DOM (Grid/Watermark)
      ctx.clearRect(0, 0, width, height);
      
      const fieldRadius = isStill ? PHYSICS.GRAVITY_WELL_RADIUS : PHYSICS.INTERACTION_RADIUS;
      ctx.beginPath();
      ctx.arc(cursorRef.current.x, cursorRef.current.y, fieldRadius, 0, Math.PI * 2);
      ctx.strokeStyle = isStill ? `rgba(0, 122, 255, 0.1)` : `rgba(255, 149, 0, 0.1)`;
      if (isDecayingRef.current) ctx.strokeStyle = `rgba(0,0,0,0)`;
      ctx.lineWidth = 3; // THICKER CURSOR RING
      ctx.stroke();

      particlesRef.current.forEach(p => {
        let x = p.x; let y = p.y; let z = p.z;
        
        if (p.state === ParticleState.RESTLESS) {
            x += Math.sin(now * PHYSICS.BOILING_FREQUENCY + p.phase) * PHYSICS.BOILING_AMPLITUDE;
            y += Math.cos(now * PHYSICS.BOILING_FREQUENCY + p.phase) * PHYSICS.BOILING_AMPLITUDE;
            z += Math.sin(now * PHYSICS.BOILING_FREQUENCY * 1.5 + p.phase) * PHYSICS.BOILING_AMPLITUDE;
        }

        if (p.state !== ParticleState.RESTLESS) {
            let tx = x * Math.cos(rotationY.current) - z * Math.sin(rotationY.current);
            let tz = x * Math.sin(rotationY.current) + z * Math.cos(rotationY.current);
            x = tx; z = tz;

            let ty = y * Math.cos(rotationX.current) - z * Math.sin(rotationX.current);
            tz = y * Math.sin(rotationX.current) + z * Math.cos(rotationX.current);
            y = ty; z = tz;
        }

        const scale = 400 / (400 - z);
        const screenX = cx + x * scale;
        const screenY = cy + y * scale;
        const size = Math.max(1, PHYSICS.PARTICLE_SIZE * scale);

        const isWarmParticle = (p.color === sessionNimittaColor || p.color === COLORS.DIAMOND);
        const shouldGlow = p.state === ParticleState.ACTIVE && isWarmParticle && !isPhase1A;
        
        if (shouldGlow) {
            ctx.fillStyle = p.color;
            let glowAlpha = isPhase3 ? 0.3 : 0.15; 
            
            // ANICCA SUKHA: Visual Dimming/Cracking
            if (isDecayingRef.current && decayOriginRef.current === 'SUKHA') {
                 // Random flicker low
                 glowAlpha = Math.max(0, glowAlpha - 0.2) + Math.random() * 0.1;
            }

            ctx.globalAlpha = glowAlpha;
            ctx.beginPath();
            const glowRadius = isPhase2 ? size * 5 : size * 4;
            ctx.arc(screenX, screenY, glowRadius, 0, Math.PI * 2);
            ctx.fill();
        }

        ctx.globalAlpha = p.state === ParticleState.FROZEN ? 1 : Math.max(0.2, (z + 400)/800);
        ctx.fillStyle = p.color;
        ctx.fillRect(screenX - size/2, screenY - size/2, size, size);
        ctx.globalAlpha = 1.0;
      });
      
      if (isDecayingRef.current) {
          ctx.fillStyle = COLORS.GRAY;
          ctx.globalAlpha = 0.2;
      } else {
          ctx.fillStyle = isOverheating ? COLORS.RED : (isScrubbing ? COLORS.ORANGE : COLORS.CYAN);
          ctx.globalAlpha = 1.0;
      }
      ctx.beginPath();
      ctx.arc(cursorRef.current.x, cursorRef.current.y, 4, 0, Math.PI*2); // THICKER DOT (Radius 4)
      ctx.fill();
      ctx.globalAlpha = 1.0;

      requestRef.current = requestAnimationFrame(animate);
    };

    requestRef.current = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(requestRef.current);
  }, [width, height, setTunerValue, onStatsUpdate, sessionNimittaColor, onAniccaStateChange, onBreathStateChange]);

  return <canvas ref={canvasRef} width={width} height={height} className="block" />;
};

export default ParticleSystem;