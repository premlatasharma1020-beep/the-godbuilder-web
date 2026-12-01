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
  {
    id: "starter:oats-dry", name: "Rolled oats (dry)", dataType: "Generic food estimate", source: "The GodBuilder starter foods · estimate",
    caloriesPer100g: 389, proteinPer100g: 16.9, carbsPer100g: 66.3, fatPer100g: 6.9,
    portions: [{ label: "1/2 cup", grams: 40 }, { label: "1 cup", grams: 80 }, { label: "100 g", grams: 100 }], terms: "oats oatmeal porridge daliya",
  },
  {
    id: "starter:whole-milk", name: "Whole milk", dataType: "Generic food estimate", source: "The GodBuilder starter foods · estimate",
    caloriesPer100g: 61, proteinPer100g: 3.2, carbsPer100g: 4.8, fatPer100g: 3.3,
    portions: [{ label: "1 cup", grams: 244 }, { label: "1 glass", grams: 200 }, { label: "100 ml", grams: 100 }], terms: "milk doodh whole full cream",
  },
  {
    id: "starter:plain-curd", name: "Plain whole-milk curd (dahi)", dataType: "Generic food estimate", source: "The GodBuilder starter foods · estimate",
    caloriesPer100g: 61, proteinPer100g: 3.5, carbsPer100g: 4.7, fatPer100g: 3.3,
    portions: [{ label: "1 small bowl", grams: 150 }, { label: "1 cup", grams: 245 }, { label: "100 g", grams: 100 }], terms: "curd dahi yogurt yoghurt plain",
  },
  {
    id: "starter:cooked-lentils", name: "Cooked lentils (plain dal, no tadka)", dataType: "Generic recipe estimate", source: "The GodBuilder starter foods · estimate",
    caloriesPer100g: 116, proteinPer100g: 9, carbsPer100g: 20.1, fatPer100g: 0.4,
    portions: [{ label: "1 bowl", grams: 180 }, { label: "1 cup", grams: 198 }, { label: "100 g", grams: 100 }], terms: "dal daal lentil lentils cooked boiled",
  },
  {
    id: "starter:paneer", name: "Paneer (full-fat, plain)", dataType: "Generic food estimate", source: "The GodBuilder starter foods · estimate",
    caloriesPer100g: 265, proteinPer100g: 18.3, carbsPer100g: 1.2, fatPer100g: 20.8,
    portions: [{ label: "1 piece (30 g)", grams: 30 }, { label: "100 g", grams: 100 }], terms: "paneer cottage cheese",
  },
  {
    id: "starter:chicken-breast-cooked", name: "Chicken breast (cooked, skinless)", dataType: "Generic food estimate", source: "The GodBuilder starter foods · estimate",
    caloriesPer100g: 165, proteinPer100g: 31, carbsPer100g: 0, fatPer100g: 3.6,
    portions: [{ label: "1 small breast", grams: 120 }, { label: "100 g", grams: 100 }], terms: "chicken breast murgh cooked grilled",
  },
  {
    id: "starter:tofu", name: "Firm tofu (plain)", dataType: "Generic food estimate", source: "The GodBuilder starter foods · estimate",
    caloriesPer100g: 144, proteinPer100g: 17.3, carbsPer100g: 2.8, fatPer100g: 8.7,
    portions: [{ label: "1/2 block", grams: 125 }, { label: "100 g", grams: 100 }], terms: "tofu bean curd soy",
  },
  {
    id: "starter:boiled-potato", name: "Potato (boiled, plain)", dataType: "Generic food estimate", source: "The GodBuilder starter foods · estimate",
    caloriesPer100g: 87, proteinPer100g: 1.9, carbsPer100g: 20.1, fatPer100g: 0.1,
    portions: [{ label: "1 medium potato", grams: 173 }, { label: "1 small potato", grams: 138 }, { label: "100 g", grams: 100 }], terms: "potato aloo boiled",
  },
  {
    id: "starter:almonds", name: "Almonds (raw)", dataType: "Generic food estimate", source: "The GodBuilder starter foods · estimate",
    caloriesPer100g: 579, proteinPer100g: 21.2, carbsPer100g: 21.6, fatPer100g: 49.9,
    portions: [{ label: "10 almonds", grams: 12 }, { label: "1 handful", grams: 28 }, { label: "100 g", grams: 100 }], terms: "almond almonds badam",
  },
  {
    id: "starter:peanut-butter", name: "Peanut butter (smooth)", dataType: "Generic food estimate", source: "The GodBuilder starter foods · estimate",
    caloriesPer100g: 588, proteinPer100g: 25.1, carbsPer100g: 20, fatPer100g: 50,
    portions: [{ label: "1 tablespoon", grams: 16 }, { label: "2 tablespoons", grams: 32 }, { label: "100 g", grams: 100 }], terms: "peanut butter groundnut",
  },
  {
    id: "starter:whole-wheat-bread", name: "Whole-wheat bread", dataType: "Generic food estimate", source: "The GodBuilder starter foods · estimate",
    caloriesPer100g: 247, proteinPer100g: 13, carbsPer100g: 41, fatPer100g: 4.2,
    portions: [{ label: "1 slice", grams: 28 }, { label: "2 slices", grams: 56 }, { label: "100 g", grams: 100 }], terms: "whole wheat bread atta toast",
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

