const STORAGE_KEY_API = 'fotoprecio_gemini_key';
const STORAGE_KEY_MODEL = 'fotoprecio_gemini_model';
const STORAGE_KEY_SERP = 'fotoprecio_serpapi_key';
const STORAGE_KEY_WATCH = 'fotoprecio_watchlist_v2';

const state = {
  hasServerGeminiKey: false,
  hasServerSerpApiKey: false,
  categories: {},
  samples: [],
  stores: [],
  forwardingServices: [],
  duaByCarrier: [],
  watchlist: [],
  currentImageDataUrl: '',
  currentFilename: '',
  currentBarcode: '',
  currentComparison: null,
  sortBy: 'balanced',
  onlyCeuta: false,
  storeFilter: 'all',
  storeQuery: '',
  cameraStream: null,
  facingMode: 'environment',
  camMode: 'photo',
  barcodeTimer: null
};

const els = {
  wakeupBanner: document.getElementById('wakeupBanner'),
  navTabs: document.querySelectorAll('.nav-tab'),
  viewSearch: document.getElementById('viewSearch'),
  viewWatch: document.getElementById('viewWatch'),
  viewStores: document.getElementById('viewStores'),
  watchBadgeCount: document.getElementById('watchBadgeCount'),
  aiStatusDot: document.getElementById('aiStatusDot'),
  dropZone: document.getElementById('dropZone'),
  openCameraBtn: document.getElementById('openCameraBtn'),
  cameraNativeInput: document.getElementById('cameraNativeInput'),
  fileInput: document.getElementById('fileInput'),
  linkCheckForm: document.getElementById('linkCheckForm'),
  linkCheckInput: document.getElementById('linkCheckInput'),
  linkResultBox: document.getElementById('linkResultBox'),
  samplePills: document.getElementById('samplePills'),
  analysisCard: document.getElementById('analysisCard'),
  previewImage: document.getElementById('previewImage'),
  previewPlaceholder: document.getElementById('previewPlaceholder'),
  clearImageBtn: document.getElementById('clearImageBtn'),
  analysisModeBadge: document.getElementById('analysisModeBadge'),
  barcodeBadge: document.getElementById('barcodeBadge'),
  analysisNote: document.getElementById('analysisNote'),
  visionErrorAlert: document.getElementById('visionErrorAlert'),
  confirmProductForm: document.getElementById('confirmProductForm'),
  productNameInput: document.getElementById('productNameInput'),
  categorySelect: document.getElementById('categorySelect'),
  refPriceInput: document.getElementById('refPriceInput'),
  ipsiSelect: document.getElementById('ipsiSelect'),
  loadingBox: document.getElementById('loadingBox'),
  loadingText: document.getElementById('loadingText'),
  resultsSection: document.getElementById('resultsSection'),
  winnerCard: document.getElementById('winnerCard'),
  threeWayGrid: document.getElementById('threeWayGrid'),
  resultsTitle: document.getElementById('resultsTitle'),
  resultsCount: document.getElementById('resultsCount'),
  priceDisclaimer: document.getElementById('priceDisclaimer'),
  offersGrid: document.getElementById('offersGrid'),
  onlyCeutaToggle: document.getElementById('onlyCeutaToggle'),
  googleShoppingLink: document.getElementById('googleShoppingLink'),
  // Watchlist
  checkAllWatchBtn: document.getElementById('checkAllWatchBtn'),
  enableNotifBtn: document.getElementById('enableNotifBtn'),
  watchSummaryPill: document.getElementById('watchSummaryPill'),
  watchManualForm: document.getElementById('watchManualForm'),
  watchNameInput: document.getElementById('watchNameInput'),
  watchUsualInput: document.getElementById('watchUsualInput'),
  watchTargetInput: document.getElementById('watchTargetInput'),
  watchGrid: document.getElementById('watchGrid'),
  // Stores
  storeSearchInput: document.getElementById('storeSearchInput'),
  storeFilterGroup: document.getElementById('storeFilterGroup'),
  directoryGrid: document.getElementById('directoryGrid'),
  duaGrid: document.getElementById('duaGrid'),
  forwardingList: document.getElementById('forwardingList'),
  // Modals
  cameraModal: document.getElementById('cameraModal'),
  cameraModalTitle: document.getElementById('cameraModalTitle'),
  cameraVideo: document.getElementById('cameraVideo'),
  cameraFrame: document.getElementById('cameraFrame'),
  scanStatus: document.getElementById('scanStatus'),
  cameraCanvas: document.getElementById('cameraCanvas'),
  closeCameraBtn: document.getElementById('closeCameraBtn'),
  shutterBtn: document.getElementById('shutterBtn'),
  flipCameraBtn: document.getElementById('flipCameraBtn'),
  nativeCamFallbackBtn: document.getElementById('nativeCamFallbackBtn'),
  detailModal: document.getElementById('detailModal'),
  detailTitle: document.getElementById('detailTitle'),
  detailBody: document.getElementById('detailBody'),
  closeDetailBtn: document.getElementById('closeDetailBtn'),
  openSettingsBtn: document.getElementById('openSettingsBtn'),
  settingsModal: document.getElementById('settingsModal'),
  closeSettingsBtn: document.getElementById('closeSettingsBtn'),
  settingsServerStatus: document.getElementById('settingsServerStatus'),
  settingsForm: document.getElementById('settingsForm'),
  geminiKeyInput: document.getElementById('geminiKeyInput'),
  geminiModelSelect: document.getElementById('geminiModelSelect'),
  serpApiKeyInput: document.getElementById('serpApiKeyInput'),
  clearKeyBtn: document.getElementById('clearKeyBtn')
};

function fmtEur(value) {
  return new Intl.NumberFormat('es-ES', {
    style: 'currency',
    currency: 'EUR',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(Number(value) || 0);
}

function fmtDateShort(iso) {
  try {
    return new Date(iso).toLocaleDateString('es-ES', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });
  } catch {
    return '';
  }
}

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function getLocalApiKey() {
  return localStorage.getItem(STORAGE_KEY_API) || '';
}
function getLocalModel() {
  const saved = localStorage.getItem(STORAGE_KEY_MODEL);
  if (!saved || saved === 'gemini-2.5-flash' || saved === 'gemini-2.0-flash') {
    return 'gemini-3.5-flash-lite';
  }
  return saved;
}
function getLocalSerpKey() {
  return localStorage.getItem(STORAGE_KEY_SERP) || '';
}

function saveLocalWatchlist(items) {
  try {
    localStorage.setItem(STORAGE_KEY_WATCH, JSON.stringify(items || []));
  } catch {}
}

function loadLocalWatchlist() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_WATCH);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function updateAiDot() {
  const active =
    state.hasServerGeminiKey ||
    state.hasServerSerpApiKey ||
    Boolean(getLocalApiKey()) ||
    Boolean(getLocalSerpKey());
  els.aiStatusDot.classList.toggle('online', active);
}

