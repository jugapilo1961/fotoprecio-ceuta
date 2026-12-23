/**
 * Servidor HTTP para FotoPrecio Ceuta v2 (Node.js sin dependencias externas).
 */

const http = require('http');
const fs = require('fs');
const path = require('path');

const {
  STORES,
  FORWARDING_SERVICES,
  DUA_ESTIMATES_BY_CARRIER,
  IPSI_RATES,
  CATEGORY_LABELS
} = require('./lib/stores');
const { SAMPLE_PRODUCTS } = require('./lib/catalog');
const { compareOffers } = require('./lib/scorer');
const { analyzeWithGemini, analyzeLocally } = require('./lib/vision');
const { analyzeStoreLink, fetchLivePricesSerpApi } = require('./lib/linkAnalyzer');
const {
  readWatchlist,
  addWatchItem,
  removeWatchItem,
  recordManualPrice,
  checkWatchItem
} = require('./lib/watchlist');

// Carga ligera de .env si existe
const ENV_PATH = path.join(__dirname, '.env');
if (fs.existsSync(ENV_PATH)) {
  const lines = fs.readFileSync(ENV_PATH, 'utf8').split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eq = trimmed.indexOf('=');
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    const val = trimmed.slice(eq + 1).trim().replace(/^['"]|['"]$/g, '');
    if (!(key in process.env)) {
      process.env[key] = val;
    }
  }
}

const PORT = Number(process.env.PORT) || 4173;
const PUBLIC_DIR = path.join(__dirname, 'public');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon'
};

function sendJson(res, status, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store'
  });
  res.end(body);
}

function readJsonBody(req, maxBytes = 12 * 1024 * 1024) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let total = 0;
    req.on('data', (chunk) => {
      total += chunk.length;
      if (total > maxBytes) {
        reject(new Error('El archivo o petición es demasiado grande (máx. 12 MB).'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      try {
        const text = Buffer.concat(chunks).toString('utf8');
        resolve(text ? JSON.parse(text) : {});
      } catch {
        reject(new Error('JSON inválido en la petición.'));
      }
    });
    req.on('error', reject);
  });
}

