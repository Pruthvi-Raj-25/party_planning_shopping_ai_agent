import React, { useState } from 'react';
import { 
  Users, 
  DollarSign, 
  Sparkles, 
  PartyPopper, 
  Clock, 
  Flame, 
  Cake, 
  Trophy, 
  Wine, 
  CheckCircle2, 
  Utensils, 
  Info,
  ArrowRight,
  Calendar
} from 'lucide-react';
import { EventData } from '../types';
import { calculateCateringMetrics } from '../utils/cateringMath';

interface EventWizardProps {
  initialData: EventData;
  onSubmit: (data: EventData) => void;
  onLoadPreset: (presetId: string) => void;
}

const EVENT_TYPES = [
  { label: 'Birthday Party', icon: Cake, defaultTheme: 'Confetti & Celebrations' },
  { label: 'Backyard Barbecue', icon: Flame, defaultTheme: 'Rustic Grill & Chill' },
  { label: 'Game Day Tailgate', icon: Trophy, defaultTheme: 'Sports Tailgate Fiesta' },
  { label: 'Cocktail Party', icon: Wine, defaultTheme: 'Elegance & Charcuterie' },
  { label: 'Baby Shower', icon: PartyPopper, defaultTheme: 'Pastel Garden Party' },
  { label: 'Graduation Bash', icon: Users, defaultTheme: 'Black, Gold & Stars' },
  { label: 'Dinner Party', icon: Utensils, defaultTheme: 'Gourmet Bistro' },
];

const QUICK_GUEST_COUNTS = [8, 15, 20, 30, 50, 75];