function shippingBadgeClass(status) {
  if (status === 'yes') return 'badge-yes';
  if (status === 'conditional') return 'badge-cond';
  return 'badge-no';
}

function setLoading(show, text = 'Analizando y comprobando envíos a Ceuta…') {
  els.loadingText.textContent = text;
  els.loadingBox.classList.toggle('hidden', !show);
}

function switchView(viewName) {
  els.navTabs.forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.view === viewName);
  });
  els.viewSearch.classList.toggle('active', viewName === 'search');
  els.viewWatch.classList.toggle('active', viewName === 'watch');
  els.viewStores.classList.toggle('active', viewName === 'stores');
}

function updateWatchBadge() {
  const count = state.watchlist.length;
  const dealCount = state.watchlist.filter((w) => w.status === 'oferta_fuerte' || w.status === 'oferta').length;
  if (count === 0) {
    els.watchBadgeCount.classList.add('hidden');
  } else {
    els.watchBadgeCount.textContent = String(dealCount > 0 ? dealCount : count);
    els.watchBadgeCount.classList.remove('hidden');
    els.watchBadgeCount.classList.toggle('calm', dealCount === 0);
  }
  els.watchSummaryPill.textContent =
    dealCount > 0
      ? `${count} aparcados · ${dealCount} en oferta`
      : `${count} ${count === 1 ? 'producto aparcado' : 'productos aparcados'}`;
}

function shareWhatsApp(text) {
  const url = `https://wa.me/?text=${encodeURIComponent(text)}`;
  window.open(url, '_blank', 'noopener,noreferrer');
}

function maybeNotifyDeal(item) {
  if (item.status !== 'oferta_fuerte' && item.status !== 'oferta') return;
  if ('Notification' in window && Notification.permission === 'granted') {
    new Notification(`¡Oferta detectada! ${item.productName}`, {
      body: `${item.bestStoreName}: ${fmtEur(item.currentPriceEur)} (habitual ${fmtEur(item.usualPriceEur)}, ${item.diffPct}%)`,
      icon: '/icon.svg'
    });
  }
}

async function init() {
  // Avisamos amablemente si el servidor gratuito tarda >2.5s en despertar
  const wakeTimer = setTimeout(() => {
    els.wakeupBanner.classList.remove('hidden');
  }, 2500);

  // Hidratación rápida desde localStorage mientras responde el servidor
  const localWatch = loadLocalWatchlist();
  if (localWatch.length) {
    state.watchlist = localWatch;
    renderWatchlist();
  }

  try {
    const res = await fetch('/api/bootstrap');
    const data = await res.json();
    state.hasServerGeminiKey = Boolean(data.hasServerGeminiKey);
    state.hasServerSerpApiKey = Boolean(data.hasServerSerpApiKey);
    state.categories = data.categories || {};
    state.samples = data.samples || [];
    state.stores = data.stores || [];
    state.forwardingServices = data.forwardingServices || [];
    state.duaByCarrier = data.duaByCarrier || [];

    // Sincronizamos servidor + copia local para no perder datos en reinicios de Render Free
    if (Array.isArray(data.watchlist) && data.watchlist.length > 0) {
      state.watchlist = data.watchlist;
      saveLocalWatchlist(data.watchlist);
    } else if (localWatch.length > 0) {
      state.watchlist = localWatch;
    }

    renderCategories();
    renderSamples();
    renderDirectory();
    renderDua();
    renderForwarding();
    renderWatchlist();
    updateAiDot();
  } catch (err) {
    console.error('Error cargando datos iniciales:', err);
  } finally {
    clearTimeout(wakeTimer);
    els.wakeupBanner.classList.add('hidden');
  }

  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('/sw.js').catch(() => {});
  }

  if ('Notification' in window && Notification.permission === 'granted') {
    els.enableNotifBtn.textContent = 'Avisos activados ✓';
  }

  bindEvents();
}

function renderCategories() {
  els.categorySelect.innerHTML = Object.entries(state.categories)
    .map(([key, label]) => `<option value="${escapeHtml(key)}">${escapeHtml(label)}</option>`)
    .join('');
}

function renderSamples() {
  els.samplePills.innerHTML = state.samples
    .map(
      (s) =>
        `<button class="sample-pill" type="button" data-sample-id="${escapeHtml(s.id)}">
          <span>${s.emoji}</span>
          <span>${escapeHtml(s.brand)} ${escapeHtml(s.model)}</span>
        </button>`
    )
    .join('');
}

function renderDua() {
  els.duaGrid.innerHTML = state.duaByCarrier
    .map(
      (d) => `
      <div class="forwarding-item">
        <strong>${escapeHtml(d.label)} · ~${fmtEur(d.feeEur)}</strong>
        <p>${escapeHtml(d.note)}</p>
      </div>`
    )
    .join('');
}

function renderForwarding() {
  els.forwardingList.innerHTML = state.forwardingServices
    .map(
      (f) => `
      <div class="forwarding-item">
        <a href="${escapeHtml(f.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(f.name)} ↗</a>
        <p>${escapeHtml(f.description)} (~${fmtEur(f.estimatedFeeEur)})</p>
      </div>`
    )
    .join('');
}

function renderDirectory() {
  const q = state.storeQuery.trim().toLowerCase();
  const filtered = state.stores.filter((store) => {
    const matchFilter = state.storeFilter === 'all' || store.ceutaShipping === state.storeFilter;
    const matchQuery =
      !q ||
      store.name.toLowerCase().includes(q) ||
      store.shortName.toLowerCase().includes(q) ||
      store.ceutaSummary.toLowerCase().includes(q);
    return matchFilter && matchQuery;
  });

  if (!filtered.length) {
    els.directoryGrid.innerHTML =
      '<p style="color:var(--text-muted);font-size:14px;">No hay tiendas que coincidan con el filtro.</p>';
    return;
  }

  els.directoryGrid.innerHTML = filtered
    .map(
      (s) => `
      <article class="dir-card">
        <div class="offer-top">
          <div>
            <h3 style="margin:0 0 4px;font-size:16px;">${escapeHtml(s.name)}</h3>
            <div class="offer-badges">
              <span class="badge ${shippingBadgeClass(s.ceutaShipping)}">${escapeHtml(s.ceutaLabel)}</span>
              <span class="badge badge-neutral">Postventa ${s.postSaleScore}/100</span>
            </div>
          </div>
          <a class="btn btn-secondary btn-sm" href="${escapeHtml(s.url)}" target="_blank" rel="noopener noreferrer">Web ↗</a>
        </div>
        <p class="offer-summary">${escapeHtml(s.ceutaSummary)}</p>
        <div class="dir-meta">
          <span><strong>Descuenta IVA:</strong> ${s.removesIva ? 'Sí (normalmente)' : 'No / variable'}</span>
          <span><strong>DUA salida:</strong> ${s.includesExportDua ? 'Incluido' : 'No incluido'}</span>
          <span><strong>Devoluciones:</strong> ${s.returnDays} días</span>
          <span><strong>Garantía:</strong> ${s.warrantyYears} años</span>
        </div>
      </article>`
    )
    .join('');
}

