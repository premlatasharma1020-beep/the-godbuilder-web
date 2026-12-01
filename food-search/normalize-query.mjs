export function normalizeFoodSearchQuery(value) {
  let query = String(value ?? "")
    .trim()
    .replace(/\s+/g, " ")
    .slice(0, 80)
    .toLowerCase();

  // USDA uses the shorter US spelling and indexes omelettes under egg dishes.
  query = query.replace(/\b(?:omelette|omlette)\b/g, "omelet");
  if (/\bomelet\b/.test(query) && !/\beggs?\b/.test(query)) {
    query = `egg ${query}`;
  }

  // Normalize common Indian spellings to terms present in FoodData Central.
  query = query
    .replace(/\bmilld\b/g, "milled")
    .replace(/\bmilled\s+(?=(?:aata|atta)\s+roti\b)/g, "")
    .replace(/\baata\b/g, "atta")
    .replace(/\bchapatti\b/g, "chapati");

  return query.slice(0, 80);
}
