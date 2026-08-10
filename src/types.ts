export type DepartmentId = 
  | 'produce' 
  | 'meat_seafood' 
  | 'snacks_beverages' 
  | 'bakery_deli' 
  | 'party_supplies' 
  | 'essential_extras';

export interface DepartmentInfo {
  id: DepartmentId;
  name: string;
  icon: string;
  description: string;
  color: string;
}

export interface ShoppingItem {
  id: string;
  departmentId: DepartmentId;
  name: string;
  valuePickName: string;
  brandPrice: number;
  valuePickPrice: number;
  quantity: number;
  unit: string;
  isCompleted: boolean;
  isValuePick: boolean;
  mathExplanation?: string;
  isCustom?: boolean;
}

export interface EventData {
  eventType: string;
  guestCount: number;
  budget: number;
  theme: string;
  durationHours: number;
  dietaryRestrictions: string[];
  notes: string;
  eventDate?: string;
}

export interface CateringMetrics {
  drinksTotal: number; // e.g. number of drinks
  meatLbs: number; // lbs of protein
  produceLbs: number; // lbs of produce
  snackBags: number; // bags of chips/snacks
  bakeryItems: number; // pieces/servings
  platesCount: number; // plates
  cupsCount: number; // cups
  napkinsCount: number; // napkins
  iceBags: number; // bags of ice
  trashBags: number; // trash bags
}

export interface PartyPlanResult {
  cateringMetrics: CateringMetrics;
  shoppingList: ShoppingItem[];
  aiSuggestions?: {
    themeTips: string[];
    menuHighlights: string[];
    prepTimeline: string[];
  };
  totalBrandCost: number;
  totalValuePickCost: number;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  timestamp: string;
}

export interface PartyPreset {
  id: string;
  title: string;
  eventType: string;
  guestCount: number;
  budget: number;
  theme: string;
  description: string;
  icon: string;
}