function renderWatchlist() {
  updateWatchBadge();
  if (!state.watchlist.length) {
    els.watchGrid.innerHTML = `
      <div class="watch-empty">
        <strong>Todavía no has aparcado ningún producto.</strong>
        <p style="margin:6px 0 0;font-size:13.5px;">
          Busca un producto en la pestaña <b>Buscar</b> y pulsa <b>Aparcar / Avisar oferta</b>, o añádelo arriba manualmente.
        </p>
      </div>`;
    return;
  }

  els.watchGrid.innerHTML = state.watchlist
    .map((item) => {
      const isDeal = item.status === 'oferta_fuerte' || item.status === 'oferta';
      const badgeCls =
        item.status === 'oferta_fuerte'
          ? 'badge-yes'
          : item.status === 'oferta'
            ? 'badge-best'
            : item.status === 'caro'
              ? 'badge-no'
              : 'badge-neutral';

      const pctBar = Math.min(100, Math.max(15, Math.round((item.currentPriceEur / item.usualPriceEur) * 80)));
      const lastHist = (item.history || []).slice(-3).reverse();

      return `
      <article class="watch-card ${isDeal ? 'is-deal' : ''}">
        <div class="offer-top">
          <div>
            <h3 style="margin:0 0 4px;font-size:15.5px;">${escapeHtml(item.productName)}</h3>
            <div class="offer-badges">
              <span class="badge ${badgeCls}">${escapeHtml(item.statusLabel || 'Precio habitual')}</span>
              <span class="badge badge-neutral">${escapeHtml(item.bestStoreName || 'Tienda')}</span>
            </div>
          </div>
          <span style="font-size:11px;color:var(--text-muted);text-align:right;">${fmtDateShort(item.lastCheckedAt)}</span>
        </div>

        <div class="watch-prices">
          <div>
            <span>Actual</span>
            <strong style="color:${isDeal ? 'var(--yes-text)' : 'var(--text)'};">${fmtEur(item.currentPriceEur)}</strong>
          </div>
          <div>
            <span>Habitual</span>
            <strong>${fmtEur(item.usualPriceEur)}</strong>
          </div>
          <div>
            <span>Objetivo</span>
            <strong style="color:var(--accent-text);">${fmtEur(item.targetPriceEur)}</strong>
          </div>
        </div>

        <div class="bar ${item.status === 'caro' ? 'bar-warn' : ''}">
          <span style="width:${pctBar}%"></span>
        </div>

        <ul class="watch-history">
          ${lastHist
            .map(
              (h) => `<li><strong>${fmtEur(h.priceEur)}</strong> en ${escapeHtml(h.storeName)} · ${escapeHtml(h.note || '')}</li>`
            )
            .join('')}
        </ul>

        <div class="watch-actions">
          <button class="btn btn-primary btn-sm" type="button" data-watch-check="${escapeHtml(item.id)}">Comprobar</button>
          <button class="btn btn-secondary btn-sm" type="button" data-watch-record="${escapeHtml(item.id)}">Anotar precio</button>
          ${
            item.searchUrl
              ? `<a class="btn btn-secondary btn-sm" href="${escapeHtml(item.searchUrl)}" target="_blank" rel="noopener noreferrer">Ver ↗</a>`
              : ''
          }
          <button class="btn btn-secondary btn-sm" type="button" data-watch-wa="${escapeHtml(item.id)}">WhatsApp</button>
          <button class="btn btn-danger btn-sm" type="button" data-watch-del="${escapeHtml(item.id)}">Quitar</button>
        </div>
      </article>`;
    })
    .join('');
}

async function parkProduct({ productName, category, usualPriceEur, currentPriceEur, bestStoreName, searchUrl }) {
  const defaultTarget = Math.round((Number(usualPriceEur) || 99) * 0.88);
  const targetStr = prompt(
    `¿A qué precio objetivo (€) quieres que te avise para "${productName}"?\nPrecio habitual: ${fmtEur(usualPriceEur)}`,
    String(defaultTarget)
  );
  if (targetStr === null) return;
  const targetPriceEur = Number(targetStr.replace(',', '.')) || defaultTarget;

  try {
    const res = await fetch('/api/watchlist', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        productName,
        category,
        usualPriceEur,
        currentPriceEur,
        targetPriceEur,
        bestStoreName,
        searchUrl
      })
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Error guardando producto');
    state.watchlist = data.items || [];
    saveLocalWatchlist(state.watchlist);
    renderWatchlist();
    alert(`Producto aparcado. Te avisaremos cuando baje de ${fmtEur(targetPriceEur)} (habitual ${fmtEur(usualPriceEur)}).`);
  } catch (err) {
    alert(err.message);
  }
}

async function checkOneWatch(id) {
  try {
    const res = await fetch(`/api/watchlist/${encodeURIComponent(id)}/check`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ serpApiKey: getLocalSerpKey() })
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'No se pudo comprobar');
    state.watchlist = data.items || [];
    saveLocalWatchlist(state.watchlist);
    renderWatchlist();
    if (data.item) maybeNotifyDeal(data.item);
  } catch (err) {
    alert(err.message);
  }
}

async function checkAllWatch() {
  if (!state.watchlist.length) return;
  els.checkAllWatchBtn.disabled = true;
  els.checkAllWatchBtn.textContent = 'Comprobando…';
  try {
    for (const item of [...state.watchlist]) {
      await checkOneWatch(item.id);
    }
  } finally {
    els.checkAllWatchBtn.disabled = false;
    els.checkAllWatchBtn.textContent = 'Comprobar todos ahora';
  }
}

