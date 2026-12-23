const STORAGE_KEY_API = 'fotoprecio_gemini_key';
const STORAGE_KEY_MODEL = 'fotoprecio_gemini_model';

const state = {
  hasServerGeminiKey: false,
  categories: {},
  samples: [],
  stores: [],
  forwardingServices: [],
  currentImageDataUrl: '',
  currentFilename: '',
  currentBarcode: '',
  currentComparison: null,
  sortBy: 'balanced',
  onlyCeuta: false,
  storeFilter: 'all',
  storeQuery: '',
  cameraStream: null,
  facingMode: 'environment'
};

const els = {
  navTabs: document.querySelectorAll('.nav-tab'),
  viewSearch: document.getElementById('viewSearch'),
  viewStores: document.getElementById('viewStores'),
  aiStatusDot: document.getElementById('aiStatusDot'),
  dropZone: document.getElementById('dropZone'),
  openCameraBtn: document.getElementById('openCameraBtn'),
  cameraNativeInput: document.getElementById('cameraNativeInput'),
  fileInput: document.getElementById('fileInput'),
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
  resultsTitle: document.getElementById('resultsTitle'),
  resultsCount: document.getElementById('resultsCount'),
  priceDisclaimer: document.getElementById('priceDisclaimer'),
  offersGrid: document.getElementById('offersGrid'),
  onlyCeutaToggle: document.getElementById('onlyCeutaToggle'),
  googleShoppingLink: document.getElementById('googleShoppingLink'),
  storeSearchInput: document.getElementById('storeSearchInput'),
  storeFilterGroup: document.getElementById('storeFilterGroup'),
  directoryGrid: document.getElementById('directoryGrid'),
  forwardingList: document.getElementById('forwardingList'),
  cameraModal: document.getElementById('cameraModal'),
  cameraVideo: document.getElementById('cameraVideo'),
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
  return localStorage.getItem(STORAGE_KEY_MODEL) || 'gemini-2.5-flash';
}

function updateAiDot() {
  const active = state.hasServerGeminiKey || Boolean(getLocalApiKey());
  els.aiStatusDot.classList.toggle('online', active);
}

function shippingBadgeClass(status) {
  if (status === 'yes') return 'badge-yes';
  if (status === 'conditional') return 'badge-cond';
  return 'badge-no';
}

function setLoading(show, text = 'Analizando imagen y comprobando envíos a Ceuta…') {
  els.loadingText.textContent = text;
  els.loadingBox.classList.toggle('hidden', !show);
}

function switchView(viewName) {
  els.navTabs.forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.view === viewName);
  });
  els.viewSearch.classList.toggle('active', viewName === 'search');
  els.viewStores.classList.toggle('active', viewName === 'stores');
}

