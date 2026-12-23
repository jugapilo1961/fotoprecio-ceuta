/**
 * Catálogo de demostración y utilidades de estimación local cuando
 * no hay clave de API de visión configurada.
 */

const SAMPLE_PRODUCTS = [
  {
    id: 'sony-wh1000xm5',
    name: 'Sony WH-1000XM5 Auriculares con cancelación de ruido',
    brand: 'Sony',
    model: 'WH-1000XM5',
    category: 'electronica',
    keywords: 'sony wh 1000xm5 auriculares cancelacion ruido bluetooth',
    referencePriceIvaEur: 329,
    ean: '4548736132566',
    emoji: '🎧',
    color: '#1f2937',
    description: 'Auriculares inalámbricos circumaurales con ANC y hasta 30 h de batería.'
  },
  {
    id: 'cosori-airfryer-55',
    name: 'Cosori Freidora de aire 5,5 L (Dual Blaze / Chef Edition)',
    brand: 'Cosori',
    model: 'CP158-AF',
    category: 'electrodomesticos',
    keywords: 'cosori freidora aire 5.5l air fryer',
    referencePriceIvaEur: 119,
    ean: '810043371625',
    emoji: '🍟',
    color: '#374151',
    description: 'Freidora sin aceite de 5,5 litros con 11 programas táctiles.'
  },
  {
    id: 'bosch-gsr12v',
    name: 'Bosch Professional GSR 12V-15 Taladro atornillador',
    brand: 'Bosch',
    model: 'GSR 12V-15',
    category: 'bricolaje',
    keywords: 'bosch taladro atornillador gsr 12v-15 profesional',
    referencePriceIvaEur: 129,
    ean: '3165140844635',
    emoji: '🛠️',
    color: '#0f4c81',
    description: 'Taladro atornillador compacto a batería de 12 V con maletín.'
  },
  {
    id: 'nespresso-essenza-mini',
    name: "De'Longhi Nespresso Essenza Mini EN85",
    brand: "De'Longhi / Nespresso",
    model: 'EN85.B',
    category: 'hogar',
    keywords: 'nespresso essenza mini delonghi cafetera capsulas',
    referencePriceIvaEur: 109,
    ean: '8004399331280',
    emoji: '☕',
    color: '#4b3621',
    description: 'Cafetera de cápsulas compacta de 19 bares de presión.'
  },
  {
    id: 'logitech-mx-master-3s',
    name: 'Logitech MX Master 3S Ratón inalámbrico ergonómico',
    brand: 'Logitech',
    model: 'MX Master 3S',
    category: 'informatica',
    keywords: 'logitech mx master 3s raton inalambrico',
    referencePriceIvaEur: 99,
    ean: '5099206103726',
    emoji: '🖱️',
    color: '#2d3748',
    description: 'Ratón ergonómico de precisión 8000 DPI con clics silenciosos.'
  },
  {
    id: 'asics-gel-nimbus',
    name: 'ASICS Gel-Nimbus 26 Zapatillas de running',
    brand: 'ASICS',
    model: 'Gel-Nimbus 26',
    category: 'deporte',
    keywords: 'asics gel nimbus 26 zapatillas running',
    referencePriceIvaEur: 165,
    ean: '4550457210124',
    emoji: '👟',
    color: '#0f766e',
    description: 'Zapatillas de running con amortiguación máxima para asfalto.'
  }
];