async function recordPricePrompt(id) {
  const item = state.watchlist.find((x) => x.id === id);
  if (!item) return;
  const priceStr = prompt(
    `¿Qué precio has visto ahora para "${item.productName}" (€)?\nHabitual: ${fmtEur(item.usualPriceEur)}`,
    String(item.currentPriceEur)
  );
  if (!priceStr) return;
  const priceEur = Number(priceStr.replace(',', '.'));
  if (!Number.isFinite(priceEur) || priceEur <= 0) return;

  const storeName = prompt('¿En qué tienda lo has visto?', item.bestStoreName || 'Amazon.es') || item.bestStoreName;

  const res = await fetch(`/api/watchlist/${encodeURIComponent(id)}/record`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ priceEur, storeName, note: 'Precio registrado desde móvil' })
  });
  const data = await res.json();
  if (res.ok) {
    state.watchlist = data.items || [];
    saveLocalWatchlist(state.watchlist);
    renderWatchlist();
    if (data.item) maybeNotifyDeal(data.item);
  }
}

async function removeWatch(id) {
  const res = await fetch(`/api/watchlist/${encodeURIComponent(id)}`, { method: 'DELETE' });
  if (res.ok) {
    const data = await res.json();
    state.watchlist = data.items || [];
    saveLocalWatchlist(state.watchlist);
    renderWatchlist();
  }
}

async function handleLinkCheck(e) {
  e.preventDefault();
  const url = els.linkCheckInput.value.trim();
  if (!url) return;

  try {
    const res = await fetch('/api/check-link', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ url })
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'No se pudo revisar el enlace');

    const riskLabel =
      data.riskLevel === 'bajo' ? 'Riesgo bajo' : data.riskLevel === 'alto' ? 'Riesgo alto (marketplace)' : 'Riesgo medio';

    els.linkResultBox.className = `link-result risk-${data.riskLevel}`;
    els.linkResultBox.innerHTML = `
      <div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:6px;margin-bottom:6px;">
        <strong>${escapeHtml(data.storeName)}</strong>
        <span class="badge ${shippingBadgeClass(data.ceutaShipping)}">${escapeHtml(data.ceutaLabel)}</span>
      </div>
      <div style="margin-bottom:6px;"><strong>Semáforo postventa:</strong> ${riskLabel} (${data.postSaleScore}/100)</div>
      ${data.warnings.map((w) => `<p style="margin:4px 0;">• ${escapeHtml(w)}</p>`).join('')}
      <details style="margin-top:6px;">
        <summary style="cursor:pointer;font-weight:600;">Checklist antes de pagar</summary>
        <ul style="margin:6px 0 0;padding-left:18px;">
          ${data.checklist.map((c) => `<li>${escapeHtml(c)}</li>`).join('')}
        </ul>
      </details>
      ${
        data.extractedProductName
          ? `<button class="btn btn-primary btn-sm" style="margin-top:10px;" type="button" id="useLinkProductBtn">Comparar "${escapeHtml(data.extractedProductName)}"</button>`
          : ''
      }
    `;
    els.linkResultBox.classList.remove('hidden');

    const useBtn = document.getElementById('useLinkProductBtn');
    if (useBtn) {
      useBtn.addEventListener('click', () => {
        showPreviewEmoji('🔗');
        applyAnalysis(
          {
            modeLabel: 'Extraído desde enlace',
            productName: data.extractedProductName,
            category: data.category,
            estimatedPriceIvaEur: 99,
            notes: 'Revisa y ajusta el precio habitual de referencia en península (€ con IVA) antes de comparar.'
          },
          null
        );
        runComparison();
      });
    }
  } catch (err) {
    alert(err.message);
  }
}

async function detectBarcodeFromImage(fileOrBlob) {
  if (!('BarcodeDetector' in window)) return '';
  try {
    const bitmap = await createImageBitmap(fileOrBlob);
    const detector = new window.BarcodeDetector({
      formats: ['ean_13', 'ean_8', 'upc_a', 'upc_e', 'code_128', 'qr_code']
    });
    const barcodes = await detector.detect(bitmap);
    bitmap.close?.();
    return barcodes?.[0]?.rawValue || '';
  } catch {
    return '';
  }
}

function readFileAsCompressedDataUrl(file, maxSide = 1280) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('No se pudo leer la imagen.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => resolve(reader.result);
      img.onload = () => {
        const ratio = Math.min(1, maxSide / Math.max(img.width, img.height));
        const w = Math.max(1, Math.round(img.width * ratio));
        const h = Math.max(1, Math.round(img.height * ratio));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL('image/jpeg', 0.85));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

async function handleImageFile(file) {
  if (!file || !file.type.startsWith('image/')) return;
  switchView('search');
  setLoading(true, 'Procesando foto y detectando producto…');

  try {
    const [dataUrl, barcode] = await Promise.all([
      readFileAsCompressedDataUrl(file),
      detectBarcodeFromImage(file)
    ]);

    state.currentImageDataUrl = dataUrl;
    state.currentFilename = file.name || '';
    state.currentBarcode = barcode;

    showPreviewImage(dataUrl);

    const res = await fetch('/api/analyze', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        imageDataUrl: dataUrl,
        filename: state.currentFilename,
        barcode,
        geminiApiKey: getLocalApiKey(),
        geminiModel: getLocalModel(),
        serpApiKey: getLocalSerpKey()
      })
    });

    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Error analizando la imagen');

    applyAnalysis(data.analysis, data.visionError);
    if (data.comparison) {
      state.currentComparison = data.comparison;
      renderComparison(data.comparison);
    } else {
      els.resultsSection.classList.add('hidden');
      els.productNameInput.focus();
    }
  } catch (err) {
    alert(err.message || 'No se pudo analizar la imagen.');
  } finally {
    setLoading(false);
  }
}

async function handleScannedBarcode(code) {
  closeCameraModal();
  switchView('search');
  showPreviewEmoji('📦');
  setLoading(true, `Buscando código EAN ${code}…`);
  try {
    const res = await fetch('/api/analyze', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        barcode: code,
        hintText: code,
        serpApiKey: getLocalSerpKey()
      })
    });
    const data = await res.json();
    applyAnalysis(data.analysis, null);
    if (data.comparison) {
      state.currentComparison = data.comparison;
      renderComparison(data.comparison);
    }
  } finally {
    setLoading(false);
  }
}

function showPreviewImage(dataUrl) {
  els.previewImage.src = dataUrl;
  els.previewImage.classList.remove('hidden');
  els.previewPlaceholder.classList.add('hidden');
  els.analysisCard.classList.remove('hidden');
}