function serveStatic(req, res, pathname) {
  let rel = pathname === '/' ? '/index.html' : pathname;
  rel = path.normalize(rel).replace(/^(\.\.(\/|\\|$))+/, '');
  const fullPath = path.join(PUBLIC_DIR, rel);

  if (!fullPath.startsWith(PUBLIC_DIR)) {
    res.writeHead(403);
    res.end('Acceso denegado');
    return;
  }

  fs.readFile(fullPath, (err, content) => {
    if (err) {
      if (err.code === 'ENOENT') {
        const indexPath = path.join(PUBLIC_DIR, 'index.html');
        fs.readFile(indexPath, (err2, indexContent) => {
          if (err2) {
            res.writeHead(404);
            res.end('No encontrado');
            return;
          }
          res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
          res.end(indexContent);
        });
        return;
      }
      res.writeHead(500);
      res.end('Error interno');
      return;
    }

    const ext = path.extname(fullPath).toLowerCase();
    res.writeHead(200, {
      'Content-Type': MIME_TYPES[ext] || 'application/octet-stream',
      'Cache-Control': ['.html', '.js', '.css'].includes(ext) ? 'no-cache' : 'public, max-age=3600'
    });
    res.end(content);
  });
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
  const pathname = url.pathname;

  try {
    if (req.method === 'GET' && pathname === '/api/health') {
      return sendJson(res, 200, {
        ok: true,
        version: '2.0.0',
        service: 'fotoprecio-ceuta',
        hasServerGeminiKey: Boolean(process.env.GEMINI_API_KEY),
        hasServerSerpApiKey: Boolean(process.env.SERPAPI_KEY)
      });
    }

    if (req.method === 'GET' && pathname === '/api/bootstrap') {
      return sendJson(res, 200, {
        version: '2.0.0',
        hasServerGeminiKey: Boolean(process.env.GEMINI_API_KEY),
        hasServerSerpApiKey: Boolean(process.env.SERPAPI_KEY),
        geminiModel: process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite',
        categories: CATEGORY_LABELS,
        ipsiRates: IPSI_RATES,
        samples: SAMPLE_PRODUCTS,
        stores: STORES,
        forwardingServices: FORWARDING_SERVICES,
        duaByCarrier: DUA_ESTIMATES_BY_CARRIER,
        watchlist: readWatchlist()
      });
    }

    if (req.method === 'GET' && pathname === '/api/stores') {
      const onlyCeuta = url.searchParams.get('onlyCeuta') === '1';
      const list = onlyCeuta ? STORES.filter((s) => s.ceutaShipping !== 'no') : STORES;
      return sendJson(res, 200, {
        stores: list,
        forwardingServices: FORWARDING_SERVICES,
        duaByCarrier: DUA_ESTIMATES_BY_CARRIER
      });
    }

    if (req.method === 'POST' && pathname === '/api/check-link') {
      const body = await readJsonBody(req);
      const result = analyzeStoreLink(body.url);
      return sendJson(res, 200, result);
    }

    if (req.method === 'POST' && pathname === '/api/analyze') {
      const body = await readJsonBody(req);
      const imageDataUrl = body.imageDataUrl || '';
      const filename = body.filename || '';
      const hintText = body.hintText || '';
      const barcode = body.barcode || '';
      const userApiKey = String(body.geminiApiKey || '').trim();
      const apiKey = userApiKey || process.env.GEMINI_API_KEY || '';
      const serpApiKey = String(body.serpApiKey || '').trim() || process.env.SERPAPI_KEY || '';
      const model = String(body.geminiModel || process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite').trim();

      let analysis;
      let visionError = null;

      if (apiKey && imageDataUrl) {
        try {
          analysis = await analyzeWithGemini({
            imageDataUrl,
            hintText: [barcode, hintText].filter(Boolean).join(' '),
            apiKey,
            model
          });
        } catch (err) {
          visionError = err.message;
          analysis = analyzeLocally({ filename, hintText, barcode });
        }
      } else {
        analysis = analyzeLocally({ filename, hintText, barcode });
      }

      let liveOffers = null;
      if (analysis.productName && serpApiKey) {
        try {
          liveOffers = await fetchLivePricesSerpApi(analysis.productName, serpApiKey);
        } catch {
          liveOffers = null;
        }
      }

      const comparison = analysis.productName
        ? compareOffers({
            productName: analysis.productName,
            category: analysis.category,
            referencePriceIvaEur: analysis.estimatedPriceIvaEur,
            liveOffers
          })
        : null;

      return sendJson(res, 200, {
        analysis,
        visionError,
        comparison
      });
    }

    if (req.method === 'POST' && pathname === '/api/compare') {
      const body = await readJsonBody(req);
      if (!body.productName || !String(body.productName).trim()) {
        return sendJson(res, 400, { error: 'Introduce el nombre del producto para comparar.' });
      }

      const serpApiKey = String(body.serpApiKey || '').trim() || process.env.SERPAPI_KEY || '';
      let liveOffers = null;
      if (serpApiKey) {
        try {
          liveOffers = await fetchLivePricesSerpApi(String(body.productName).trim(), serpApiKey);
        } catch {
          liveOffers = null;
        }
      }

      const comparison = compareOffers({
        productName: String(body.productName).trim(),
        category: body.category || 'general',
        referencePriceIvaEur: body.referencePriceIvaEur,
        ipsiRateOverride: body.ipsiRateOverride,
        onlyCeuta: Boolean(body.onlyCeuta),
        sortBy: body.sortBy || 'balanced',
        liveOffers
      });
      return sendJson(res, 200, comparison);
    }

    // Watchlist / Alertas de oferta
    if (req.method === 'GET' && pathname === '/api/watchlist') {
      return sendJson(res, 200, { items: readWatchlist() });
    }

    if (req.method === 'POST' && pathname === '/api/watchlist') {
      const body = await readJsonBody(req);
      const item = addWatchItem(body);
      return sendJson(res, 201, { item, items: readWatchlist() });
    }

    const watchMatch = pathname.match(/^\/api\/watchlist\/([^/]+)(?:\/(check|record))?$/);
    if (watchMatch) {
      const id = decodeURIComponent(watchMatch[1]);
      const action = watchMatch[2];

      if (req.method === 'DELETE' && !action) {
        const removed = removeWatchItem(id);
        return sendJson(res, removed ? 200 : 404, {
          ok: removed,
          items: readWatchlist()
        });
      }

      if (req.method === 'POST' && action === 'check') {
        const body = await readJsonBody(req);
        const serpApiKey = String(body.serpApiKey || '').trim() || process.env.SERPAPI_KEY || '';
        const item = await checkWatchItem(id, { serpApiKey });
        if (!item) return sendJson(res, 404, { error: 'Producto aparcado no encontrado' });
        return sendJson(res, 200, { item, items: readWatchlist() });
      }

      if (req.method === 'POST' && action === 'record') {
        const body = await readJsonBody(req);
        const item = recordManualPrice(id, body);
        if (!item) return sendJson(res, 404, { error: 'Producto aparcado no encontrado' });
        return sendJson(res, 200, { item, items: readWatchlist() });
      }
    }

    if (pathname.startsWith('/api/')) {
      return sendJson(res, 404, { error: 'Endpoint no encontrado' });
    }

    serveStatic(req, res, pathname);
  } catch (err) {
    console.error('[FotoPrecio Ceuta]', err);
    sendJson(res, 500, { error: err.message || 'Error interno del servidor' });
  }
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`\n  FotoPrecio Ceuta v2 activo en: http://localhost:${PORT}`);
  console.log(`  Gemini Vision (.env): ${process.env.GEMINI_API_KEY ? 'Configurado' : 'No configurado (modo local)'}`);
  console.log(`  SerpApi vivo (.env): ${process.env.SERPAPI_KEY ? 'Configurado' : 'No configurado (estimaciones)'}\n`);
});
