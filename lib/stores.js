/**
 * Base de datos curada de tiendas habituales en España con su política
 * de envío a Ceuta, tratamiento fiscal (IVA / IPSI / DUA) y fiabilidad postventa.
 *
 * Los datos fiscales y logísticos son orientativos y pueden variar según
 * categoría de producto, peso/volumen o si vende un tercero de marketplace.
 */

const STORES = [
  {
    id: 'amazon-es',
    name: 'Amazon España (vendido por Amazon)',
    shortName: 'Amazon.es',
    badge: 'Oficial',
    url: 'https://www.amazon.es',
    searchUrlTemplate: 'https://www.amazon.es/s?k={query}',
    policyUrl: 'https://www.amazon.es/gp/help/customer/display.html?nodeId=GZXW7X6AKTHNUP6H',
    ceutaShipping: 'yes', // 'yes' | 'conditional' | 'no'
    ceutaLabel: 'Sí envía a Ceuta',
    ceutaSummary: 'Envía productos vendidos y gestionados por Amazon. Al poner código postal 51001/51002 suele descontar el IVA y gestionar depósito aduanero o cobro en entrega según envío.',
    removesIva: true,
    includesExportDua: true,
    includesImportDua: false,
    estimatedShippingEur: 5.99,
    estimatedDuaFeeEur: 6.5,
    deliveryDays: '4–8 días laborables',
    carrier: 'Correos / Operadores asociados',
    sellerType: 'first_party',
    postSaleScore: 95,
    trustRating: 4.8,
    returnDays: 30,
    warrantyYears: 3,
    returnFromCeuta: 'Fácil (etiqueta de devolución y reembolso ágil si vende Amazon)',
    postSalePros: [
      'Gestión de garantía y devoluciones muy rápida en productos vendidos por Amazon.',
      'Reembolso automático si el paquete se pierde en tránsito aduanero.',
      'En muchos pedidos directos descuenta el 21% de IVA al validar dirección de Ceuta.'
    ],
    postSaleWarnings: [
      'Evita vendedores externos del Marketplace: muchos no envían a Ceuta o complican la devolución.',
      'Revisa en el último paso del checkout si añade depósito de tasas de importación.'
    ],
    categories: ['electronica', 'hogar', 'electrodomesticos', 'deporte', 'bricolaje', 'moda', 'juguetes', 'general'],
    priceFactor: 1.0,
    verifiedNote: 'Política orientativa basada en Amazon.es para pedidos vendidos por Amazon.'
  },
  {
    id: 'pccomponentes',
    name: 'PcComponentes',
    shortName: 'PcComponentes',
    badge: 'Especialista Tech',
    url: 'https://www.pccomponentes.com',
    searchUrlTemplate: 'https://www.pccomponentes.com/buscar/?query={query}',
    policyUrl: 'https://help.pccomponentes.com',
    ceutaShipping: 'conditional',
    ceutaLabel: 'Envía (aduanas en destino)',
    ceutaSummary: 'Sí realiza envíos a Ceuta (habitualmente con GLS) y emite factura sin IVA. El envío incluye el DUA de exportación, pero el DUA de importación y el IPSI se pagan al recibir.',
    removesIva: true,
    includesExportDua: true,
    includesImportDua: false,
    estimatedShippingEur: 12.95,
    estimatedDuaFeeEur: 18.0,
    deliveryDays: '3–7 días laborables',
    carrier: 'GLS',
    sellerType: 'first_party',
    postSaleScore: 90,
    trustRating: 4.6,
    returnDays: 30,
    warrantyYears: 3,
    returnFromCeuta: 'Buena (soporte técnico en español; ten en cuenta costes de envío/aduana en devoluciones voluntarias)',
    postSalePros: [
      'Excelente atención postventa en garantía oficial de tecnología e informática.',
      'Factura emitida sin IVA peninsular para direcciones de Ceuta.',
      'Incluye el DUA de exportación (salida de península) en los gastos de envío.'
    ],
    postSaleWarnings: [
      'El cliente abona el DUA de importación + IPSI al transportista al recibir en Ceuta.',
      'En productos de vendedores del Marketplace de PcComponentes las condiciones pueden cambiar.'
    ],
    categories: ['electronica', 'informatica', 'gaming', 'electrodomesticos', 'hogar', 'general'],
    priceFactor: 0.99,
    verifiedNote: 'Política orientativa basada en condiciones de envío a Ceuta de PcComponentes.'
  },
  {
    id: 'elcorteingles',
    name: 'El Corte Inglés',
    shortName: 'El Corte Inglés',
    badge: 'Gran superficie',
    url: 'https://www.elcorteingles.es',
    searchUrlTemplate: 'https://www.elcorteingles.es/search/?s={query}',
    policyUrl: 'https://www.elcorteingles.es/ayuda/',
    ceutaShipping: 'conditional',
    ceutaLabel: 'Envía (salvo voluminosos)',
    ceutaSummary: 'Sí realiza envíos a Ceuta en gran parte de categorías (moda, electrónica pequeña, hogar, libros). Incluye seguro y despacho de salida; IPSI y tasas locales en destino.',
    removesIva: true,
    includesExportDua: true,
    includesImportDua: false,
    estimatedShippingEur: 14.9,
    estimatedDuaFeeEur: 15.0,
    deliveryDays: '5–9 días laborables',
    carrier: 'Mensajería concertada',
    sellerType: 'first_party',
    postSaleScore: 92,
    trustRating: 4.5,
    returnDays: 60,
    warrantyYears: 3,
    returnFromCeuta: 'Muy sólida y con respaldo de marca española tradicional',
    postSalePros: [
      'Muy bajo riesgo postventa: excelente respaldo en garantías y reclamaciones.',
      'Factura sin IVA y envío con seguro y despacho en origen incluidos.',
      'Amplio plazo de devolución en la mayoría de categorías.'
    ],
    postSaleWarnings: [
      'Excluye grandes electrodomésticos, muebles y ciertos artículos voluminosos.',
      'El IPSI y posibles tasas locales de importación se abonan a la entrega.'
    ],
    categories: ['electronica', 'hogar', 'moda', 'deporte', 'juguetes', 'belleza', 'general'],
    priceFactor: 1.07,
    verifiedNote: 'Política orientativa de El Corte Inglés para envíos a Ceuta.'
  },
  {
    id: 'aliexpress',
    name: 'AliExpress (envío internacional)',
    shortName: 'AliExpress',
    badge: 'Marketplace',
    url: 'https://es.aliexpress.com',
    searchUrlTemplate: 'https://es.aliexpress.com/w/wholesale-{query}.html',
    policyUrl: 'https://www.aliexpress.com',
    ceutaShipping: 'conditional',
    ceutaLabel: 'Depende del vendedor',
    ceutaSummary: 'Muchos envíos Choice o desde almacén España bloquean el código postal de Ceuta. Los vendedores con envío internacional vía Correos suelen llegar, pero pueden requerir DUA/IPSI.',
    removesIva: true,
    includesExportDua: false,
    includesImportDua: false,
    estimatedShippingEur: 3.99,
    estimatedDuaFeeEur: 14.0,
    deliveryDays: '12–28 días laborables',
    carrier: 'Correos / Operadores internacionales',
    sellerType: 'marketplace',
    postSaleScore: 54,
    trustRating: 3.6,
    returnDays: 15,
    warrantyYears: 2,
    returnFromCeuta: 'Compleja (riesgo de coste de devolución internacional y disputa larga)',
    postSalePros: [
      'Precios muy competitivos en accesorios, cables y productos sin marca.',
      'Algunos vendedores internacionales sí aceptan códigos postales 51001/51002.'
    ],
    postSaleWarnings: [
      'Riesgo postventa medio-alto en tecnología cara: tramitar garantía de 3 años es difícil.',
      'Muchos artículos etiquetados "Choice" o "Envío desde España" excluyen Ceuta.',
      'Comprueba siempre valoraciones del vendedor (>96%) y fotos reales de compradores.'
    ],
    categories: ['electronica', 'hogar', 'bricolaje', 'deporte', 'moda', 'juguetes', 'general'],
    priceFactor: 0.84,
    verifiedNote: 'Varía según vendedor concreto y método logístico.'
  },
  {
    id: 'mediamarkt',
    name: 'MediaMarkt',
    shortName: 'MediaMarkt',
    badge: 'Sin envío directo',
    url: 'https://www.mediamarkt.es',
    searchUrlTemplate: 'https://www.mediamarkt.es/es/search.html?query={query}',
    policyUrl: 'https://www.mediamarkt.es',
    ceutaShipping: 'no',
    ceutaLabel: 'No envía a Ceuta',
    ceutaSummary: 'En sus condiciones web estándar no realiza envíos directos a Ceuta ni Melilla. Requiere servicio de reenvío externo (ej. RapidSur o Weuta) o compra presencial en península.',
    removesIva: false,
    includesExportDua: false,
    includesImportDua: false,
    estimatedShippingEur: 0,
    estimatedDuaFeeEur: 0,
    deliveryDays: 'Solo vía intermediario',
    carrier: 'No disponible directo',
    sellerType: 'first_party',
    postSaleScore: 76,
    trustRating: 4.0,
    returnDays: 30,
    warrantyYears: 3,
    returnFromCeuta: 'Requiere gestionar devolución a través del intermediario o en tienda peninsular',
    postSalePros: [
      'Buena referencia de precio y ofertas puntuales ("Días sin IVA").',
      'Si usas tienda física en Algeciras/Málaga puedes valorar Tax Free.'
    ],
    postSaleWarnings: [
      'No permite introducir dirección directa de Ceuta en su tienda online.',
      'Si utilizas empresa puente de reenvío, suma su comisión, porte y aduana al precio final.'
    ],
    categories: ['electronica', 'informatica', 'electrodomesticos', 'gaming', 'general'],
    priceFactor: 0.97,
    verifiedNote: 'MediaMarkt no realiza envío online directo a Ceuta.'
  },
  {
    id: 'carrefour',
    name: 'Carrefour Online',
    shortName: 'Carrefour',
    badge: 'Sin envío directo',
    url: 'https://www.carrefour.es',
    searchUrlTemplate: 'https://www.carrefour.es/?q={query}',
    policyUrl: 'https://www.carrefour.es/ayuda/',
    ceutaShipping: 'no',
    ceutaLabel: 'No envía a Ceuta',
    ceutaSummary: 'La tienda online peninsular excluye Ceuta de su reparto a domicilio. Como alternativa puedes revisar disponibilidad local en el hipermercado físico de Ceuta.',
    removesIva: false,
    includesExportDua: false,
    includesImportDua: false,
    estimatedShippingEur: 0,
    estimatedDuaFeeEur: 0,
    deliveryDays: 'Solo tienda local',
    carrier: 'No disponible directo',
    sellerType: 'first_party',
    postSaleScore: 72,
    trustRating: 3.9,
    returnDays: 30,
    warrantyYears: 3,
    returnFromCeuta: 'Online peninsular bloqueado; en compras locales se gestiona en tienda',
    postSalePros: [
      'Útil para comparar precios y ver si está en stock en tienda física local.',
      'Garantía española estándar en compras presenciales.'
    ],
    postSaleWarnings: [
      'Su pasarela online bloquea los envíos directos a códigos postales de Ceuta.',
      'Cuidado con vendedores externos del marketplace de Carrefour.'
    ],
    categories: ['hogar', 'electrodomesticos', 'electronica', 'juguetes', 'deporte', 'general'],
    priceFactor: 1.01,
    verifiedNote: 'Excluye Ceuta en el envío online peninsular.'
  },
  {
    id: 'decathlon',
    name: 'Decathlon',
    shortName: 'Decathlon',
    badge: 'Tienda física en Ceuta',
    url: 'https://www.decathlon.es',
    searchUrlTemplate: 'https://www.decathlon.es/es/search?Ntt={query}',
    policyUrl: 'https://www.decathlon.es',
    ceutaShipping: 'no',
    ceutaLabel: 'Sin envío web estándar',
    ceutaSummary: 'El envío online directo desde península está restringido o no disponible para Ceuta. La mejor opción es comprobar stock en la tienda física de Ceuta.',
    removesIva: false,
    includesExportDua: false,
    includesImportDua: false,
    estimatedShippingEur: 0,
    estimatedDuaFeeEur: 0,
    deliveryDays: 'Recogida / stock local',
    carrier: 'Tienda local',
    sellerType: 'first_party',
    postSaleScore: 91,
    trustRating: 4.7,
    returnDays: 60,
    warrantyYears: 3,
    returnFromCeuta: 'Excelente si se compra o recoge en la tienda física de Ceuta',
    postSalePros: [
      'Postventa sobresaliente y cambios muy sencillos en tienda física.',
      'Relación calidad-precio excelente en deporte y aire libre.'
    ],
    postSaleWarnings: [
      'No cuentes con envío online directo a domicilio desde la web peninsular.'
    ],
    categories: ['deporte', 'moda', 'calzado', 'general'],
    priceFactor: 0.96,
    verifiedNote: 'Recomendado verificar disponibilidad en tienda de Ceuta.'
  },
  {
    id: 'fnac',
    name: 'Fnac',
    shortName: 'Fnac',
    badge: 'Sin envío directo',
    url: 'https://www.fnac.es',
    searchUrlTemplate: 'https://www.fnac.es/SearchResult/ResultList.aspx?Search={query}',
    policyUrl: 'https://www.fnac.es',
    ceutaShipping: 'no',
    ceutaLabel: 'No envía a Ceuta',
    ceutaSummary: 'Limita habitualmente sus envíos online a Península y Baleares, excluyendo Ceuta, Melilla y Canarias.',
    removesIva: false,
    includesExportDua: false,
    includesImportDua: false,
    estimatedShippingEur: 0,
    estimatedDuaFeeEur: 0,
    deliveryDays: 'Solo vía intermediario',
    carrier: 'No disponible directo',
    sellerType: 'first_party',
    postSaleScore: 78,
    trustRating: 4.1,
    returnDays: 30,
    warrantyYears: 3,
    returnFromCeuta: 'Requiere intermediario o compra en península',
    postSalePros: [
      'Buena referencia de precio en cultura, libros, audio y tecnología.'
    ],
    postSaleWarnings: [
      'No realiza envíos directos a Ceuta en su web estándar.'
    ],
    categories: ['electronica', 'informatica', 'gaming', 'libros', 'general'],
    priceFactor: 1.03,
    verifiedNote: 'Envíos estándar limitados a Península y Baleares.'
  },
  {
    id: 'leroymerlin',
    name: 'Leroy Merlin',
    shortName: 'Leroy Merlin',
    badge: 'Sin envío directo',
    url: 'https://www.leroymerlin.es',
    searchUrlTemplate: 'https://www.leroymerlin.es/busqueda?q={query}',
    policyUrl: 'https://www.leroymerlin.es',
    ceutaShipping: 'no',
    ceutaLabel: 'No envía a Ceuta',
    ceutaSummary: 'Su tienda online peninsular no ofrece cobertura habitual para Ceuta. Muchos usuarios recurren a empresas puente de reenvío para bricolaje y hogar.',
    removesIva: false,
    includesExportDua: false,
    includesImportDua: false,
    estimatedShippingEur: 0,
    estimatedDuaFeeEur: 0,
    deliveryDays: 'Solo vía intermediario',
    carrier: 'No disponible directo',
    sellerType: 'first_party',
    postSaleScore: 80,
    trustRating: 4.2,
    returnDays: 100,
    warrantyYears: 3,
    returnFromCeuta: 'Difícil para pedidos online enviados mediante terceros',
    postSalePros: [
      'Excelente catálogo de bricolaje, ferretería y reforma.',
      'Política de devolución generosa si se compra en península.'
    ],
    postSaleWarnings: [
      'No envía directamente a códigos postales de Ceuta.'
    ],
    categories: ['bricolaje', 'hogar', 'electrodomesticos', 'general'],
    priceFactor: 1.02,
    verifiedNote: 'Sin cobertura habitual de envío directo a Ceuta.'
  },
  {
    id: 'miravia',
    name: 'Miravia',
    shortName: 'Miravia',
    badge: 'Sin envío directo',
    url: 'https://www.miravia.es',
    searchUrlTemplate: 'https://www.miravia.es/s/?q={query}',
    policyUrl: 'https://www.miravia.es',
    ceutaShipping: 'no',
    ceutaLabel: 'No envía a Ceuta',
    ceutaSummary: 'Opera con almacenes y mensajería urgente nacional peninsular que no entrega en Ceuta ni Melilla.',
    removesIva: false,
    includesExportDua: false,
    includesImportDua: false,
    estimatedShippingEur: 0,
    estimatedDuaFeeEur: 0,
    deliveryDays: 'No disponible',
    carrier: 'No disponible directo',
    sellerType: 'marketplace',
    postSaleScore: 62,
    trustRating: 3.8,
    returnDays: 30,
    warrantyYears: 3,
    returnFromCeuta: 'No admite envío directo a Ceuta',
    postSalePros: [
      'Buenos descuentos puntuales en cupones para península.'
    ],
    postSaleWarnings: [
      'Sus condiciones impiden procesar pedidos con destino Ceuta.'
    ],
    categories: ['electronica', 'belleza', 'hogar', 'moda', 'deporte', 'general'],
    priceFactor: 0.91,
    verifiedNote: 'Logística peninsular sin entregas en Ceuta.'
  },
  {
    id: 'amazon-marketplace',
    name: 'Amazon Marketplace (vendedor externo)',
    shortName: 'Amazon 3º',
    badge: 'Riesgo variable',
    url: 'https://www.amazon.es',
    searchUrlTemplate: 'https://www.amazon.es/s?k={query}',
    policyUrl: 'https://www.amazon.es/gp/help/customer/display.html?nodeId=GZXW7X6AKTHNUP6H',
    ceutaShipping: 'conditional',
    ceutaLabel: 'Depende del vendedor',
    ceutaSummary: 'Solo algunos vendedores externos envían a Ceuta y a menudo no descuentan el IVA correctamente o cobran portes elevados. Revisa siempre "Vendido por".',
    removesIva: false,
    includesExportDua: false,
    includesImportDua: false,
    estimatedShippingEur: 9.9,
    estimatedDuaFeeEur: 12.0,
    deliveryDays: '6–15 días laborables',
    carrier: 'Variable según vendedor',
    sellerType: 'marketplace',
    postSaleScore: 69,
    trustRating: 3.9,
    returnDays: 30,
    warrantyYears: 3,
    returnFromCeuta: 'Más lenta: puede requerir negociación con el vendedor externo o Garantía de la A a la Z',
    postSalePros: [
      'Protección básica de la Garantía de la A a la Z de Amazon.',
      'En ocasiones tiene stock de modelos descatalogados.'
    ],
    postSaleWarnings: [
      'Muchos vendedores externos NO descuentan el IVA ni gestionan bien devoluciones desde Ceuta.',
      'Prioriza siempre "Vendido y enviado por Amazon" si la diferencia de precio es pequeña.'
    ],
    categories: ['electronica', 'hogar', 'electrodomesticos', 'deporte', 'bricolaje', 'moda', 'juguetes', 'general'],
    priceFactor: 0.94,
    verifiedNote: 'Comprueba siempre la ficha de cada vendedor externo.'
  }
];

