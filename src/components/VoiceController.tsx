import React, { useState, useEffect, useRef } from 'react';
import { 
  Mic, 
  MicOff, 
  Volume2, 
  VolumeX, 
  Sparkles, 
  Zap, 
  HelpCircle, 
  CheckCircle2, 
  X, 
  MessageSquare, 
  ShoppingBag,
  Sliders,
  Radio,
  ArrowRight
} from 'lucide-react';
import { DepartmentId, EventData, ShoppingItem } from '../types';
import { generateBaseShoppingList } from '../utils/cateringMath';

interface VoiceControllerProps {
  eventData: EventData;
  shoppingList: ShoppingItem[];
  activeTab: 'wizard' | 'dashboard' | 'catering' | 'assistant' | 'presets';
  setActiveTab: (tab: 'wizard' | 'dashboard' | 'catering' | 'assistant' | 'presets') => void;
  onWizardSubmit: (newData: EventData) => void;
  onUpdateItem: (id: string, updates: Partial<ShoppingItem>) => void;
  onDeleteItem: (id: string) => void;
  onAddItem: (item: Omit<ShoppingItem, 'id' | 'isCompleted' | 'isValuePick'>) => void;
  onSwitchAllValuePicks: (enable: boolean) => void;
  onOpenPrintModal: () => void;
}

