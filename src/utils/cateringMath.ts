import { CateringMetrics, EventData, ShoppingItem } from '../types';

/**
 * Calculates standard catering quantities based on guest count and event parameters.
 */
export function calculateCateringMetrics(eventData: EventData): CateringMetrics {
  const count = Math.max(1, eventData.guestCount);
  const hoursMultiplier = Math.max(1, (eventData.durationHours || 3) / 3);

  // Standard catering formulas
  const drinksTotal = Math.ceil(count * 2.5 * hoursMultiplier);
  const meatLbs = Math.round((count * 0.5) * 10) / 10; // 0.5 lb meat/guest
  const produceLbs = Math.round((count * 0.25) * 10) / 10; // 0.25 lb produce/guest
  const snackBags = Math.ceil(count / 4); // 1 bag per 4 guests
  const bakeryItems = Math.ceil(count * 1.25); // 1.25 buns/servings per guest
  const platesCount = Math.ceil(count * 1.5);
  const cupsCount = Math.ceil(count * 2.0);
  const napkinsCount = Math.ceil(count * 3.0);
  const iceBags = Math.ceil(count / 4); // 1 bag per 4 guests
  const trashBags = Math.ceil(count / 25);

  return {
    drinksTotal,
    meatLbs,
    produceLbs,
    snackBags,
    bakeryItems,
    platesCount,
    cupsCount,
    napkinsCount,
    iceBags,
    trashBags,
  };
}

/**
 * Generates an initial categorized CymbalMart shopping list based on catering math & event theme.
 */
