import React from 'react';
import { ActionPack, ActionStep } from '../types';
import { Play, Settings, ChevronRight, Zap, RefreshCw, Volume2, VolumeX } from 'lucide-react';

interface WelcomeScreenProps {
  daySequence: string[];
  packs: ActionPack[];
  onBeginDay: () => void;
  onEditDay: () => void;
  onSelectPackDetail: (packId: string) => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
}

export const WelcomeScreen: React.FC<WelcomeScreenProps> = ({
  daySequence,
  packs,
  onBeginDay,
  onEditDay,
  onSelectPackDetail,
  soundEnabled,
  onToggleSound,
}) => {
  // Compute totals
  const configuredPacks = daySequence
    .map(id => packs.find(p => p.id === id))
    .filter((p): p is ActionPack => !!p);

  const totalActions = configuredPacks.reduce((acc, p) => acc + p.steps.length, 0);
  const totalMinutes = configuredPacks.reduce((acc, p) => acc + p.steps.reduce((sAcc, s) => sAcc + s.estimatedTimeMin, 0), 0);

  const formatActiveTime = (mins: number) => {
    if (mins < 60) return `${mins}m`;
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    return m > 0 ? `${h}h ${m}m` : `${h}h`;
  };

  return (
    <div className="flex-1 flex flex-col justify-between h-full py-1">
      {/* OS Branding / Header */}
      <div className="flex-shrink-0 border-b border-gray-150 pb-5 pt-1">
        <div className="flex items-center justify-between">
          <h1 className="text-4xl font-display font-black tracking-tighter uppercase leading-none select-none text-[#111111]">
            DELETE
          </h1>
          <span className="font-mono text-[9px] bg-[#FF3B00] text-white font-extrabold px-2 py-0.5 rounded tracking-widest uppercase">
            MVP V2
          </span>
        </div>
        <p className="font-mono text-[9px] text-[#FF3B00] font-bold tracking-widest uppercase mt-1 leading-none select-none">
          Life Operating System
        </p>
        <p className="text-gray-400 text-xs mt-3 leading-relaxed font-medium">
          Build your daily rhythm using tiny, friction-free action packs. Then press Begin and execute one step at a time.
        </p>
      </div>

      {/* Main Routine Overview Map */}
      <div className="flex-1 overflow-y-auto py-5 space-y-4 pr-1 min-h-0 scrollbar-thin flex flex-col justify-between">
        <div className="space-y-3">
          <div className="flex items-center justify-between select-none">
            <h2 className="font-mono text-[9.5px] font-black text-gray-400 uppercase tracking-widest">
              TODAY'S CONFIGURED DAY
            </h2>
            <span className="font-mono text-[9px] text-[#FF3B00] font-bold uppercase">
              {configuredPacks.length} packs
            </span>
          </div>

          {configuredPacks.length === 0 ? (
            <div className="border border-dashed border-gray-200 rounded-2xl p-6 text-center space-y-2 bg-gray-50/50">
              <p className="text-xs text-gray-500 font-medium">No action packs configured inside My Day.</p>
              <button 
                onClick={onEditDay}
                className="text-[10px] font-mono font-bold text-[#FF3B00] uppercase hover:underline"
              >
                Assemble Day Now
              </button>
            </div>
          ) : (
            <div className="space-y-2 max-h-[240px] overflow-y-auto pr-1 scrollbar-thin">
              {configuredPacks.map((pack, idx) => (
                <div
                  key={`${pack.id}-${idx}`}
                  onClick={() => onSelectPackDetail(pack.id)}
                  className="w-full text-left bg-white border border-gray-200 rounded-xl p-3 hover:border-[#111111] transition-all cursor-pointer flex items-center justify-between group"
                >
                  <div className="flex items-center gap-2.5 min-w-0 flex-1 pr-2">
                    <span className="font-mono text-[9.5px] font-black bg-gray-100 text-gray-500 group-hover:bg-[#111111] group-hover:text-white w-6 h-6 rounded flex items-center justify-center transition-colors select-none">
                      {idx + 1}
                    </span>
                    <div className="min-w-0">
                      <h4 className="font-display font-bold text-xs text-[#111111] uppercase tracking-tight truncate leading-tight">
                        {pack.name}
                      </h4>
                      <p className="font-mono text-[8px] text-gray-400 uppercase tracking-wider leading-none mt-0.5">
                        {pack.steps.length} actions · {pack.steps.reduce((a, s) => a + s.estimatedTimeMin, 0)}m active
                      </p>
                    </div>
                  </div>
                  <ChevronRight className="w-3.5 h-3.5 text-gray-300 group-hover:text-[#FF3B00] transition-colors flex-shrink-0" />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Dynamic active load parameters */}
        {configuredPacks.length > 0 && (
          <div className="bg-[#FAF9F6] border border-gray-150 rounded-2xl p-3.5 select-none mt-2">
            <p className="font-mono text-[8px] font-black text-[#FF3B00] uppercase tracking-wider mb-2">
              ESTIMATED OPERATIONAL PAYLOAD
            </p>
            <div className="flex justify-between items-baseline gap-4">
              <div>
                <span className="text-3xl font-display font-black tracking-tighter text-[#111111]">
                  {totalActions}
                </span>
                <span className="font-mono text-[9.5px] text-gray-400 font-bold ml-1 uppercase">actions</span>
              </div>
              <div className="text-right">
                <span className="text-xl font-display font-bold text-[#111111]">
                  {formatActiveTime(totalMinutes)}
                </span>
                <p className="font-mono text-[8px] text-gray-400 uppercase font-black tracking-wider mt-0.5">
                  active duration
                </p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Clean Heavy CTA Buttons Bottom Frame */}
      <div className="flex-shrink-0 space-y-3 pt-4 border-t border-gray-100 bg-white">
        {totalActions > 0 ? (
          <button
            onClick={onBeginDay}
            className="w-full bg-[#111111] hover:bg-[#FF3B00] active:scale-[0.99] text-white font-mono text-sm font-extrabold h-16 rounded-2xl flex items-center justify-center gap-2.5 cursor-pointer shadow-lg transition-all tracking-widest uppercase focus:outline-none focus:ring-2 focus:ring-[#FF3B00] focus:ring-offset-1"
          >
            <Play className="w-4 h-4 fill-white text-white animate-pulse" />
            <span>BEGIN DAY</span>
          </button>
        ) : (
          <button
            onClick={onEditDay}
            className="w-full bg-[#111111]/30 text-white/70 font-mono text-sm font-extrabold h-16 rounded-2xl flex items-center justify-center gap-2.5 cursor-not-allowed select-none tracking-widest uppercase"
          >
            <span>ADD PACKS TO BEGIN</span>
          </button>
        )}

        <button
          onClick={onEditDay}
          className="w-full bg-white border border-gray-300 hover:border-[#111111] hover:bg-gray-50/50 text-[#111111] font-mono text-xs font-black py-4 rounded-xl transition-all cursor-pointer text-center uppercase tracking-wider flex items-center justify-center gap-2 select-none"
        >
          <Settings className="w-3.5 h-3.5 text-gray-500" />
          <span>EDIT DAY ROUTINE</span>
        </button>
      </div>
    </div>
  );
};
