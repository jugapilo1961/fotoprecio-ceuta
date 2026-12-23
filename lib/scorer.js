/**
 * Motor de comparación y puntuación transparente (v2):
 * - Precio real estimado puesto en Ceuta (descuento de IVA si aplica + envío + IPSI + DUA).
 * - Comparativa de 3 vías: Envío directo vs Servicio puente (RapidSur/Weuta) vs Tax Free en península.
 * - Fiabilidad postventa del vendedor (0–100).
 * - Disponibilidad real de envío a Ceuta.
 */

const { STORES, EXCLUSIVE_BRANDS, IPSI_RATES, CATEGORY_LABELS, DUA_ESTIMATES_BY_CARRIER } = require('./stores');

function round2(n) {
  return Math.round(n * 100) / 100;
}

function buildSearchUrl(store, query) {
  const encoded = encodeURIComponent(query.trim());
  return store.searchUrlTemplate.replace('{query}', encoded);
}

function deterministicVariance(productName, storeId) {
  const str = `${productName}|${storeId}`;
  let h = 2166136261;
  for (let i = 0; i < str.length; i += 1) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  const norm = ((h >>> 0) % 1000) / 1000;
  return 0.97 + norm * 0.06;
}

function compareOffers({
  productName,
  category = 'general',
  referencePriceIvaEur = 99,
  ipsiRateOverride = null,
  onlyCeuta = false,
  sortBy = 'balanced',
  liveOffers = null
}) {
  const safeName = (productName || 'Producto').trim();
  const nameLower = safeName.toLowerCase();

  // Detecta marcas propias / exclusivas (ej: Hacendado -> Mercadona, Quechua -> Decathlon, Parkside -> Lidl)
  const exclusiveMatch = EXCLUSIVE_BRANDS.find((rule) =>
    rule.keywords.some((kw) => nameLower.includes(kw))
  ) || null;

  const detectedCat =
    category && category !== 'general' && CATEGORY_LABELS[category]
      ? category
      : exclusiveMatch?.category || 'general';
  const safeCategory = CATEGORY_LABELS[detectedCat] ? detectedCat : 'general';

  // Filtramos estrictamente los comercios que REALMENTE venden esa categoría
  let candidateStores =
    safeCategory === 'general'
      ? STORES
      : STORES.filter((s) => s.categories.includes(safeCategory));

  // Si es marca exclusiva de una cadena (ej. Hacendado -> Mercadona), priorizamos SOLO ese establecimiento
  // (y opcionalmente un aviso claro en lugar de mostrar tiendas que no lo venden)
  if (exclusiveMatch) {
    const exactStore = STORES.find((s) => s.id === exclusiveMatch.storeId);
    if (exactStore) {
      candidateStores = [exactStore];
    }
  }

  if (candidateStores.length === 0) {
    candidateStores = STORES.filter((s) => s.id === 'amazon-es' || s.id === 'elcorteingles');
  }

  const baseIvaPrice = Math.max(1, Number(referencePriceIvaEur) || 99);
  const ivaRate =
    safeCategory === 'libros' ? 0.04 : safeCategory === 'alimentacion' || safeCategory === 'farmacia' ? 0.1 : 0.21;
  const ipsiRate =
    ipsiRateOverride !== null && ipsiRateOverride !== '' && !Number.isNaN(Number(ipsiRateOverride))
      ? Math.max(0, Math.min(0.15, Number(ipsiRateOverride)))
      : IPSI_RATES[safeCategory] ?? 0.08;

  const forwardingFeeAvg = 11.5;

  const rawOffers = candidateStores.map((store) => {
    const matchesCategory = true;

    // Si hay precios reales de SerpApi para esta tienda, los priorizamos
    const liveMatch = Array.isArray(liveOffers)
      ? liveOffers.find((l) => l.storeId === store.id)
      : null;

    const variance = deterministicVariance(safeName, store.id);
    const pvpIvaEur = liveMatch
      ? round2(liveMatch.priceEur)
      : round2(baseIvaPrice * store.priceFactor * variance);

    const priceExIvaEur = store.removesIva ? round2(pvpIvaEur / (1 + ivaRate)) : pvpIvaEur;
    const ivaSavedEur = store.removesIva ? round2(pvpIvaEur - priceExIvaEur) : 0;

    // 1) Envío directo a Ceuta
    const shippingEur = store.ceutaShipping === 'no' ? 0 : store.estimatedShippingEur;
    const estimatedIpsiEur =
      store.ceutaShipping === 'no' ? 0 : round2((priceExIvaEur + shippingEur) * ipsiRate);
    const estimatedDuaEur =
      store.ceutaShipping === 'no' || store.includesImportDua ? 0 : store.estimatedDuaFeeEur;

    const totalCeutaEur =
      store.ceutaShipping === 'no'
        ? pvpIvaEur
        : round2(priceExIvaEur + shippingEur + estimatedIpsiEur + estimatedDuaEur);

    // 2) Alternativa vía servicio puente (RapidSur / Weuta) para tiendas que no envían directo
    const bridgeEstimatedEur =
      store.ceutaShipping === 'no'
        ? round2(pvpIvaEur + forwardingFeeAvg + pvpIvaEur * ipsiRate * 0.5)
        : null;

    // Descuento vs precio habitual de referencia (útil para detectar ofertas)
    const diffVsRefEur = round2(pvpIvaEur - baseIvaPrice);
    const diffVsRefPct = round2(((pvpIvaEur - baseIvaPrice) / baseIvaPrice) * 100);

    return {
      storeId: store.id,
      storeName: store.name,
      shortName: store.shortName,
      badge: store.badge,
      isLivePrice: Boolean(liveMatch),
      matchesCategory,
      searchUrl: liveMatch?.link || buildSearchUrl(store, safeName),
      policyUrl: store.policyUrl,
      ceutaShipping: store.ceutaShipping,
      ceutaLabel: store.ceutaLabel,
      ceutaSummary: store.ceutaSummary,
      removesIva: store.removesIva,
      includesExportDua: store.includesExportDua,
      includesImportDua: store.includesImportDua,
      deliveryDays: store.deliveryDays,
      carrier: store.carrier,
      sellerType: store.sellerType,
      postSaleScore: store.postSaleScore,
      trustRating: store.trustRating,
      returnDays: store.returnDays,
      warrantyYears: store.warrantyYears,
      returnFromCeuta: store.returnFromCeuta,
      postSalePros: store.postSalePros,
      postSaleWarnings: store.postSaleWarnings,
      verifiedNote: store.verifiedNote,
      pricing: {
        isEstimate: !liveMatch,
        pvpIvaEur,
        ivaRatePercent: round2(ivaRate * 100),
        ivaSavedEur,
        priceExIvaEur,
        shippingEur,
        ipsiRatePercent: round2(ipsiRate * 100),
        estimatedIpsiEur,
        estimatedDuaEur,
        totalCeutaEur,
        bridgeEstimatedEur,
        diffVsRefEur,
        diffVsRefPct
      }
    };
  });

  const shippable = rawOffers.filter((o) => o.ceutaShipping !== 'no');
  const minPrice = shippable.length ? Math.min(...shippable.map((o) => o.pricing.totalCeutaEur)) : 0;
  const maxPrice = shippable.length ? Math.max(...shippable.map((o) => o.pricing.totalCeutaEur)) : 1;
  const span = Math.max(1, maxPrice - minPrice);

  let scored = rawOffers.map((offer) => {
    const priceScore =
      offer.ceutaShipping === 'no'
        ? 45
        : Math.round(100 - ((offer.pricing.totalCeutaEur - minPrice) / span) * 42);

    const shippingBonus =
      offer.ceutaShipping === 'yes' ? 100 : offer.ceutaShipping === 'conditional' ? 76 : 15;

    const overallScore = Math.round(
      offer.postSaleScore * 0.4 + priceScore * 0.35 + shippingBonus * 0.25
    );

    return {
      ...offer,
      scores: {
        overall: overallScore,
        price: priceScore,
        postSale: offer.postSaleScore,
        shipping: shippingBonus
      },
      isRecommendedBest: false,
      isBestPriceCeuta: false,
      isBestPostSaleCeuta: false
    };
  });

  const shippableScored = scored.filter((o) => o.ceutaShipping !== 'no');
  if (shippableScored.length > 0) {
    const bestBalanced = [...shippableScored].sort((a, b) => b.scores.overall - a.scores.overall)[0];
    const bestPrice = [...shippableScored].sort(
      (a, b) => a.pricing.totalCeutaEur - b.pricing.totalCeutaEur
    )[0];
    const bestPostSale = [...shippableScored].sort((a, b) => b.postSaleScore - a.postSaleScore)[0];

    scored = scored.map((o) => ({
      ...o,
      isRecommendedBest: o.storeId === bestBalanced.storeId,
      isBestPriceCeuta: o.storeId === bestPrice.storeId,
      isBestPostSaleCeuta: o.storeId === bestPostSale.storeId
    }));
  }

  // 3) Estimación Tax Free en península (solo orientativa cuando compensa)
  const netPeninsulaExIva = round2(baseIvaPrice / (1 + ivaRate));
  // Las operadoras de Tax Free devuelven aprox. 10%–14% neto del PVP (después de comisión)
  const taxFreeEstimatedRefund = baseIvaPrice >= 90 ? round2((baseIvaPrice - netPeninsulaExIva) * 0.72) : 0;
  const taxFreeNetPrice = round2(baseIvaPrice - taxFreeEstimatedRefund);

  if (onlyCeuta) {
    scored = scored.filter((o) => o.ceutaShipping !== 'no');
  }

  scored.sort((a, b) => {
    if (sortBy === 'price') {
      const aShip = a.ceutaShipping === 'no' ? 1 : 0;
      const bShip = b.ceutaShipping === 'no' ? 1 : 0;
      if (aShip !== bShip) return aShip - bShip;
      return a.pricing.totalCeutaEur - b.pricing.totalCeutaEur;
    }
    if (sortBy === 'postsale') {
      const aShip = a.ceutaShipping === 'no' ? 1 : 0;
      const bShip = b.ceutaShipping === 'no' ? 1 : 0;
      if (aShip !== bShip) return aShip - bShip;
      return b.postSaleScore - a.postSaleScore;
    }
    return b.scores.overall - a.scores.overall;
  });

  const bestPick = scored.find((o) => o.isRecommendedBest) || null;
  const bestBridgeOffer = [...rawOffers]
    .filter((o) => o.ceutaShipping === 'no' && o.pricing.bridgeEstimatedEur !== null)
    .sort((a, b) => a.pricing.bridgeEstimatedEur - b.pricing.bridgeEstimatedEur)[0] || null;

  const ceutaCount = rawOffers.filter((o) => o.ceutaShipping !== 'no').length;
  const hasAnyLivePrice = rawOffers.some((o) => o.isLivePrice);

  return {
    productName: safeName,
    category: safeCategory,
    categoryLabel: CATEGORY_LABELS[safeCategory],
    exclusiveNotice: exclusiveMatch
      ? `Marca propia exclusiva de ${exclusiveMatch.label}. Se han ocultado otras tiendas que no comercializan este producto.`
      : null,
    filteredByCategoryCount: STORES.length - candidateStores.length,
    referencePriceIvaEur: baseIvaPrice,
    ipsiRatePercent: round2(ipsiRate * 100),
    hasLivePrices: hasAnyLivePrice,
    duaByCarrier: DUA_ESTIMATES_BY_CARRIER,
    priceDisclaimer: hasAnyLivePrice
      ? 'Parte de los precios proceden de búsqueda en vivo; las tiendas sin resultado en vivo muestran estimaciones orientativas. Confirma siempre el checkout.'
      : 'Los importes son estimaciones orientativas para comparar el coste real puesto en Ceuta (IVA, IPSI y DUA). Pulsa "Ver precio real" para confirmar stock o añade SERPAPI_KEY en Ajustes para precios en vivo.',
    threeWay: {
      directBest: bestPick
        ? {
            storeName: bestPick.shortName,
            totalEur: bestPick.pricing.totalCeutaEur,
            note: bestPick.ceutaLabel
          }
        : null,
      bridgeBest: bestBridgeOffer
        ? {
            storeName: bestBridgeOffer.shortName,
            totalEur: bestBridgeOffer.pricing.bridgeEstimatedEur,
            note: 'Incluye comisión/porte puente estimado (RapidSur/Weuta)'
          }
        : null,
      taxFree:
        baseIvaPrice >= 90
          ? {
              eligible: true,
              estimatedRefundEur: taxFreeEstimatedRefund,
              netEur: taxFreeNetPrice,
              note: 'Estimación neta tras comisión de operadora Tax Free si compras presencialmente en península.'
            }
          : {
              eligible: false,
              estimatedRefundEur: 0,
              netEur: baseIvaPrice,
              note: 'Suele compensar más en compras a partir de ~90–100 €.'
            }
    },
    summary: {
      totalStores: rawOffers.length,
      shippingToCeutaCount: ceutaCount,
      recommendedStore: bestPick
        ? {
            storeId: bestPick.storeId,
            shortName: bestPick.shortName,
            storeName: bestPick.storeName,
            totalCeutaEur: bestPick.pricing.totalCeutaEur,
            overallScore: bestPick.scores.overall,
            postSaleScore: bestPick.postSaleScore,
            ceutaLabel: bestPick.ceutaLabel
          }
        : null
    },
    offers: scored
  };
}

module.exports = {
  compareOffers
};