function showPreviewEmoji(emoji) {
  els.previewImage.classList.add('hidden');
  els.previewPlaceholder.textContent = emoji;
  els.previewPlaceholder.classList.remove('hidden');
  els.analysisCard.classList.remove('hidden');
}

function applyAnalysis(analysis, visionError) {
  els.analysisModeBadge.textContent = analysis.modeLabel || 'Análisis completado';
  els.analysisNote.textContent = analysis.notes || '';

  if (analysis.ean || state.currentBarcode) {
    els.barcodeBadge.textContent = `EAN: ${analysis.ean || state.currentBarcode}`;
    els.barcodeBadge.classList.remove('hidden');
  } else {
    els.barcodeBadge.classList.add('hidden');
  }

  if (visionError) {
    els.visionErrorAlert.textContent = `Aviso visión IA: ${visionError}. Puedes editar el producto manualmente abajo.`;
    els.visionErrorAlert.classList.remove('hidden');
  } else if (analysis.mode === 'local_manual') {
    els.visionErrorAlert.innerHTML =
      '<strong>Reconocimiento automático de foto desactivado:</strong> todavía no hay ninguna clave <code>GEMINI_API_KEY</code> configurada en Ajustes ni en Render. Escribe el producto manualmente abajo o añádela para que detecte la foto automáticamente.';
    els.visionErrorAlert.classList.remove('hidden');
  } else {
    els.visionErrorAlert.classList.add('hidden');
  }

  els.productNameInput.value = analysis.productName || '';
  els.categorySelect.value = analysis.category || 'general';
  els.refPriceInput.value = analysis.estimatedPriceIvaEur || 99;
  els.ipsiSelect.value = '';
}

async function runSample(sampleId) {
  const sample = state.samples.find((s) => s.id === sampleId);
  if (!sample) return;

  state.currentImageDataUrl = '';
  state.currentFilename = '';
  state.currentBarcode = sample.ean || '';

  showPreviewEmoji(sample.emoji);
  applyAnalysis(
    {
      modeLabel: 'Ejemplo interactivo',
      productName: sample.name,
      category: sample.category,
      estimatedPriceIvaEur: sample.referencePriceIvaEur,
      ean: sample.ean,
      notes: `${sample.description} Puedes cambiar el precio habitual o pulsar "Aparcar / Avisar oferta".`
    },
    null
  );

  await runComparison();
}

async function runComparison() {
  const productName = els.productNameInput.value.trim();
  if (!productName) {
    els.productNameInput.focus();
    return;
  }

  setLoading(true, 'Calculando coste real en Ceuta (directo, puente y Tax Free)…');
  try {
    const res = await fetch('/api/compare', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        productName,
        category: els.categorySelect.value,
        referencePriceIvaEur: Number(els.refPriceInput.value) || 99,
        ipsiRateOverride: els.ipsiSelect.value,
        onlyCeuta: state.onlyCeuta,
        sortBy: state.sortBy,
        serpApiKey: getLocalSerpKey()
      })
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'No se pudo comparar');
    state.currentComparison = data;
    renderComparison(data);
    els.resultsSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
  } catch (err) {
    alert(err.message || 'Error al comparar ofertas.');
  } finally {
    setLoading(false);
  }
}