function guessCategory(text) {
  const s = (text || '').toLowerCase();
  if (/(hacendado|frutos secos|almendra|pistacho|anacardo|cacahuete|aceite|leche|galleta|caf[eé] molido|pasta|arroz|conserva|at[uú]n|chocolate|queso|jam[oó]n|vino|cerveza|snack|patatas|yogur|mercadona|lidl|supermercado|alimentaci[oó]n|sin sal|sin gluten)/.test(s)) return 'alimentacion';
  if (/(bosque verde|detergente|suavizante|lej[ií]a|lavavajillas|estropajo|fregasuelos|droguer[ií]a|limpieza|papel higi[eé]nico)/.test(s)) return 'drogueria';
  if (/(ibuprofeno|paracetamol|vitamina|crema solar|dermocosm|colirio|jarabe|farmacia|parafarmacia|term[oó]metro|tensi[oó]metro)/.test(s)) return 'farmacia';
  if (/(auricular|casco|altavoz|tv|tele|m[oó]vil|iphone|samsung|xiaomi|tablet|ipad|c[aá]mara|smartwatch|reloj inteligente|sony|cargador|dock|powerbank|cable usb)/.test(s)) return 'electronica';
  if (/(port[aá]til|rat[oó]n|teclado|monitor|disco|ssd|router|logitech|impresora|pc|macbook)/.test(s)) return 'informatica';
  if (/(ps5|playstation|xbox|nintendo|switch|mando|gaming|juego)/.test(s)) return 'gaming';
  if (/(freidora|cafetera|aspirador|robot|microondas|batidora|plancha|cosori|roomba|nespresso|air\s?fryer|silvercrest)/.test(s)) return 'electrodomesticos';
  if (/(taladro|sierra|destornillador|bosch|makita|parkside|herramienta|martillo|lijadora|bricolaje)/.test(s)) return 'bricolaje';
  if (/(zapatilla|bota|correr|running|bicicleta|pesa|mancuerna|raqueta|decathlon|quechua|kalenji|asics|nike|adidas|tienda de campa[nñ]a)/.test(s)) return 'deporte';
  if (/(chaqueta|pantal[oó]n|camisa|camiseta|vestido|abrigo|bolso|mochila|zara)/.test(s)) return 'moda';
  if (/(deliplus|perfume|crema|secador|afeitadora|cepillo el[eé]ctrico|belleza|champ[uú])/.test(s)) return 'belleza';
  if (/(lego|juguete|mu[nñ]ec|puzzle|juego de mesa)/.test(s)) return 'juguetes';
  if (/(libro|novela|c[oó]mic|manga)/.test(s)) return 'libros';
  if (/(sart[eé]n|olla|l[aá]mpara|silla|mesa|taza|tupper|hogar|cocina|ikea)/.test(s)) return 'hogar';
  return 'general';
}

function estimatePriceFromText(text, category) {
  const s = (text || '').toLowerCase();
  if (/(iphone|macbook|ps5|playstation 5|tv oled|port[aá]til gamer)/.test(s)) return 799;
  if (/(sony wh-1000|ipad|tablet|reloj garmin|apple watch|robot aspirador)/.test(s)) return 319;
  if (/(taladro|freidora|cafetera|zapatilla|asics|nike|monitor)/.test(s)) return 129;
  if (/(rat[oó]n|teclado|plancha|batidora|mochila|ssd)/.test(s)) return 79;
  if (/(libro|novela|c[oó]mic|cable|funda)/.test(s)) return 24;

  const byCat = {
    electronica: 149,
    informatica: 119,
    gaming: 189,
    electrodomesticos: 115,
    hogar: 69,
    bricolaje: 99,
    deporte: 85,
    moda: 59,
    calzado: 95,
    belleza: 49,
    juguetes: 45,
    libros: 21,
    general: 79
  };
  return byCat[category] || 79;
}

function cleanFilenameToHint(filename) {
  if (!filename) return '';
  const cleaned = filename
    .replace(/\.[^.]+$/, '')
    .replace(/[_-]+/g, ' ')
    .replace(
      /\b(img|image|imagen|photo|foto|camara|camera|dsc|pxl|pic|picture|screenshot|captura|capture|scan|whatsapp|download|untitled|archivo|file|blob|jpeg|jpg|png|webp|\d{4,})\b/gi,
      ''
    )
    .replace(/\s+/g, ' ')
    .trim();
  // Si solo quedan 1-2 letras sueltas, ignoramos la pista
  return cleaned.length >= 3 ? cleaned : '';
}

function findMatchingSample(text) {
  const q = (text || '').toLowerCase();
  if (!q) return null;
  return SAMPLE_PRODUCTS.find((p) => {
    const tokens = p.keywords.split(/\s+/);
    return (
      q.includes(p.model.toLowerCase()) ||
      q.includes(p.name.toLowerCase()) ||
      (p.ean && q.includes(p.ean)) ||
      tokens.filter((t) => t.length > 3 && q.includes(t)).length >= 2
    );
  }) || null;
}

module.exports = {
  SAMPLE_PRODUCTS,
  guessCategory,
  estimatePriceFromText,
  cleanFilenameToHint,
  findMatchingSample
};
