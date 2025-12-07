

export enum SystemState {
  DULLNESS = 'DULLNESS',   // Thina-middha
  SAMADHI = 'SAMADHI',     // Samadhi
  RESTLESSNESS = 'RESTLESSNESS' // Uddhacca
}

export enum MeditationStage {
  COARSE = 'COARSE',     // Rough, friction
  SMOOTH = 'SMOOTH',     // Glassy
  LUMINOUS = 'LUMINOUS', // Light
  FIELD = 'FIELD'        // Dissolution
}

export enum ParticleState {
  FROZEN = 'FROZEN',     // Dullness (Center clump)
  ACTIVE = 'ACTIVE',     // Flow (Orbital shell)
  RESTLESS = 'RESTLESS'  // Noise (Chaotic orbiting)
}

export interface Particle {
  // Current Position (World Space)
  x: number;
  y: number;
  z: number;
  
  // Target Orbital Position (for Active/Frozen states)
  baseX: number;
  baseY: number;
  baseZ: number;
  
  // Physics Properties
  vx: number; // Velocity X
  vy: number; // Velocity Y
  vz: number; // Velocity Z
  
  phase: number;
  state: ParticleState;
  
  // Visuals
  color: string;
}

export interface Debris {
  id: string;
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  life: number; // 0 to 1
  type: 'CRAVING' | 'THOUGHT' | 'STEAM';
}

export interface SystemMetrics {
  coherence: number;
  entropy: number;
  latency: number;
  statusMessage: string;
  nimitta: number; // Concentration Score
  stage: MeditationStage;
  stageLabel: string;
  stageColor: string;
}

export interface TuningParameter {
  value: number;
}

export interface CursorState {
  x: number;
  y: number;
  vx: number;
  vy: number;
  speed: number;
  lastX: number;
  lastY: number;
}

export type AniccaPhase = 'NONE' | 'PITI' | 'SUKHA' | 'UPEKKHA';
export type BreathState = 'INHALE' | 'EXHALE';

// Global declaration to fix "Property does not exist on type 'JSX.IntrinsicElements'" errors
// This is required when standard React type definitions are missing or incomplete in the environment.
declare global {
  namespace JSX {
    interface IntrinsicElements {
      [elemName: string]: any;
    }
  }
}