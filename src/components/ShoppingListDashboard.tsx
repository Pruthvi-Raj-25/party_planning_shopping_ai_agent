import React, { useState } from 'react';
import { 
  ShoppingBag, 
  CheckCircle2, 
  Plus, 
  Trash2, 
  DollarSign, 
  TrendingDown, 
  Tag, 
  Info, 
  Sparkles, 
  AlertCircle,
  Apple,
  Beef,
  CupSoda,
  UtensilsCrossed,
  PartyPopper,
  Package,
  Check,
  Edit2,
  Save,
  Zap
} from 'lucide-react';
import { DepartmentId, EventData, ShoppingItem } from '../types';
import { DEPARTMENTS } from '../data/cymbalmartCatalog';

interface ShoppingListDashboardProps {
  items: ShoppingItem[];
  eventData: EventData;
  onUpdateItem: (id: string, updates: Partial<ShoppingItem>) => void;
  onDeleteItem: (id: string) => void;
  onAddItem: (newItem: Omit<ShoppingItem, 'id' | 'isCompleted' | 'isValuePick'>) => void;
  onSwitchAllValuePicks: (enable: boolean) => void;
  aiSuggestions?: {
    themeTips: string[];
    menuHighlights: string[];
    prepTimeline: string[];
    proTip?: string;
  };
}

const DEPT_ICON_MAP: Record<DepartmentId, React.ElementType> = {
  produce: Apple,
  meat_seafood: Beef,
  snacks_beverages: CupSoda,
  bakery_deli: UtensilsCrossed,
  party_supplies: PartyPopper,
  essential_extras: Package,
};

