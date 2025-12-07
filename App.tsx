import React, { useState, useEffect } from 'react';
import ParticleSystem from './components/ParticleSystem';
import ControlPanel from './components/ControlPanel';
import { TEXTS } from './constants';
import { AniccaPhase, BreathState } from './types';
import { isAIActive } from './aiService';

const App: React.FC = () => {
  const [tunerValue, setTunerValue] = useState<number>(50);
  const [windowSize, setWindowSize] = useState({ width: window.innerWidth, height: window.innerHeight });
  const [sysMsg, setSysMsg] = useState<{text: string, type: string} | null>(null);
  const [nimitta, setNimitta] = useState<number>(100);
  const [isAniccaSequence, setIsAniccaSequence] = useState<boolean>(false);
  const [aniccaPhase, setAniccaPhase] = useState<AniccaPhase>('NONE');
  const [breathState, setBreathState] = useState<BreathState>('EXHALE');

  // Handle Resize
  useEffect(() => {
    const handleResize = () => {
      setWindowSize({ width: window.innerWidth, height: window.innerHeight });
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // System Boot effect
  useEffect(() => {
    console.log("%c CONSCIOUSNESS_OS KERNEL V3.0", "background: #F5F5F7; color: #007AFF; font-size: 20px; font-weight: bold;");
    console.log("Loading Bio-Feedback Loop... [OK]");
    console.log("Initializing Nimitta Engine... [OK]");
    
    // Check AI Connection
    if (isAIActive()) {
      console.log("Connecting to Gemini Neural Net... [ESTABLISHED]");
    } else {
      console.warn("Gemini Neural Net... [OFFLINE] (Missing API Key)");
    }
  }, []);
  
  const handleSystemMessage = (msg: string, type: 'neutral' | 'warning' | 'error' | 'success') => {
    setSysMsg(prev => {
        // Prevent spamming same message
        if (prev?.text === msg) return prev;
        return { text: msg, type };
    });
    
    setTimeout(() => {
        setSysMsg(prev => prev?.text === msg ? null : prev);
    }, 2000);
  };
  
  const handleAniccaStateChange = (isActive: boolean, phase: AniccaPhase) => {
      setIsAniccaSequence(isActive);
      setAniccaPhase(phase);
  };

  return (
    <div className="relative w-full h-screen bg-[#F5F5F7] overflow-hidden flex flex-col cursor-none">
      
      {/* Background Grid / Decor (Dark lines on White) */}
      <div className="absolute inset-0 z-0 pointer-events-none opacity-40" 
           style={{
             backgroundImage: 'linear-gradient(rgba(0, 0, 0, 0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(0, 0, 0, 0.05) 1px, transparent 1px)',
             backgroundSize: '60px 60px'
           }}>
      </div>
      
      {/* Watermark - Fixed Position & Huge Diagonal */}
      <div className="fixed top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 rotate-[-45deg] z-0 pointer-events-none select-none">
        <span className="text-[15vw] font-bold text-black opacity-[0.04] whitespace-nowrap">
          kaixiantkx
        </span>
      </div>
      
      {/* Header */}
      <header className="absolute top-0 left-0 p-6 z-20 pointer-events-none select-none">
        <h1 className="text-blue-600 font-bold text-xl md:text-2xl font-mono tracking-tighter">
          {TEXTS.TITLE}
        </h1>
        <p className="text-gray-500 text-xs md:text-sm font-mono mt-1">
          {TEXTS.SUBTITLE}
        </p>
      </header>
      
      {/* Realtime Feedback Overlay */}
      {sysMsg && (
          <div className="absolute top-32 left-1/2 -translate-x-1/2 w-full text-center z-30 pointer-events-none">
              <span className={`
                font-mono text-sm md:text-lg tracking-[0.2em] font-bold px-4 py-2 bg-white/90 border-t border-b shadow-lg
                ${sysMsg.type === 'error' ? 'text-red-600 border-red-500' : 
                  sysMsg.type === 'success' ? 'text-yellow-600 border-yellow-500' : 
                  sysMsg.type === 'warning' ? 'text-pink-600 border-pink-500' : 
                  'text-blue-600 border-blue-500'} 
                backdrop-blur-md
                animate-pulse
              `}>
                  {sysMsg.text}
              </span>
          </div>
      )}

      {/* Main Visualization Layer - z-10 ensures it's above watermark but transparent background shows it */}
      <div className="flex-grow relative z-10">
        <ParticleSystem 
          tunerValue={tunerValue} 
          width={windowSize.width} 
          height={windowSize.height}
          onSystemMessage={handleSystemMessage}
          onStatsUpdate={setNimitta}
          setTunerValue={setTunerValue}
          onAniccaStateChange={handleAniccaStateChange}
          onBreathStateChange={setBreathState}
        />
      </div>

      {/* UI Controls */}
      <ControlPanel 
        tunerValue={tunerValue} 
        setTunerValue={setTunerValue}
        nimitta={nimitta}
        isAniccaSequence={isAniccaSequence}
        aniccaPhase={aniccaPhase}
        breathState={breathState}
      />

      {/* Decorative Corners */}
      <div className="absolute top-6 right-6 w-32 h-32 border-t border-r border-black/10 z-0 rounded-tr-xl pointer-events-none"></div>
      <div className="absolute bottom-6 left-6 w-32 h-32 border-b border-l border-black/10 z-10 rounded-bl-xl pointer-events-none"></div>

    </div>
  );
};

export default App;