function renderComparison(data) {
  els.resultsSection.classList.remove('hidden');
  els.resultsTitle.textContent = data.productName;
  const hiddenNote =
    data.filteredByCategoryCount > 0
      ? ` · ${data.filteredByCategoryCount} tiendas descartadas por no vender ${data.categoryLabel.toLowerCase()}`
      : '';
  els.resultsCount.textContent = `${data.summary.shippingToCeutaCount} de ${data.summary.totalStores} tiendas relevantes envían a Ceuta · IPSI ${data.ipsiRatePercent}%${hiddenNote}`;
  els.priceDisclaimer.textContent = data.exclusiveNotice
    ? `🏷️ ${data.exclusiveNotice}`
    : data.priceDisclaimer;
  els.googleShoppingLink.href = `https://www.google.es/search?tbm=shop&q=${encodeURIComponent(data.productName)}`;

  const rec = data.summary.recommendedStore;
  const recOffer = rec ? data.offers.find((o) => o.storeId === rec.storeId) : null;

  if (rec && recOffer) {
    els.winnerCard.innerHTML = `
      <div>
        <p class="winner-eyebrow">Mejor opción para Ceuta (precio + postventa)</p>
        <h2>${escapeHtml(recOffer.storeName)}</h2>
        <p class="winner-desc">${escapeHtml(recOffer.ceutaSummary)}</p>
        <div class="winner-stats">
          <div class="winner-stat">Est. en Ceuta: <strong>${fmtEur(recOffer.pricing.totalCeutaEur)}</strong></div>
          <div class="winner-stat">Postventa: <strong>${recOffer.postSaleScore}/100</strong></div>
          <div class="winner-stat">Envío: <strong>${escapeHtml(recOffer.ceutaLabel)}</strong></div>
        </div>
      </div>
      <div class="winner-actions">
        <a class="btn btn-white" href="${escapeHtml(recOffer.searchUrl)}" target="_blank" rel="noopener noreferrer">Ver precio real ↗</a>
        <button class="btn btn-ghost-white" type="button" id="parkWinnerBtn">Aparcar / Avisar oferta</button>
        <button class="btn btn-ghost-white" type="button" id="shareWinnerBtn">Compartir WhatsApp</button>
      </div>
    `;
    els.winnerCard.classList.remove('hidden');

    document.getElementById('parkWinnerBtn')?.addEventListener('click', () => {
      parkProduct({
        productName: data.productName,
        category: data.category,
        usualPriceEur: data.referencePriceIvaEur,
        currentPriceEur: recOffer.pricing.totalCeutaEur,
        bestStoreName: recOffer.shortName,
        searchUrl: recOffer.searchUrl
      });
    });

    document.getElementById('shareWinnerBtn')?.addEventListener('click', () => {
      shareWhatsApp(
        `🛒 ${data.productName}\n✅ Mejor opción Ceuta: ${recOffer.storeName}\n💶 Est. puesto en Ceuta: ${fmtEur(recOffer.pricing.totalCeutaEur)} (habitual ${fmtEur(data.referencePriceIvaEur)})\n🛡️ Postventa: ${recOffer.postSaleScore}/100 · ${recOffer.ceutaLabel}\n🔗 ${recOffer.searchUrl}`
      );
    });
  } else {
    els.winnerCard.classList.add('hidden');
  }

  // 3-way strip
  const tw = data.threeWay || {};
  els.threeWayGrid.innerHTML = `
    <div class="way-card">
      <div class="way-label">1. Envío directo a Ceuta</div>
      <div class="way-value">${tw.directBest ? fmtEur(tw.directBest.totalEur) : '—'}</div>
      <div class="way-sub">${tw.directBest ? `${escapeHtml(tw.directBest.storeName)} · ${escapeHtml(tw.directBest.note)}` : 'Sin tiendas directas'}</div>
    </div>
    <div class="way-card">
      <div class="way-label">2. Vía puente (RapidSur / Weuta)</div>
      <div class="way-value">${tw.bridgeBest ? fmtEur(tw.bridgeBest.totalEur) : '—'}</div>
      <div class="way-sub">${tw.bridgeBest ? `Ej. ${escapeHtml(tw.bridgeBest.storeName)} + porte/comisión est.` : 'No necesario'}</div>
    </div>
    <div class="way-card">
      <div class="way-label">3. Península + Tax Free</div>
      <div class="way-value">${tw.taxFree?.eligible ? fmtEur(tw.taxFree.netEur) : 'No aplica'}</div>
      <div class="way-sub">${tw.taxFree?.eligible ? `Devolución neta est.: ${fmtEur(tw.taxFree.estimatedRefundEur)}` : escapeHtml(tw.taxFree?.note || '')}</div>
    </div>
  `;

  els.offersGrid.innerHTML = data.offers
    .map((o) => {
      const p = o.pricing;
      const postBarClass = o.postSaleScore >= 85 ? '' : o.postSaleScore >= 65 ? 'bar-warn' : 'bar-muted';
      const overallBarClass = o.scores.overall >= 80 ? '' : o.scores.overall >= 60 ? 'bar-warn' : 'bar-muted';
      const priceLabel = o.ceutaShipping === 'no' ? 'Ref. península' : 'Est. en Ceuta';
      const priceSub =
        o.ceutaShipping === 'no'
          ? p.bridgeEstimatedEur
            ? `Vía puente est.: ${fmtEur(p.bridgeEstimatedEur)}`
            : 'No envía directo'
          : o.removesIva
            ? `Ahorra ${fmtEur(p.ivaSavedEur)} IVA`
            : 'IVA no descontado';

      return `
      <article class="offer-card ${o.isRecommendedBest ? 'is-best' : ''} ${o.ceutaShipping === 'no' ? 'is-no' : ''}">
        <div class="offer-top">
          <div class="offer-title-wrap">
            <h3>${escapeHtml(o.storeName)}</h3>
            <div class="offer-badges">
              ${o.isLivePrice ? '<span class="badge badge-live">En vivo</span>' : ''}
              ${o.isRecommendedBest ? '<span class="badge badge-best">★ Mejor opción</span>' : ''}
              ${o.isBestPriceCeuta && !o.isRecommendedBest ? '<span class="badge badge-neutral">Más barato</span>' : ''}
              <span class="badge ${shippingBadgeClass(o.ceutaShipping)}">${escapeHtml(o.ceutaLabel)}</span>
            </div>
          </div>
          <div class="offer-price-box">
            <span class="offer-price-label">${priceLabel}</span>
            <div class="offer-price">${fmtEur(p.totalCeutaEur)}</div>
            <span class="offer-price-sub">${escapeHtml(priceSub)}</span>
          </div>
        </div>

        <div class="score-row">
          <div class="metric">
            <div class="metric-head"><span>Postventa</span><span>${o.postSaleScore}/100</span></div>
            <div class="bar ${postBarClass}"><span style="width:${o.postSaleScore}%"></span></div>
          </div>
          <div class="metric">
            <div class="metric-head"><span>Total</span><span>${o.scores.overall}/100</span></div>
            <div class="bar ${overallBarClass}"><span style="width:${o.scores.overall}%"></span></div>
          </div>
        </div>

        <p class="offer-summary">${escapeHtml(o.ceutaSummary)}</p>

        <div class="offer-breakdown">
          ${
            o.ceutaShipping === 'no'
              ? `<span>Devoluciones: ${o.returnDays} días</span><span>Garantía: ${o.warrantyYears} años</span>`
              : `<span>Sin IVA: ${fmtEur(p.priceExIvaEur)}</span>
                 <span>Envío: ${fmtEur(p.shippingEur)}</span>
                 <span>IPSI (${p.ipsiRatePercent}%): ${fmtEur(p.estimatedIpsiEur)}</span>
                 <span>DUA est.: ${fmtEur(p.estimatedDuaEur)}</span>`
          }
        </div>

        <div class="offer-actions">
          <button class="btn btn-secondary btn-sm" type="button" data-detail-id="${escapeHtml(o.storeId)}">Ver detalle</button>
          <a class="btn btn-primary btn-sm" href="${escapeHtml(o.searchUrl)}" target="_blank" rel="noopener noreferrer">Ver precio real ↗</a>
        </div>
      </article>`;
    })
    .join('');
}

