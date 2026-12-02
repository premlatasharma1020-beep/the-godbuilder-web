const CATALOG_VERSION = 'FNDDS 2021-2023 / USDA 2024-10';
const CATALOG_URL = new URL('./fndds-v2024-10.json.gz.b64', import.meta.url);
const DB_NAME = 'the-godbuilder-food-catalog';
const STORE_NAME = 'catalogs';
const CATALOG_KEY = 'fndds-v2024-10';

function openCatalogDb() {
  return new Promise((resolve, reject) => {
    if (!globalThis.indexedDB) return resolve(null);
    const request = indexedDB.open(DB_NAME, 1);
    request.onupgradeneeded = () => request.result.createObjectStore(STORE_NAME);
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error || new Error('Food catalog cache could not be opened.'));
  });
}

async function getCachedCatalog() {
  const db = await openCatalogDb();
  if (!db) return null;
  return new Promise((resolve, reject) => {
    const request = db.transaction(STORE_NAME, 'readonly').objectStore(STORE_NAME).get(CATALOG_KEY);
    request.onsuccess = () => resolve(request.result || null);
    request.onerror = () => reject(request.error || new Error('Food catalog cache could not be read.'));
  }).finally(() => db.close());
}

async function saveCachedCatalog(value) {
  const db = await openCatalogDb();
  if (!db) return;
  await new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE_NAME, 'readwrite');
    transaction.objectStore(STORE_NAME).put(value, CATALOG_KEY);
    transaction.oncomplete = resolve;
    transaction.onerror = () => reject(transaction.error || new Error('Food catalog could not be saved.'));
  }).finally(() => db.close());
}

function validateCatalog(value) {
  if (!value || value.version !== CATALOG_VERSION || !Array.isArray(value.foods) || value.foods.length < 5000) {
    throw new Error('Downloaded food catalog failed its integrity check.');
  }
  return value;
}

export async function getDownloadedFoodCatalog() {
  try {
    const cached = await getCachedCatalog();
    return cached ? validateCatalog(cached) : null;
  } catch {
    return null;
  }
}

export async function downloadFoodCatalog(onProgress = () => {}) {
  const response = await fetch(CATALOG_URL, { cache: 'no-cache', credentials: 'omit', referrerPolicy: 'no-referrer' });
  if (!response.ok) throw new Error(`Food catalog download failed (HTTP ${response.status}).`);
  const encoded = await response.text();
  if (encoded.length < 100_000 || encoded.length > 300_000 || !/^[A-Za-z0-9+/=\s]+$/.test(encoded)) throw new Error('Downloaded food catalog has an unexpected format or size.');
  const binary = atob(encoded);
  const compressed = Uint8Array.from(binary, character => character.charCodeAt(0));
  onProgress(compressed.byteLength);
  if (compressed.byteLength < 100_000 || compressed.byteLength > 5_000_000) throw new Error('Downloaded food catalog has an unexpected size.');
  if (!('DecompressionStream' in globalThis)) throw new Error('This browser cannot unpack the food catalog. Update the browser and try again.');
  const stream = new Blob([compressed]).stream().pipeThrough(new DecompressionStream('gzip'));
  const catalog = validateCatalog(JSON.parse(await new Response(stream).text()));
  await saveCachedCatalog(catalog);
  return { version: catalog.version, count: catalog.foods.length, bytes: compressed.byteLength };
}

export async function searchDownloadedFoodCatalog(query, limit = 12) {
  const catalog = await getDownloadedFoodCatalog();
  if (!catalog) return [];
  return searchFoodCatalogItems(catalog.foods, query, limit);
}

export function searchFoodCatalogItems(foods, query, limit = 12) {
  const normalized = String(query || '').trim().replace(/\s+/g, ' ').toLowerCase()
    .replace(/\b(?:omelette|omlette)\b/g, 'omelet')
    .replace(/\baata\b/g, 'atta').replace(/\bchapatti\b/g, 'chapati')
    .replace(/\bmilld\b/g, 'milled');
  const terms = normalized.split(/[^a-z0-9]+/).filter(term => term.length > 1 && term !== 'plain');
  if (!terms.length) return [];
  return foods.map(food => {
    const tokens = new Set(String(food.name || '').toLowerCase().split(/[^a-z0-9]+/));
    const matches = terms.filter(term => tokens.has(term)).length;
    if (!matches) return null;
    const exact = String(food.name || '').toLowerCase().includes(normalized);
    return { score: (exact ? 100 : 0) + (matches === terms.length ? 40 : matches * 10), food: {
      ...food,
      source: 'USDA FoodData Central · FNDDS 2021–2023',
      dataType: 'Survey food estimate',
      portions: food.portions?.length ? food.portions : [{ label: '100 g', grams: 100 }],
    } };
  }).filter(Boolean).sort((a, b) => b.score - a.score || a.food.name.localeCompare(b.food.name)).slice(0, Math.min(20, Math.max(1, limit))).map(item => item.food);
}

export async function downloadedFoodCatalogInfo() {
  const catalog = await getDownloadedFoodCatalog();
  return catalog ? { version: catalog.version, count: catalog.foods.length } : null;
}
