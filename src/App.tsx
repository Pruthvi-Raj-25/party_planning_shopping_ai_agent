import React, { useState, useEffect } from 'react';
import { EventData, PartyPreset, ShoppingItem } from './types';
import { generateBaseShoppingList } from './utils/cateringMath';
import { Navbar } from './components/Navbar';
import { EventWizard } from './components/EventWizard';
import { ShoppingListDashboard } from './components/ShoppingListDashboard';
import { BudgetCateringSummary } from './components/BudgetCateringSummary';
import { AiPartyAssistant } from './components/AiPartyAssistant';
import { PresetSelector } from './components/PresetSelector';
import { PrintableListModal } from './components/PrintableListModal';
import { CymbalMartFloatingChat } from './components/CymbalMartFloatingChat';
import { VoiceController } from './components/VoiceController';

const DEFAULT_EVENT: EventData = {
  eventType: 'Backyard Barbecue',
  guestCount: 20,
  budget: 180,
  theme: 'Rustic Grill & Chill',
  durationHours: 3,
  dietaryRestrictions: [],
  notes: 'Outdoor summer grill party',
};

export default function App() {
  const [activeTab, setActiveTab] = useState<'wizard' | 'dashboard' | 'catering' | 'assistant' | 'presets'>('dashboard');
  const [eventData, setEventData] = useState<EventData>(DEFAULT_EVENT);
  const [shoppingList, setShoppingList] = useState<ShoppingItem[]>(() => generateBaseShoppingList(DEFAULT_EVENT));
  const [aiSuggestions, setAiSuggestions] = useState<any>(null);
  const [isPrintModalOpen, setIsPrintModalOpen] = useState(false);

  // Calculate totals
  const totalCost = shoppingList.reduce((sum, item) => {
    const price = item.isValuePick ? item.valuePickPrice : item.brandPrice;
    return sum + price * item.quantity;
  }, 0);

  const completedCount = shoppingList.filter((i) => i.isCompleted).length;
  const totalCount = shoppingList.length;

  // Handle Event Wizard Submission
  const handleWizardSubmit = async (newData: EventData) => {
    setEventData(newData);
    const newList = generateBaseShoppingList(newData);
    setShoppingList(newList);
    setActiveTab('dashboard');

    // Fetch Gemini AI party enhancements in background
    try {
      const res = await fetch('/api/plan-party', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newData),
      });
      const data = await res.json();
      if (data.success && data.aiData) {
        setAiSuggestions(data.aiData);
      }
    } catch (e) {
      console.warn('AI enhancement fetch notice:', e);
    }
  };

  // Item Handlers
  const handleUpdateItem = (id: string, updates: Partial<ShoppingItem>) => {
    setShoppingList((prev) =>
      prev.map((item) => (item.id === id ? { ...item, ...updates } : item))
    );
  };

  const handleDeleteItem = (id: string) => {
    setShoppingList((prev) => prev.filter((item) => item.id !== id));
  };

  const handleAddItem = (newItem: Omit<ShoppingItem, 'id' | 'isCompleted' | 'isValuePick'>) => {
    const createdItem: ShoppingItem = {
      ...newItem,
      id: `custom_${Date.now()}`,
      isCompleted: false,
      isValuePick: false,
    };
    setShoppingList((prev) => [...prev, createdItem]);
  };

  const handleSwitchAllValuePicks = (enable: boolean) => {
    setShoppingList((prev) =>
      prev.map((item) => ({ ...item, isValuePick: enable }))
    );
  };

  const handleSelectPreset = (preset: PartyPreset) => {
    const newEvent: EventData = {
      eventType: preset.eventType,
      guestCount: preset.guestCount,
      budget: preset.budget,
      theme: preset.theme,
      durationHours: 3,
      dietaryRestrictions: [],
      notes: preset.description,
    };
    handleWizardSubmit(newEvent);
  };

  const handleReset = () => {
    setEventData(DEFAULT_EVENT);
    setShoppingList(generateBaseShoppingList(DEFAULT_EVENT));
    setActiveTab('wizard');
  };

  return (
    <div className="min-h-screen bg-[#FFFBEB] text-slate-900 font-sans flex flex-col selection:bg-orange-500 selection:text-white">
      {/* Navigation Header */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        eventData={eventData}
        totalCost={totalCost}
        completedCount={completedCount}
        totalCount={totalCount}
        onOpenPrintModal={() => setIsPrintModalOpen(true)}
        onReset={handleReset}
      />

      {/* Hands-Free Voice Control Bar */}
      <VoiceController
        eventData={eventData}
        shoppingList={shoppingList}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onWizardSubmit={handleWizardSubmit}
        onUpdateItem={handleUpdateItem}
        onDeleteItem={handleDeleteItem}
        onAddItem={handleAddItem}
        onSwitchAllValuePicks={handleSwitchAllValuePicks}
        onOpenPrintModal={() => setIsPrintModalOpen(true)}
      />

      {/* Main View Area */}
      <main className="flex-1 pb-16">
        {activeTab === 'wizard' && (
          <EventWizard
            initialData={eventData}
            onSubmit={handleWizardSubmit}
            onLoadPreset={() => setActiveTab('presets')}
          />
        )}

        {activeTab === 'dashboard' && (
          <ShoppingListDashboard
            items={shoppingList}
            eventData={eventData}
            onUpdateItem={handleUpdateItem}
            onDeleteItem={handleDeleteItem}
            onAddItem={handleAddItem}
            onSwitchAllValuePicks={handleSwitchAllValuePicks}
            aiSuggestions={aiSuggestions}
          />
        )}

        {activeTab === 'catering' && (
          <BudgetCateringSummary eventData={eventData} items={shoppingList} />
        )}

        {activeTab === 'assistant' && (
          <AiPartyAssistant eventData={eventData} />
        )}

        {activeTab === 'presets' && (
          <PresetSelector onSelectPreset={handleSelectPreset} />
        )}
      </main>

      {/* Footer */}
      <footer className="bg-slate-900 text-slate-400 text-xs border-t border-slate-800 py-6 px-4">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="font-extrabold text-white">CymbalMart Party Pro</span>
            <span className="text-amber-400 italic">— "Let’s make this a celebration to remember!"</span>
          </div>
          <div className="flex items-center gap-4 text-slate-400">
            <span>Powered by CymbalMart Catering Math & Gemini AI</span>
            <span>•</span>
            <button onClick={() => setActiveTab('catering')} className="hover:text-amber-400 font-bold transition-colors">
              Catering Formulas
            </button>
            <span>•</span>
            <button onClick={() => setActiveTab('presets')} className="hover:text-amber-400 font-bold transition-colors">
              Party Presets
            </button>
          </div>
        </div>
      </footer>

      {/* Printable / Checkout Modal */}
      <PrintableListModal
        isOpen={isPrintModalOpen}
        onClose={() => setIsPrintModalOpen(false)}
        items={shoppingList}
        eventData={eventData}
      />

      {/* Floating CymbalMart Assistant Chatbot */}
      <CymbalMartFloatingChat eventData={eventData} />
    </div>
  );
}