function openDetailModal(storeId) {
  const o = state.currentComparison?.offers?.find((x) => x.storeId === storeId);
  if (!o) return;
  const p = o.pricing;

  els.detailTitle.textContent = o.storeName;
  els.detailBody.innerHTML = `
    <div class="offer-badges" style="margin-bottom:12px;">
      <span class="badge ${shippingBadgeClass(o.ceutaShipping)}">${escapeHtml(o.ceutaLabel)}</span>
      <span class="badge badge-neutral">Postventa ${o.postSaleScore}/100</span>
      <span class="badge badge-neutral">${o.trustRating}/5 valoración</span>
      <span class="badge badge-neutral">${escapeHtml(o.deliveryDays)}</span>
    </div>

    <p style="margin:0 0 12px;font-size:14px;">${escapeHtml(o.ceutaSummary)}</p>

    <h3 style="margin:12px 0 4px;font-size:14px;">Desglose orientativo puesto en Ceuta</h3>
    <table class="detail-table">
      <tbody>
        <tr><td>PVP península (con ${p.ivaRatePercent}% IVA)</td><td>${fmtEur(p.pvpIvaEur)}</td></tr>
        ${
          o.ceutaShipping === 'no'
            ? `<tr><td>Envío directo a Ceuta</td><td>No disponible</td></tr>
               ${p.bridgeEstimatedEur ? `<tr class="total"><td>Estimado vía puente (RapidSur/Weuta)</td><td>${fmtEur(p.bridgeEstimatedEur)}</td></tr>` : ''}`
            : `<tr><td>Base tras IVA (${o.removesIva ? 'descontado' : 'no descontado'})</td><td>${fmtEur(p.priceExIvaEur)}</td></tr>
               <tr><td>Envío (${escapeHtml(o.carrier)})</td><td>${fmtEur(p.shippingEur)}</td></tr>
               <tr><td>IPSI estimado (${p.ipsiRatePercent}%)</td><td>${fmtEur(p.estimatedIpsiEur)}</td></tr>
               <tr><td>Gestión DUA importación est.</td><td>${fmtEur(p.estimatedDuaEur)}</td></tr>
               <tr class="total"><td>Total estimado en Ceuta</td><td>${fmtEur(p.totalCeutaEur)}</td></tr>`
        }
      </tbody>
    </table>

    <h3 style="margin:12px 0 4px;font-size:14px;">Postventa y devoluciones desde Ceuta</h3>
    <p style="margin:0 0 8px;font-size:13.5px;color:var(--text-muted);">
      <strong>Devolución:</strong> ${escapeHtml(o.returnFromCeuta)} ·
      <strong>Plazo:</strong> ${o.returnDays} días ·
      <strong>Garantía:</strong> ${o.warrantyYears} años
    </p>

    <strong style="font-size:13px;color:var(--yes-text);">Puntos fuertes</strong>
    <ul class="detail-list">${o.postSalePros.map((x) => `<li>${escapeHtml(x)}</li>`).join('')}</ul>

    <strong style="font-size:13px;color:var(--cond-text);">Qué vigilar antes de pagar</strong>
    <ul class="detail-list">${o.postSaleWarnings.map((x) => `<li>${escapeHtml(x)}</li>`).join('')}</ul>

    <div class="modal-actions">
      <a class="btn btn-secondary" href="${escapeHtml(o.policyUrl)}" target="_blank" rel="noopener noreferrer">Política de envíos</a>
      <a class="btn btn-primary" href="${escapeHtml(o.searchUrl)}" target="_blank" rel="noopener noreferrer">Buscar en tienda ↗</a>
    </div>
  `;

  els.detailModal.classList.remove('hidden');
}

function setCamMode(mode) {
  state.camMode = mode;
  document.querySelectorAll('.cam-mode-btn').forEach((b) => {
    b.classList.toggle('active', b.dataset.camMode === mode);
  });
  els.cameraFrame.classList.toggle('barcode', mode === 'barcode');
  els.cameraModalTitle.textContent = mode === 'barcode' ? 'Escáner de código de barras' : 'Fotografiar producto';
  els.shutterBtn.classList.toggle('hidden', mode === 'barcode');
  els.scanStatus.classList.toggle('hidden', mode !== 'barcode');

  stopBarcodeLoop();
  if (mode === 'barcode') startBarcodeLoop();
}

function startBarcodeLoop() {
  if (!('BarcodeDetector' in window)) {
    els.scanStatus.textContent = 'Tu navegador no soporta escáner en vivo · usa "Foto"';
    return;
  }
  els.scanStatus.textContent = 'Apunta al código de barras…';
  const detector = new window.BarcodeDetector({
    formats: ['ean_13', 'ean_8', 'upc_a', 'upc_e', 'code_128', 'qr_code']
  });

  state.barcodeTimer = setInterval(async () => {
    if (!els.cameraVideo.videoWidth || state.camMode !== 'barcode') return;
    try {
      const codes = await detector.detect(els.cameraVideo);
      if (codes && codes.length > 0 && codes[0].rawValue) {
        els.scanStatus.textContent = `¡Detectado: ${codes[0].rawValue}!`;
        stopBarcodeLoop();
        handleScannedBarcode(codes[0].rawValue);
      }
    } catch {}
  }, 450);
}

function stopBarcodeLoop() {
  if (state.barcodeTimer) {
    clearInterval(state.barcodeTimer);
    state.barcodeTimer = null;
  }
}

async function openCamera() {
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    els.cameraNativeInput.click();
    return;
  }
  try {
    await startCameraStream();
    els.cameraModal.classList.remove('hidden');
    setCamMode('photo');
  } catch {
    els.cameraNativeInput.click();
  }
}

async function startCameraStream() {
  stopCameraStream();
  state.cameraStream = await navigator.mediaDevices.getUserMedia({
    video: { facingMode: state.facingMode },
    audio: false
  });
  els.cameraVideo.srcObject = state.cameraStream;
}

function stopCameraStream() {
  stopBarcodeLoop();
  if (state.cameraStream) {
    state.cameraStream.getTracks().forEach((t) => t.stop());
    state.cameraStream = null;
  }
  els.cameraVideo.srcObject = null;
}

function closeCameraModal() {
  stopCameraStream();
  els.cameraModal.classList.add('hidden');
}

function captureFromCamera() {
  const video = els.cameraVideo;
  if (!video.videoWidth || !video.videoHeight) return;
  const canvas = els.cameraCanvas;
  canvas.width = video.videoWidth;
  canvas.height = video.videoHeight;
  canvas.getContext('2d').drawImage(video, 0, 0, canvas.width, canvas.height);

  canvas.toBlob(
    (blob) => {
      closeCameraModal();
      if (blob) handleImageFile(new File([blob], 'captura.jpg', { type: 'image/jpeg' }));
    },
    'image/jpeg',
    0.88
  );
}

function openSettingsModal() {
  els.geminiKeyInput.value = getLocalApiKey();
  els.geminiModelSelect.value = getLocalModel();
  els.serpApiKeyInput.value = getLocalSerpKey();
  els.settingsServerStatus.textContent =
    `Servidor Gemini: ${state.hasServerGeminiKey ? 'Activo ✓' : 'No configurado'} · ` +
    `Precios en vivo (SerpApi): ${state.hasServerSerpApiKey ? 'Activo ✓' : 'No configurado'}. ` +
    `Las claves locales se guardan solo en tu navegador.`;
  els.settingsModal.classList.remove('hidden');
}