export const EventWizard: React.FC<EventWizardProps> = ({
  initialData,
  onSubmit,
}) => {
  const [formData, setFormData] = useState<EventData>(initialData);
  const [isCustomType, setIsCustomType] = useState<boolean>(() => {
    return !!initialData.eventType && !EVENT_TYPES.some((t) => t.label === initialData.eventType);
  });
  const [customEventName, setCustomEventName] = useState<string>(() => {
    return !EVENT_TYPES.some((t) => t.label === initialData.eventType) ? initialData.eventType : '';
  });

  const handleTypeSelect = (typeLabel: string, defaultTheme: string) => {
    setIsCustomType(false);
    setFormData((prev) => ({
      ...prev,
      eventType: typeLabel,
      theme: prev.theme || defaultTheme,
    }));
  };

  const handleCustomTypeClick = () => {
    setIsCustomType(true);
    const val = customEventName.trim() || 'Custom Celebration';
    setFormData((prev) => ({
      ...prev,
      eventType: val,
      theme: prev.theme || 'Custom Theme & Decor',
    }));
  };

  const handleCustomInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setCustomEventName(val);
    setFormData((prev) => ({
      ...prev,
      eventType: val.trim() || 'Custom Celebration',
    }));
  };

  const previewMetrics = calculateCateringMetrics(formData);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 space-y-8">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-emerald-900 via-teal-900 to-slate-900 rounded-2xl p-6 sm:p-8 text-white shadow-xl relative overflow-hidden border border-emerald-800/40">
        <div className="absolute top-0 right-0 -mr-10 -mt-10 w-48 h-48 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none"></div>
        <div className="relative z-10 max-w-2xl space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-bold uppercase tracking-wider border border-emerald-500/30">
            <Sparkles className="w-3.5 h-3.5 text-amber-300" />
            CymbalMart Event Planning Studio
          </div>
          <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-white">
            "I've got you covered!"
          </h1>
          <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
            Tell me about your event below. CymbalMart Party Pro will instantly compute catering proportions, itemize CymbalMart departments, and keep your budget strictly on track.
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-8">
        {/* Step 1: Event Type */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200 space-y-4">
          <div className="flex items-center gap-2 text-slate-900 font-bold text-lg">
            <span className="w-7 h-7 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center text-sm font-extrabold">1</span>
            <h2>Select Your Event Type</h2>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {EVENT_TYPES.map((type) => {
              const Icon = type.icon;
              const isSelected = !isCustomType && formData.eventType === type.label;
              return (
                <button
                  key={type.label}
                  type="button"
                  onClick={() => handleTypeSelect(type.label, type.defaultTheme)}
                  className={`p-3.5 rounded-xl border text-left flex flex-col items-start gap-2 transition-all ${
                    isSelected
                      ? 'border-orange-500 bg-orange-50/80 text-orange-950 ring-2 ring-orange-500/30 shadow-sm font-bold'
                      : 'border-amber-200/80 hover:border-amber-300 hover:bg-amber-50/50 text-slate-700'
                  }`}
                >
                  <div className={`p-2 rounded-lg ${isSelected ? 'bg-orange-500 text-white' : 'bg-amber-100/70 text-slate-700'}`}>
                    <Icon className="w-4 h-4" />
                  </div>
                  <span className="text-xs font-extrabold">{type.label}</span>
                </button>
              );
            })}

            {/* Custom Event Option Tile */}
            <button
              type="button"
              onClick={handleCustomTypeClick}
              className={`p-3.5 rounded-xl border text-left flex flex-col items-start gap-2 transition-all ${
                isCustomType
                  ? 'border-orange-500 bg-orange-50/80 text-orange-950 ring-2 ring-orange-500/30 shadow-sm font-bold'
                  : 'border-dashed border-amber-300 hover:border-orange-400 hover:bg-amber-50/50 text-slate-700'
              }`}
            >
              <div className={`p-2 rounded-lg ${isCustomType ? 'bg-orange-500 text-white' : 'bg-amber-100/80 text-amber-700'}`}>
                <Sparkles className="w-4 h-4 animate-pulse" />
              </div>
              <span className="text-xs font-extrabold">Custom Event...</span>
            </button>
          </div>

          {/* Custom Event Type Input Box */}
          {isCustomType && (
            <div className="pt-2">
              <div className="p-4 bg-amber-50/80 border border-amber-300 rounded-2xl space-y-2 animate-fadeIn">
                <label className="block text-xs font-black text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-orange-600" />
                  <span>Specify Custom Event Type</span>
                </label>
                <input
                  type="text"
                  value={customEventName}
                  onChange={handleCustomInputChange}
                  placeholder="e.g. Hawaiian Luau, Movie Marathon, Taco Tuesday, Anniversary Gala"
                  className="w-full px-4 py-2.5 bg-white border border-amber-300 rounded-xl font-bold text-slate-900 focus:ring-2 focus:ring-orange-500 focus:border-orange-500 shadow-2xs"
                  autoFocus
                />
                <p className="text-[11px] text-slate-600 font-medium">
                  The CymbalMart Party Agent will analyze <strong>"{formData.eventType || 'your event'}"</strong> to customize ingredient proportions and suggested department picks!
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Step 2: Guests, Duration & Optional Date */}
        <div className="bg-white rounded-3xl p-6 shadow-sm border border-amber-200 space-y-6">
          <div className="flex items-center gap-2 text-slate-900 font-extrabold text-lg">
            <span className="w-8 h-8 rounded-full bg-orange-500 text-white flex items-center justify-center text-sm font-black">2</span>
            <h2>Guests, Duration & Event Date</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Guest Count */}
            <div className="space-y-3">
              <label className="block text-xs font-black text-slate-700 uppercase tracking-wider flex justify-between">
                <span>Expected Guests</span>
                <span className="text-orange-600 font-black text-sm">{formData.guestCount} People</span>
              </label>

              <input
                type="range"
                min="4"
                max="100"
                step="1"
                value={formData.guestCount}
                onChange={(e) => setFormData({ ...formData, guestCount: parseInt(e.target.value) || 1 })}
                className="w-full accent-orange-500 h-2 bg-amber-100 rounded-lg cursor-pointer"
              />

              <div className="flex flex-wrap gap-1.5 pt-1">
                <span className="text-[11px] text-slate-500 flex items-center gap-1 font-semibold mr-1">Quick:</span>
                {QUICK_GUEST_COUNTS.map((count) => (
                  <button
                    key={count}
                    type="button"
                    onClick={() => setFormData({ ...formData, guestCount: count })}
                    className={`px-2 py-0.5 rounded-md text-xs font-extrabold transition-all ${
                      formData.guestCount === count
                        ? 'bg-orange-500 text-white shadow-xs'
                        : 'bg-amber-100/70 text-slate-700 hover:bg-amber-200/80'
                    }`}
                  >
                    {count}
                  </button>
                ))}
              </div>
            </div>

            {/* Party Duration */}
            <div className="space-y-3">
              <label className="block text-xs font-black text-slate-700 uppercase tracking-wider flex justify-between">
                <span>Party Duration</span>
                <span className="text-teal-700 font-black text-sm">{formData.durationHours} Hours</span>
              </label>

              <div className="flex items-center gap-3">
                <Clock className="w-5 h-5 text-amber-500" />
                <input
                  type="range"
                  min="1"
                  max="8"
                  step="0.5"
                  value={formData.durationHours}
                  onChange={(e) => setFormData({ ...formData, durationHours: parseFloat(e.target.value) || 1 })}
                  className="w-full accent-teal-600 h-2 bg-amber-100 rounded-lg cursor-pointer"
                />
              </div>
              <p className="text-xs text-slate-500 font-medium">
                Determines drink & ice refill multipliers automatically.
              </p>
            </div>

            {/* Optional Event Date */}
            <div className="space-y-3">
              <label className="block text-xs font-black text-slate-700 uppercase tracking-wider flex justify-between items-center">
                <span className="flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-orange-600" />
                  <span>Event Date</span>
                </span>
                <span className="text-[10px] text-slate-500 font-bold bg-slate-100 px-2 py-0.5 rounded-full border border-slate-200">
                  Optional
                </span>
              </label>

              <input
                type="date"
                value={formData.eventDate || ''}
                onChange={(e) => setFormData({ ...formData, eventDate: e.target.value })}
                className="w-full px-3.5 py-2.5 border border-amber-200 rounded-xl text-xs font-bold text-slate-900 bg-amber-50/30 focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
              />

              <p className="text-[11px] text-slate-500 font-medium">
                <em>* Optional. Not required for budget or shopping list generation.</em>
              </p>
            </div>
          </div>
        </div>

        {/* Step 3: Budget & Theme */}
        <div className="bg-white rounded-3xl p-6 shadow-sm border border-amber-200 space-y-6">
          <div className="flex items-center gap-2 text-slate-900 font-extrabold text-lg">
            <span className="w-8 h-8 rounded-full bg-orange-500 text-white flex items-center justify-center text-sm font-black">3</span>
            <h2>Budget & Event Theme</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Target Budget */}
            <div className="space-y-2">
              <label className="block text-xs font-black text-slate-700 uppercase tracking-wider">
                Target Shopping Budget ($)
              </label>
              <div className="relative">
                <DollarSign className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="number"
                  min="20"
                  max="5000"
                  step="10"
                  value={formData.budget}
                  onChange={(e) => setFormData({ ...formData, budget: Math.max(10, parseFloat(e.target.value) || 0) })}
                  className="w-full pl-10 pr-4 py-2.5 border border-amber-200 rounded-xl font-bold text-slate-900 focus:ring-2 focus:ring-orange-500 focus:border-orange-500 bg-amber-50/30"
                  placeholder="180"
                />
              </div>
              <p className="text-xs text-slate-500">
                Estimated ~<strong className="text-orange-600">${(formData.budget / Math.max(1, formData.guestCount)).toFixed(2)}</strong> per guest target.
              </p>
            </div>

            {/* Theme */}
            <div className="space-y-2">
              <label className="block text-xs font-black text-slate-700 uppercase tracking-wider">
                Party Theme / Style
              </label>
              <input
                type="text"
                value={formData.theme}
                onChange={(e) => setFormData({ ...formData, theme: e.target.value })}
                className="w-full px-4 py-2.5 border border-amber-200 rounded-xl font-bold text-slate-900 focus:ring-2 focus:ring-orange-500 focus:border-orange-500 bg-amber-50/30"
                placeholder="e.g. Tropical Luau, Mexican Fiesta, 80s Disco"
              />
              <p className="text-xs text-slate-500">
                Shapes specific produce, dips, decorations, and custom menu recommendations.
              </p>
            </div>
          </div>
        </div>

        {/* Step 4: Special Requests & Dietary Needs */}
        <div className="bg-white rounded-3xl p-6 shadow-sm border border-amber-200 space-y-6">
          <div className="flex items-center gap-2 text-slate-900 font-extrabold text-lg">
            <span className="w-8 h-8 rounded-full bg-teal-500 text-white flex items-center justify-center text-sm font-black">4</span>
            <h2>Special Requests & Dietary Options</h2>
          </div>

          <div className="space-y-4">
            <label className="block text-xs font-black text-slate-700 uppercase tracking-wider">
              Dietary Restrictions to Accommodate
            </label>
            <div className="flex flex-wrap gap-2">
              {['Vegetarian', 'Vegan', 'Gluten-Free', 'Dairy-Free', 'Nut-Free', 'Kosher', 'Halal'].map((restriction) => {
                const isChecked = formData.dietaryRestrictions.includes(restriction);
                return (
                  <button
                    key={restriction}
                    type="button"
                    onClick={() => {
                      const newRestrictions = isChecked
                        ? formData.dietaryRestrictions.filter((r) => r !== restriction)
                        : [...formData.dietaryRestrictions, restriction];
                      setFormData({ ...formData, dietaryRestrictions: newRestrictions });
                    }}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-extrabold transition-all border ${
                      isChecked
                        ? 'bg-teal-600 text-white border-teal-600 shadow-xs'
                        : 'bg-slate-100 text-slate-700 border-slate-200 hover:bg-slate-200'
                    }`}
                  >
                    {isChecked ? '✓ ' : '+ '}
                    {restriction}
                  </button>
                );
              })}
            </div>

            <div>
              <label className="block text-xs font-black text-slate-700 uppercase tracking-wider mb-2">
                Special Host Requests & Notes
              </label>
              <textarea
                value={formData.notes || ''}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                placeholder="e.g. Include extra eco-friendly bamboo plates, need high-protein options, outdoor summer barbecue style..."
                rows={2}
                className="w-full px-4 py-2.5 border border-amber-200 rounded-2xl text-xs font-medium text-slate-900 focus:ring-2 focus:ring-orange-500 bg-amber-50/20"
              />
            </div>
          </div>
        </div>

        {/* Live Catering Proportions Preview */}
        <div className="bg-slate-900 rounded-2xl p-6 text-white shadow-lg space-y-4 border border-slate-800">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div className="flex items-center gap-2">
              <Info className="w-5 h-5 text-amber-400" />
              <h3 className="font-bold text-sm text-slate-200 uppercase tracking-wider">
                CymbalMart Live Catering Math Preview ({formData.guestCount} Guests)
              </h3>
            </div>
            <span className="text-xs text-emerald-400 font-semibold bg-emerald-950/60 px-2.5 py-1 rounded-full border border-emerald-800">
              Standard Catering Ratios
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center text-xs">
            <div className="bg-slate-800/80 p-3 rounded-xl border border-slate-700/60">
              <div className="text-slate-400 text-[10px] uppercase font-bold">Drinks Needed</div>
              <div className="text-amber-400 font-extrabold text-lg mt-0.5">{previewMetrics.drinksTotal} drinks</div>
              <div className="text-[10px] text-slate-400 mt-1">2.5 drinks / person</div>
            </div>

            <div className="bg-slate-800/80 p-3 rounded-xl border border-slate-700/60">
              <div className="text-slate-400 text-[10px] uppercase font-bold">Meat & Seafood</div>
              <div className="text-rose-400 font-extrabold text-lg mt-0.5">{previewMetrics.meatLbs} lbs</div>
              <div className="text-[10px] text-slate-400 mt-1">0.5 lb / person</div>
            </div>

            <div className="bg-slate-800/80 p-3 rounded-xl border border-slate-700/60">
              <div className="text-slate-400 text-[10px] uppercase font-bold">Ice Bags (7lb)</div>
              <div className="text-cyan-400 font-extrabold text-lg mt-0.5">{previewMetrics.iceBags} bags</div>
              <div className="text-[10px] text-slate-400 mt-1">1 bag / 4 guests</div>
            </div>

            <div className="bg-slate-800/80 p-3 rounded-xl border border-slate-700/60">
              <div className="text-slate-400 text-[10px] uppercase font-bold">Plates & Cups</div>
              <div className="text-purple-400 font-extrabold text-lg mt-0.5">{previewMetrics.platesCount} / {previewMetrics.cupsCount}</div>
              <div className="text-[10px] text-slate-400 mt-1">1.5 plates, 2 cups / guest</div>
            </div>
          </div>
        </div>

        {/* Action Button */}
        <div className="pt-2">
          <button
            type="submit"
            className="w-full py-4 px-6 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-extrabold text-base sm:text-lg shadow-lg hover:shadow-emerald-500/20 transition-all flex items-center justify-center gap-3 group"
          >
            <CheckCircle2 className="w-6 h-6 text-emerald-200" />
            <span>Generate Categorized CymbalMart Shopping List</span>
            <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
          </button>
        </div>
      </form>
    </div>
  );
};
