/**
 * Analizador rápido de enlaces de tiendas (filtro antifraude y marketplace)
 * + Búsqueda opcional de precios reales en vivo vía SerpApi (Google Shopping ES).
 */

const { STORES } = require('./stores');
const { guessCategory } = require('./catalog');

const DOMAIN_MAP = [
  { pattern: /amazon\.es/i, storeId: 'amazon-es' },
  { pattern: /pccomponentes\.com/i, storeId: 'pccomponentes' },
  { pattern: /elcorteingles\.es/i, storeId: 'elcorteingles' },
  { pattern: /mediamarkt\.es/i, storeId: 'mediamarkt' },
  { pattern: /carrefour\.es/i, storeId: 'carrefour' },
  { pattern: /decathlon\.es/i, storeId: 'decathlon' },
  { pattern: /aliexpress\.com/i, storeId: 'aliexpress' },
  { pattern: /miravia\.es/i, storeId: 'miravia' },
  { pattern: /fnac\.es/i, storeId: 'fnac' },
  { pattern: /leroymerlin\.es/i, storeId: 'leroymerlin' },
  { pattern: /zara\.com/i, storeId: 'zara' },
  { pattern: /nike\.com/i, storeId: 'nike' },
  { pattern: /apple\.com/i, storeId: 'apple-es' },
  { pattern: /ikea\.com/i, storeId: 'ikea' },
  { pattern: /backmarket\.es/i, storeId: 'backmarket' }
];

function extractTitleFromUrl(rawUrl) {
  try {
    const parsed = new URL(rawUrl);
    const segments = parsed.pathname
      .split('/')
      .filter((s) => s && s.length > 3 && !/^(dp|gp|product|producto|es|es-es|es|p|w|s|item|ip|buscar)$/i.test(s));
    if (!segments.length) return '';
    // Escogemos el segmento más descriptivo
    const best = segments.sort((a, b) => b.length - a.length)[0];
    return decodeURIComponent(best)
      .replace(/\.html?$/i, '')
      .replace(/[_-]+/g, ' ')
      .replace(/\b\d{7,}\b/g, '')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 90);
  } catch {
    return '';
  }
}

function analyzeStoreLink(rawUrl) {
  const input = String(rawUrl || '').trim();
  if (!input) {
    throw new Error('Pega un enlace válido de una tienda online.');
  }

  let parsed;
  try {
    parsed = new URL(input.startsWith('http') ? input : `https://${input}`);
  } catch {
    throw new Error('El enlace no tiene un formato válido (ej: https://www.amazon.es/...).');
  }

  const host = parsed.hostname.toLowerCase();
  const matched = DOMAIN_MAP.find((d) => d.pattern.test(host));
  const store = matched ? STORES.find((s) => s.id === matched.storeId) : null;
  const extractedProductName = extractTitleFromUrl(parsed.href);
  const category = guessCategory(extractedProductName);

  const isShortened = /(amzn\.to|bit\.ly|tinyurl\.com|t\.co|s\.click\.aliexpress)/i.test(host);
  const isSuspiciousTld = /\.(xyz|top|shop|click|vip|online)$/i.test(host);

  let riskLevel = 'medio';
  const checklist = [
    'Comprueba quién vende exactamente el artículo ("Vendido por" / "Enviado por").',
    'Revisa en el último paso del checkout si descuenta el 21% de IVA para Ceuta (CP 51001/51002).',
    'Paga siempre con tarjeta protegida o PayPal; desconfía de transferencias o Bizum.'
  ];
  const warnings = [];

  if (store) {
    if (store.sellerType === 'marketplace') {
      riskLevel = 'alto';
      warnings.push('Es un marketplace: el vendedor concreto puede variar mucho en garantía y envío a Ceuta.');
      checklist.unshift('Mira valoraciones recientes del vendedor (>95% positivas) y fotos reales de compradores.');
    } else if (store.ceutaShipping === 'no') {
      riskLevel = 'medio';
      warnings.push(`${store.shortName} no suele enviar directamente a Ceuta; tendrás que usar un puente (RapidSur/Weuta) o tienda física.`);
    } else {
      riskLevel = 'bajo';
      if (store.id === 'amazon-es') {
        warnings.push('Asegúrate dentro de la ficha de que pone "Vendido por Amazon" y no un vendedor tercero.');
      }
    }
  } else if (isShortened) {
    riskLevel = 'medio';
    warnings.push('Es un enlace acortado: ábrelo con cuidado y verifica la web real antes de introducir tus datos.');
  } else if (isSuspiciousTld) {
    riskLevel = 'alto';
    warnings.push('Dominio poco habitual para comercios españoles conocidos. Extrema la precaución antes de pagar.');
  } else {
    riskLevel = 'medio';
    warnings.push('Tienda no está en nuestra base principal de Ceuta. Comprueba CIF, dirección postal en España y política de envíos a 51001/51002.');
  }

  return {
    url: parsed.href,
    host,
    knownStore: Boolean(store),
    storeId: store?.id || null,
    storeName: store?.name || host,
    ceutaShipping: store?.ceutaShipping || 'conditional',
    ceutaLabel: store?.ceutaLabel || 'Verificar envío a Ceuta',
    postSaleScore: store?.postSaleScore || 50,
    riskLevel, // 'bajo' | 'medio' | 'alto'
    extractedProductName,
    category,
    warnings,
    checklist
  };
}

