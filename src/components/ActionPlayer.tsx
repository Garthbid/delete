import React, { useState, useEffect } from 'react';
import { ActionPack, ActionStep } from '../types';
import { motion, AnimatePresence } from 'motion/react';
import { Play, Pause, ChevronRight, CornerDownRight, RotateCcw, AlertTriangle, ArrowRight, Shield, Sparkles, Volume2, VolumeX } from 'lucide-react';

interface FlatDayStep {
  packId: string;
  packName: string;
  step: ActionStep;
  absoluteIndex: number;
}

interface ActionPlayerProps {
  allDaySteps: FlatDayStep[];
  currentStepIndex: number;
  shrinkLevel: number;
  onCompleteStep: () => void;
  onTooHard: () => void;
  onSkip: () => void;
  onEndDay: () => void;
  playSynthTone: (type: 'click' | 'complete' | 'deescalate' | 'pause' | 'beep') => void;
}

export const ActionPlayer: React.FC<ActionPlayerProps> = ({
  allDaySteps,
  currentStepIndex,
  shrinkLevel,
  onCompleteStep,
  onTooHard,
  onSkip,
  onEndDay,
  playSynthTone,
}) => {
  const [isPaused, setIsPaused] = useState(false);
  const [breathPhase, setBreathPhase] = useState<'Inhale' | 'Hold' | 'Exhale' | 'Rest'>('Inhale');
  const [breathSeconds, setBreathSeconds] = useState(4);
  const [isConfirmingExit, setIsConfirmingExit] = useState(false);

  // Box breathing micro-loop when paused
  useEffect(() => {
    if (!isPaused) return;
    const interval = setInterval(() => {
      setBreathSeconds(prev => {
        if (prev <= 1) {
          setBreathPhase(curr => {
            playSynthTone('beep');
            if (curr === 'Inhale') return 'Hold';
            if (curr === 'Hold') return 'Exhale';
            if (curr === 'Exhale') return 'Rest';
            return 'Inhale';
          });
          return 4;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [isPaused, playSynthTone]);

  if (allDaySteps.length === 0) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-6 text-center space-y-4">
        <AlertTriangle className="w-10 h-10 text-[#FF3B00]" />
        <p className="text-sm font-semibold">No steps scheduled for today.</p>
        <button onClick={onEndDay} className="bg-black text-white px-4 py-2 rounded-xl text-xs uppercase font-mono">
          Return Home
        </button>
      </div>
    );
  }

  // Active flat step context
  const currentFlatObj = allDaySteps[currentStepIndex];
  if (!currentFlatObj) {
    // We finished!
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-6 text-center space-y-6">
        <div className="w-16 h-16 bg-emerald-50 rounded-full flex items-center justify-center border border-emerald-200 shadow-sm">
          <svg className="w-8 h-8 text-emerald-500" fill="none" stroke="currentColor" strokeWidth="3" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
          </svg>
        </div>
        <div className="space-y-2">
          <span className="font-mono text-[9px] text-[#FF3B00] font-black uppercase tracking-widest block">
            CORE PROTOCOLS DISCHARGED
          </span>
          <h2 className="text-3xl font-display font-black tracking-tight text-[#111111] uppercase">
            Day Completed.
          </h2>
          <p className="text-xs text-gray-500 max-w-xs mx-auto leading-relaxed font-medium">
            You successfully navigated every small action module without executive exhaustion. Return flat offline.
          </p>
        </div>
        <button
          onClick={onEndDay}
          className="w-full bg-[#111111] hover:bg-[#FF3B00] text-white font-mono text-xs font-bold py-4.5 rounded-2xl tracking-widest uppercase transition-all"
        >
          COMPLETE SESSION
        </button>
      </div>
    );
  }

  const { packName, step, absoluteIndex } = currentFlatObj;

  // Compute active titles and instruction text based on de-escalation levels (shrinkLevel)
  let activeTitle = step.title;
  let activeInstruction = step.instruction;
  let isDeescalated = shrinkLevel > 0;
  let deescalationLabel = '';

  if (shrinkLevel > 0) {
    const totalAlts = step.tooHardVersions.length;
    if (shrinkLevel <= totalAlts) {
      const altStep = step.tooHardVersions[shrinkLevel - 1];
      activeTitle = altStep.title;
      activeInstruction = altStep.instruction;
      deescalationLabel = `SHRUNK ${shrinkLevel}x`;
    } else {
      // Universal minimal grounding action
      activeTitle = "Just Take One Calm Breath";
      activeInstruction = "Inhale slowly through your nose, relax your jaw, exhale fully with a sigh. Only this.";
      deescalationLabel = "ABSOLUTE BASELINE UNIT";
    }
  }

  const progressPercent = Math.round((currentStepIndex / allDaySteps.length) * 100);

  const handlePauseToggle = () => {
    playSynthTone('pause');
    setIsPaused(!isPaused);
    setBreathPhase('Inhale');
    setBreathSeconds(4);
  };

  return (
    <div className="flex-1 flex flex-col justify-between h-full py-1">
      <AnimatePresence mode="wait">
        {isPaused ? (
          /* --- BREATHING PAUSE SCREEN --- */
          <motion.div
            key="pause-overlay"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.98 }}
            className="flex-1 flex flex-col justify-between py-6 h-full min-h-0"
          >
            <div className="space-y-1.5 select-none text-center">
              <span className="font-mono text-[9px] text-[#FF3B00] font-black tracking-widest block uppercase text-center bg-[#FF3B00]/10 py-1.5 px-3 rounded-full">
                // SYSTEM OVERLOAD SAFE BUFFER //
              </span>
              <div className="pt-4">
                <p className="text-[10px] text-gray-500 font-mono uppercase tracking-widest">Cozy Re-Anchor Mode</p>
                <h3 className="text-xl font-display font-black text-[#111111] uppercase tracking-tight mt-1">Take a static pause.</h3>
                <p className="text-xs text-gray-400 max-w-xs mx-auto mt-2 leading-relaxed px-4">
                  No trackers, no clocks, no pressure. Let your cognitive machinery run silent for a moment.
                </p>
              </div>
            </div>

            {/* Pulsing Breathing circle */}
            <div id="pause-breathing-stage" className="flex flex-col items-center justify-center my-auto py-6">
              <div className="relative w-40 h-40 flex items-center justify-center">
                <motion.div
                  animate={{
                    scale: breathPhase === 'Inhale' || breathPhase === 'Hold' ? [1, 1.25] : [1.25, 1],
                    opacity: breathPhase === 'Inhale' || breathPhase === 'Hold' ? [0.15, 0.45] : [0.45, 0.15]
                  }}
                  transition={{
                    duration: 4,
                    repeat: Infinity,
                    ease: "easeInOut"
                  }}
                  className="absolute inset-0 bg-[#FF3B00] rounded-full"
                ></motion.div>

                <div className="absolute w-24 h-24 bg-[#111111] rounded-full flex flex-col items-center justify-center shadow-lg text-white select-none">
                  <span className="font-mono text-[8px] uppercase tracking-widest text-[#FF3B00] font-black">
                    {breathPhase}
                  </span>
                  <span className="font-display text-2xl font-black mt-0.5">
                    {breathSeconds}s
                  </span>
                </div>
              </div>

              <p className="font-mono text-[9px] text-[#FF3B00] font-black mt-8 uppercase tracking-widest text-center px-6 min-h-[24px] select-none leading-normal">
                {breathPhase === 'Inhale' && 'Inhale fresh air slowly.'}
                {breathPhase === 'Hold' && 'Hold gently. Rest in static awareness.'}
                {breathPhase === 'Exhale' && 'Release. Blow tension right away.'}
                {breathPhase === 'Rest' && 'Remain empty. Do absolutely nothing.'}
              </p>
            </div>

            {/* Bottom Actions of Pause Overlay */}
            <div className="space-y-2 flex-shrink-0">
              <button
                onClick={handlePauseToggle}
                className="w-full bg-[#111111] hover:bg-[#FF3B00] text-white font-mono text-xs font-black py-4.5 rounded-2xl flex items-center justify-center gap-2 tracking-widest transition-all cursor-pointer uppercase shadow-md"
              >
                <Play className="w-3.5 h-3.5 fill-white text-white" />
                <span>RESUME EXECUTIVE FLOW</span>
              </button>
              <button
                onClick={() => setIsConfirmingExit(true)}
                className="w-full bg-white border border-gray-250 text-gray-500 hover:text-black font-mono text-[9px] font-bold py-3 rounded-xl transition-all cursor-pointer uppercase"
              >
                ABORT SEQUENCE
              </button>
            </div>
          </motion.div>
        ) : isConfirmingExit ? (
          /* --- CONFIRM ABORT OVERLAY --- */
          <motion.div
            key="exit-confirm"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="flex-1 flex flex-col justify-center items-center py-6 h-full text-center space-y-6"
          >
            <div className="w-12 h-12 bg-red-50 border border-red-200 rounded-2xl flex items-center justify-center">
              <AlertTriangle className="w-6 h-6 text-red-500" />
            </div>
            <div className="space-y-2 px-4 select-none">
              <h3 className="text-xl font-display font-black text-[#111111] uppercase leading-tight">Abort Today's Sequence?</h3>
              <p className="text-xs text-gray-500 leading-relaxed max-w-xs">
                Your current progress will be lost. Ensure you are ready to drop today's operating guidelines.
              </p>
            </div>
            <div className="w-full space-y-2 pt-4">
              <button
                onClick={() => {
                  playSynthTone('click');
                  setIsConfirmingExit(false);
                  onEndDay();
                }}
                className="w-full bg-red-600 hover:bg-red-700 text-white font-mono text-xs font-black py-4.5 rounded-xl uppercase tracking-widest hover:shadow-lg transition-all cursor-pointer"
              >
                ABORT FOREVER
              </button>
              <button
                onClick={() => {
                  playSynthTone('click');
                  setIsConfirmingExit(false);
                }}
                className="w-full bg-white border border-gray-250 text-gray-700 hover:bg-gray-50 font-mono text-[10px] font-black py-3 rounded-xl uppercase transition-colors cursor-pointer"
              >
                STAY IN FLOW
              </button>
            </div>
          </motion.div>
        ) : (
          /* --- ACTIVE STEP INTERFACE --- */
          <motion.div
            key="flow-active"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex-1 flex flex-col justify-between h-full min-h-0"
          >
            {/* Header / Meta Block */}
            <div className="flex-shrink-0 border-b border-gray-150 pb-3 select-none">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5 min-w-0 pr-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#FF3B00] animate-pulse flex-shrink-0"></span>
                  <span className="font-mono text-[9px] font-black text-gray-400 uppercase tracking-widest truncate">
                    PACK // {packName}
                  </span>
                </div>
                <span className="font-mono text-[9px] bg-black text-white px-2 py-0.5 rounded font-black tracking-widest flex-shrink-0">
                  STEP {absoluteIndex} OF {allDaySteps.length}
                </span>
              </div>

              {/* Day Progress Indicator Bar */}
              <div className="w-full bg-gray-100 h-1.5 rounded-full overflow-hidden mt-3 flex">
                {allDaySteps.map((_, idx) => (
                  <div
                    key={idx}
                    className={`h-full flex-1 border-r border-white/40 last:border-0 transition-colors ${
                      idx < currentStepIndex
                        ? 'bg-[#111111]'
                        : idx === currentStepIndex
                        ? 'bg-[#FF3B00]'
                        : 'bg-gray-200'
                    }`}
                  />
                ))}
              </div>
            </div>

            {/* ACTION CARD - FILLS REMAINING VERTICAL HEIGHT BEAUTIFULLY */}
            <div className="flex-1 flex flex-col justify-center py-6 min-h-0">
              <AnimatePresence mode="wait">
                <motion.div
                  key={`${step.id}-${shrinkLevel}`}
                  initial={{ opacity: 0, scale: 0.98, y: 8 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.98, y: -8 }}
                  transition={{ duration: 0.2 }}
                  className={`border-[2px] rounded-[24px] p-6 text-left relative overflow-hidden flex flex-col justify-between shadow-sm min-h-[220px] max-h-[340px] ${
                    isDeescalated
                      ? 'border-amber-300 bg-amber-50/10 shadow-[0_12px_24px_-10px_rgba(245,158,11,0.1)]'
                      : 'border-gray-200 bg-white'
                  }`}
                >
                  {/* Shrink / Bypass indicator banner */}
                  {isDeescalated && (
                    <div className="absolute top-0 left-0 right-0 bg-amber-500 text-white font-mono text-[7.5px] font-black uppercase tracking-widest text-center py-1 flex items-center justify-center gap-1.5 select-none">
                      <Sparkles className="w-2.5 h-2.5 animate-spin" />
                      <span>{deescalationLabel} / EXECUTIVE PROTECTION LEVEL</span>
                    </div>
                  )}

                  <div className={`space-y-4 ${isDeescalated ? 'pt-3' : ''}`}>
                    {/* Step Title */}
                    <div>
                      <span className="font-mono text-[8px] font-black text-[#FF3B00] uppercase tracking-widest block leading-none mb-1 select-none">
                        CURRENT TARGET ACTION
                      </span>
                      <h2 className="text-2xl font-display font-black text-[#111111] leading-tight uppercase tracking-tight break-words">
                        {activeTitle}
                      </h2>
                    </div>

                    {/* Step Instruction */}
                    <div className="border-t border-gray-150/40 pt-4 pb-2">
                      <span className="font-mono text-[8px] font-black text-gray-400 uppercase tracking-widest block mb-1 select-none">
                        GUIDELINE INSTRUCTION
                      </span>
                      <p className="text-[#111111] text-[13px] leading-relaxed font-semibold">
                        {activeInstruction}
                      </p>
                    </div>
                  </div>

                  {/* Estimated Step duration in base footer */}
                  <div className="flex items-center justify-between pt-3 border-t border-gray-100/40 text-[9px] font-mono text-gray-400 uppercase font-bold select-none">
                    <span>Active Target</span>
                    <span className="text-[#FF3B00] font-black">
                      Est. Time: {step.estimatedTimeMin} min
                    </span>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>

            {/* LARGE DIRECTIVE CONTROLS BOTTOM BLOCK */}
            <div className="flex-shrink-0 space-y-3 pt-3 bg-white border-t border-gray-100">
              {/* Massive Satisfying Complete Button */}
              <button
                onClick={onCompleteStep}
                className="w-full bg-[#111111] hover:bg-[#FF3B00] active:bg-[#FF3B00] active:scale-[0.99] text-white font-mono text-[14px] font-extrabold h-18 rounded-[20px] flex items-center justify-center gap-2.5 cursor-pointer shadow-lg transition-all tracking-widest uppercase focus:outline-none focus:ring-2 focus:ring-[#FF3B00]"
              >
                <span>COMPLETE ACTION</span>
                <ArrowRight className="w-4 h-4 stroke-[3]" />
              </button>

              {/* Row of physical pocket controls */}
              <div className="grid grid-cols-4 gap-2">
                <button
                  onClick={onTooHard}
                  className="bg-white hover:bg-amber-50 text-gray-600 hover:text-[#D97706] border border-gray-200 hover:border-amber-300 font-mono text-[8px] font-black py-2.5 rounded-xl transition-all cursor-pointer flex flex-col items-center justify-center gap-1 uppercase"
                  title="Make this current action simpler"
                >
                  <Shield className="w-3.5 h-3.5 text-amber-500 fill-amber-500/20" />
                  <span>Too Hard</span>
                </button>

                <button
                  onClick={onSkip}
                  className="bg-white hover:bg-gray-50 text-gray-500 hover:text-[#111111] border border-gray-200 font-mono text-[8px] font-black py-2.5 rounded-xl transition-all cursor-pointer flex flex-col items-center justify-center gap-1 uppercase"
                  title="Skip this step"
                >
                  <ChevronRight className="w-3.5 h-3.5 text-gray-400" />
                  <span>Skip</span>
                </button>

                <button
                  onClick={handlePauseToggle}
                  className="bg-white hover:bg-gray-50 text-gray-500 hover:text-[#111111] border border-gray-200 font-mono text-[8px] font-black py-2.5 rounded-xl transition-all cursor-pointer flex flex-col items-center justify-center gap-1 uppercase"
                  title="Pause activity"
                >
                  <Pause className="w-3.5 h-3.5 text-[#FF3B00]" />
                  <span>Pause</span>
                </button>

                <button
                  onClick={() => setIsConfirmingExit(true)}
                  className="bg-white hover:bg-red-50 text-gray-400 hover:text-red-500 border border-gray-200 font-mono text-[8px] font-black py-2.5 rounded-xl transition-all cursor-pointer flex flex-col items-center justify-center gap-1 uppercase"
                  title="Cancel today's play sequence"
                >
                  <svg className="w-3.5 h-3.5 text-gray-400 hover:text-red-500" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                  <span>End Day</span>
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
