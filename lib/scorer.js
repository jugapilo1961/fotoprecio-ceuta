/**
 * Motor de comparación y puntuación transparente:
 * - Precio real estimado puesto en Ceuta (descuento de IVA si aplica + envío + IPSI + DUA).
 * - Fiabilidad postventa del vendedor (0–100).
 * - Disponibilidad real de envío a Ceuta.
 */

const { STORES, IPSI_RATES, CATEGORY_LABELS } = require('./stores');

function round2(n) {
  return Math.round(n * 100) / 100;
}

function buildSearchUrl(store, query) {
  const encoded = encodeURIComponent(query.trim());
  return store.searchUrlTemplate.replace('{query}', encoded);
}

/**
 * Calcula una semilla determinista leve por producto+tienda para que
 * los precios de referencia sean realistas y consistentes entre recargas.
 */
function deterministicVariance(productName, storeId) {
  const str = `${productName}|${storeId}`;
  let h = 2166136261;
  for (let i = 0; i < str.length; i += 1) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  const norm = ((h >>> 0) % 1000) / 1000; // 0..1
  return 0.97 + norm * 0.06; // +-3%
}

function compareOffers({
  productName,
  category = 'general',
  referencePriceIvaEur = 99,
  ipsiRateOverride = null,
  onlyCeuta = false,
  sortBy = 'balanced' // 'balanced' | 'price' | 'postsale'
}) {
  const safeName = (productName || 'Producto').trim();
  const safeCategory = CATEGORY_LABELS[category] ? category : 'general';
  const baseIvaPrice = Math.max(5, Number(referencePriceIvaEur) || 99);
  const ipsiRate =
    ipsiRateOverride !== null && ipsiRateOverride !== '' && !Number.isNaN(Number(ipsiRateOverride))
      ? Math.max(0, Math.min(0.15, Number(ipsiRateOverride)))
      : IPSI_RATES[safeCategory] ?? 0.08;

  const rawOffers = STORES.map((store) => {
    const matchesCategory =
      store.categories.includes(safeCategory) || store.categories.includes('general');
    const variance = deterministicVariance(safeName, store.id);
    const pvpIvaEur = round2(baseIvaPrice * store.priceFactor * variance);

    // Base imponible sin IVA peninsular (21% salvo libros 4%)
    const ivaRate = safeCategory === 'libros' ? 0.04 : 0.21;
    const priceExIvaEur = store.removesIva ? round2(pvpIvaEur / (1 + ivaRate)) : pvpIvaEur;
    const ivaSavedEur = store.removesIva ? round2(pvpIvaEur - priceExIvaEur) : 0;

    // Costes de envío, IPSI y DUA importación en Ceuta
    const shippingEur = store.ceutaShipping === 'no' ? 0 : store.estimatedShippingEur;
    const estimatedIpsiEur =
      store.ceutaShipping === 'no' ? 0 : round2((priceExIvaEur + shippingEur) * ipsiRate);
    const estimatedDuaEur =
      store.ceutaShipping === 'no' || store.includesImportDua ? 0 : store.estimatedDuaFeeEur;

    const totalCeutaEur =
      store.ceutaShipping === 'no'
        ? pvpIvaEur
        : round2(priceExIvaEur + shippingEur + estimatedIpsiEur + estimatedDuaEur);

    return {
      storeId: store.id,
      storeName: store.name,
      shortName: store.shortName,
      badge: store.badge,
      matchesCategory,
      searchUrl: buildSearchUrl(store, safeName),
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
        isEstimate: true,
        pvpIvaEur,
        ivaRatePercent: round2(ivaRate * 100),
        ivaSavedEur,
        priceExIvaEur,
        shippingEur,
        ipsiRatePercent: round2(ipsiRate * 100),
        estimatedIpsiEur,
        estimatedDuaEur,
        totalCeutaEur
      }
    };
  });

  // Normalizamos puntuación de precio entre las tiendas que SÍ envían o pueden enviar a Ceuta
  const shippable = rawOffers.filter((o) => o.ceutaShipping !== 'no');
  const minPrice = Math.min(...shippable.map((o) => o.pricing.totalCeutaEur));
  const maxPrice = Math.max(...shippable.map((o) => o.pricing.totalCeutaEur));
  const span = Math.max(1, maxPrice - minPrice);

  let scored = rawOffers.map((offer) => {
    const priceScore =
      offer.ceutaShipping === 'no'
        ? 45
        : Math.round(100 - ((offer.pricing.totalCeutaEur - minPrice) / span) * 42);

    const shippingBonus =
      offer.ceutaShipping === 'yes' ? 100 : offer.ceutaShipping === 'conditional' ? 76 : 15;

    // Puntuación global equilibrada: postventa (40%), precio real Ceuta (35%), envío Ceuta (25%)
    const overallScore = Math.round(
      offer.postSaleScore * 0.4 + priceScore * 0.35 + shippingBonus * 0.25
    );

    const highlights = [];
    if (offer.ceutaShipping === 'yes') highlights.push('Envío directo fiable a Ceuta');
    if (offer.removesIva) highlights.push(`Factura sin ${offer.pricing.ivaRatePercent}% IVA`);
    if (offer.postSaleScore >= 90) highlights.push('Postventa excelente');
    if (offer.ceutaShipping === 'no') highlights.push('No envía directo');
    if (offer.sellerType === 'marketplace') highlights.push('Vendedor externo');

    return {
      ...offer,
      scores: {
        overall: overallScore,
        price: priceScore,
        postSale: offer.postSaleScore,
        shipping: shippingBonus
      },
      highlights,
      isRecommendedBest: false,
      isBestPriceCeuta: false,
      isBestPostSaleCeuta: false
    };
  });

  // Marcamos ganadores reales entre tiendas que envían a Ceuta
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
  const ceutaCount = rawOffers.filter((o) => o.ceutaShipping !== 'no').length;

  return {
    productName: safeName,
    category: safeCategory,
    categoryLabel: CATEGORY_LABELS[safeCategory],
    referencePriceIvaEur: baseIvaPrice,
    ipsiRatePercent: round2(ipsiRate * 100),
    priceDisclaimer:
      'Los importes son estimaciones orientativas para comparar el coste real puesto en Ceuta (IVA, IPSI y DUA). Pulsa en "Ver precio real" para comprobar el precio y stock exacto en cada tienda.',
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
