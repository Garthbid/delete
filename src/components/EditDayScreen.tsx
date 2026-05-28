import React from 'react';
import { ActionPack } from '../types';
import { 
  ArrowUp, 
  ArrowDown, 
  Trash2, 
  Plus, 
  ShoppingBag, 
  BookOpen, 
  Compass, 
  Lock, 
  Unlock, 
  Sparkles, 
  Eye,
  Check,
  Save,
  ChevronLeft
} from 'lucide-react';

interface EditDayScreenProps {
  daySequence: string[];
  packs: ActionPack[];
  activeTab: 'my_day' | 'library' | 'store';
  onSetActiveTab: (tab: 'my_day' | 'library' | 'store') => void;
  onAddPackToDay: (packId: string) => void;
  onRemovePackFromDay: (index: number) => void;
  onReorderPack: (index: number, direction: 'up' | 'down') => void;
  onUnlockPack: (packId: string) => void;
  onSelectPackDetail: (packId: string) => void;
  onSaveDay: () => void;
  onCancel: () => void;
  onCreateCustomPack: () => void;
}

export const EditDayScreen: React.FC<EditDayScreenProps> = ({
  daySequence,
  packs,
  activeTab,
  onSetActiveTab,
  onAddPackToDay,
  onRemovePackFromDay,
  onReorderPack,
  onUnlockPack,
  onSelectPackDetail,
  onSaveDay,
  onCancel,
  onCreateCustomPack,
}) => {
  // Owned / Unlocked packs
  const ownedPacks = packs.filter(p => p.isUnlocked);
  // Store / Locked packs
  const storePacks = packs.filter(p => !p.isUnlocked);

  // Map the sequence list of packs (which can contain duplicates if added multiple times)
  const myDayPacks = daySequence
    .map(id => packs.find(p => p.id === id))
    .filter((p): p is ActionPack => !!p);

  return (
    <div className="flex-1 flex flex-col justify-between h-full py-1">
      
      {/* Header Block with Back Trigger */}
      <div className="flex-shrink-0 border-b border-gray-150 pb-3 flex items-center justify-between select-none">
        <button
          onClick={onCancel}
          className="text-gray-400 hover:text-black font-mono text-[9px] font-black uppercase tracking-wider flex items-center gap-1 cursor-pointer focus:outline-none"
        >
          <ChevronLeft className="w-4 h-4 text-[#FF3B00]" />
          <span>Back</span>
        </button>
        <span className="font-mono text-[9px] text-[#FF3B00] font-black tracking-widest uppercase">
          DAY BUILDER MODULE
        </span>
      </div>

      {/* OS Navigation Tabs */}
      <div className="flex-shrink-0 grid grid-cols-3 gap-1 bg-gray-100 p-1 rounded-xl mt-3 select-none">
        <button
          onClick={() => onSetActiveTab('my_day')}
          className={`py-2 text-[9.5px] font-mono font-black uppercase rounded-lg tracking-wider transition-all flex items-center justify-center gap-1.5 focus:outline-none cursor-pointer ${
            activeTab === 'my_day'
              ? 'bg-[#111111] text-white'
              : 'text-gray-400 hover:text-gray-700'
          }`}
        >
          <Compass className="w-3.5 h-3.5" />
          <span>My Day ({daySequence.length})</span>
        </button>

        <button
          onClick={() => onSetActiveTab('library')}
          className={`py-2 text-[9.5px] font-mono font-black uppercase rounded-lg tracking-wider transition-all flex items-center justify-center gap-1.5 focus:outline-none cursor-pointer ${
            activeTab === 'library'
              ? 'bg-[#111111] text-white'
              : 'text-gray-400 hover:text-gray-700'
          }`}
        >
          <BookOpen className="w-3.5 h-3.5" />
          <span>Library ({ownedPacks.length})</span>
        </button>

        <button
          onClick={() => onSetActiveTab('store')}
          className={`py-2 text-[9.5px] font-mono font-black uppercase rounded-lg tracking-wider transition-all flex items-center justify-center gap-1.5 focus:outline-none cursor-pointer ${
            activeTab === 'store'
              ? 'bg-[#111111] text-white'
              : 'text-gray-400 hover:text-gray-700'
          }`}
        >
          <ShoppingBag className="w-3.5 h-3.5" />
          <span>Store ({storePacks.length})</span>
        </button>
      </div>

      {/* SCROLL CONTAINER: fills any remaining height of the chassis beautifully */}
      <div className="flex-1 overflow-y-auto py-4 space-y-3 pr-1 min-h-0 scrollbar-thin">
        
        {/* --- TAB 1: MY DAY SEQUENCE --- */}
        {activeTab === 'my_day' && (
          <div className="space-y-2.5">
            <div className="flex items-center justify-between px-1 select-none">
              <span className="font-mono text-[8.5px] font-black text-gray-400 uppercase tracking-widest block">
                Your Current Daily Flow
              </span>
              <span className="font-mono text-[8.5px] font-black text-gray-400 uppercase tracking-widest block">
                Sequence Order
              </span>
            </div>

            {myDayPacks.length === 0 ? (
              <div className="border border-dashed border-gray-200 rounded-2xl p-8 text-center space-y-3 bg-gray-50/50">
                <Compass className="w-8 h-8 text-gray-300 mx-auto" />
                <div className="space-y-1">
                  <p className="text-xs font-bold text-[#111111]">Daily timeline is empty.</p>
                  <p className="text-[10px] text-gray-400 leading-normal max-w-xs mx-auto">
                    Choose from your Library or browse the Store to add sequence elements to your day.
                  </p>
                </div>
                <button
                  onClick={() => onSetActiveTab('library')}
                  className="bg-black text-white hover:bg-[#FF3B00] text-[9.5px] font-mono font-black px-4.5 py-2 rounded-xl uppercase tracking-wider"
                >
                  Browse Library
                </button>
              </div>
            ) : (
              <div className="space-y-2.5">
                {myDayPacks.map((pack, index) => (
                  <div
                    key={`${pack.id}-${index}`}
                    className="bg-white border-[1.5px] border-gray-200 hover:border-gray-300 rounded-2xl p-3.5 flex flex-col justify-between gap-3 shadow-2xs relative group"
                  >
                    {/* Top Row: Details */}
                    <div className="flex items-start justify-between gap-2">
                      <div className="space-y-1 pr-1 cursor-pointer min-w-0" onClick={() => onSelectPackDetail(pack.id)}>
                        <h3 className="font-display font-black text-xs text-[#111111] uppercase tracking-tight group-hover:text-[#FF3B00] transition-colors truncate">
                          {index + 1}. {pack.name}
                        </h3>
                        <p className="text-[10.5px] text-gray-400 leading-snug line-clamp-2">
                          {pack.description}
                        </p>
                        <div className="flex items-center gap-2 pt-1 font-mono text-[8px] text-gray-500 uppercase font-extrabold select-none">
                          <span className="bg-gray-100 px-1 py-0.5 rounded text-gray-500">
                            {pack.steps.length} actions
                          </span>
                          <span className="bg-[#FF3B00]/15 text-[#FF3B00] px-1 py-0.5 rounded">
                            {pack.steps.reduce((acc, step) => acc + step.estimatedTimeMin, 0)} mins time
                          </span>
                        </div>
                      </div>

                      {/* Remove Button */}
                      <button
                        onClick={() => onRemovePackFromDay(index)}
                        className="p-1.5 text-gray-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors cursor-pointer focus:outline-none flex-shrink-0"
                        title="Remove Pack"
                      >
                        <Trash2 className="w-3.5 h-3.5 stroke-[2.5]" />
                      </button>
                    </div>

                    {/* Bottom Row: Reordering & Preview Actions */}
                    <div className="flex items-center justify-between pt-2 border-t border-gray-100 select-none">
                      <button
                        onClick={() => onSelectPackDetail(pack.id)}
                        className="text-[8.5px] font-mono font-black text-[#FF3B00] uppercase hover:underline flex items-center gap-1 cursor-pointer focus:outline-none"
                      >
                        <Eye className="w-3 h-3" />
                        <span>Preview Steps</span>
                      </button>

                      {/* Up/Down ordering controls */}
                      <div className="flex gap-1 items-center">
                        <button
                          onClick={() => onReorderPack(index, 'up')}
                          disabled={index === 0}
                          className="p-1 text-gray-400 hover:text-black hover:bg-gray-100 disabled:opacity-20 disabled:hover:bg-transparent rounded cursor-pointer transition-colors focus:outline-none"
                          title="Move Up"
                        >
                          <ArrowUp className="w-3.5 h-3.5 stroke-[2.5]" />
                        </button>
                        <button
                          onClick={() => onReorderPack(index, 'down')}
                          disabled={index === myDayPacks.length - 1}
                          className="p-1 text-gray-400 hover:text-black hover:bg-gray-100 disabled:opacity-20 disabled:hover:bg-transparent rounded cursor-pointer transition-colors focus:outline-none"
                          title="Move Down"
                        >
                          <ArrowDown className="w-3.5 h-3.5 stroke-[2.5]" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* --- TAB 2: PACK LIBRARY (UNLOCKED) --- */}
        {activeTab === 'library' && (
          <div className="space-y-2.5">
            <span className="font-mono text-[8.5px] font-black text-gray-400 uppercase tracking-widest block px-1 select-none">
              Your Unlocked Catalog ({ownedPacks.length} total)
            </span>

            <div className="space-y-2.5">
              {/* Build Custom Button Card */}
              <div
                onClick={onCreateCustomPack}
                className="bg-[#FAF9F6] border-2 border-dashed border-gray-200 hover:border-[#111111] hover:bg-white rounded-2xl p-4 flex flex-col items-center justify-center text-center gap-2.5 cursor-pointer transition-all select-none group focus:outline-none mb-1.5"
              >
                <div className="w-8 h-8 rounded-full bg-[#111111] group-hover:bg-[#FF3B00] text-white flex items-center justify-center transition-colors">
                  <Plus className="w-4.5 h-4.5 text-white stroke-[3] group-hover:scale-105 transition-transform" />
                </div>
                <div className="space-y-0.5">
                  <h4 className="font-display font-black text-xs text-[#111111] uppercase tracking-wider group-hover:text-[#FF3B00] transition-colors leading-tight">
                    Build Custom Pack
                  </h4>
                  <p className="text-[10px] text-gray-400 font-medium max-w-xs mx-auto leading-normal">
                    Assemble your own customized sequence of friction-free actions
                  </p>
                </div>
              </div>

              {ownedPacks.map(pack => (
                <div
                  key={pack.id}
                  className="bg-white border border-gray-150 rounded-2xl p-3.5 flex flex-col justify-between gap-3 hover:border-[#111111] transition-all group"
                >
                  <div className="space-y-1 cursor-pointer min-w-0" onClick={() => onSelectPackDetail(pack.id)}>
                    <h3 className="font-display font-black text-xs text-[#111111] uppercase tracking-tight group-hover:text-[#FF3B00] transition-colors truncate">
                      {pack.name}
                    </h3>
                    <p className="text-[10.5px] text-gray-400 leading-snug line-clamp-2">
                      {pack.description}
                    </p>
                    <p className="font-mono text-[8px] text-[#FF3B00] font-black uppercase mt-1 select-none">
                      {pack.steps.length} actions · approx. {pack.steps.reduce((acc, step) => acc + step.estimatedTimeMin, 0)} minutes
                    </p>
                  </div>

                  {/* Add to day & Preview triggers */}
                  <div className="flex items-center justify-between pt-2 border-t border-gray-100 select-none">
                    <button
                      onClick={() => onSelectPackDetail(pack.id)}
                      className="text-[8.5px] font-mono font-black text-gray-400 hover:text-black uppercase hover:underline flex items-center gap-1 cursor-pointer focus:outline-none"
                    >
                      <Eye className="w-3 h-3" />
                      <span>View steps</span>
                    </button>

                    <button
                      onClick={() => onAddPackToDay(pack.id)}
                      className="bg-[#111111] hover:bg-[#FF3B00] text-white text-[8.5px] font-mono font-black px-3.5 py-1.5 rounded-lg uppercase tracking-wider flex items-center gap-1 cursor-pointer shadow-xs transition-all hover:translate-y-[-1px] active:translate-y-0.5 focus:outline-none"
                    >
                      <Plus className="w-3 h-3 stroke-[3]" />
                      <span>Add To Day</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* --- TAB 3: PACK STORE (LOCKED) --- */}
        {activeTab === 'store' && (
          <div className="space-y-2.5">
            <span className="font-mono text-[8.5px] font-black text-gray-400 uppercase tracking-widest block px-1 select-none">
              Explore Extension Modules ({storePacks.length} available)
            </span>

            {storePacks.length === 0 ? (
              <div className="border border-dashed border-gray-200 rounded-2xl p-8 text-center space-y-2 bg-gray-50/50">
                <Sparkles className="w-8 h-8 text-amber-500 animate-pulse mx-auto" />
                <p className="text-xs font-bold text-[#111111]">You have unlocked all packs!</p>
                <p className="text-[10px] text-gray-400 max-w-xs mx-auto">
                  Every specialized routine in Delete OS is currently loaded into your offline Library workspace.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {storePacks.map(pack => (
                  <div
                    key={pack.id}
                    className="bg-white border border-gray-150 rounded-2xl p-4 flex flex-col justify-between gap-3 relative overflow-hidden"
                  >
                    <div className="absolute top-2 right-2 bg-gray-100 text-gray-600 font-mono text-[8px] font-black px-1.5 py-0.5 rounded select-none">
                      {pack.price || 'FREE'}
                    </div>

                    <div className="space-y-1 cursor-pointer min-w-0 pr-12" onClick={() => onSelectPackDetail(pack.id)}>
                      <h3 className="font-display font-black text-xs text-[#111111] uppercase tracking-tight hover:text-[#FF3B00] transition-colors truncate">
                        {pack.name}
                      </h3>
                      <p className="text-[10.5px] text-gray-400 leading-snug line-clamp-2">
                        {pack.description}
                      </p>
                      <p className="font-mono text-[8px] text-amber-600 font-black uppercase mt-1 select-none flex items-center gap-1">
                        <Lock className="w-2.5 h-2.5 text-amber-500 fill-amber-500/20" />
                        <span>{pack.steps.length} steps · premium extension</span>
                      </p>
                    </div>

                    {/* Buy Trigger & Preview */}
                    <div className="flex items-center justify-between pt-2.5 border-t border-gray-100 select-none">
                      <button
                        onClick={() => onSelectPackDetail(pack.id)}
                        className="text-[8.5px] font-mono font-black text-gray-400 hover:text-black uppercase hover:underline flex items-center gap-1 cursor-pointer focus:outline-none"
                      >
                        <Eye className="w-3 h-3" />
                        <span>Inspect Steps</span>
                      </button>

                      <button
                        onClick={() => onUnlockPack(pack.id)}
                        className="bg-amber-500 hover:bg-[#FF3B00] text-amber-950 hover:text-white text-[8.5px] font-mono font-black px-3 py-1.5 rounded-lg uppercase tracking-wider flex items-center gap-1 cursor-pointer shadow-xs transition-all hover:scale-[1.02] focus:outline-none"
                      >
                        <Unlock className="w-3 h-3 text-amber-950 group-hover:text-white" />
                        <span>Unlock Pack</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

      </div>

      {/* Persistence Controls Box (Always stays flush at the bottom of the column screen) */}
      <div className="flex-shrink-0 pt-4 border-t border-gray-100 bg-white">
        <button
          onClick={onSaveDay}
          className="w-full bg-[#111111] hover:bg-[#FF3B00] text-white font-mono text-xs font-black py-4.5 rounded-xl uppercase tracking-widest hover:shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer shadow-xs focus:outline-none"
        >
          <Save className="w-4 h-4 text-white" />
          <span>Save Routine Day</span>
        </button>
      </div>

    </div>
  );
};
