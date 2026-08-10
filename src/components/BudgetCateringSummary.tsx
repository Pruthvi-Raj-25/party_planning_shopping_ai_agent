import React from 'react';
import { Calculator, Utensils, CupSoda, Beef, Apple, Package, PartyPopper, CheckCircle2, Info } from 'lucide-react';
import { CateringMetrics, EventData, ShoppingItem } from '../types';
import { calculateCateringMetrics } from '../utils/cateringMath';
import { DEPARTMENTS } from '../data/cymbalmartCatalog';

interface BudgetCateringSummaryProps {
  eventData: EventData;
  items: ShoppingItem[];
}

export const BudgetCateringSummary: React.FC<BudgetCateringSummaryProps> = ({
  eventData,
  items,
}) => {
  const metrics: CateringMetrics = calculateCateringMetrics(eventData);

  // Department cost breakdown
  const deptCosts = DEPARTMENTS.map((dept) => {
    const deptItems = items.filter((i) => i.departmentId === dept.id);
    const total = deptItems.reduce((sum, item) => {
      const price = item.isValuePick ? item.valuePickPrice : item.brandPrice;
      return sum + price * item.quantity;
    }, 0);
    return {
      dept,
      total,
      itemCount: deptItems.length,
    };
  });

  const totalCost = deptCosts.reduce((sum, d) => sum + d.total, 0);

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-8">
      {/* Title */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-3">
        <div className="flex items-center gap-2 text-emerald-700 font-bold text-xs uppercase tracking-wider">
          <Calculator className="w-4 h-4" />
          Standard Catering Math & Formulas
        </div>
        <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
          How CymbalMart Party Pro Calculates Proportions
        </h2>
        <p className="text-slate-600 text-sm">
          Below is the exact catering math formula engine calibrated for <strong>{eventData.guestCount} guests</strong> over a <strong>{eventData.durationHours} hour</strong> celebration.
        </p>
      </div>

      {/* Catering Formula Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {/* Drinks */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-2xs space-y-3">
          <div className="flex items-center justify-between">
            <div className="p-2.5 rounded-xl bg-amber-100 text-amber-800 font-bold">
              <CupSoda className="w-5 h-5" />
            </div>
            <span className="text-xs font-bold text-amber-700 bg-amber-50 px-2.5 py-1 rounded-full border border-amber-200">
              Snacks & Beverages
            </span>
          </div>
          <div>
            <h3 className="font-extrabold text-slate-900 text-base">Beverages & Sodas</h3>
            <p className="text-xs text-slate-500">2.5 drinks / person × {eventData.durationHours / 3}x duration factor</p>
          </div>
          <div className="bg-slate-50 p-3 rounded-xl border border-slate-100 font-bold text-amber-900 text-lg">
            {metrics.drinksTotal} Total Drinks Needed
          </div>
        </div>

        {/* Meat & Protein */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-2xs space-y-3">
          <div className="flex items-center justify-between">
            <div className="p-2.5 rounded-xl bg-rose-100 text-rose-800 font-bold">
              <Beef className="w-5 h-5" />
            </div>
            <span className="text-xs font-bold text-rose-700 bg-rose-50 px-2.5 py-1 rounded-full border border-rose-200">
              Meat & Seafood
            </span>
          </div>
          <div>
            <h3 className="font-extrabold text-slate-900 text-base">Protein & Grill Meats</h3>
            <p className="text-xs text-slate-500">0.5 lb (8 oz) raw weight / person</p>
          </div>
          <div className="bg-slate-50 p-3 rounded-xl border border-slate-100 font-bold text-rose-900 text-lg">
            {metrics.meatLbs} lbs Total Protein
          </div>
        </div>

        {/* Produce & Salads */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-2xs space-y-3">
          <div className="flex items-center justify-between">
            <div className="p-2.5 rounded-xl bg-emerald-100 text-emerald-800 font-bold">
              <Apple className="w-5 h-5" />
            </div>
            <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200">
              Fresh Produce
            </span>
          </div>
          <div>
            <h3 className="font-extrabold text-slate-900 text-base">Salads & Fruit Trays</h3>
            <p className="text-xs text-slate-500">0.25 lb (4 oz) / person</p>
          </div>
          <div className="bg-slate-50 p-3 rounded-xl border border-slate-100 font-bold text-emerald-900 text-lg">
            {metrics.produceLbs} lbs Fresh Fruit & Veg
          </div>
        </div>

        {/* Bakery & Desserts */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-2xs space-y-3">
          <div className="flex items-center justify-between">
            <div className="p-2.5 rounded-xl bg-orange-100 text-orange-800 font-bold">
              <Utensils className="w-5 h-5" />
            </div>
            <span className="text-xs font-bold text-orange-700 bg-orange-50 px-2.5 py-1 rounded-full border border-orange-200">
              Bakery & Deli
            </span>
          </div>
          <div>
            <h3 className="font-extrabold text-slate-900 text-base">Buns, Rolls & Cake</h3>
            <p className="text-xs text-slate-500">1.25 servings / person</p>
          </div>
          <div className="bg-slate-50 p-3 rounded-xl border border-slate-100 font-bold text-orange-900 text-lg">
            {metrics.bakeryItems} Servings
          </div>
        </div>

        {/* Party Supplies */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-2xs space-y-3">
          <div className="flex items-center justify-between">
            <div className="p-2.5 rounded-xl bg-purple-100 text-purple-800 font-bold">
              <PartyPopper className="w-5 h-5" />
            </div>
            <span className="text-xs font-bold text-purple-700 bg-purple-50 px-2.5 py-1 rounded-full border border-purple-200">
              Party Supplies
            </span>
          </div>
          <div>
            <h3 className="font-extrabold text-slate-900 text-base">Plates, Cups & Cutlery</h3>
            <p className="text-xs text-slate-500">1.5 plates & 2 cups / person</p>
          </div>
          <div className="bg-slate-50 p-3 rounded-xl border border-slate-100 font-bold text-purple-900 text-lg">
            {metrics.platesCount} Plates, {metrics.cupsCount} Cups
          </div>
        </div>

        {/* Essential Extras */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-2xs space-y-3">
          <div className="flex items-center justify-between">
            <div className="p-2.5 rounded-xl bg-cyan-100 text-cyan-800 font-bold">
              <Package className="w-5 h-5" />
            </div>
            <span className="text-xs font-bold text-cyan-700 bg-cyan-50 px-2.5 py-1 rounded-full border border-cyan-200">
              The "Essential Extras"
            </span>
          </div>
          <div>
            <h3 className="font-extrabold text-slate-900 text-base">Ice Bags & Cleanup</h3>
            <p className="text-xs text-slate-500">1 bag of ice (7lb) per 4 guests</p>
          </div>
          <div className="bg-slate-50 p-3 rounded-xl border border-slate-100 font-bold text-cyan-900 text-lg">
            {metrics.iceBags} Ice Bags ({metrics.napkinsCount} Napkins)
          </div>
        </div>
      </div>

      {/* Department Budget Spend Distribution */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-6">
        <div className="flex items-center justify-between border-b pb-4">
          <div>
            <h3 className="font-extrabold text-slate-900 text-lg">Department Spend Breakdown</h3>
            <p className="text-xs text-slate-500">Current total list estimate: ${totalCost.toFixed(2)}</p>
          </div>
        </div>

        <div className="space-y-4">
          {deptCosts.map(({ dept, total, itemCount }) => {
            const pct = totalCost > 0 ? Math.round((total / totalCost) * 100) : 0;

            return (
              <div key={dept.id} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs font-bold text-slate-700">
                  <span>{dept.name} ({itemCount} items)</span>
                  <span>${total.toFixed(2)} ({pct}%)</span>
                </div>
                <div className="w-full bg-slate-100 rounded-full h-3 overflow-hidden">
                  <div
                    className="bg-emerald-600 h-full rounded-full transition-all duration-500"
                    style={{ width: `${pct}%` }}
                  ></div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
