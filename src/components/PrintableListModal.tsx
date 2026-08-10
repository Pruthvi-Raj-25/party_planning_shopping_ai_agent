import React from 'react';
import { Printer, X, CheckSquare, Square, PartyPopper, Tag, DollarSign, Copy, Check } from 'lucide-react';
import { EventData, ShoppingItem } from '../types';
import { DEPARTMENTS } from '../data/cymbalmartCatalog';

interface PrintableListModalProps {
  isOpen: boolean;
  onClose: () => void;
  items: ShoppingItem[];
  eventData: EventData;
}

export const PrintableListModal: React.FC<PrintableListModalProps> = ({
  isOpen,
  onClose,
  items,
  eventData,
}) => {
  const [copied, setCopied] = React.useState(false);

  if (!isOpen) return null;

  const totalCost = items.reduce((sum, item) => {
    const price = item.isValuePick ? item.valuePickPrice : item.brandPrice;
    return sum + price * item.quantity;
  }, 0);

  const valuePickCount = items.filter((i) => i.isValuePick).length;

  const handlePrint = () => {
    window.print();
  };

  const handleCopyText = () => {
    let text = `🛒 CYMBALMART PARTY PRO SHOPPING LIST\n`;
    text += `Event: ${eventData.eventType || 'Party'} (${eventData.guestCount} guests)${eventData.eventDate ? ` • Date: ${eventData.eventDate}` : ''}\n`;
    text += `Theme: ${eventData.theme || 'General'}\n`;
    text += `Target Budget: $${eventData.budget} | Estimated Total: $${totalCost.toFixed(2)}\n\n`;

    DEPARTMENTS.forEach((dept) => {
      const deptItems = items.filter((i) => i.departmentId === dept.id);
      if (deptItems.length === 0) return;

      text += `--- ${dept.name.toUpperCase()} ---\n`;
      deptItems.forEach((item) => {
        const name = item.isValuePick ? item.valuePickName : item.name;
        const price = item.isValuePick ? item.valuePickPrice : item.brandPrice;
        text += `[ ] ${item.quantity} ${item.unit} x ${name} ($${(price * item.quantity).toFixed(2)})\n`;
      });
      text += `\n`;
    });

    text += `Generated with CymbalMart Party Pro — "Let's make this a celebration to remember!"`;

    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-xs z-50 flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-8 space-y-6 shadow-2xl border border-slate-200 my-8">
        {/* Modal Actions */}
        <div className="flex items-center justify-between border-b pb-4 print:hidden">
          <div className="flex items-center gap-2">
            <PartyPopper className="w-5 h-5 text-emerald-600" />
            <h2 className="font-extrabold text-slate-900 text-lg">In-Store CymbalMart Shopping List</h2>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleCopyText}
              className="px-3 py-1.5 rounded-xl border border-slate-300 hover:bg-slate-100 text-slate-700 text-xs font-bold transition-all flex items-center gap-1.5"
            >
              {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
              <span>{copied ? 'Copied!' : 'Copy Text'}</span>
            </button>

            <button
              onClick={handlePrint}
              className="px-3.5 py-1.5 rounded-xl bg-emerald-600 text-white hover:bg-emerald-700 text-xs font-bold transition-all flex items-center gap-1.5 shadow-xs"
            >
              <Printer className="w-4 h-4" />
              <span>Print List</span>
            </button>

            <button
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Printable Content Area */}
        <div className="space-y-6 print:p-0">
          {/* List Header */}
          <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 flex flex-col sm:flex-row justify-between gap-4">
            <div>
              <div className="font-extrabold text-slate-900 text-lg">CymbalMart Party Pro</div>
              <div className="text-xs text-slate-600">
                Event: <strong>{eventData.eventType || 'Celebration'}</strong> ({eventData.guestCount} Guests)
              </div>
              <div className="text-xs text-slate-500">Theme: {eventData.theme || 'General'}</div>
            </div>

            <div className="text-right">
              <div className="text-xs font-bold text-slate-400 uppercase">Estimated Total</div>
              <div className="text-2xl font-black text-emerald-700">${totalCost.toFixed(2)}</div>
              <div className="text-[11px] text-slate-500">
                {valuePickCount} Value Pick items selected
              </div>
            </div>
          </div>

          {/* Categorized Departments */}
          <div className="space-y-6">
            {DEPARTMENTS.map((dept) => {
              const deptItems = items.filter((i) => i.departmentId === dept.id);
              if (deptItems.length === 0) return null;

              return (
                <div key={dept.id} className="space-y-2">
                  <h3 className="font-extrabold text-slate-900 text-sm border-b pb-1 flex justify-between">
                    <span>{dept.name.toUpperCase()}</span>
                    <span className="text-slate-400 text-xs font-normal">{deptItems.length} items</span>
                  </h3>

                  <div className="space-y-1.5 text-xs text-slate-800">
                    {deptItems.map((item) => {
                      const name = item.isValuePick ? item.valuePickName : item.name;
                      const price = item.isValuePick ? item.valuePickPrice : item.brandPrice;

                      return (
                        <div key={item.id} className="flex items-center justify-between py-1 border-b border-slate-100">
                          <div className="flex items-center gap-2">
                            <Square className="w-4 h-4 text-slate-300" />
                            <span className="font-bold text-slate-900 min-w-[60px]">
                              {item.quantity} {item.unit}
                            </span>
                            <span>{name}</span>
                            {item.isValuePick && (
                              <span className="text-[9px] bg-amber-100 text-amber-800 px-1.5 py-0.2 rounded font-semibold">
                                Value Pick
                              </span>
                            )}
                          </div>
                          <span className="font-bold text-slate-700">
                            ${(price * item.quantity).toFixed(2)}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Footer catchphrase */}
          <div className="text-center text-xs text-slate-400 italic pt-4 border-t">
            "I've got you covered! Let's make this a celebration to remember!" — CymbalMart Party Pro
          </div>
        </div>
      </div>
    </div>
  );
};