function matchStoreIdBySource(sourceName) {
  const s = String(sourceName || '').toLowerCase();
  if (s.includes('amazon')) return 'amazon-es';
  if (s.includes('pccomponentes') || s.includes('pc componentes')) return 'pccomponentes';
  if (s.includes('corte ingl')) return 'elcorteingles';
  if (s.includes('mediamarkt') || s.includes('media markt')) return 'mediamarkt';
  if (s.includes('carrefour')) return 'carrefour';
  if (s.includes('decathlon')) return 'decathlon';
  if (s.includes('aliexpress')) return 'aliexpress';
  if (s.includes('miravia')) return 'miravia';
  if (s.includes('fnac')) return 'fnac';
  if (s.includes('leroy merlin')) return 'leroymerlin';
  if (s.includes('zara')) return 'zara';
  if (s.includes('nike')) return 'nike';
  if (s.includes('apple')) return 'apple-es';
  if (s.includes('ikea')) return 'ikea';
  if (s.includes('back market') || s.includes('backmarket')) return 'backmarket';
  return null;
}

function parsePriceNumber(raw) {
  if (typeof raw === 'number' && !Number.isNaN(raw)) return raw;
  const cleaned = String(raw || '')
    .replace(/[^\d.,]/g, '')
    .replace(/\.(?=\d{3}(?:[.,]|$))/g, '')
    .replace(',', '.');
  const num = Number(cleaned);
  return Number.isFinite(num) && num > 0 ? num : null;
}

async function fetchLivePricesSerpApi(query, apiKey) {
  if (!apiKey || !query) return [];
  const url = `https://serpapi.com/search.json?engine=google_shopping&q=${encodeURIComponent(
    query
  )}&hl=es&gl=es&api_key=${encodeURIComponent(apiKey)}`;

  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`SerpApi respondió ${res.status}`);
  }
  const data = await res.json();
  const items = data?.shopping_results || [];
  const byStore = new Map();

  for (const item of items) {
    const storeId = matchStoreIdBySource(item.source);
    const priceEur = parsePriceNumber(item.extracted_price ?? item.price);
    if (!storeId || !priceEur) continue;
    const prev = byStore.get(storeId);
    if (!prev || priceEur < prev.priceEur) {
      byStore.set(storeId, {
        storeId,
        source: item.source,
        priceEur,
        link: item.product_link || item.link || ''
      });
    }
  }

  return Array.from(byStore.values());
}

module.exports = {
  analyzeStoreLink,
  fetchLivePricesSerpApi
};