export function generateBaseShoppingList(eventData: EventData): ShoppingItem[] {
  const metrics = calculateCateringMetrics(eventData);
  const theme = eventData.theme ? eventData.theme.toLowerCase() : '';
  const eventType = eventData.eventType ? eventData.eventType.toLowerCase() : '';

  const items: ShoppingItem[] = [];

  // Helper generator
  const addItem = (
    id: string,
    departmentId: ShoppingItem['departmentId'],
    name: string,
    valuePickName: string,
    brandPrice: number,
    valuePickPrice: number,
    quantity: number,
    unit: string,
    mathExplanation: string
  ) => {
    items.push({
      id,
      departmentId,
      name,
      valuePickName,
      brandPrice,
      valuePickPrice,
      quantity,
      unit,
      isCompleted: false,
      isValuePick: false,
      mathExplanation,
    });
  };

  // 1. Fresh Produce
  const vegTrays = Math.ceil(eventData.guestCount / 8);
  addItem(
    'prod_1',
    'produce',
    `Fresh ${theme.includes('fiesta') ? 'Guacamole & Salsa' : 'Garden Veggie & Dip'} Platter`,
    `CymbalMart Essentials Fresh Party Veggie Tray (${vegTrays}ct)`,
    12.99,
    7.99,
    vegTrays,
    'tray',
    `Serves ~8 guests per tray (${eventData.guestCount} guests = ${vegTrays} trays)`
  );

  const fruitPacks = Math.ceil(eventData.guestCount / 10);
  addItem(
    'prod_2',
    'produce',
    'Fresh Watermelon & Berry Fruit Bucket',
    'CymbalMart Fresh Cut Mixed Fruit Bucket',
    9.99,
    6.49,
    fruitPacks,
    'bucket',
    `Calculated at ~0.25 lbs fruit per guest (${metrics.produceLbs} lbs total)`
  );

  if (theme.includes('bbq') || eventType.includes('barbecue') || theme.includes('grill')) {
    addItem(
      'prod_3',
      'produce',
      'Crisp Lettuce, Sliced Tomatoes & Onions Burger Kit',
      'CymbalMart Essentials Burger Toppings Salad Kit',
      5.99,
      3.99,
      Math.ceil(eventData.guestCount / 12),
      'pack',
      'Garnish for burgers and sliders'
    );
  }

  // 2. Meat & Seafood
  const meatPacksNeeded = Math.ceil(metrics.meatLbs / 3); // 3lb packs
  if (theme.includes('fiesta') || theme.includes('taco')) {
    addItem(
      'meat_1',
      'meat_seafood',
      'Seasoned Taco Meat & Grilled Chicken Strips (3 lbs)',
      'CymbalMart Essentials Seasoned Fiesta Meats (3 lbs)',
      17.99,
      12.99,
      meatPacksNeeded,
      'pack',
      `Calculated at 0.5 lb meat/guest (${metrics.meatLbs} lbs needed)`
    );
  } else {
    addItem(
      'meat_1',
      'meat_seafood',
      'USDA Choice Ground Beef 80/20 (3 lbs)',
      'CymbalMart Essentials Ground Beef Value Pack (3 lbs)',
      16.99,
      12.49,
      meatPacksNeeded,
      'pack',
      `Calculated at 0.5 lb meat/guest (${metrics.meatLbs} lbs total)`
    );

    const dogPacks = Math.ceil((eventData.guestCount * 1.2) / 12);
    addItem(
      'meat_2',
      'meat_seafood',
      'Grill-Master All-Beef Franks (12 count)',
      'CymbalMart Select Hot Dogs (12ct)',
      6.99,
      4.49,
      dogPacks,
      'pack',
      `1.2 franks/guest (${dogPacks * 12} total franks)`
    );
  }

  // 3. Snacks & Beverages
  const sodaPacks = Math.ceil(metrics.drinksTotal / 12);
  addItem(
    'snack_1',
    'snacks_beverages',
    'CymbalMart Refreshing Soda Variety 12-Packs',
    'CymbalMart Spark Soda 12-Pack Assortment',
    7.99,
    4.99,
    sodaPacks,
    'pack',
    `Calculated at 2.5 drinks/guest (${metrics.drinksTotal} drinks total)`
  );

  addItem(
    'snack_2',
    'snacks_beverages',
    'Party Size Tortilla & Potato Chips Combo',
    'CymbalMart Essentials Party Size Chips (18oz)',
    5.49,
    3.29,
    metrics.snackBags,
    'bag',
    `1 large bag per 4 guests (${metrics.snackBags} bags needed)`
  );

  const juiceJugs = Math.ceil(eventData.guestCount / 8);
  addItem(
    'snack_3',
    'snacks_beverages',
    'Fresh Sunshine Lemonade & Iced Tea (1 Gallon)',
    'CymbalMart Essentials Refreshing Lemonade (1 Gal)',
    4.99,
    2.99,
    juiceJugs,
    'jug',
    'Hydration & non-soda options'
  );

  // 4. Bakery & Deli
  const bunPacks = Math.ceil(metrics.bakeryItems / 12);
  addItem(
    'bakery_1',
    'bakery_deli',
    'Bakery Fresh Hamburger & Hot Dog Buns (12 ct)',
    'CymbalMart Essentials Enriched Buns (12 ct)',
    4.49,
    2.49,
    bunPacks,
    'pack',
    `1.25 buns per guest (${metrics.bakeryItems} buns total)`
  );

  const cakeServings = Math.ceil(eventData.guestCount / 12);
  addItem(
    'bakery_2',
    'bakery_deli',
    'CymbalMart Bakery Celebration Cupcake Platter (12ct)',
    'CymbalMart Value Bakery Cupcakes (12ct)',
    14.99,
    9.99,
    cakeServings,
    'platter',
    `1 dessert serving per guest (${eventData.guestCount} guests)`
  );

  // 5. Party Supplies & Decor
  const platePacks = Math.ceil(metrics.platesCount / 30);
  addItem(
    'supplies_1',
    'party_supplies',
    `Heavy-Duty ${eventData.theme || 'Party'} Theme Plates (30 ct)`,
    'CymbalMart Essentials White Paper Plates (30 ct)',
    6.99,
    3.49,
    platePacks,
    'pack',
    `1.5 plates/guest = ${metrics.platesCount} plates needed`
  );

  const cupPacks = Math.ceil(metrics.cupsCount / 30);
  addItem(
    'supplies_2',
    'party_supplies',
    '16oz Cold Beverage Party Cups (30 ct)',
    'CymbalMart Essentials Red Party Cups (30 ct)',
    5.99,
    3.29,
    cupPacks,
    'pack',
    `2 cups/guest = ${metrics.cupsCount} cups needed`
  );

  addItem(
    'supplies_3',
    'party_supplies',
    `Festive ${eventData.theme || 'Celebration'} Banner & Tablecloth Kit`,
    'CymbalMart Party Basic Tablecloth & Streamers',
    11.99,
    6.99,
    1,
    'kit',
    `Decor matched to ${eventData.theme || 'Party'} theme`
  );

  // 6. The "Essential Extras"
  addItem(
    'extras_1',
    'essential_extras',
    'CymbalMart Pure Crystal Party Ice Bag (7 lbs)',
    'CymbalMart Essentials Pure Ice Bag (7 lbs)',
    3.49,
    2.19,
    metrics.iceBags,
    'bag',
    `1 bag per 4-5 guests (${metrics.iceBags} bags for drinks & coolers)`
  );

  addItem(
    'extras_2',
    'essential_extras',
    '3-Ply Soft Party Napkins (100 ct)',
    'CymbalMart Essentials Napkins 100-Pack',
    4.49,
    2.49,
    Math.ceil(metrics.napkinsCount / 100),
    'pack',
    `3 napkins/guest = ${metrics.napkinsCount} napkins`
  );

  addItem(
    'extras_3',
    'essential_extras',
    'Heavy-Duty Drawstring Trash Bags (20 ct)',
    'CymbalMart Essentials Heavy Trash Bags 20-Pack',
    8.99,
    5.49,
    1,
    'box',
    'Post-party cleanup essential'
  );

  return items;
}