export const ShoppingListDashboard: React.FC<ShoppingListDashboardProps> = ({
  items,
  eventData,
  onUpdateItem,
  onDeleteItem,
  onAddItem,
  onSwitchAllValuePicks,
  aiSuggestions,
}) => {
  const [selectedDept, setSelectedDept] = useState<DepartmentId | 'all'>('all');

  // Inline Editing State
  const [editingItemId, setEditingItemId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [editPrice, setEditPrice] = useState('');

  // Quick inline add state per department
  const [quickAddDept, setQuickAddDept] = useState<DepartmentId | null>(null);
  const [quickAddName, setQuickAddName] = useState('');
  const [quickAddPrice, setQuickAddPrice] = useState('3.99');

  // New Custom Item Modal State
  const [showAddModal, setShowAddModal] = useState(false);
  const [newItemDept, setNewItemDept] = useState<DepartmentId>('produce');
  const [newItemName, setNewItemName] = useState('');
  const [newItemPrice, setNewItemPrice] = useState('4.99');
  const [newItemUnit, setNewItemUnit] = useState('pack');

  // Real-time Budget Calculations (Auto-Recalculates whenever `items` or `eventData` updates)
  const totalCost = items.reduce((sum, item) => {
    const unitPrice = item.isValuePick ? item.valuePickPrice : item.brandPrice;
    return sum + unitPrice * item.quantity;
  }, 0);

  const valuePickCost = items.reduce((sum, item) => sum + item.valuePickPrice * item.quantity, 0);
  const brandCost = items.reduce((sum, item) => sum + item.brandPrice * item.quantity, 0);
  const potentialSavings = Math.max(0, brandCost - valuePickCost);

  const isOverBudget = totalCost > eventData.budget && eventData.budget > 0;
  const overAmount = Math.max(0, totalCost - eventData.budget);
  const remainingBudget = Math.max(0, eventData.budget - totalCost);

  const completedCount = items.filter((i) => i.isCompleted).length;
  const totalCount = items.length;
  const progressPercent = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  const handleStartEditing = (item: ShoppingItem) => {
    setEditingItemId(item.id);
    setEditName(item.isValuePick ? item.valuePickName : item.name);
    setEditPrice((item.isValuePick ? item.valuePickPrice : item.brandPrice).toString());
  };

  const handleSaveEditing = (item: ShoppingItem) => {
    const newPriceVal = parseFloat(editPrice);
    const updates: Partial<ShoppingItem> = {};

    if (editName.trim()) {
      if (item.isValuePick) {
        updates.valuePickName = editName.trim();
      } else {
        updates.name = editName.trim();
      }
    }

    if (!isNaN(newPriceVal) && newPriceVal >= 0) {
      if (item.isValuePick) {
        updates.valuePickPrice = Math.round(newPriceVal * 100) / 100;
      } else {
        updates.brandPrice = Math.round(newPriceVal * 100) / 100;
      }
    }

    onUpdateItem(item.id, updates);
    setEditingItemId(null);
  };

  const handleQuickAdd = (deptId: DepartmentId) => {
    if (!quickAddName.trim()) return;
    const price = parseFloat(quickAddPrice) || 3.99;
    onAddItem({
      departmentId: deptId,
      name: quickAddName.trim(),
      valuePickName: `CymbalMart Essentials ${quickAddName.trim()}`,
      brandPrice: price,
      valuePickPrice: Math.round(price * 0.75 * 100) / 100,
      quantity: 1,
      unit: 'pack',
      mathExplanation: 'Custom addition by host',
      isCustom: true,
    });
    setQuickAddName('');
    setQuickAddDept(null);
  };

  const handleCreateCustomItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newItemName.trim()) return;

    const price = parseFloat(newItemPrice) || 3.99;
    onAddItem({
      departmentId: newItemDept,
      name: newItemName.trim(),
      valuePickName: `CymbalMart Essentials ${newItemName.trim()}`,
      brandPrice: price,
      valuePickPrice: Math.round(price * 0.75 * 100) / 100,
      quantity: 1,
      unit: newItemUnit || 'pack',
      mathExplanation: 'Custom addition by host',
      isCustom: true,
    });

    setNewItemName('');
    setShowAddModal(false);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-8">
      {/* Brand Header Banner with Live Budget Calculation Widget */}
      <div className="bg-gradient-to-r from-orange-600 via-amber-600 to-teal-700 rounded-3xl p-6 sm:p-8 text-white shadow-xl relative overflow-hidden border border-orange-400/30">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 relative z-10">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/20 text-white text-xs font-black uppercase tracking-wider border border-white/30 backdrop-blur-xs">
              <Sparkles className="w-3.5 h-3.5 text-amber-200" />
              <span>CymbalMart Departmental Shopping Hub</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-white italic">
              "Let’s make this a celebration to remember!"
            </h1>
            <p className="text-amber-50 text-sm font-medium">
              Update quantities, edit prices, or swap to CymbalMart store brands — budget totals auto-recalculate instantly!
            </p>
          </div>

          {/* Quick Stats & Live Recalculating Widget */}
          <div className="bg-slate-900/95 p-5 rounded-2xl border border-amber-300/40 w-full md:w-auto flex flex-wrap items-center gap-6 justify-between md:justify-end backdrop-blur-xs shadow-lg">
            <div>
              <div className="text-[11px] text-amber-300 font-black uppercase tracking-wider flex items-center gap-1">
                <Zap className="w-3 h-3 text-amber-400 animate-bounce" />
                <span>Live Bill Total</span>
              </div>
              <div className={`text-2xl sm:text-3xl font-black ${isOverBudget ? 'text-rose-400' : 'text-teal-300'}`}>
                ${totalCost.toFixed(2)}
              </div>
              <div className="text-[11px] text-slate-300 font-semibold">
                Target Budget: <strong className="text-white">${eventData.budget}</strong>
              </div>
            </div>

            <div className="h-10 w-[1px] bg-slate-700 hidden sm:block"></div>

            <div>
              <div className="text-[11px] text-amber-300 font-black uppercase tracking-wider">
                {isOverBudget ? 'Over Budget' : 'Budget Remaining'}
              </div>
              <div className={`text-xl sm:text-2xl font-black ${isOverBudget ? 'text-rose-400' : 'text-emerald-400'}`}>
                {isOverBudget ? `+$${overAmount.toFixed(2)}` : `$${remainingBudget.toFixed(2)}`}
              </div>
              <div className="text-[10px] text-slate-400 font-medium">
                {totalCount} total items in list
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* OVER BUDGET ALERT & CYMBALMART VALUE PICKS RECOMMENDATION */}
      {isOverBudget && (
        <div className="bg-amber-500/10 border-2 border-amber-500/50 rounded-2xl p-5 text-amber-950 bg-amber-50 shadow-md">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className="p-2.5 bg-amber-500 text-slate-950 rounded-xl font-bold shrink-0">
                <AlertCircle className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-extrabold text-base text-amber-900">
                  Budget Alert: Current total is ${overAmount.toFixed(2)} over your ${eventData.budget} budget!
                </h3>
                <p className="text-xs text-amber-800 mt-0.5">
                  "I've got you covered!" Switch to <strong>CymbalMart Value Picks</strong> to instantly lower your total by up to <strong>${potentialSavings.toFixed(2)}</strong>!
                </p>
              </div>
            </div>

            <button
              onClick={() => onSwitchAllValuePicks(true)}
              className="px-5 py-2.5 rounded-xl bg-orange-600 hover:bg-orange-700 text-white font-black text-xs uppercase tracking-wider shadow-md transition-all flex items-center gap-2 whitespace-nowrap cursor-pointer"
            >
              <TrendingDown className="w-4 h-4" />
              Switch All to Value Picks
            </button>
          </div>
        </div>
      )}

      {/* VALUE PICKS SAVINGS BANNER */}
      {!isOverBudget && potentialSavings > 0 && (
        <div className="bg-teal-50 border border-teal-200 rounded-2xl p-4 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-2xs">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-teal-600 text-white rounded-xl">
              <Tag className="w-5 h-5" />
            </div>
            <div>
              <span className="font-extrabold text-sm text-teal-950">
                CymbalMart Store-Brand Savings Available:
              </span>
              <p className="text-xs text-teal-800 font-medium">
                Save an extra <strong>${potentialSavings.toFixed(2)}</strong> across your list by choosing CymbalMart Value Picks!
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => onSwitchAllValuePicks(true)}
              className="px-3.5 py-1.5 rounded-xl bg-teal-700 text-white text-xs font-black hover:bg-teal-800 transition-all cursor-pointer"
            >
              Use All Value Picks
            </button>
            <button
              onClick={() => onSwitchAllValuePicks(false)}
              className="px-3.5 py-1.5 rounded-xl bg-slate-200 text-slate-800 text-xs font-bold hover:bg-slate-300 transition-all cursor-pointer"
            >
              Reset to Brand Names
            </button>
          </div>
        </div>
      )}

      {/* DEPARTMENT TABS & ACTION BUTTON */}
      <div className="space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h2 className="text-lg font-black text-slate-900 flex items-center gap-2">
            <ShoppingBag className="w-5 h-5 text-orange-600" />
            <span>CymbalMart Departments</span>
            <span className="text-xs font-bold text-slate-500 bg-amber-100 px-2 py-0.5 rounded-full border border-amber-200">
              Live Auto-Recalculate Active
            </span>
          </h2>

          <button
            onClick={() => setShowAddModal(true)}
            className="px-4 py-2 rounded-xl bg-orange-500 hover:bg-orange-600 text-white text-xs font-black transition-all flex items-center gap-2 shadow-sm cursor-pointer self-start sm:self-auto"
          >
            <Plus className="w-4 h-4" />
            <span>Add Custom Item</span>
          </button>
        </div>

        {/* Filter Badges */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
          <button
            onClick={() => setSelectedDept('all')}
            className={`px-4 py-2 rounded-xl text-xs font-black transition-all whitespace-nowrap flex items-center gap-2 cursor-pointer ${
              selectedDept === 'all'
                ? 'bg-orange-500 text-white shadow-md'
                : 'bg-white text-slate-700 border border-amber-200 hover:bg-amber-50'
            }`}
          >
            <span>All Departments</span>
            <span className="px-2 py-0.5 rounded-full bg-slate-900/20 text-[10px]">
              {items.length}
            </span>
          </button>

          {DEPARTMENTS.map((dept) => {
            const count = items.filter((i) => i.departmentId === dept.id).length;
            const Icon = DEPT_ICON_MAP[dept.id];
            const isSelected = selectedDept === dept.id;

            return (
              <button
                key={dept.id}
                onClick={() => setSelectedDept(dept.id)}
                className={`px-4 py-2 rounded-xl text-xs font-black transition-all whitespace-nowrap flex items-center gap-2 cursor-pointer ${
                  isSelected
                    ? 'bg-orange-500 text-white shadow-md'
                    : 'bg-white text-slate-700 border border-amber-200 hover:bg-amber-50'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{dept.name}</span>
                <span className={`px-2 py-0.5 rounded-full text-[10px] ${isSelected ? 'bg-white/20' : 'bg-amber-100 text-slate-700'}`}>
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* DEPARTMENT LIST VIEW */}
      <div className="space-y-6">
        {DEPARTMENTS.filter((dept) => selectedDept === 'all' || selectedDept === dept.id).map((dept) => {
          const deptItems = items.filter((i) => i.departmentId === dept.id);
          if (deptItems.length === 0 && selectedDept !== 'all') return null;

          const Icon = DEPT_ICON_MAP[dept.id];
          const deptSubtotal = deptItems.reduce((sum, item) => {
            const price = item.isValuePick ? item.valuePickPrice : item.brandPrice;
            return sum + price * item.quantity;
          }, 0);

          return (
            <div key={dept.id} className="bg-white rounded-3xl border border-amber-200/80 shadow-sm overflow-hidden">
              {/* Department Header */}
              <div className="bg-amber-50/60 p-4 px-6 border-b border-amber-200/80 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-xl bg-orange-500 text-white shadow-2xs">
                    <Icon className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-extrabold text-slate-900 text-base">{dept.name}</h3>
                    <p className="text-xs text-slate-500 font-medium">{dept.description}</p>
                  </div>
                </div>

                <div className="text-right">
                  <span className="text-[10px] text-slate-500 font-bold uppercase block tracking-wider">Dept Subtotal</span>
                  <span className="font-black text-slate-900 text-base">${deptSubtotal.toFixed(2)}</span>
                </div>
              </div>

              {/* Department Items List */}
              <div className="divide-y divide-amber-100/60">
                {deptItems.length === 0 ? (
                  <div className="p-6 text-center text-xs text-slate-500 font-medium">
                    No items in {dept.name}. Use the quick add bar below or click "Add Custom Item" above!
                  </div>
                ) : (
                  deptItems.map((item) => {
                    const activePrice = item.isValuePick ? item.valuePickPrice : item.brandPrice;
                    const itemTotal = activePrice * item.quantity;
                    const isEditingThis = editingItemId === item.id;

                    return (
                      <div
                        key={item.id}
                        className={`p-4 px-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 transition-colors ${
                          item.isCompleted ? 'bg-slate-50/80 opacity-75' : 'hover:bg-amber-50/30'
                        }`}
                      >
                        {/* Checkbox & Item Details / Edit Form */}
                        <div className="flex items-start gap-3 flex-1 w-full">
                          <button
                            onClick={() => onUpdateItem(item.id, { isCompleted: !item.isCompleted })}
                            className={`mt-0.5 w-6 h-6 rounded-lg border flex items-center justify-center transition-all cursor-pointer shrink-0 ${
                              item.isCompleted
                                ? 'bg-teal-600 border-teal-600 text-white'
                                : 'border-amber-300 hover:border-orange-500 bg-white'
                            }`}
                            title={item.isCompleted ? 'Mark incomplete' : 'Mark complete'}
                          >
                            {item.isCompleted && <Check className="w-4 h-4 stroke-[3]" />}
                          </button>

                          <div className="space-y-1.5 flex-1">
                            {isEditingThis ? (
                              /* Inline Edit Controls */
                              <div className="flex flex-wrap items-center gap-2 bg-amber-50 p-2.5 rounded-xl border border-amber-300">
                                <input
                                  type="text"
                                  value={editName}
                                  onChange={(e) => setEditName(e.target.value)}
                                  placeholder="Item name"
                                  className="px-2.5 py-1 text-xs font-bold border border-amber-300 rounded-lg bg-white flex-1 focus:ring-2 focus:ring-orange-500"
                                />
                                <div className="flex items-center gap-1">
                                  <span className="text-xs font-bold text-slate-600">$</span>
                                  <input
                                    type="number"
                                    step="0.01"
                                    min="0"
                                    value={editPrice}
                                    onChange={(e) => setEditPrice(e.target.value)}
                                    className="w-20 px-2 py-1 text-xs font-bold border border-amber-300 rounded-lg bg-white focus:ring-2 focus:ring-orange-500"
                                  />
                                </div>
                                <button
                                  onClick={() => handleSaveEditing(item)}
                                  className="px-3 py-1 bg-teal-600 hover:bg-teal-700 text-white rounded-lg text-xs font-bold flex items-center gap-1 cursor-pointer"
                                >
                                  <Save className="w-3.5 h-3.5" />
                                  <span>Save</span>
                                </button>
                                <button
                                  onClick={() => setEditingItemId(null)}
                                  className="px-2.5 py-1 bg-slate-200 text-slate-700 hover:bg-slate-300 rounded-lg text-xs font-bold cursor-pointer"
                                >
                                  Cancel
                                </button>
                              </div>
                            ) : (
                              /* Normal Item View */
                              <div>
                                <div className="flex flex-wrap items-center gap-2">
                                  <span className={`font-extrabold text-sm ${item.isCompleted ? 'line-through text-slate-400' : 'text-slate-900'}`}>
                                    {item.isValuePick ? item.valuePickName : item.name}
                                  </span>

                                  {/* Value Pick Badge Toggle */}
                                  <button
                                    onClick={() => onUpdateItem(item.id, { isValuePick: !item.isValuePick })}
                                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full border transition-all flex items-center gap-1 cursor-pointer ${
                                      item.isValuePick
                                        ? 'bg-amber-100 text-amber-950 border-amber-300 shadow-2xs'
                                        : 'bg-slate-100 text-slate-600 border-slate-200 hover:bg-amber-50'
                                    }`}
                                    title="Toggle between Brand Name and CymbalMart Value Pick"
                                  >
                                    <Tag className="w-3 h-3 text-orange-600" />
                                    {item.isValuePick ? 'CymbalMart Value Pick' : 'Brand Name'}
                                    <span className="text-[9px] opacity-80 font-normal">
                                      (${item.valuePickPrice.toFixed(2)} vs ${item.brandPrice.toFixed(2)})
                                    </span>
                                  </button>

                                  {/* Edit Item Button */}
                                  <button
                                    onClick={() => handleStartEditing(item)}
                                    className="p-1 text-slate-400 hover:text-orange-600 transition-colors cursor-pointer"
                                    title="Edit name or price"
                                  >
                                    <Edit2 className="w-3.5 h-3.5" />
                                  </button>
                                </div>

                                {/* Math Explanation Tooltip */}
                                {item.mathExplanation && (
                                  <div className="text-xs text-slate-500 font-medium flex items-center gap-1 mt-0.5">
                                    <Info className="w-3.5 h-3.5 text-teal-600 shrink-0" />
                                    <span>{item.mathExplanation}</span>
                                  </div>
                                )}
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Quantity Controls & Subtotal */}
                        <div className="flex items-center gap-5 w-full md:w-auto justify-between md:justify-end border-t md:border-t-0 pt-3 md:pt-0 border-amber-100">
                          {/* Interactive Direct Quantity Input */}
                          <div className="flex items-center gap-1.5 bg-amber-50/80 rounded-2xl p-1 border border-amber-200">
                            <button
                              onClick={() => onUpdateItem(item.id, { quantity: Math.max(1, item.quantity - 1) })}
                              className="w-7 h-7 rounded-xl bg-white text-slate-800 font-black hover:bg-orange-100 flex items-center justify-center text-xs shadow-2xs cursor-pointer"
                              title="Decrease quantity"
                            >
                              -
                            </button>

                            <div className="flex items-center px-1">
                              <input
                                type="number"
                                min="1"
                                max="999"
                                value={item.quantity}
                                onChange={(e) => {
                                  const val = parseInt(e.target.value);
                                  onUpdateItem(item.id, { quantity: isNaN(val) || val < 1 ? 1 : val });
                                }}
                                className="w-12 text-center font-black text-xs text-slate-900 bg-transparent focus:outline-none focus:ring-1 focus:ring-orange-500 rounded"
                              />
                              <span className="text-[11px] font-bold text-slate-600 pr-1">{item.unit}</span>
                            </div>

                            <button
                              onClick={() => onUpdateItem(item.id, { quantity: item.quantity + 1 })}
                              className="w-7 h-7 rounded-xl bg-white text-slate-800 font-black hover:bg-orange-100 flex items-center justify-center text-xs shadow-2xs cursor-pointer"
                              title="Increase quantity"
                            >
                              +
                            </button>
                          </div>

                          {/* Item Subtotal (Auto-calculates) */}
                          <div className="text-right min-w-[85px]">
                            <div className="font-black text-sm text-slate-900">${itemTotal.toFixed(2)}</div>
                            <div className="text-[10px] font-semibold text-slate-500">
                              ${activePrice.toFixed(2)} / {item.unit}
                            </div>
                          </div>

                          {/* Delete Item Button */}
                          <button
                            onClick={() => onDeleteItem(item.id)}
                            className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-all cursor-pointer"
                            title="Remove item"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>

              {/* Quick Add Row Inside Department */}
              <div className="bg-amber-50/40 p-3 px-6 border-t border-amber-200/60">
                {quickAddDept === dept.id ? (
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      placeholder={`New item for ${dept.name}...`}
                      value={quickAddName}
                      onChange={(e) => setQuickAddName(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && handleQuickAdd(dept.id)}
                      className="flex-1 px-3 py-1.5 text-xs font-bold border border-amber-300 rounded-xl bg-white focus:ring-2 focus:ring-orange-500"
                      autoFocus
                    />
                    <div className="flex items-center gap-1">
                      <span className="text-xs font-bold text-slate-600">$</span>
                      <input
                        type="number"
                        step="0.01"
                        value={quickAddPrice}
                        onChange={(e) => setQuickAddPrice(e.target.value)}
                        className="w-20 px-2 py-1.5 text-xs font-bold border border-amber-300 rounded-xl bg-white focus:ring-2 focus:ring-orange-500"
                      />
                    </div>
                    <button
                      onClick={() => handleQuickAdd(dept.id)}
                      className="px-3 py-1.5 bg-orange-500 hover:bg-orange-600 text-white rounded-xl text-xs font-black cursor-pointer"
                    >
                      Add
                    </button>
                    <button
                      onClick={() => setQuickAddDept(null)}
                      className="px-2.5 py-1.5 bg-slate-200 text-slate-700 hover:bg-slate-300 rounded-xl text-xs font-bold cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => {
                      setQuickAddDept(dept.id);
                      setQuickAddName('');
                    }}
                    className="text-xs font-black text-orange-600 hover:text-orange-700 flex items-center gap-1.5 transition-all cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Quick add item to {dept.name}...</span>
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* ADD CUSTOM ITEM MODAL */}
      {showAddModal && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-md w-full space-y-6 shadow-2xl border border-amber-300">
            <div className="flex items-center justify-between border-b border-amber-200 pb-4">
              <h3 className="font-extrabold text-slate-900 text-lg flex items-center gap-2">
                <Plus className="w-5 h-5 text-orange-600" />
                Add Custom CymbalMart Item
              </h3>
              <button
                onClick={() => setShowAddModal(false)}
                className="text-slate-400 hover:text-slate-600 font-bold text-sm cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateCustomItem} className="space-y-4">
              <div>
                <label className="block text-xs font-black text-slate-700 uppercase mb-1">
                  Department
                </label>
                <select
                  value={newItemDept}
                  onChange={(e) => setNewItemDept(e.target.value as DepartmentId)}
                  className="w-full px-3 py-2 border border-amber-300 rounded-xl text-xs font-bold text-slate-900 bg-amber-50/20"
                >
                  {DEPARTMENTS.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-black text-slate-700 uppercase mb-1">
                  Item Name
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Organic Lime Sparkling Water"
                  value={newItemName}
                  onChange={(e) => setNewItemName(e.target.value)}
                  className="w-full px-3 py-2 border border-amber-300 rounded-xl text-xs font-bold text-slate-900 bg-amber-50/20"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-black text-slate-700 uppercase mb-1">
                    Price ($)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0.10"
                    value={newItemPrice}
                    onChange={(e) => setNewItemPrice(e.target.value)}
                    className="w-full px-3 py-2 border border-amber-300 rounded-xl text-xs font-bold text-slate-900 bg-amber-50/20"
                  />
                </div>

                <div>
                  <label className="block text-xs font-black text-slate-700 uppercase mb-1">
                    Unit
                  </label>
                  <input
                    type="text"
                    placeholder="pack / bag / tray"
                    value={newItemUnit}
                    onChange={(e) => setNewItemUnit(e.target.value)}
                    className="w-full px-3 py-2 border border-amber-300 rounded-xl text-xs font-bold text-slate-900 bg-amber-50/20"
                  />
                </div>
              </div>

              <div className="pt-2 flex gap-3">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="w-1/2 py-2.5 rounded-xl border border-slate-300 text-slate-700 text-xs font-bold hover:bg-slate-100 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="w-1/2 py-2.5 rounded-xl bg-orange-500 hover:bg-orange-600 text-white text-xs font-black shadow-sm cursor-pointer"
                >
                  Add Item
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