// Check for Web Speech API
const SpeechRecognition =
  (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

export const VoiceController: React.FC<VoiceControllerProps> = ({
  eventData,
  shoppingList,
  activeTab,
  setActiveTab,
  onWizardSubmit,
  onUpdateItem,
  onDeleteItem,
  onAddItem,
  onSwitchAllValuePicks,
  onOpenPrintModal,
}) => {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [lastFeedback, setLastFeedback] = useState('Voice control ready. Click the microphone or say a command!');
  const [speechEnabled, setSpeechEnabled] = useState(true);
  const [isSupported, setIsSupported] = useState(true);
  const [showGuideModal, setShowGuideModal] = useState(false);
  const [textCommandInput, setTextCommandInput] = useState('');

  const recognitionRef = useRef<any>(null);

  // Helper for Text-to-Speech Output
  const speakText = (text: string) => {
    setLastFeedback(text);
    if (!speechEnabled || !('speechSynthesis' in window)) return;

    window.speechSynthesis.cancel(); // Stop prior speech
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 1.0;
    utterance.pitch = 1.0;
    window.speechSynthesis.speak(utterance);
  };

  // Initialize Speech Recognition
  useEffect(() => {
    if (!SpeechRecognition) {
      setIsSupported(false);
      return;
    }

    const rec = new SpeechRecognition();
    rec.continuous = true;
    rec.interimResults = true;
    rec.lang = 'en-US';

    rec.onresult = (event: any) => {
      let currentTranscript = '';
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const result = event.results[i];
        currentTranscript += result[0].transcript;
        if (result.isFinal) {
          const command = currentTranscript.trim().toLowerCase();
          setTranscript(command);
          processVoiceCommand(command);
          currentTranscript = '';
        } else {
          setTranscript(currentTranscript);
        }
      }
    };

    rec.onerror = (event: any) => {
      console.warn('Speech recognition notice:', event.error);
      if (event.error === 'no-speech') {
        // keep quiet
      } else {
        setLastFeedback(`Voice notice: ${event.error}`);
      }
    };

    rec.onend = () => {
      if (isListening) {
        try {
          rec.start();
        } catch (e) {
          setIsListening(false);
        }
      }
    };

    recognitionRef.current = rec;

    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
    };
  }, [isListening, eventData, shoppingList]);

  const toggleListening = () => {
    if (!SpeechRecognition) {
      speakText("Web Speech API is not supported in this browser window, but you can use the command bar below!");
      return;
    }

    if (isListening) {
      setIsListening(false);
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
      speakText("Voice control paused.");
    } else {
      setIsListening(true);
      try {
        recognitionRef.current?.start();
        speakText("CymbalMart Voice Control active. Say a command like set guests to 30, add soda, or what is my total?");
      } catch (e) {
        console.warn('Recognition start error:', e);
      }
    }
  };

  // MAIN HANDS-FREE VOICE COMMAND PARSER
  const processVoiceCommand = (rawCommand: string) => {
    const cmd = rawCommand.toLowerCase().trim();
    console.log('Processing voice command:', cmd);

    // 1. Navigation Commands
    if (cmd.includes('go to list') || cmd.includes('show list') || cmd.includes('show dashboard') || cmd.includes('go to dashboard')) {
      setActiveTab('dashboard');
      speakText("Navigating to your CymbalMart Shopping List.");
      return;
    }
    if (cmd.includes('go to wizard') || cmd.includes('edit event') || cmd.includes('change event') || cmd.includes('open wizard')) {
      setActiveTab('wizard');
      speakText("Opening Event Setup Wizard.");
      return;
    }
    if (cmd.includes('show catering') || cmd.includes('catering math') || cmd.includes('show formulas')) {
      setActiveTab('catering');
      speakText("Opening CymbalMart Catering Calculations.");
      return;
    }
    if (cmd.includes('ask assistant') || cmd.includes('open assistant') || cmd.includes('chat assistant')) {
      setActiveTab('assistant');
      speakText("Opening CymbalMart Assistant.");
      return;
    }
    if (cmd.includes('show presets') || cmd.includes('open presets') || cmd.includes('party ideas')) {
      setActiveTab('presets');
      speakText("Opening Party Presets.");
      return;
    }
    if (cmd.includes('print list') || cmd.includes('checkout') || cmd.includes('view summary') || cmd.includes('open modal')) {
      onOpenPrintModal();
      speakText("Opening your Printable Shopping List.");
      return;
    }

    // 2. Event Wizard Setup Voice Commands
    // Guests: "set guests to 25", "25 guests", "30 people"
    const guestMatch = cmd.match(/(?:set guests? to|change guests? to|guests?|people)\s+(\d+)/) || cmd.match(/(\d+)\s+(?:guests?|people)/);
    if (guestMatch) {
      const newGuests = parseInt(guestMatch[1]);
      if (!isNaN(newGuests) && newGuests > 0) {
        const updated = { ...eventData, guestCount: newGuests };
        onWizardSubmit(updated);
        speakText(`Updated event to ${newGuests} guests and recalculated your CymbalMart shopping quantities!`);
        return;
      }
    }

    // Duration: "set duration to 4 hours", "4 hours"
    const durationMatch = cmd.match(/(?:set duration to|duration|length)\s+(\d+(?:\.\d+)?)/) || cmd.match(/(\d+(?:\.\d+)?)\s+hours?/);
    if (durationMatch) {
      const newHrs = parseFloat(durationMatch[1]);
      if (!isNaN(newHrs) && newHrs > 0) {
        const updated = { ...eventData, durationHours: newHrs };
        onWizardSubmit(updated);
        speakText(`Updated party duration to ${newHrs} hours.`);
        return;
      }
    }

    // Budget: "set budget to 250", "budget 200 dollars"
    const budgetMatch = cmd.match(/(?:set budget to|budget|target budget)\s+\$?(\d+)/) || cmd.match(/\$?(\d+)\s+dollars?/);
    if (budgetMatch) {
      const newBud = parseInt(budgetMatch[1]);
      if (!isNaN(newBud) && newBud >= 0) {
        const updated = { ...eventData, budget: newBud };
        onWizardSubmit(updated);
        speakText(`Updated target budget to $${newBud}.`);
        return;
      }
    }

    // Event Type: "set event type to birthday party", "event type barbecue"
    if (cmd.includes('set event type') || cmd.includes('change event type') || cmd.includes('event is')) {
      const typeStr = cmd.replace('set event type to', '').replace('change event type to', '').replace('event is', '').trim();
      if (typeStr) {
        const updated = { ...eventData, eventType: typeStr };
        onWizardSubmit(updated);
        speakText(`Set event type to ${typeStr} and refreshed shopping list!`);
        return;
      }
    }

    // 3. Value Picks & Budget Commands
    if (cmd.includes('switch all to value picks') || cmd.includes('use value picks') || cmd.includes('switch to value picks') || cmd.includes('use store brand')) {
      onSwitchAllValuePicks(true);
      speakText("Switched all items to CymbalMart Value Picks! Budget total updated.");
      return;
    }
    if (cmd.includes('reset to brand names') || cmd.includes('use brand names') || cmd.includes('switch to brand names')) {
      onSwitchAllValuePicks(false);
      speakText("Reset all items to national brand names.");
      return;
    }

    // 4. Budget Check Query: "what is my total", "how much is the bill", "check budget"
    if (cmd.includes('total') || cmd.includes('budget check') || cmd.includes('how much') || cmd.includes('bill')) {
      const currentTotal = shoppingList.reduce((sum, item) => {
        const price = item.isValuePick ? item.valuePickPrice : item.brandPrice;
        return sum + price * item.quantity;
      }, 0);

      const status = currentTotal > eventData.budget ? `You are $${(currentTotal - eventData.budget).toFixed(2)} over budget.` : `You have $${(eventData.budget - currentTotal).toFixed(2)} remaining.`;
      speakText(`Your live shopping total is $${currentTotal.toFixed(2)} for ${eventData.guestCount} guests. ${status}`);
      return;
    }

    // 5. Add Item: "add [item name]", "add 2 packs of ribeye steak"
    if (cmd.startsWith('add ')) {
      const itemText = cmd.replace('add ', '').trim();
      if (itemText) {
        // check for quantity in phrase e.g. "add 3 bags of chips"
        const qtyMatch = itemText.match(/^(\d+)\s+(.+)/);
        let qty = 1;
        let itemName = itemText;
        if (qtyMatch) {
          qty = parseInt(qtyMatch[1]) || 1;
          itemName = qtyMatch[2];
        }

        onAddItem({
          departmentId: 'essential_extras',
          name: itemName,
          valuePickName: `CymbalMart Essentials ${itemName}`,
          brandPrice: 4.99,
          valuePickPrice: 3.49,
          quantity: qty,
          unit: 'pack',
          mathExplanation: 'Added via Voice Control',
          isCustom: true,
        });

        speakText(`Added ${qty} ${itemName} to your CymbalMart shopping list!`);
        return;
      }
    }

    // 6. Delete / Remove Item: "delete soda", "remove ribeye"
    if (cmd.startsWith('delete ') || cmd.startsWith('remove ')) {
      const targetName = cmd.replace('delete ', '').replace('remove ', '').trim();
      const match = shoppingList.find(i => i.name.toLowerCase().includes(targetName) || i.valuePickName.toLowerCase().includes(targetName));
      if (match) {
        onDeleteItem(match.id);
        speakText(`Removed ${match.name} from your list.`);
        return;
      } else {
        speakText(`Couldn't find ${targetName} in your list to remove.`);
        return;
      }
    }

    // 7. Mark Item Completed / Check Off: "mark soda complete", "check off chips", "done with ice"
    if (cmd.includes('complete') || cmd.includes('check off') || cmd.includes('mark done')) {
      const targetName = cmd.replace('mark', '').replace('complete', '').replace('check off', '').replace('done', '').trim();
      const match = shoppingList.find(i => i.name.toLowerCase().includes(targetName) || i.valuePickName.toLowerCase().includes(targetName));
      if (match) {
        onUpdateItem(match.id, { isCompleted: true });
        speakText(`Marked ${match.name} as completed!`);
        return;
      }
    }

    // 8. Ask Assistant Question directly: "ask assistant [question]" or "ask [question]"
    if (cmd.startsWith('ask ')) {
      const question = cmd.replace('ask ', '').replace('assistant ', '').trim();
      if (question) {
        speakText(`Asking CymbalMart Assistant: ${question}`);
        fetch('/api/assistant-chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ message: question, eventContext: eventData }),
        })
          .then((res) => res.json())
          .then((data) => {
            if (data.reply) {
              speakText(data.reply);
            }
          })
          .catch(() => {
            speakText("I've got you covered! Feel free to ask me anything about CymbalMart groceries!");
          });
        return;
      }
    }

    // Fallback response for unhandled commands
    speakText(`Received command: "${rawCommand}". Try saying "set guests to 30", "add 2 packs of chips", or "switch to value picks".`);
  };

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!textCommandInput.trim()) return;
    const cmd = textCommandInput.trim();
    setTranscript(cmd);
    processVoiceCommand(cmd);
    setTextCommandInput('');
  };

  return (
    <div className="sticky top-16 z-40 bg-gradient-to-r from-slate-900 via-slate-800 to-amber-950 text-white shadow-xl border-b border-amber-500/30">
      <div className="max-w-7xl mx-auto px-4 py-2.5 flex flex-wrap items-center justify-between gap-3">
        {/* Left Side: Voice Mode Trigger & Waveform Status */}
        <div className="flex items-center gap-3">
          <button
            onClick={toggleListening}
            className={`flex items-center gap-2.5 px-4 py-2 rounded-2xl font-black text-xs uppercase tracking-wider transition-all shadow-md cursor-pointer ${
              isListening
                ? 'bg-rose-500 text-white animate-pulse ring-4 ring-rose-500/30'
                : 'bg-orange-500 hover:bg-orange-600 text-white'
            }`}
          >
            {isListening ? (
              <>
                <Radio className="w-4 h-4 animate-spin text-white" />
                <span>Listening Hands-Free...</span>
              </>
            ) : (
              <>
                <Mic className="w-4 h-4 text-amber-200" />
                <span>Start Voice Control</span>
              </>
            )}
          </button>

          {/* Speech Synthesis Mute Toggle */}
          <button
            onClick={() => setSpeechEnabled(!speechEnabled)}
            className={`p-2 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
              speechEnabled
                ? 'bg-amber-500/20 text-amber-300 border-amber-400/40 hover:bg-amber-500/30'
                : 'bg-slate-800 text-slate-400 border-slate-700 hover:bg-slate-700'
            }`}
            title={speechEnabled ? 'Voice feedback enabled (Click to mute)' : 'Voice feedback muted (Click to enable)'}
          >
            {speechEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          </button>

          {/* Voice Status & Transcript Display */}
          <div className="hidden md:flex items-center gap-2 text-xs font-semibold text-amber-100 bg-black/40 px-3.5 py-1.5 rounded-xl border border-amber-400/20 max-w-md truncate">
            <Sparkles className="w-3.5 h-3.5 text-amber-400 shrink-0" />
            <span className="truncate">
              {transcript ? (
                <strong className="text-amber-300">"{transcript}"</strong>
              ) : (
                lastFeedback
              )}
            </span>
          </div>
        </div>

        {/* Right Side: Quick Command Bar & Help Guide */}
        <div className="flex items-center gap-2 flex-1 sm:flex-initial justify-end">
          {/* Quick Command Text Box (Works even if microphone permission is waiting or disabled) */}
          <form onSubmit={handleManualSubmit} className="flex items-center gap-1.5 flex-1 sm:w-64">
            <input
              type="text"
              value={textCommandInput}
              onChange={(e) => setTextCommandInput(e.target.value)}
              placeholder='Voice command (e.g. "set guests to 30")...'
              className="w-full px-3 py-1.5 bg-slate-900/90 border border-amber-400/30 rounded-xl text-xs font-bold text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-orange-500"
            />
            <button
              type="submit"
              className="p-1.5 bg-amber-500 hover:bg-amber-600 text-slate-950 font-black rounded-xl text-xs shrink-0 cursor-pointer"
              title="Execute Command"
            >
              <Zap className="w-3.5 h-3.5" />
            </button>
          </form>

          {/* Command Cheat Sheet Button */}
          <button
            onClick={() => setShowGuideModal(true)}
            className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-amber-300 rounded-xl text-xs font-extrabold border border-amber-400/20 flex items-center gap-1 shrink-0 cursor-pointer"
          >
            <HelpCircle className="w-3.5 h-3.5 text-amber-400" />
            <span className="hidden sm:inline">Voice Commands</span>
          </button>
        </div>
      </div>

      {/* MOBILE TRANSCRIPT BANNER */}
      {(transcript || lastFeedback) && (
        <div className="md:hidden bg-slate-950/90 px-4 py-1 text-[11px] font-bold text-amber-200 border-t border-slate-800 flex items-center justify-between truncate">
          <span className="truncate">
            📢 {transcript ? `Hearing: "${transcript}"` : lastFeedback}
          </span>
        </div>
      )}

      {/* VOICE CONTROL CHEAT SHEET MODAL */}
      {showGuideModal && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white text-slate-900 rounded-3xl p-6 sm:p-8 max-w-lg w-full space-y-6 shadow-2xl border-2 border-orange-400 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-amber-200 pb-4">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-xl bg-orange-500 text-white font-black">
                  <Mic className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-black text-lg text-slate-900">Hands-Free Voice Control</h3>
                  <p className="text-xs text-slate-500 font-medium">Complete any party planning action hands-free!</p>
                </div>
              </div>
              <button
                onClick={() => setShowGuideModal(false)}
                className="text-slate-400 hover:text-slate-600 font-extrabold text-sm cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="space-y-4 text-xs font-semibold text-slate-700">
              <div className="p-3 bg-amber-50 rounded-2xl border border-amber-200 space-y-1">
                <h4 className="font-black text-orange-700 uppercase tracking-wider text-[11px] flex items-center gap-1">
                  <Sliders className="w-3.5 h-3.5" />
                  1. Event Setup & Guest Recalculation
                </h4>
                <ul className="list-disc list-inside space-y-1 text-slate-800 font-bold">
                  <li><code>"Set guests to 35"</code> — recalculates ingredients instantly</li>
                  <li><code>"Set duration to 4 hours"</code> — adjusts drink & ice multipliers</li>
                  <li><code>"Set budget to 250 dollars"</code> — updates budget target</li>
                  <li><code>"Set event type to Birthday Party"</code> — refreshes custom theme</li>
                </ul>
              </div>

              <div className="p-3 bg-amber-50 rounded-2xl border border-amber-200 space-y-1">
                <h4 className="font-black text-orange-700 uppercase tracking-wider text-[11px] flex items-center gap-1">
                  <ShoppingBag className="w-3.5 h-3.5" />
                  2. Shopping List & Budget Commands
                </h4>
                <ul className="list-disc list-inside space-y-1 text-slate-800 font-bold">
                  <li><code>"Add 3 packs of ribeye steak"</code> — adds item</li>
                  <li><code>"Switch all to value picks"</code> — auto-lowers total bill</li>
                  <li><code>"Reset to brand names"</code> — switches back</li>
                  <li><code>"Delete soda"</code> — removes item from list</li>
                  <li><code>"What is my total?"</code> — speaks remaining budget & live total</li>
                </ul>
              </div>

              <div className="p-3 bg-amber-50 rounded-2xl border border-amber-200 space-y-1">
                <h4 className="font-black text-orange-700 uppercase tracking-wider text-[11px] flex items-center gap-1">
                  <MessageSquare className="w-3.5 h-3.5" />
                  3. Voice Assistant & Navigation
                </h4>
                <ul className="list-disc list-inside space-y-1 text-slate-800 font-bold">
                  <li><code>"Go to list"</code> / <code>"Go to wizard"</code> / <code>"Show formulas"</code></li>
                  <li><code>"Ask assistant how much ice do I need?"</code> — speaks answer aloud</li>
                  <li><code>"Print list"</code> — opens printable shopping sheet</li>
                </ul>
              </div>
            </div>

            <button
              onClick={() => {
                setShowGuideModal(false);
                toggleListening();
              }}
              className="w-full py-3 rounded-2xl bg-orange-500 hover:bg-orange-600 text-white font-black text-xs uppercase tracking-wider shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <Mic className="w-4 h-4" />
              <span>Enable Microphone & Start Speaking</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
