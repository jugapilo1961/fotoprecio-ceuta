/**
 * Gestión de "Productos aparcados" y alertas de bajada de precio / oferta.
 * Compara siempre el precio actual frente al precio habitual y al objetivo.
 */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { compareOffers } = require('./scorer');
const { fetchLivePricesSerpApi } = require('./linkAnalyzer');

const DATA_DIR = path.join(__dirname, '..', 'data');
const WATCHLIST_PATH = path.join(DATA_DIR, 'watchlist.json');

function ensureStorage() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(WATCHLIST_PATH)) {
    fs.writeFileSync(WATCHLIST_PATH, '[]', 'utf8');
  }
}

function readWatchlist() {
  ensureStorage();
  try {
    const raw = fs.readFileSync(WATCHLIST_PATH, 'utf8');
    const arr = JSON.parse(raw);
    return Array.isArray(arr) ? arr : [];
  } catch {
    return [];
  }
}

function writeWatchlist(items) {
  ensureStorage();
  fs.writeFileSync(WATCHLIST_PATH, JSON.stringify(items, null, 2), 'utf8');
}

function evaluateStatus(currentEur, usualEur, targetEur) {
  const diffEur = Math.round((currentEur - usualEur) * 100) / 100;
  const diffPct = usualEur > 0 ? Math.round(((currentEur - usualEur) / usualEur) * 100) : 0;

  let status = 'habitual';
  let statusLabel = 'Precio habitual';

  if (targetEur && currentEur <= targetEur) {
    status = 'oferta_fuerte';
    statusLabel = '¡Objetivo alcanzado!';
  } else if (diffPct <= -12) {
    status = 'oferta_fuerte';
    statusLabel = `Oferta fuerte (${diffPct}%)`;
  } else if (diffPct <= -5) {
    status = 'oferta';
    statusLabel = `En oferta (${diffPct}%)`;
  } else if (diffPct >= 8) {
    status = 'caro';
    statusLabel = `Más caro (+${diffPct}%)`;
  }

  return { diffEur, diffPct, status, statusLabel };
}

function addWatchItem({
  productName,
  category = 'general',
  usualPriceEur,
  targetPriceEur = null,
  currentPriceEur = null,
  bestStoreName = 'Amazon.es',
  searchUrl = ''
}) {
  const safeName = String(productName || '').trim();
  if (!safeName) throw new Error('Nombre de producto requerido.');

  const usual = Math.max(1, Number(usualPriceEur) || 99);
  const current = Math.max(1, Number(currentPriceEur) || usual);
  const target = targetPriceEur ? Math.max(1, Number(targetPriceEur)) : Math.round(usual * 0.88);
  const evalData = evaluateStatus(current, usual, target);
  const now = new Date().toISOString();

  const item = {
    id: crypto.randomUUID(),
    productName: safeName,
    category,
    usualPriceEur: Math.round(usual * 100) / 100,
    targetPriceEur: Math.round(target * 100) / 100,
    currentPriceEur: Math.round(current * 100) / 100,
    bestStoreName: String(bestStoreName || 'Amazon.es').trim(),
    searchUrl: String(searchUrl || '').trim(),
    ...evalData,
    createdAt: now,
    lastCheckedAt: now,
    lastSource: 'manual',
    history: [
      {
        date: now,
        priceEur: Math.round(current * 100) / 100,
        storeName: String(bestStoreName || 'Amazon.es').trim(),
        note: 'Precio inicial al aparcar'
      }
    ]
  };

  const items = readWatchlist();
  items.unshift(item);
  writeWatchlist(items);
  return item;
}

function removeWatchItem(id) {
  const items = readWatchlist();
  const next = items.filter((x) => x.id !== id);
  writeWatchlist(next);
  return next.length !== items.length;
}

function recordManualPrice(id, { priceEur, storeName, note = 'Precio visto manualmente' }) {
  const items = readWatchlist();
  const idx = items.findIndex((x) => x.id === id);
  if (idx === -1) return null;

  const item = items[idx];
  const price = Math.max(1, Math.round(Number(priceEur) * 100) / 100);
  const store = String(storeName || item.bestStoreName || 'Tienda').trim();
  const now = new Date().toISOString();
  const evalData = evaluateStatus(price, item.usualPriceEur, item.targetPriceEur);

  item.currentPriceEur = price;
  item.bestStoreName = store;
  item.lastCheckedAt = now;
  item.lastSource = 'manual';
  Object.assign(item, evalData);
  item.history = [
    ...(item.history || []).slice(-19),
    { date: now, priceEur: price, storeName: store, note }
  ];

  items[idx] = item;
  writeWatchlist(items);
  return item;
}

async function checkWatchItem(id, { serpApiKey = '' } = {}) {
  const items = readWatchlist();
  const idx = items.findIndex((x) => x.id === id);
  if (idx === -1) return null;

  const item = items[idx];
  let liveOffers = [];
  let source = 'estimate';
  let note = 'Comprobación orientativa (añade SERPAPI_KEY para precios en vivo)';

  if (serpApiKey) {
    try {
      liveOffers = await fetchLivePricesSerpApi(item.productName, serpApiKey);
      if (liveOffers.length) {
        source = 'serpapi_live';
        note = `Precio real detectado en vivo (${liveOffers.length} tiendas)`;
      }
    } catch (err) {
      note = `Sin respuesta de precios en vivo (${err.message})`;
    }
  }

  const comp = compareOffers({
    productName: item.productName,
    category: item.category,
    referencePriceIvaEur: item.usualPriceEur,
    onlyCeuta: true,
    sortBy: 'price',
    liveOffers: liveOffers.length ? liveOffers : null
  });

  const best = comp.offers[0];
  if (!best) return item;

  const now = new Date().toISOString();
  const newPrice = best.pricing.totalCeutaEur;
  const evalData = evaluateStatus(newPrice, item.usualPriceEur, item.targetPriceEur);

  item.currentPriceEur = newPrice;
  item.bestStoreName = best.shortName;
  item.searchUrl = best.searchUrl;
  item.lastCheckedAt = now;
  item.lastSource = source;
  Object.assign(item, evalData);
  item.history = [
    ...(item.history || []).slice(-19),
    { date: now, priceEur: newPrice, storeName: best.shortName, note }
  ];

  items[idx] = item;
  writeWatchlist(items);
  return item;
}

module.exports = {
  readWatchlist,
  addWatchItem,
  removeWatchItem,
  recordManualPrice,
  checkWatchItem
};
