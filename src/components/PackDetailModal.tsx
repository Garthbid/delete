import React from 'react';
import { ActionPack } from '../types';
import { ChevronLeft, Plus, Check, Clock, Play } from 'lucide-react';

interface PackDetailModalProps {
  pack: ActionPack;
  isInDaySequence: boolean;
  isUnlocked: boolean;
  onAdd: () => void;
  onBack: () => void;
  onUnlock?: () => void;
}

export const PackDetailModal: React.FC<PackDetailModalProps> = ({
  pack,
  isInDaySequence,
  isUnlocked,
  onAdd,
  onBack,
  onUnlock,
}) => {
  return (
    <div className="flex-1 flex flex-col justify-between h-full py-1">
      
      {/* Top action header: Back */}
      <div className="flex-shrink-0 border-b border-gray-150 pb-3 flex items-center justify-between select-none">
        <button
          onClick={onBack}
          className="text-gray-400 hover:text-black font-mono text-[9px] font-black uppercase tracking-wider flex items-center gap-1 cursor-pointer focus:outline-none"
        >
          <ChevronLeft className="w-4 h-4 text-[#FF3B00]" />
          <span>Back</span>
        </button>
        <span className="font-mono text-[8.5px] text-[#FF3B00] font-black tracking-widest uppercase">
          Pack Inspector Module
        </span>
      </div>

      {/* Primary details container */}
      <div className="flex-1 overflow-y-auto py-4 space-y-4 pr-1 min-h-0 scrollbar-thin flex flex-col justify-between">
        <div className="space-y-4">
          {/* Header block with metadata */}
          <div className="space-y-1.5 select-none text-left">
            <h2 className="text-xl font-display font-black text-[#111111] uppercase tracking-tight leading-tight">
              {pack.name}
            </h2>
            <p className="text-xs text-gray-400 font-medium leading-relaxed">
              {pack.description}
            </p>
            <div className="flex items-center gap-2.5 pt-1">
              <span className="font-mono text-[8px] font-black bg-[#FF3B00]/10 text-[#FF3B00] px-1.5 py-0.5 rounded uppercase">
                {pack.steps.length} Actions
              </span>
              <span className="font-mono text-[8px] font-black bg-gray-100 text-gray-500 px-1.5 py-0.5 rounded uppercase flex items-center gap-1">
                <Clock className="w-2.5 h-2.5 text-gray-400" />
                {pack.steps.reduce((acc, step) => acc + step.estimatedTimeMin, 0)} minutes duration
              </span>
              {!isUnlocked && (
                <span className="font-mono text-[8px] font-black bg-amber-500 text-amber-950 px-1.5 py-0.5 rounded uppercase font-bold">
                  Premium Store Pack
                </span>
              )}
            </div>
          </div>

          {/* Action List Timeline */}
          <div className="space-y-3">
            <h4 className="font-mono text-[8.5px] font-black text-gray-400 uppercase tracking-widest px-0.5 select-none">
              Sequence of Steps ({pack.steps.length})
            </h4>

            <div className="space-y-2.5 max-h-[300px] overflow-y-auto pr-1 select-none scrollbar-thin">
              {pack.steps.map((step, idx) => (
                <div
                  key={step.id}
                  className="bg-[#FAF9F6] border border-gray-150 rounded-xl p-3 flex items-start gap-3"
                >
                  <span className="font-mono text-[9px] font-black bg-[#111111] text-white w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                    {idx + 1}
                  </span>
                  <div className="space-y-0.5 min-w-0 flex-1">
                    <h5 className="font-display font-bold text-xs text-[#111111] uppercase tracking-tight truncate">
                      {step.title}
                    </h5>
                    <p className="text-[10px] text-gray-500 leading-normal">
                      {step.instruction}
                    </p>
                    {step.tooHardVersions && step.tooHardVersions.length > 0 && (
                      <p className="font-mono text-[7px] text-amber-600 font-bold uppercase mt-1">
                        + Has {step.tooHardVersions.length} Too Hard bypass thresholds
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Button Controls bottom footer */}
      <div className="flex-shrink-0 pt-4 border-t border-gray-100 bg-white">
        {isUnlocked ? (
          <button
            onClick={onAdd}
            className="w-full bg-[#111111] hover:bg-[#FF3B00] text-white font-mono text-xs font-black py-4.5 rounded-xl uppercase tracking-widest cursor-pointer hover:shadow-md transition-all flex items-center justify-center gap-2 select-none"
          >
            <Plus className="w-4 h-4 text-white" />
            <span>Add Pack To My Day</span>
          </button>
        ) : (
          <button
            onClick={onUnlock}
            className="w-full bg-amber-500 hover:bg-[#FF3B00] text-amber-950 hover:text-white font-mono text-xs font-black py-4.5 rounded-xl uppercase tracking-widest cursor-pointer hover:shadow-md transition-all flex items-center justify-center gap-2 select-none"
          >
            <span>Unlock Extension Pack</span>
          </button>
        )}
      </div>

    </div>
  );
};
