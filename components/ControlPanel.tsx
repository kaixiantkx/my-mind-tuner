import React, { useMemo } from 'react';
import { TEXTS, STAGES, DHAMMA_NOTES } from '../constants';
import { SystemState, SystemMetrics, MeditationStage, AniccaPhase, BreathState } from '../types';

interface ControlPanelProps {
  tunerValue: number;
  setTunerValue: (val: number) => void;
  nimitta: number; 
  isAniccaSequence: boolean;
  aniccaPhase: AniccaPhase;
  breathState: BreathState;
}

const ControlPanel: React.FC<ControlPanelProps> = ({ tunerValue, nimitta, isAniccaSequence, aniccaPhase, breathState }) => {
  
  const metrics: SystemMetrics = useMemo(() => {
    const deviation = tunerValue - 50;
    
    let state = SystemState.SAMADHI;
    let message = TEXTS.MSG_FLOW;
    let coherence = 100 - Math.abs(deviation * 1.5);
    let entropy = 10 + Math.abs(deviation);
    let latency = 2; // ms

    if (isAniccaSequence) {
       message = `${TEXTS.MSG_ANICCA} // ${aniccaPhase}`;
    } else if (tunerValue > 60) {
      state = SystemState.RESTLESSNESS;
      message = TEXTS.MSG_RESTLESS;
      coherence = Math.max(0, 100 - (deviation * 2));
      entropy = 80 + (deviation - 10); 
      latency = 0; 
    } else if (tunerValue < 40) {
      state = SystemState.DULLNESS;
      message = TEXTS.MSG_DULLNESS;
      coherence = Math.max(0, 100 - (Math.abs(deviation) * 2));
      entropy = 0; 
      latency = 999; 
    }

    // Determine Stage Message if not in Anicca decay loop
    if (!isAniccaSequence) {
        if (nimitta > STAGES.UPEKKHA) message = TEXTS.MSG_UPEKKHA;
        else if (nimitta > STAGES.SUKHA) message = TEXTS.MSG_SUKHA;
        else if (nimitta > STAGES.PITI) message = TEXTS.MSG_PITI;
        else if (state === SystemState.SAMADHI) message = TEXTS.MSG_STABILIZING;
    }

    let stageLabel = "ACCESS (近行)";
    let stageColor = "text-gray-400";
    
    if (nimitta > STAGES.UPEKKHA) { stageLabel = "UPEKKHA (舍)"; stageColor = "text-gray-900"; }
    else if (nimitta > STAGES.SUKHA) { stageLabel = "SUKHA (乐)"; stageColor = "text-yellow-600"; }
    else if (nimitta > STAGES.PITI) { stageLabel = "PITI (喜)"; stageColor = "text-orange-500"; }
    else if (nimitta > STAGES.ACCESS) { stageLabel = "ACCESS (近行)"; stageColor = "text-blue-500"; }

    let stageEnum = MeditationStage.COARSE;

    return { coherence, entropy, latency, statusMessage: message, nimitta, stage: stageEnum, stageLabel, stageColor };
  }, [tunerValue, nimitta, isAniccaSequence, aniccaPhase]);

  const getDhammaNote = () => {
      // 1. Specific Anicca Logic
      if (isAniccaSequence) {
          if (aniccaPhase === 'PITI') return DHAMMA_NOTES.ANICCA_PITI;
          if (aniccaPhase === 'SUKHA') return DHAMMA_NOTES.ANICCA_SUKHA;
          if (aniccaPhase === 'UPEKKHA') return DHAMMA_NOTES.ANICCA_UPEKKHA;
          return DHAMMA_NOTES.ANICCA_UPEKKHA; // Fallback
      }

      // 2. Obstacles based on Slider (Tuner) Value
      if (tunerValue < 35) return DHAMMA_NOTES.DULLNESS;
      if (tunerValue > 65) return DHAMMA_NOTES.RESTLESSNESS;

      // 3. Progression based on Nimitta (Stages)
      if (nimitta > STAGES.UPEKKHA) return DHAMMA_NOTES.STAGE_4;
      if (nimitta > STAGES.SUKHA) return DHAMMA_NOTES.STAGE_3;
      if (nimitta > STAGES.PITI) return DHAMMA_NOTES.STAGE_2;
      
      return DHAMMA_NOTES.STAGE_1;
  };
  
  const currentNote = getDhammaNote();
  const isStage4 = nimitta > STAGES.UPEKKHA;

  return (
    <>
      {/* HUD Metrics - Top Right */}
      <div className="absolute top-6 right-6 flex flex-col gap-3 w-64 z-40 pointer-events-none font-mono text-[10px] md:text-xs">
        
        {/* Stage Indicator */}
        <div className="border border-black/10 bg-white/80 p-4 rounded-lg backdrop-blur-md text-right shadow-lg">
           <div className="text-gray-500 mb-2 tracking-widest">JHANA STAGE (禅那阶段)</div>
           <div className={`text-xl font-bold transition-colors duration-500 ${metrics.stageColor}`}>
             {metrics.stageLabel}
           </div>
           
           {/* Nimitta & Breath Row */}
           <div className="text-gray-500 text-[10px] mt-2 border-t border-gray-200 pt-1 flex justify-between items-center">
             <span>NIMITTA: {metrics.nimitta.toFixed(0)}</span>
             <span className={`tracking-wide font-bold transition-colors duration-500 ${breathState === 'INHALE' ? 'text-purple-400' : 'text-blue-400'}`}>
               BREATH: {breathState} ({breathState === 'INHALE' ? '吸' : '呼'})
             </span>
           </div>
        </div>
      </div>

      {/* Dhamma Note - Bottom Right */}
      <div className="absolute bottom-32 right-6 w-72 z-40 pointer-events-none font-mono text-xs hidden md:block">
        <div className={`border-l-2 bg-white/80 p-4 backdrop-blur-sm shadow-sm transition-all duration-500 ${isAniccaSequence ? 'border-purple-600 bg-purple-50/90' : 'border-blue-500/50'}`}>
            <h3 className={`font-bold mb-2 tracking-widest text-[10px] ${isAniccaSequence ? 'text-purple-700' : 'text-blue-600'}`}>{currentNote.title}</h3>
            <p className="text-gray-700 mb-1 italic">"{currentNote.text_en}"</p>
            <p className="text-gray-500 mb-3 font-serif">{currentNote.text_cn}</p>
            <div className={`text-[10px] uppercase border-t border-black/5 pt-2 leading-relaxed ${isAniccaSequence ? 'text-purple-800/80 font-bold' : 'text-yellow-700/80'}`}>
                {currentNote.instruction}
            </div>
        </div>
      </div>

      {/* Bottom Control Area */}
      {/* Hide in Stage 4 (Field) - Except during Anicca Sequence */}
      <div className={`absolute bottom-0 w-full p-6 md:p-10 pointer-events-none flex flex-col items-center justify-end z-30 bg-gradient-to-t from-[#F5F5F7] via-[#F5F5F7]/90 to-transparent h-1/3 transition-opacity duration-1000 ${(isStage4 && !isAniccaSequence) ? 'opacity-0' : 'opacity-100'}`}>
        
        {/* Status Message */}
        <div className={`font-mono text-center mb-6 tracking-[0.2em] uppercase transition-colors duration-300 text-xs md:text-sm ${isAniccaSequence ? 'text-purple-600 font-bold animate-pulse' : 'text-blue-600 opacity-80'}`}>
          {metrics.statusMessage}
        </div>

        {/* Monitor Slider */}
        <div className={`w-full max-w-2xl relative group pointer-events-auto transition-opacity duration-500 ${isAniccaSequence ? 'opacity-50 grayscale' : 'opacity-100'}`}>
          
          <div className="absolute top-1/2 left-0 w-full h-1 bg-gray-200 -translate-y-1/2 overflow-hidden border border-gray-300">
               {/* Center Marker */}
               <div className="absolute left-1/2 top-0 h-full w-0.5 bg-black/20 -translate-x-1/2 z-0"></div>
               
               {/* Danger Zones */}
               <div className="absolute inset-0 bg-gradient-to-r from-gray-400 via-transparent to-red-200 opacity-20"></div>
          </div>

          <input
            type="range"
            min="0"
            max="100"
            step="0.1"
            value={tunerValue}
            readOnly
            disabled
            className="w-full appearance-none bg-transparent cursor-not-allowed relative z-10 focus:outline-none 
              [&::-webkit-slider-thumb]:appearance-none
              [&::-webkit-slider-thumb]:w-2
              [&::-webkit-slider-thumb]:h-6
              [&::-webkit-slider-thumb]:bg-blue-600
              [&::-webkit-slider-thumb]:shadow-sm
              [&::-webkit-slider-thumb]:border-none
            "
          />
          
          <div className="flex justify-between mt-3 font-mono text-[9px] md:text-[10px] text-gray-500 uppercase tracking-widest select-none">
            <span className="text-left w-1/3 text-gray-400 transition-colors duration-300" style={{color: tunerValue < 40 ? '#666' : ''}}>
                {TEXTS.LABEL_LEFT}
            </span>
            <span className="text-center w-1/3 text-blue-600 font-bold opacity-50" style={{opacity: (tunerValue >= 45 && tunerValue <= 55) ? 1 : 0.5}}>
                {TEXTS.LABEL_CENTER}
            </span>
            <span className="text-right w-1/3 text-red-500 transition-colors duration-300" style={{color: tunerValue > 60 ? '#f87171' : ''}}>
                {TEXTS.LABEL_RIGHT}
            </span>
          </div>
          
          <div className="text-center mt-2 text-[8px] text-gray-400 font-mono">
              CITTA-SANTANA (MOMENTUM OF MIND)
          </div>
        </div>
      </div>
    </>
  );
};

export default ControlPanel;