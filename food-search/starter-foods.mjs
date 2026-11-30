import { normalizeFoodSearchQuery } from "./normalize-query.mjs";

// Small, offline-capable generic starter catalog. Values are approximate
// recipe estimates per 100 g; household portions are convenient defaults.
// Recipes (especially oil/ghee) can materially change the actual macros.
const STARTER_FOODS = [
  {
    id: "starter:whole-wheat-roti",
    name: "Whole-wheat roti (plain, no added oil)",
    dataType: "Generic recipe estimate",
    source: "The GodBuilder starter foods · estimate",
    caloriesPer100g: 250,
    proteinPer100g: 8.5,
    carbsPer100g: 48,
    fatPer100g: 3,
    portions: [
      { label: "1 medium roti", grams: 40 },
      { label: "1 small roti", grams: 30 },
      { label: "100 g", grams: 100 },
    ],
    terms: "atta aata wheat chapati chapatti roti flatbread",
  },
  {
    id: "starter:egg-omelette-2-egg",
    name: "Plain egg omelette (2 eggs, no added oil)",
    dataType: "Generic recipe estimate",
    source: "The GodBuilder starter foods · estimate",
    caloriesPer100g: 143,
    proteinPer100g: 12.6,
    carbsPer100g: 0.7,
    fatPer100g: 9.5,
    portions: [
      { label: "2 eggs", grams: 100 },
      { label: "1 egg", grams: 50 },
    ],
    terms: "egg eggs omelette omelet omlette anda",
  },
  {
    id: "starter:whole-egg",
    name: "Whole egg (plain)",
    dataType: "Generic food estimate",
    source: "The GodBuilder starter foods · estimate",
    caloriesPer100g: 143,
    proteinPer100g: 12.6,
    carbsPer100g: 0.7,
    fatPer100g: 9.5,
    portions: [
      { label: "1 large egg", grams: 50 },
      { label: "2 large eggs", grams: 100 },
      { label: "100 g", grams: 100 },
    ],
    terms: "egg eggs anda",
  },
  {
    id: "starter:cooked-white-rice",
    name: "White rice (cooked, plain)",
    dataType: "Generic food estimate",
    source: "The GodBuilder starter foods · estimate",
    caloriesPer100g: 130,
    proteinPer100g: 2.7,
    carbsPer100g: 28.2,
    fatPer100g: 0.3,
    portions: [
      { label: "1 cup cooked", grams: 158 },
      { label: "1 bowl (150 g)", grams: 150 },
      { label: "100 g", grams: 100 },
    ],
    terms: "rice cooked chawal boiled",
  },
  {
    id: "starter:banana",
    name: "Banana (raw)",
    dataType: "Generic food estimate",
    source: "The GodBuilder starter foods · estimate",
    caloriesPer100g: 89,
    proteinPer100g: 1.1,
    carbsPer100g: 22.8,
    fatPer100g: 0.3,
    portions: [
      { label: "1 medium banana", grams: 118 },
      { label: "1 small banana", grams: 101 },
      { label: "100 g", grams: 100 },
    ],
    terms: "banana kela",
  },
];

function normalizedTerms(value) {
  return normalizeFoodSearchQuery(value)
    .replace(/\bomlette\b/g, "omelet")
    .split(/[^a-z0-9]+/)
    .filter((term) => term.length > 1 && !["plain", "generic", "food"].includes(term));
}

export function searchStarterFoods(query, limit = 8) {
  const normalized = normalizeFoodSearchQuery(query).replace(/\bomlette\b/g, "omelet");
  const terms = normalizedTerms(query);
  if (terms.length === 0) return [];

  return STARTER_FOODS
    .map((food) => {
      const searchable = `${food.name} ${food.terms}`.toLowerCase().replace(/\bomlette\b/g, "omelet");
      const indexedTerms = new Set(searchable.split(/[^a-z0-9]+/));
      const fullMatch = searchable.includes(normalized);
      const matched = terms.filter((term) => indexedTerms.has(term)).length;
      const hasCoreMatch = terms.some((term) =>
        ["roti", "chapati", "chapatti", "atta", "wheat", "omelet", "egg", "rice", "banana", "kela", "chawal"].includes(term) && indexedTerms.has(term)
      );
      return { food, score: (fullMatch ? 100 : 0) + (matched === terms.length ? 40 : matched * 10) + (hasCoreMatch ? 5 : 0), matched };
    })
    .filter((item) => item.matched > 0)
    .sort((a, b) => b.score - a.score || a.food.name.localeCompare(b.food.name))
    .slice(0, Math.max(0, Math.min(20, limit)))
    .map(({ food }) => ({
      id: food.id,
      name: food.name,
      dataType: food.dataType,
      source: food.source,
      caloriesPer100g: food.caloriesPer100g,
      proteinPer100g: food.proteinPer100g,
      carbsPer100g: food.carbsPer100g,
      fatPer100g: food.fatPer100g,
      portions: food.portions,
    }));
}

