import React, { useState } from 'react';
import { Sparkles, Send, Bot, User, HelpCircle, ShoppingBag, MessageSquare } from 'lucide-react';
import { ChatMessage, EventData } from '../types';

interface AiPartyAssistantProps {
  eventData: EventData;
}

const QUICK_PROMPTS = [
  "What should I prep 2 days before the event?",
  "How can I cut $30 from my CymbalMart shopping bill?",
  "What are great vegetarian grill ideas at CymbalMart?",
  "How much ice do I need for a 4-hour outdoor party?",
  "What CymbalMart theme decor goes with my event?",
];

export const AiPartyAssistant: React.FC<AiPartyAssistantProps> = ({ eventData }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      sender: 'assistant',
      text: `Hello! I'm your CymbalMart Assistant! "I've got you covered!" How can I help you plan your ${eventData.eventType || 'party'} for ${eventData.guestCount} guests? "Let's make this a celebration to remember!"`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSend = async (textToSend?: string) => {
    const query = textToSend || input;
    if (!query.trim() || loading) return;

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      sender: 'user',
      text: query,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    if (!textToSend) setInput('');
    setLoading(true);

    try {
      const res = await fetch('/api/assistant-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: query,
          eventContext: eventData,
        }),
      });

      const data = await res.json();

      const assistantMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        sender: 'assistant',
        text: data.reply || "I've got you covered! Let's make this a celebration to remember!",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };

      setMessages((prev) => [...prev, assistantMsg]);
    } catch (e) {
      console.error('Error sending chat query:', e);
      setMessages((prev) => [
        ...prev,
        {
          id: (Date.now() + 1).toString(),
          sender: 'assistant',
          text: "I've got you covered! For your event, CymbalMart recommends calculating 2.5 drinks and 0.5 lbs of protein per guest, along with extra ice and napkins. Let's make this a celebration to remember!",
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-orange-600 via-amber-600 to-teal-700 text-white rounded-3xl p-6 sm:p-8 shadow-xl border border-orange-400/30 space-y-2">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/20 text-white text-xs font-black uppercase tracking-wider border border-white/30 backdrop-blur-xs">
          <Sparkles className="w-3.5 h-3.5 text-amber-200" />
          CymbalMart AI Assistant
        </div>
        <h2 className="text-2xl sm:text-3xl font-black italic">
          Chat with CymbalMart Assistant
        </h2>
        <p className="text-amber-50 text-sm font-medium">
          Ask questions about party prep, budget-saving store brand substitutions, ingredient quantities, and item recommendations.
        </p>
      </div>

      {/* Quick Prompts */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
        <span className="text-xs font-black text-slate-700 whitespace-nowrap flex items-center gap-1">
          <HelpCircle className="w-3.5 h-3.5 text-orange-600" />
          Quick Questions:
        </span>
        {QUICK_PROMPTS.map((prompt, idx) => (
          <button
            key={idx}
            onClick={() => handleSend(prompt)}
            disabled={loading}
            className="px-3.5 py-1.5 rounded-xl bg-white border border-amber-200 hover:border-orange-500 hover:bg-amber-50/80 text-slate-800 text-xs font-bold whitespace-nowrap transition-all shadow-2xs"
          >
            {prompt}
          </button>
        ))}
      </div>

      {/* Chat Messages Box */}
      <div className="bg-white rounded-3xl border border-amber-200/80 shadow-sm overflow-hidden flex flex-col h-[480px]">
        {/* Messages */}
        <div className="flex-1 p-6 overflow-y-auto space-y-4">
          {messages.map((msg) => {
            const isAssistant = msg.sender === 'assistant';
            return (
              <div
                key={msg.id}
                className={`flex items-start gap-3 ${isAssistant ? 'justify-start' : 'justify-end'}`}
              >
                {isAssistant && (
                  <div className="w-8 h-8 rounded-xl bg-orange-500 text-white flex items-center justify-center font-bold text-xs shrink-0 shadow-xs">
                    <Bot className="w-4 h-4" />
                  </div>
                )}

                <div
                  className={`max-w-lg p-4 rounded-2xl text-xs sm:text-sm leading-relaxed ${
                    isAssistant
                      ? 'bg-amber-50/80 text-slate-900 rounded-tl-xs border border-amber-200/80'
                      : 'bg-orange-600 text-white rounded-tr-xs shadow-xs font-semibold'
                  }`}
                >
                  <p className="whitespace-pre-line">{msg.text}</p>
                  <div
                    className={`text-[10px] mt-1.5 text-right font-medium ${
                      isAssistant ? 'text-slate-500' : 'text-amber-200'
                    }`}
                  >
                    {msg.timestamp}
                  </div>
                </div>

                {!isAssistant && (
                  <div className="w-8 h-8 rounded-xl bg-slate-900 text-white flex items-center justify-center font-bold text-xs shrink-0 shadow-xs">
                    <User className="w-4 h-4" />
                  </div>
                )}
              </div>
            );
          })}

          {loading && (
            <div className="flex items-center gap-3 text-orange-600 text-xs font-bold italic">
              <div className="w-8 h-8 rounded-xl bg-orange-500 text-white flex items-center justify-center animate-pulse">
                <Bot className="w-4 h-4" />
              </div>
              <span>CymbalMart Assistant is typing...</span>
            </div>
          )}
        </div>

        {/* Input Bar */}
        <div className="p-4 border-t border-amber-200 bg-amber-50/40 flex items-center gap-3">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            placeholder="Ask CymbalMart Assistant anything about your party..."
            className="flex-1 px-4 py-3 border border-amber-200 rounded-2xl text-xs sm:text-sm font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-orange-500 bg-white shadow-2xs"
          />

          <button
            onClick={() => handleSend()}
            disabled={!input.trim() || loading}
            className="px-5 py-3 rounded-2xl bg-orange-500 hover:bg-orange-600 disabled:opacity-50 text-white font-black text-xs transition-all flex items-center gap-2 shadow-sm cursor-pointer"
          >
            <span>Send</span>
            <Send className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
