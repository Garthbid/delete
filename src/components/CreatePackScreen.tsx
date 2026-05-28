import React, { useState } from 'react';
import { ActionPack, ActionStep, ActionTooHardVersion } from '../types';
import { 
  ChevronLeft, 
  Plus, 
  Trash2, 
  Sparkles, 
  Save, 
  Clock, 
  HelpCircle,
  ShieldAlert
} from 'lucide-react';

interface CreatePackScreenProps {
  onSavePack: (pack: ActionPack) => void;
  onCancel: () => void;
  playSynthTone: (type: 'click' | 'complete' | 'deescalate' | 'pause' | 'beep') => void;
}

interface StepFormState {
  title: string;
  instruction: string;
  estimatedTimeMin: number;
  hasAlternative: boolean;
  altTitle: string;
  altInstruction: string;
}

export const CreatePackScreen: React.FC<CreatePackScreenProps> = ({
  onSavePack,
  onCancel,
  playSynthTone,
}) => {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  
  // Default with one empty step to begin with
  const [steps, setSteps] = useState<StepFormState[]>([
    {
      title: '',
      instruction: '',
      estimatedTimeMin: 2,
      hasAlternative: false,
      altTitle: '',
      altInstruction: '',
    }
  ]);

  const [formError, setFormError] = useState<string | null>(null);

  const handleAddStep = () => {
    playSynthTone('click');
    setSteps(prev => [
      ...prev,
      {
        title: '',
        instruction: '',
        estimatedTimeMin: 2,
        hasAlternative: false,
        altTitle: '',
        altInstruction: '',
      }
    ]);
  };

  const handleRemoveStep = (index: number) => {
    playSynthTone('click');
    if (steps.length <= 1) return;
    setSteps(prev => prev.filter((_, idx) => idx !== index));
  };

  const handleStepChange = (index: number, fields: Partial<StepFormState>) => {
    setSteps(prev => {
      const updated = [...prev];
      updated[index] = { ...updated[index], ...fields };
      return updated;
    });
  };

  const handleToggleAlternative = (index: number) => {
    playSynthTone('click');
    setSteps(prev => {
      const updated = [...prev];
      updated[index] = { 
        ...updated[index], 
        hasAlternative: !updated[index].hasAlternative 
      };
      return updated;
    });
  };

  const handleSave = () => {
    // Validations
    if (!name.trim()) {
      setFormError('Please name your custom action pack.');
      playSynthTone('deescalate');
      return;
    }
    if (!description.trim()) {
      setFormError('Please write a brief description of the pack.');
      playSynthTone('deescalate');
      return;
    }

    // Validate steps
    const invalidStepIdx = steps.findIndex(s => !s.title.trim() || !s.instruction.trim());
    if (invalidStepIdx !== -1) {
      setFormError(`Action Step #${invalidStepIdx + 1} has an empty Title or Instruction.`);
      playSynthTone('deescalate');
      return;
    }

    setFormError(null);

    // Map form states to real ActionStep structure
    const mappedSteps: ActionStep[] = steps.map((s, idx) => {
      const tooHardVersions: ActionTooHardVersion[] = [];
      if (s.hasAlternative && s.altTitle.trim() && s.altInstruction.trim()) {
        tooHardVersions.push({
          title: s.altTitle.trim(),
          instruction: s.altInstruction.trim()
        });
      }
      
      return {
        id: `custom_step_${Date.now()}_${idx}`,
        title: s.title.trim(),
        instruction: s.instruction.trim(),
        estimatedTimeMin: Number(s.estimatedTimeMin) || 1,
        tooHardVersions
      };
    });

    const totalMinutes = mappedSteps.reduce((acc, s) => acc + s.estimatedTimeMin, 0);

    const newPack: ActionPack = {
      id: `custom_pack_${Date.now()}`,
      name: name.trim(),
      description: description.trim(),
      isUnlocked: true,
      estimatedTimeMin: totalMinutes,
      steps: mappedSteps,
      price: 'CUSTOM'
    };

    playSynthTone('complete');
    onSavePack(newPack);
  };

  return (
    <div className="flex-1 flex flex-col justify-between h-full py-1">
      
      {/* Top Header Navigation */}
      <div className="flex-shrink-0 border-b border-gray-150 pb-3 flex items-center justify-between select-none">
        <button
          onClick={onCancel}
          className="text-gray-400 hover:text-black font-mono text-[9px] font-black uppercase tracking-wider flex items-center gap-1 cursor-pointer focus:outline-none"
        >
          <ChevronLeft className="w-4 h-4 text-[#FF3B00]" />
          <span>Back</span>
        </button>
        <span className="font-mono text-[9px] text-[#FF3B00] font-black tracking-widest uppercase">
          PACK CREATOR ENGINE
        </span>
      </div>

      {/* Main Form Fields and Step timelines */}
      <div className="flex-1 overflow-y-auto py-4 space-y-4 pr-1 min-h-0 scrollbar-thin">
        
        {/* Banner */}
        <div className="bg-[#FAF9F6] border border-gray-150 rounded-2xl p-3.5 select-none">
          <p className="font-mono text-[8px] font-black text-[#FF3B00] uppercase tracking-wider mb-1 flex items-center gap-1">
            <Sparkles className="w-3 h-3 text-[#FF3B00]" />
            <span>EXECUTIVE OFF-LOAD PHILOSOPHY</span>
          </p>
          <p className="text-[10px] text-gray-500 leading-normal font-medium">
            Custom routines are built offline. Break your desired action down into tiny steps. Always assume your future self will be extremely tired.
          </p>
        </div>

        {formError && (
          <div className="bg-red-50 border border-red-200 text-red-700 p-3 rounded-xl text-xs flex items-center gap-2 font-medium">
            <ShieldAlert className="w-4 h-4 text-red-500 flex-shrink-0" />
            <span>{formError}</span>
          </div>
        )}

        {/* CORE DETAILS BOX */}
        <div className="space-y-3 bg-white border border-gray-150 p-4 rounded-2xl">
          <h3 className="font-mono text-[8.5px] font-black text-gray-400 uppercase tracking-widest select-none leading-none">
            MODULE IDENTITY
          </h3>
          
          <div className="space-y-2">
            <div>
              <label className="font-mono text-[8px] font-black text-[#111111] uppercase tracking-widest block mb-1">
                Pack Name
              </label>
              <input
                type="text"
                placeholder="e.g. Brain Refresh Pack"
                value={name}
                onChange={e => setName(e.target.value)}
                maxLength={30}
                className="w-full bg-[#FAF9F6] border border-gray-200 focus:border-[#111111] rounded-xl px-3 py-2 text-xs font-bold text-[#111111] focus:outline-none placeholder-gray-400"
              />
            </div>

            <div>
              <label className="font-mono text-[8px] font-black text-[#111111] uppercase tracking-widest block mb-1">
                Objective Description
              </label>
              <textarea
                placeholder="e.g. Ground your analytical focus and disconnect tense muscles."
                value={description}
                onChange={e => setDescription(e.target.value)}
                maxLength={100}
                rows={2}
                className="w-full bg-[#FAF9F6] border border-gray-200 focus:border-[#111111] rounded-xl px-3 py-2 text-xs font-medium text-[#111111] focus:outline-none placeholder-gray-400 resize-none leading-snug"
              />
            </div>
          </div>
        </div>

        {/* DYNAMIC STEPS LIST */}
        <div className="space-y-3">
          <div className="flex items-center justify-between select-none px-1">
            <h3 className="font-mono text-[8.5px] font-black text-gray-400 uppercase tracking-widest">
              STEPS CHRONOLOGY ({steps.length})
            </h3>
            <span className="font-mono text-[8.5px] font-black text-gray-400 uppercase tracking-widest">
              Est: {steps.reduce((acc, s) => acc + (Number(s.estimatedTimeMin) || 0), 0)}m
            </span>
          </div>

          <div className="space-y-3">
            {steps.map((step, idx) => (
              <div 
                key={idx}
                className="bg-white border border-gray-200 rounded-2xl p-4 space-y-3.5 relative group"
              >
                {/* Step badge and remove button */}
                <div className="flex items-center justify-between select-none">
                  <span className="font-mono text-[9px] font-black bg-[#111111] text-white px-2 py-0.5 rounded tracking-wide">
                    ACTION STEP {idx + 1}
                  </span>
                  {steps.length > 1 && (
                    <button
                      onClick={() => handleRemoveStep(idx)}
                      className="text-gray-300 hover:text-red-500 hover:bg-red-50 p-1 rounded transition-colors cursor-pointer focus:outline-none"
                      title="Delete action steps"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                {/* Form fields for this action step */}
                <div className="space-y-2.5">
                  <div className="grid grid-cols-4 gap-2">
                    <div className="col-span-3">
                      <label className="font-mono text-[7.5px] font-black text-gray-400 uppercase tracking-widest block mb-1 select-none">
                        Main Action Title
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. Unplug Computer Charger"
                        value={step.title}
                        onChange={e => handleStepChange(idx, { title: e.target.value })}
                        className="w-full bg-[#FAF9F6] border border-gray-200 focus:border-[#111111] rounded-xl px-3 py-1.5 text-xs font-bold text-[#111111] focus:outline-none placeholder-gray-300"
                      />
                    </div>
                    <div>
                      <label className="font-mono text-[7.5px] font-black text-gray-400 uppercase tracking-widest block mb-1 select-none text-right">
                        Est. Mins
                      </label>
                      <input
                        type="number"
                        min={1}
                        max={120}
                        value={step.estimatedTimeMin}
                        onChange={e => handleStepChange(idx, { estimatedTimeMin: Math.max(1, parseInt(e.target.value) || 1) })}
                        className="w-full bg-[#FAF9F6] border border-gray-200 focus:border-[#111111] rounded-xl px-2 py-1.5 text-xs font-bold text-[#111111] text-center focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="font-mono text-[7.5px] font-black text-gray-400 uppercase tracking-widest block mb-1 select-none">
                      Guideline Instruction
                    </label>
                    <textarea
                      placeholder="e.g. Unplug the wall brick and place it under your keyboard."
                      value={step.instruction}
                      onChange={e => handleStepChange(idx, { instruction: e.target.value })}
                      rows={2}
                      className="w-full bg-[#FAF9F6] border border-gray-200 focus:border-[#111111] rounded-xl px-3 py-1.5 text-xs font-medium text-[#111111] focus:outline-none placeholder-gray-300 resize-none leading-snug"
                    />
                  </div>

                  {/* Alternative action builder toggle for Too Hard system */}
                  <div className="border-t border-gray-150/50 pt-2 bg-slate-50/20 rounded-xl">
                    <button
                      type="button"
                      onClick={() => handleToggleAlternative(idx)}
                      className="flex items-center gap-1.5 text-[8.5px] font-mono font-black text-amber-600 hover:text-amber-700 uppercase focus:outline-none select-none cursor-pointer"
                    >
                      <span>{step.hasAlternative ? '[-] REMOVE "TOO HARD" SAFEGUARD' : '[+] ADD "TOO HARD" BYPASS LEVEL'}</span>
                    </button>

                    {step.hasAlternative && (
                      <div className="mt-2.5 space-y-2 pb-1.5 px-1 animation-fade-in">
                        <div className="bg-amber-500/10 border border-amber-500/15 rounded-xl p-2 mb-2 select-none">
                          <p className="text-[9px] text-[#A16207] leading-relaxed font-bold">
                            If you are in executive paralysis during the day, pressing "Too Hard" scales down to this item immediately. Keep it ultra-trivial.
                          </p>
                        </div>

                        <div>
                          <label className="font-mono text-[7px] font-black text-gray-400 uppercase tracking-widest block mb-1 select-none">
                            Safeguard Action Title
                          </label>
                          <input
                            type="text"
                            placeholder="e.g. Just Grab the Cable"
                            value={step.altTitle}
                            onChange={e => handleStepChange(idx, { altTitle: e.target.value })}
                            className="w-full bg-amber-50/40 border border-amber-200 focus:border-amber-500 rounded-xl px-3 py-1.5 text-xs font-bold text-[#111111] focus:outline-none placeholder-amber-900/30 font-semibold"
                          />
                        </div>

                        <div>
                          <label className="font-mono text-[7px] font-black text-gray-400 uppercase tracking-widest block mb-1 select-none">
                            Safeguard Instruction
                          </label>
                          <textarea
                            placeholder="e.g. Just place your fingers on the power cable. Do not pull."
                            value={step.altInstruction}
                            onChange={e => handleStepChange(idx, { altInstruction: e.target.value })}
                            rows={1}
                            className="w-full bg-amber-50/40 border border-amber-200 focus:border-amber-500 rounded-xl px-3 py-1.5 text-xs font-medium text-[#111111] focus:outline-none placeholder-amber-900/30 resize-none leading-snug"
                          />
                        </div>
                      </div>
                    )}
                  </div>

                </div>
              </div>
            ))}
          </div>

          {/* Add Step Card */}
          <button
            onClick={handleAddStep}
            className="w-full bg-white border border-dashed border-gray-300 hover:border-[#111111] hover:bg-gray-50/50 text-[#111111] font-mono text-[9px] font-black py-3 rounded-xl transition-all cursor-pointer text-center uppercase tracking-wider flex items-center justify-center gap-1.5 select-none focus:outline-none"
          >
            <Plus className="w-3.5 h-3.5 text-[#FF3B00]" />
            <span>Add Chronology Step</span>
          </button>
        </div>

      </div>

      {/* Footer trigger to compute & build custom pack */}
      <div className="flex-shrink-0 pt-4 border-t border-gray-100 bg-white">
        <button
          onClick={handleSave}
          className="w-full bg-[#111111] hover:bg-[#FF3B00] text-white font-mono text-xs font-black py-4.5 rounded-xl uppercase tracking-widest hover:shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer shadow-xs focus:outline-none"
        >
          <Save className="w-4 h-4 text-white animate-pulse" />
          <span>ASSEMBLE CUSTOM MODULE</span>
        </button>
      </div>

    </div>
  );
};
