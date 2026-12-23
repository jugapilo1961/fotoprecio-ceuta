/**
 * Servidor HTTP para FotoPrecio Ceuta (Node.js sin dependencias externas).
 */

const http = require('http');
const fs = require('fs');
const path = require('path');

const { STORES, FORWARDING_SERVICES, IPSI_RATES, CATEGORY_LABELS } = require('./lib/stores');
const { SAMPLE_PRODUCTS } = require('./lib/catalog');
const { compareOffers } = require('./lib/scorer');
const { analyzeWithGemini, analyzeLocally } = require('./lib/vision');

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
      'Cache-Control': ext === '.html' ? 'no-cache' : 'public, max-age=3600'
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
        service: 'fotoprecio-ceuta',
        hasServerGeminiKey: Boolean(process.env.GEMINI_API_KEY)
      });
    }

    if (req.method === 'GET' && pathname === '/api/bootstrap') {
      return sendJson(res, 200, {
        hasServerGeminiKey: Boolean(process.env.GEMINI_API_KEY),
        geminiModel: process.env.GEMINI_MODEL || 'gemini-2.5-flash',
        categories: CATEGORY_LABELS,
        ipsiRates: IPSI_RATES,
        samples: SAMPLE_PRODUCTS,
        stores: STORES,
        forwardingServices: FORWARDING_SERVICES
      });
    }

    if (req.method === 'GET' && pathname === '/api/stores') {
      const onlyCeuta = url.searchParams.get('onlyCeuta') === '1';
      const list = onlyCeuta ? STORES.filter((s) => s.ceutaShipping !== 'no') : STORES;
      return sendJson(res, 200, {
        stores: list,
        forwardingServices: FORWARDING_SERVICES
      });
    }

    if (req.method === 'POST' && pathname === '/api/analyze') {
      const body = await readJsonBody(req);
      const imageDataUrl = body.imageDataUrl || '';
      const filename = body.filename || '';
      const hintText = body.hintText || '';
      const barcode = body.barcode || '';
      const userApiKey = String(body.geminiApiKey || '').trim();
      const apiKey = userApiKey || process.env.GEMINI_API_KEY || '';
      const model = String(body.geminiModel || process.env.GEMINI_MODEL || 'gemini-2.5-flash').trim();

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

      const comparison = analysis.productName
        ? compareOffers({
            productName: analysis.productName,
            category: analysis.category,
            referencePriceIvaEur: analysis.estimatedPriceIvaEur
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
      const comparison = compareOffers({
        productName: String(body.productName).trim(),
        category: body.category || 'general',
        referencePriceIvaEur: body.referencePriceIvaEur,
        ipsiRateOverride: body.ipsiRateOverride,
        onlyCeuta: Boolean(body.onlyCeuta),
        sortBy: body.sortBy || 'balanced'
      });
      return sendJson(res, 200, comparison);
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
  console.log(`\n  FotoPrecio Ceuta activo en: http://localhost:${PORT}`);
  console.log(`  Gemini Vision (.env): ${process.env.GEMINI_API_KEY ? 'Configurado' : 'No configurado (modo local disponible)'}\n`);
});
