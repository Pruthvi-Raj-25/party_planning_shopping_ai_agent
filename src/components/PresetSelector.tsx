import React from 'react';
import { SAMPLE_PRESETS } from '../data/cymbalmartCatalog';
import { Flame, Cake, Trophy, Wine, ArrowRight, Sparkles } from 'lucide-react';
import { PartyPreset } from '../types';

interface PresetSelectorProps {
  onSelectPreset: (preset: PartyPreset) => void;
}

const PRESET_ICON_MAP: Record<string, React.ElementType> = {
  Flame,
  Cake,
  Trophy,
  Wine,
};

export const PresetSelector: React.FC<PresetSelectorProps> = ({ onSelectPreset }) => {
  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-6">
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-2">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold uppercase tracking-wider">
          <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
          Quick Event Presets
        </div>
        <h2 className="text-2xl sm:text-3xl font-black text-slate-900">
          Popular CymbalMart Celebration Templates
        </h2>
        <p className="text-slate-600 text-sm">
          Select a pre-calculated event preset to instantly generate a complete 6-department CymbalMart shopping list!
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {SAMPLE_PRESETS.map((preset) => {
          const Icon = PRESET_ICON_MAP[preset.icon] || Flame;

          return (
            <div
              key={preset.id}
              onClick={() => onSelectPreset(preset)}
              className="bg-white rounded-2xl border border-slate-200 hover:border-emerald-500 hover:shadow-lg p-6 space-y-4 cursor-pointer transition-all group flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className="p-3 w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-800 group-hover:bg-emerald-600 group-hover:text-white transition-colors flex items-center justify-center">
                  <Icon className="w-6 h-6" />
                </div>

                <div>
                  <h3 className="font-extrabold text-slate-900 text-lg group-hover:text-emerald-700 transition-colors">
                    {preset.title}
                  </h3>
                  <div className="text-xs font-bold text-emerald-700 mt-0.5">
                    {preset.guestCount} Guests • Target: ${preset.budget}
                  </div>
                </div>

                <p className="text-xs text-slate-500 leading-relaxed">
                  {preset.description}
                </p>
              </div>

              <div className="pt-2 flex items-center justify-between text-xs font-bold text-slate-900 border-t border-slate-100">
                <span>Theme: {preset.theme}</span>
                <ArrowRight className="w-4 h-4 text-emerald-600 group-hover:translate-x-1 transition-transform" />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