async function init() {
  try {
    const res = await fetch('/api/bootstrap');
    const data = await res.json();
    state.hasServerGeminiKey = Boolean(data.hasServerGeminiKey);
    state.categories = data.categories || {};
    state.samples = data.samples || [];
    state.stores = data.stores || [];
    state.forwardingServices = data.forwardingServices || [];

    renderCategories();
    renderSamples();
    renderDirectory();
    renderForwarding();
    updateAiDot();
  } catch (err) {
    console.error('Error cargando datos iniciales:', err);
  }

  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('/sw.js').catch(() => {});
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

function renderForwarding() {
  els.forwardingList.innerHTML = state.forwardingServices
    .map(
      (f) => `
      <div class="forwarding-item">
        <a href="${escapeHtml(f.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(f.name)} ↗</a>
        <p>${escapeHtml(f.description)}</p>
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
    state.currentFilename = file.name || 'foto-camara.jpg';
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
        geminiModel: getLocalModel()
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
      notes: `${sample.description} Puedes cambiar el precio base o probar el filtro "Solo envían a Ceuta".`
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

  setLoading(true, 'Calculando precio real en Ceuta y fiabilidad postventa…');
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
        sortBy: state.sortBy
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
  els.resultsCount.textContent = `${data.summary.shippingToCeutaCount} de ${data.summary.totalStores} tiendas envían o pueden enviar a Ceuta · IPSI aplicado ${data.ipsiRatePercent}%`;
  els.priceDisclaimer.textContent = data.priceDisclaimer;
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
          <div class="winner-stat">Est. puesto en Ceuta: <strong>${fmtEur(recOffer.pricing.totalCeutaEur)}</strong></div>
          <div class="winner-stat">Postventa: <strong>${recOffer.postSaleScore}/100</strong></div>
          <div class="winner-stat">Envío: <strong>${escapeHtml(recOffer.ceutaLabel)}</strong></div>
        </div>
      </div>
      <div class="winner-actions">
        <a class="btn btn-white" href="${escapeHtml(recOffer.searchUrl)}" target="_blank" rel="noopener noreferrer">Ver precio real ↗</a>
        <button class="btn btn-ghost-white" type="button" data-detail-id="${escapeHtml(recOffer.storeId)}">Desglose fiscal</button>
      </div>
    `;
    els.winnerCard.classList.remove('hidden');
  } else {
    els.winnerCard.classList.add('hidden');
  }

  els.offersGrid.innerHTML = data.offers
    .map((o) => {
      const p = o.pricing;
      const postBarClass = o.postSaleScore >= 85 ? '' : o.postSaleScore >= 65 ? 'bar-warn' : 'bar-muted';
      const overallBarClass = o.scores.overall >= 80 ? '' : o.scores.overall >= 60 ? 'bar-warn' : 'bar-muted';
      const priceLabel = o.ceutaShipping === 'no' ? 'Ref. península' : 'Est. en Ceuta';
      const priceSub =
        o.ceutaShipping === 'no'
          ? 'No envía directo'
          : o.removesIva
            ? `Ahorra ${fmtEur(p.ivaSavedEur)} IVA`
            : 'IVA no descontado';

      return `
      <article class="offer-card ${o.isRecommendedBest ? 'is-best' : ''} ${o.ceutaShipping === 'no' ? 'is-no' : ''}">
        <div class="offer-top">
          <div class="offer-title-wrap">
            <h3>${escapeHtml(o.storeName)}</h3>
            <div class="offer-badges">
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
            <div class="metric-head">
              <span>Postventa</span>
              <span>${o.postSaleScore}/100</span>
            </div>
            <div class="bar ${postBarClass}"><span style="width:${o.postSaleScore}%"></span></div>
          </div>
          <div class="metric">
            <div class="metric-head">
              <span>Puntuación total</span>
              <span>${o.scores.overall}/100</span>
            </div>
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
        <tr><td>PVP península estimado (con ${p.ivaRatePercent}% IVA)</td><td>${fmtEur(p.pvpIvaEur)}</td></tr>
        ${
          o.ceutaShipping === 'no'
            ? `<tr><td>Envío directo a Ceuta</td><td>No disponible</td></tr>`
            : `<tr><td>Base después de IVA (${o.removesIva ? 'descontado' : 'no descontado'})</td><td>${fmtEur(p.priceExIvaEur)}</td></tr>
               <tr><td>Gastos de envío estimados (${escapeHtml(o.carrier)})</td><td>${fmtEur(p.shippingEur)}</td></tr>
               <tr><td>IPSI estimado (${p.ipsiRatePercent}%)</td><td>${fmtEur(p.estimatedIpsiEur)}</td></tr>
               <tr><td>Gestión DUA importación estimada</td><td>${fmtEur(p.estimatedDuaEur)}</td></tr>
               <tr class="total"><td>Total estimado en Ceuta</td><td>${fmtEur(p.totalCeutaEur)}</td></tr>`
        }
      </tbody>
    </table>

    <h3 style="margin:12px 0 4px;font-size:14px;">Postventa y devoluciones desde Ceuta</h3>
    <p style="margin:0 0 8px;font-size:13.5px;color:var(--text-muted);">
      <strong>Dificultad de devolución:</strong> ${escapeHtml(o.returnFromCeuta)} ·
      <strong>Plazo:</strong> ${o.returnDays} días ·
      <strong>Garantía:</strong> ${o.warrantyYears} años
    </p>

    <strong style="font-size:13px;color:var(--yes-text);">Puntos fuertes</strong>
    <ul class="detail-list">
      ${o.postSalePros.map((x) => `<li>${escapeHtml(x)}</li>`).join('')}
    </ul>

    <strong style="font-size:13px;color:var(--cond-text);">Qué vigilar antes de pagar</strong>
    <ul class="detail-list">
      ${o.postSaleWarnings.map((x) => `<li>${escapeHtml(x)}</li>`).join('')}
    </ul>

    ${
      o.ceutaShipping === 'no'
        ? `<div class="alert alert-warning">
             <strong>¿Quieres comprar aquí igualmente?</strong> Puedes usar un servicio puente como
             <a href="https://www.rapidsur.com" target="_blank" rel="noopener noreferrer">RapidSur</a> o
             <a href="https://www.weuta.es" target="_blank" rel="noopener noreferrer">Weuta</a>, sumando su tarifa y aduana al precio.
           </div>`
        : ''
    }

    <div class="modal-actions">
      <a class="btn btn-secondary" href="${escapeHtml(o.policyUrl)}" target="_blank" rel="noopener noreferrer">Política de envíos</a>
      <a class="btn btn-primary" href="${escapeHtml(o.searchUrl)}" target="_blank" rel="noopener noreferrer">Buscar producto en tienda ↗</a>
    </div>
  `;

  els.detailModal.classList.remove('hidden');
}

async function openCamera() {
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    els.cameraNativeInput.click();
    return;
  }

  try {
    await startCameraStream();
    els.cameraModal.classList.remove('hidden');
  } catch {
    // Fallback limpio al selector nativo de cámara del móvil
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
  const ctx = canvas.getContext('2d');
  ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

  canvas.toBlob(
    (blob) => {
      closeCameraModal();
      if (blob) {
        const file = new File([blob], 'foto-camara.jpg', { type: 'image/jpeg' });
        handleImageFile(file);
      }
    },
    'image/jpeg',
    0.88
  );
}

function openSettingsModal() {
  els.geminiKeyInput.value = getLocalApiKey();
  els.geminiModelSelect.value = getLocalModel();
  els.settingsServerStatus.textContent = state.hasServerGeminiKey
    ? 'El servidor ya tiene configurada una clave GEMINI_API_KEY en .env. Puedes dejar el campo vacío o usar tu propia clave.'
    : 'Sin clave de IA configurada: la app funciona en modo local con lector de códigos de barras, edición manual y ejemplos. Añade tu clave gratuita/propia de Google AI Studio (Gemini) para identificar cualquier foto automáticamente.';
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
  els.flipCameraBtn.addEventListener('click', () => {
    state.facingMode = state.facingMode === 'environment' ? 'user' : 'environment';
    startCameraStream().catch(() => {});
  });
  els.nativeCamFallbackBtn.addEventListener('click', () => {
    closeCameraModal();
    els.cameraNativeInput.click();
  });

  els.cameraNativeInput.addEventListener('change', (e) => {
    const file = e.target.files?.[0];
    if (file) handleImageFile(file);
    e.target.value = '';
  });

  els.fileInput.addEventListener('change', (e) => {
    const file = e.target.files?.[0];
    if (file) handleImageFile(file);
    e.target.value = '';
  });

  // Drag & drop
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
    const file = e.dataTransfer?.files?.[0];
    if (file) handleImageFile(file);
  });

  // Pegar imagen con Ctrl+V
  document.addEventListener('paste', (e) => {
    const items = e.clipboardData?.items || [];
    for (const item of items) {
      if (item.type.startsWith('image/')) {
        const file = item.getAsFile();
        if (file) handleImageFile(file);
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
    const key = els.geminiKeyInput.value.trim();
    if (key) localStorage.setItem(STORAGE_KEY_API, key);
    else localStorage.removeItem(STORAGE_KEY_API);
    localStorage.setItem(STORAGE_KEY_MODEL, els.geminiModelSelect.value);
    updateAiDot();
    els.settingsModal.classList.add('hidden');
  });

  els.clearKeyBtn.addEventListener('click', () => {
    localStorage.removeItem(STORAGE_KEY_API);
    els.geminiKeyInput.value = '';
    updateAiDot();
  });

  // Directorio tiendas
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