const FORWARDING_SERVICES = [
  {
    name: 'RapidSur',
    url: 'https://www.rapidsur.com',
    description: 'Servicio de paquetería y reenvío con dirección en península para compras en tiendas que no envían a Ceuta.'
  },
  {
    name: 'Weuta',
    url: 'https://www.weuta.es',
    description: 'Operador especializado en gestión de compras y envíos puente desde la península hacia Ceuta.'
  }
];

const IPSI_RATES = {
  electronica: 0.08,
  informatica: 0.08,
  gaming: 0.08,
  electrodomesticos: 0.08,
  hogar: 0.08,
  bricolaje: 0.08,
  deporte: 0.06,
  moda: 0.06,
  calzado: 0.06,
  belleza: 0.08,
  juguetes: 0.06,
  libros: 0.005,
  general: 0.08
};

const CATEGORY_LABELS = {
  electronica: 'Electrónica y audio',
  informatica: 'Informática',
  gaming: 'Gaming',
  electrodomesticos: 'Pequeño electrodoméstico',
  hogar: 'Hogar y cocina',
  bricolaje: 'Bricolaje y herramientas',
  deporte: 'Deporte y aire libre',
  moda: 'Moda y accesorios',
  calzado: 'Calzado',
  belleza: 'Belleza y cuidado',
  juguetes: 'Juguetes',
  libros: 'Libros',
  general: 'Producto general'
};

module.exports = {
  STORES,
  FORWARDING_SERVICES,
  IPSI_RATES,
  CATEGORY_LABELS
};
