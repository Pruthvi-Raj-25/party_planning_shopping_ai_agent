import React from 'react';
import { ShoppingBag, PartyPopper, Calculator, Sparkles, Printer, DollarSign, RotateCcw } from 'lucide-react';
import { EventData } from '../types';

interface NavbarProps {
  activeTab: 'wizard' | 'dashboard' | 'catering' | 'assistant' | 'presets';
  setActiveTab: (tab: 'wizard' | 'dashboard' | 'catering' | 'assistant' | 'presets') => void;
  eventData: EventData;
  totalCost: number;
  completedCount: number;
  totalCount: number;
  onOpenPrintModal: () => void;
  onReset: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  eventData,
  totalCost,
  completedCount,
  totalCount,
  onOpenPrintModal,
  onReset,
}) => {
  const isOverBudget = totalCost > eventData.budget && eventData.budget > 0;
  const budgetDiff = Math.abs(totalCost - eventData.budget);

  return (
    <header className="sticky top-0 z-40 bg-white border-b-4 border-orange-400 text-slate-900 shadow-md">
      {/* Top Banner Accent */}
      <div className="bg-gradient-to-r from-orange-500 via-amber-500 to-teal-600 text-white text-xs py-1.5 px-4 text-center font-bold tracking-wide flex justify-center items-center gap-2">
        <Sparkles className="w-3.5 h-3.5 animate-pulse text-amber-200" />
        <span>Welcome to <strong>CymbalMart Party Pro</strong> — <em>"Let’s make this a celebration to remember!"</em></span>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo & Brand */}
          <div 
            className="flex items-center gap-3 cursor-pointer group"
            onClick={() => setActiveTab('dashboard')}
          >
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-orange-500 to-amber-400 flex items-center justify-center text-white shadow-md group-hover:scale-105 transition-transform">
              <PartyPopper className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-black text-xl tracking-tight text-slate-900">Cymbal<span className="text-orange-600">Mart</span></span>
                <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-orange-100 text-orange-700 border border-orange-200 uppercase tracking-wider">
                  PARTY PRO
                </span>
              </div>
              <p className="text-[11px] font-semibold text-teal-700 hidden sm:block italic">
                "I've got you covered!"
              </p>
            </div>
          </div>

          {/* Current Event Summary Badge */}
          <div className="hidden lg:flex items-center gap-3 bg-amber-50/80 px-4 py-1.5 rounded-2xl border border-amber-200/80 text-xs shadow-2xs">
            <div className="text-right">
              <div className="font-bold text-slate-900">
                {eventData.guestCount} Guests • {eventData.eventType || 'Event'}
              </div>
              <div className="text-slate-600 flex items-center justify-end gap-1 font-medium">
                <span>Theme:</span>
                <span className="text-orange-600 font-extrabold">{eventData.theme || 'Custom'}</span>
              </div>
            </div>
            <div className="h-7 w-[1px] bg-amber-200 mx-1"></div>
            <div>
              <div className="flex items-center gap-1 font-black">
                <DollarSign className="w-3.5 h-3.5 text-orange-600" />
                <span className={isOverBudget ? 'text-rose-600' : 'text-teal-700'}>
                  ${totalCost.toFixed(2)}
                </span>
                <span className="text-slate-500 font-bold">/ ${eventData.budget}</span>
              </div>
              <div className="text-[10px] font-extrabold">
                {isOverBudget ? (
                  <span className="text-rose-600">+${budgetDiff.toFixed(2)} Over Budget</span>
                ) : (
                  <span className="text-teal-700">${budgetDiff.toFixed(2)} Remaining</span>
                )}
              </div>
            </div>
          </div>

          {/* CUJ Navigation Items */}
          <nav className="flex items-center gap-1 sm:gap-2">
            <button
              onClick={() => setActiveTab('wizard')}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-black transition-all ${
                activeTab === 'wizard'
                  ? 'bg-orange-500 text-white shadow-sm'
                  : 'text-slate-700 hover:bg-amber-100/60'
              }`}
            >
              <Calculator className="w-4 h-4" />
              <span className="hidden sm:inline">1. Define Event</span>
            </button>

            <button
              onClick={() => setActiveTab('dashboard')}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-black transition-all relative ${
                activeTab === 'dashboard'
                  ? 'bg-orange-500 text-white shadow-sm'
                  : 'text-slate-700 hover:bg-amber-100/60'
              }`}
            >
              <ShoppingBag className="w-4 h-4" />
              <span>2. Review List</span>
              {totalCount > 0 && (
                <span className="ml-1 bg-amber-200 text-slate-900 font-black px-1.5 py-0.2 rounded-full text-[10px]">
                  {completedCount}/{totalCount}
                </span>
              )}
            </button>

            <button
              onClick={onOpenPrintModal}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-black transition-all bg-teal-600 text-white hover:bg-teal-700 shadow-sm"
              title="3. Refine & Checkout / Export Shopping List"
            >
              <Printer className="w-4 h-4" />
              <span className="hidden sm:inline">3. Checkout</span>
            </button>

            <button
              onClick={() => setActiveTab('assistant')}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-black transition-all ${
                activeTab === 'assistant'
                  ? 'bg-orange-500 text-white shadow-sm'
                  : 'text-slate-700 hover:bg-amber-100/60'
              }`}
            >
              <Sparkles className="w-4 h-4 text-amber-500" />
              <span className="hidden md:inline">CymbalMart Assistant</span>
            </button>

            <div className="h-6 w-[1px] bg-amber-200 mx-1"></div>

            <button
              onClick={onReset}
              title="Start New Party Plan"
              className="p-2 rounded-xl text-slate-500 hover:bg-rose-100 hover:text-rose-600 transition-all"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </nav>
        </div>
      </div>
    </header>
  );
};