function bindEvents() {
  els.navTabs.forEach((btn) => {
    btn.addEventListener('click', () => switchView(btn.dataset.view));
  });
  document.getElementById('brandLink').addEventListener('click', (e) => {
    e.preventDefault();
    switchView('search');
  });

  els.openCameraBtn.addEventListener('click', openCamera);
  els.closeCameraBtn.addEventListener('click', closeCameraModal);
  els.shutterBtn.addEventListener('click', captureFromCamera);
  document.querySelectorAll('.cam-mode-btn').forEach((b) => {
    b.addEventListener('click', () => setCamMode(b.dataset.camMode));
  });
  els.flipCameraBtn.addEventListener('click', () => {
    state.facingMode = state.facingMode === 'environment' ? 'user' : 'environment';
    startCameraStream().catch(() => {});
  });
  els.nativeCamFallbackBtn.addEventListener('click', () => {
    closeCameraModal();
    els.cameraNativeInput.click();
  });

  els.cameraNativeInput.addEventListener('change', (e) => {
    if (e.target.files?.[0]) handleImageFile(e.target.files[0]);
    e.target.value = '';
  });
  els.fileInput.addEventListener('change', (e) => {
    if (e.target.files?.[0]) handleImageFile(e.target.files[0]);
    e.target.value = '';
  });

  els.linkCheckForm.addEventListener('submit', handleLinkCheck);

  ['dragenter', 'dragover'].forEach((evt) => {
    els.dropZone.addEventListener(evt, (e) => {
      e.preventDefault();
      els.dropZone.classList.add('dragover');
    });
  });
  ['dragleave', 'drop'].forEach((evt) => {
    els.dropZone.addEventListener(evt, (e) => {
      e.preventDefault();
      els.dropZone.classList.remove('dragover');
    });
  });
  els.dropZone.addEventListener('drop', (e) => {
    if (e.dataTransfer?.files?.[0]) handleImageFile(e.dataTransfer.files[0]);
  });

  document.addEventListener('paste', (e) => {
    for (const item of e.clipboardData?.items || []) {
      if (item.type.startsWith('image/')) {
        handleImageFile(item.getAsFile());
        break;
      }
    }
  });

  els.samplePills.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-sample-id]');
    if (btn) runSample(btn.dataset.sampleId);
  });

  els.clearImageBtn.addEventListener('click', () => {
    state.currentImageDataUrl = '';
    state.currentFilename = '';
    state.currentBarcode = '';
    els.analysisCard.classList.add('hidden');
    els.resultsSection.classList.add('hidden');
  });

  els.confirmProductForm.addEventListener('submit', (e) => {
    e.preventDefault();
    runComparison();
  });

  document.querySelectorAll('.toolbar .seg-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.toolbar .seg-btn').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      state.sortBy = btn.dataset.sort;
      if (state.currentComparison) runComparison();
    });
  });

  els.onlyCeutaToggle.addEventListener('change', () => {
    state.onlyCeuta = els.onlyCeutaToggle.checked;
    if (state.currentComparison) runComparison();
  });

  // Watchlist events
  els.checkAllWatchBtn.addEventListener('click', checkAllWatch);
  els.enableNotifBtn.addEventListener('click', async () => {
    if (!('Notification' in window)) {
      alert('Este navegador no admite notificaciones locales.');
      return;
    }
    const perm = await Notification.requestPermission();
    els.enableNotifBtn.textContent = perm === 'granted' ? 'Avisos activados ✓' : 'Avisos bloqueados';
  });

  els.watchManualForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const productName = els.watchNameInput.value.trim();
    const usualPriceEur = Number(els.watchUsualInput.value);
    const targetPriceEur = els.watchTargetInput.value ? Number(els.watchTargetInput.value) : null;
    if (!productName || !usualPriceEur) return;

    const res = await fetch('/api/watchlist', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ productName, usualPriceEur, targetPriceEur })
    });
    const data = await res.json();
    if (res.ok) {
      state.watchlist = data.items || [];
      saveLocalWatchlist(state.watchlist);
      renderWatchlist();
      els.watchManualForm.reset();
    }
  });

  els.watchGrid.addEventListener('click', (e) => {
    const checkBtn = e.target.closest('[data-watch-check]');
    if (checkBtn) return checkOneWatch(checkBtn.dataset.watchCheck);
    const recBtn = e.target.closest('[data-watch-record]');
    if (recBtn) return recordPricePrompt(recBtn.dataset.watchRecord);
    const delBtn = e.target.closest('[data-watch-del]');
    if (delBtn) return removeWatch(delBtn.dataset.watchDel);
    const waBtn = e.target.closest('[data-watch-wa]');
    if (waBtn) {
      const item = state.watchlist.find((x) => x.id === waBtn.dataset.watchWa);
      if (item) {
        shareWhatsApp(
          `🔔 Seguimiento FotoPrecio Ceuta: ${item.productName}\nEstado: ${item.statusLabel}\nActual: ${fmtEur(item.currentPriceEur)} (habitual ${fmtEur(item.usualPriceEur)})\nTienda: ${item.bestStoreName}${item.searchUrl ? `\n${item.searchUrl}` : ''}`
        );
      }
    }
  });

  document.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-detail-id]');
    if (btn) openDetailModal(btn.dataset.detailId);
  });

  els.closeDetailBtn.addEventListener('click', () => els.detailModal.classList.add('hidden'));
  els.detailModal.addEventListener('click', (e) => {
    if (e.target === els.detailModal) els.detailModal.classList.add('hidden');
  });

  els.openSettingsBtn.addEventListener('click', openSettingsModal);
  els.closeSettingsBtn.addEventListener('click', () => els.settingsModal.classList.add('hidden'));
  els.settingsModal.addEventListener('click', (e) => {
    if (e.target === els.settingsModal) els.settingsModal.classList.add('hidden');
  });

  els.settingsForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const gKey = els.geminiKeyInput.value.trim();
    const sKey = els.serpApiKeyInput.value.trim();
    if (gKey) localStorage.setItem(STORAGE_KEY_API, gKey);
    else localStorage.removeItem(STORAGE_KEY_API);
    if (sKey) localStorage.setItem(STORAGE_KEY_SERP, sKey);
    else localStorage.removeItem(STORAGE_KEY_SERP);
    localStorage.setItem(STORAGE_KEY_MODEL, els.geminiModelSelect.value);
    updateAiDot();
    els.settingsModal.classList.add('hidden');
  });

  els.clearKeyBtn.addEventListener('click', () => {
    localStorage.removeItem(STORAGE_KEY_API);
    localStorage.removeItem(STORAGE_KEY_SERP);
    els.geminiKeyInput.value = '';
    els.serpApiKeyInput.value = '';
    updateAiDot();
  });

  els.storeSearchInput.addEventListener('input', () => {
    state.storeQuery = els.storeSearchInput.value;
    renderDirectory();
  });

  els.storeFilterGroup.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-filter]');
    if (!btn) return;
    els.storeFilterGroup.querySelectorAll('.seg-btn').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    state.storeFilter = btn.dataset.filter;
    renderDirectory();
  });
}

init();
