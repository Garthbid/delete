import { useState, useEffect, useMemo } from 'react';
import { INITIAL_ACTION_PACKS, DEFAULT_DAY_SEQUENCE } from './data';
import { ActionPack, ActionStep } from './types';
import { WelcomeScreen } from './components/WelcomeScreen';
import { ActionPlayer } from './components/ActionPlayer';
import { EditDayScreen } from './components/EditDayScreen';
import { PackDetailModal } from './components/PackDetailModal';
import { CreatePackScreen } from './components/CreatePackScreen';
import { motion, AnimatePresence } from 'motion/react';
import { Volume2, VolumeX, ShieldAlert } from 'lucide-react';

export default function App() {
  // --- CORE STATE REPOSITORIES ---
  const [packs, setPacks] = useState<ActionPack[]>(INITIAL_ACTION_PACKS);
  const [daySequence, setDaySequence] = useState<string[]>(DEFAULT_DAY_SEQUENCE);
  const [currentScreen, setCurrentScreen] = useState<'start' | 'player' | 'edit_day' | 'pack_detail' | 'create_pack'>('start');
  const [formerScreen, setFormerScreen] = useState<'start' | 'edit_day'>('start'); // to handle return targets

  // --- RUNTIME SEQUENCING STATE ---
  const [currentStepIndex, setCurrentStepIndex] = useState<number>(0);
  const [shrinkLevel, setShrinkLevel] = useState<number>(0);
  const [selectedPackDetailId, setSelectedPackDetailId] = useState<string | null>(null);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [activeTab, setActiveTab] = useState<'my_day' | 'library' | 'store'>('my_day');

  // --- PERSISTENCE SYNCHRONIZER EFFECTS ---
  useEffect(() => {
    try {
      const savedPacks = localStorage.getItem('delete_os_packs');
      const savedDaySeq = localStorage.getItem('delete_os_day_seq');
      const savedSound = localStorage.getItem('delete_os_sound');
      const savedProgress = localStorage.getItem('delete_os_step_index');

      if (savedPacks) setPacks(JSON.parse(savedPacks));
      if (savedDaySeq) setDaySequence(JSON.parse(savedDaySeq));
      if (savedSound) setSoundEnabled(JSON.parse(savedSound));
      if (savedProgress) setCurrentStepIndex(JSON.parse(savedProgress));
    } catch (e) {
      console.warn("Local storage state bypass active.", e);
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem('delete_os_packs', JSON.stringify(packs));
      localStorage.setItem('delete_os_day_seq', JSON.stringify(daySequence));
      localStorage.setItem('delete_os_sound', JSON.stringify(soundEnabled));
      localStorage.setItem('delete_os_step_index', JSON.stringify(currentStepIndex));
    } catch (e) {
      console.error("Local storage sync error.", e);
    }
  }, [packs, daySequence, soundEnabled, currentStepIndex]);

  // --- FLATTEN TIMELINE SCHEDULER (Memoized) ---
  const allDaySteps = useMemo(() => {
    const steps: {
      packId: string;
      packName: string;
      step: ActionStep;
      absoluteIndex: number;
    }[] = [];
    
    let indexTracker = 1;
    daySequence.forEach(packId => {
      const pack = packs.find(p => p.id === packId);
      if (pack) {
        pack.steps.forEach(step => {
          steps.push({
            packId: pack.id,
            packName: pack.name,
            step,
            absoluteIndex: indexTracker++
          });
        });
      }
    });

    return steps;
  }, [daySequence, packs]);

  // --- ACOUSTIC SOUND WAVE MODULATION SYNTH ---
  const playSynthTone = (type: 'click' | 'complete' | 'deescalate' | 'pause' | 'beep') => {
    if (!soundEnabled) return;
    try {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioContextContext) return;
      const ctx = new AudioContextContext();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      
      osc.connect(gain);
      gain.connect(ctx.destination);
      
      if (type === 'click') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(650, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(150, ctx.currentTime + 0.06);
        gain.gain.setValueAtTime(0.04, ctx.currentTime);
        gain.gain.linearRampToValueAtTime(0.001, ctx.currentTime + 0.06);
        osc.start();
        osc.stop(ctx.currentTime + 0.06);
      } else if (type === 'complete') {
        // Double chiming synthesis
        osc.type = 'sine';
        osc.frequency.setValueAtTime(523.25, ctx.currentTime); // C5
        osc.frequency.setValueAtTime(659.25, ctx.currentTime + 0.08); // E5
        gain.gain.setValueAtTime(0.05, ctx.currentTime);
        gain.gain.linearRampToValueAtTime(0.001, ctx.currentTime + 0.25);
        osc.start();
        osc.stop(ctx.currentTime + 0.25);
      } else if (type === 'deescalate') {
        // Downward cozy slide
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(320, ctx.currentTime);
        osc.frequency.linearRampToValueAtTime(180, ctx.currentTime + 0.2);
        gain.gain.setValueAtTime(0.06, ctx.currentTime);
        gain.gain.linearRampToValueAtTime(0.001, ctx.currentTime + 0.22);
        osc.start();
        osc.stop(ctx.currentTime + 0.22);
      } else if (type === 'pause') {
        // Broad low grounding note
        osc.type = 'sine';
        osc.frequency.setValueAtTime(180, ctx.currentTime);
        osc.frequency.linearRampToValueAtTime(120, ctx.currentTime + 0.35);
        gain.gain.setValueAtTime(0.05, ctx.currentTime);
        gain.gain.linearRampToValueAtTime(0.001, ctx.currentTime + 0.35);
        osc.start();
        osc.stop(ctx.currentTime + 0.35);
      } else if (type === 'beep') {
        // Quiet rhythmic pacing tick
        osc.type = 'sine';
        osc.frequency.setValueAtTime(440, ctx.currentTime);
        gain.gain.setValueAtTime(0.015, ctx.currentTime);
        gain.gain.linearRampToValueAtTime(0.001, ctx.currentTime + 0.03);
        osc.start();
        osc.stop(ctx.currentTime + 0.03);
      }
    } catch (e) {
      console.warn("Acoustic context initial blocker bypassed.");
    }
  };

  const AudioContextContext = window.AudioContext || (window as any).webkitAudioContext;

  // --- RECONCILE STATE TRIGGERS ---
  const handleBeginDay = () => {
    playSynthTone('complete');
    setCurrentStepIndex(0);
    setShrinkLevel(0);
    setCurrentScreen('player');
  };

  const handleCompleteStep = () => {
    playSynthTone('complete');
    if (currentStepIndex >= allDaySteps.length - 1) {
      // Completed last action! Show victory
      setCurrentStepIndex(allDaySteps.length); // triggers completion screen
    } else {
      setCurrentStepIndex(prev => prev + 1);
      setShrinkLevel(0);
    }
  };

  const handleTooHard = () => {
    playSynthTone('deescalate');
    setShrinkLevel(prev => prev + 1);
  };

  const handleSkip = () => {
    playSynthTone('click');
    if (currentStepIndex >= allDaySteps.length - 1) {
      setCurrentStepIndex(allDaySteps.length);
    } else {
      setCurrentStepIndex(prev => prev + 1);
      setShrinkLevel(0);
    }
  };

  const handleEndDay = () => {
    playSynthTone('click');
    setCurrentStepIndex(0);
    setShrinkLevel(0);
    setCurrentScreen('start');
  };

  // --- BUILDER SEQUENCE EDIT TRIGGERS ---
  const handleAddPackToDay = (packId: string) => {
    playSynthTone('click');
    setDaySequence(prev => [...prev, packId]);
  };

  const handleRemovePackFromDay = (index: number) => {
    playSynthTone('click');
    setDaySequence(prev => prev.filter((_, idx) => idx !== index));
  };

  const handleReorderPack = (index: number, direction: 'up' | 'down') => {
    playSynthTone('click');
    setDaySequence(prev => {
      const copy = [...prev];
      if (direction === 'up' && index > 0) {
        const temp = copy[index];
        copy[index] = copy[index - 1];
        copy[index - 1] = temp;
      } else if (direction === 'down' && index < copy.length - 1) {
        const temp = copy[index];
        copy[index] = copy[index + 1];
        copy[index + 1] = temp;
      }
      return copy;
    });
  };

  const handleUnlockPack = (packId: string) => {
    playSynthTone('complete');
    setPacks(prev =>
      prev.map(p => (p.id === packId ? { ...p, isUnlocked: true } : p))
    );
  };

  const handleSaveCustomPack = (newPack: ActionPack) => {
    setPacks(prev => [...prev, newPack]);
    setActiveTab('library');
    setCurrentScreen('edit_day');
  };

  const handleSelectPackDetail = (packId: string) => {
    playSynthTone('click');
    setFormerScreen(currentScreen === 'pack_detail' ? 'start' : currentScreen as any);
    setSelectedPackDetailId(packId);
    setCurrentScreen('pack_detail');
  };

  const handleToggleSound = () => {
    setSoundEnabled(prev => !prev);
    // Beep with new state if turned on
    if (!soundEnabled) {
      setTimeout(() => playSynthTone('beep'), 60);
    }
  };

  const activePackDetail = useMemo(() => {
    return packs.find(p => p.id === selectedPackDetailId) || null;
  }, [packs, selectedPackDetailId]);

  return (
    <div 
      id="applet-viewport" 
      className="min-h-screen bg-[#EBEBEB] text-[#111111] font-sans flex items-center justify-center p-0 sm:p-6 antialiased selection:bg-[#FF3B00] selection:text-white"
    >
      {/* Operating System Device Framework chassis */}
      <div
        id="device-chassis"
        className="w-full max-w-md bg-white border border-gray-300 sm:rounded-[36px] shadow-[0_28px_56px_-20px_rgba(0,0,0,0.12)] overflow-hidden flex flex-col justify-between h-screen sm:h-[812px] relative"
      >
        {/* Hardware Frame Static Operator Bar */}
        <div 
          id="device-hardware-bar" 
          className="bg-[#111111] text-[#999999] px-6 py-3 flex items-center justify-between font-mono text-[9px] uppercase tracking-wider select-none border-b border-gray-800"
        >
          <div className="flex items-center gap-1.5 text-white/95 font-black">
            <span className="w-1.5 h-1.5 rounded-full bg-[#FF3B00] animate-pulse"></span>
            <span>DELETE // CLIENT.OS</span>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={handleToggleSound}
              className="hover:text-white transition-colors cursor-pointer flex items-center gap-1 focus:outline-none font-bold"
              title="Toggle system soundwave feedback"
            >
              {soundEnabled ? (
                <Volume2 className="w-3.5 h-3.5 text-[#FF3B00]" />
              ) : (
                <VolumeX className="w-3.5 h-3.5 text-gray-500" />
              )}
              <span>{soundEnabled ? 'FEED ON' : 'MUTE'}</span>
            </button>
            <span className="opacity-30">|</span>
            <span>100% DISCHG</span>
          </div>
        </div>

        {/* Dynamic Display Canvas (takes up full height inside framework, avoiding empty white space completely) */}
        <div 
          id="device-scrollable-canvas" 
          className="flex-1 flex flex-col justify-between p-6 overflow-hidden bg-white"
        >
          <AnimatePresence mode="wait">
            {currentScreen === 'start' && (
              <motion.div
                key="start-screen"
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -5 }}
                transition={{ duration: 0.15 }}
                className="flex-1 flex flex-col h-full min-h-0"
              >
                <WelcomeScreen
                  daySequence={daySequence}
                  packs={packs}
                  onBeginDay={handleBeginDay}
                  onEditDay={() => {
                    playSynthTone('click');
                    setCurrentScreen('edit_day');
                  }}
                  onSelectPackDetail={handleSelectPackDetail}
                  soundEnabled={soundEnabled}
                  onToggleSound={handleToggleSound}
                />
              </motion.div>
            )}

            {currentScreen === 'player' && (
              <motion.div
                key="player-screen"
                initial={{ opacity: 0, scale: 0.99 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.18 }}
                className="flex-1 flex flex-col h-full min-h-0"
              >
                <ActionPlayer
                  allDaySteps={allDaySteps}
                  currentStepIndex={currentStepIndex}
                  shrinkLevel={shrinkLevel}
                  onCompleteStep={handleCompleteStep}
                  onTooHard={handleTooHard}
                  onSkip={handleSkip}
                  onEndDay={handleEndDay}
                  playSynthTone={playSynthTone}
                />
              </motion.div>
            )}

            {currentScreen === 'edit_day' && (
              <motion.div
                key="edit-day-screen"
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -5 }}
                transition={{ duration: 0.15 }}
                className="flex-1 flex flex-col h-full min-h-0"
              >
                <EditDayScreen
                  daySequence={daySequence}
                  packs={packs}
                  activeTab={activeTab}
                  onSetActiveTab={setActiveTab}
                  onAddPackToDay={handleAddPackToDay}
                  onRemovePackFromDay={handleRemovePackFromDay}
                  onReorderPack={handleReorderPack}
                  onUnlockPack={handleUnlockPack}
                  onSelectPackDetail={handleSelectPackDetail}
                  onSaveDay={() => {
                    playSynthTone('complete');
                    setCurrentScreen('start');
                  }}
                  onCancel={() => {
                    playSynthTone('click');
                    setCurrentScreen('start');
                  }}
                  onCreateCustomPack={() => {
                    playSynthTone('click');
                    setCurrentScreen('create_pack');
                  }}
                />
              </motion.div>
            )}

            {currentScreen === 'pack_detail' && activePackDetail && (
              <motion.div
                key="detail-screen"
                initial={{ opacity: 0, scale: 0.99 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.15 }}
                className="flex-1 flex flex-col h-full min-h-0"
              >
                <PackDetailModal
                  pack={activePackDetail}
                  isUnlocked={activePackDetail.isUnlocked}
                  isInDaySequence={daySequence.includes(activePackDetail.id)}
                  onAdd={() => {
                    handleAddPackToDay(activePackDetail.id);
                    setCurrentScreen(formerScreen);
                  }}
                  onBack={() => {
                    playSynthTone('click');
                    setCurrentScreen(formerScreen);
                  }}
                  onUnlock={() => {
                    handleUnlockPack(activePackDetail.id);
                  }}
                />
              </motion.div>
            )}

            {currentScreen === 'create_pack' && (
              <motion.div
                key="create-pack-screen"
                initial={{ opacity: 0, scale: 0.99 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.15 }}
                className="flex-1 flex flex-col h-full min-h-0"
              >
                <CreatePackScreen
                  onSavePack={(newPack) => {
                    handleSaveCustomPack(newPack);
                  }}
                  onCancel={() => {
                    playSynthTone('click');
                    setCurrentScreen('edit_day');
                  }}
                  playSynthTone={playSynthTone}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Chassis physical baseline footer bar */}
        <div className="bg-[#FAFFAF] text-[#111111] px-6 py-2 select-none border-t border-gray-150 flex items-center justify-between font-mono text-[8.5px] font-black uppercase tracking-widest bg-stripes">
          <span>DELETE OPERATIONAL SECURE // MVP</span>
          <span>© 2026 DELETE OS</span>
        </div>
      </div>
    </div>
  );
}
