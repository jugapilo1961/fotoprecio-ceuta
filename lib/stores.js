/**
 * Base de datos curada de tiendas habituales en España con su política
 * de envío a Ceuta, tratamiento fiscal (IVA / IPSI / DUA), comparativa de
 * reenvío puente y fiabilidad postventa.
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
    ceutaShipping: 'yes',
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
    id: 'zara',
    name: 'Zara (Inditex)',
    shortName: 'Zara',
    badge: 'Moda',
    url: 'https://www.zara.com/es/',
    searchUrlTemplate: 'https://www.zara.com/es/es/search?searchTerm={query}',
    policyUrl: 'https://www.zara.com/es/es/help-center',
    ceutaShipping: 'conditional',
    ceutaLabel: 'Envía (revisar en cesta)',
    ceutaSummary: 'Moda con disponibilidad variable para Ceuta según método de envío y aduanas. Comprueba siempre en el último paso si permite tu código postal 51001/51002.',
    removesIva: true,
    includesExportDua: false,
    includesImportDua: false,
    estimatedShippingEur: 5.95,
    estimatedDuaFeeEur: 10.0,
    deliveryDays: '5–10 días laborables',
    carrier: 'Mensajería Inditex / Correos',
    sellerType: 'first_party',
    postSaleScore: 86,
    trustRating: 4.4,
    returnDays: 30,
    warrantyYears: 3,
    returnFromCeuta: 'Media (sencilla en tienda física si viajas; online sujeta a mensajería)',
    postSalePros: [
      'Marca oficial con política de devoluciones clara de 30 días.',
      'Sin riesgo de falsificaciones ni vendedores terceros.'
    ],
    postSaleWarnings: [
      'Las tasas aduaneras o de importación pueden aplicar según el importe del pedido.'
    ],
    categories: ['moda', 'calzado', 'belleza'],
    priceFactor: 1.0,
    verifiedNote: 'Confirma disponibilidad y recargos en el checkout.'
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
  },
  {
    id: 'backmarket',
    name: 'Back Market (reacondicionado)',
    shortName: 'Back Market',
    badge: 'Reacondicionados',
    url: 'https://www.backmarket.es',
    searchUrlTemplate: 'https://www.backmarket.es/es-es/search?q={query}',
    policyUrl: 'https://www.backmarket.es/es-es/legal/shipping',
    ceutaShipping: 'conditional',
    ceutaLabel: 'Depende del vendedor',
    ceutaSummary: 'Marketplace de tecnología reacondicionada. Cada reacondicionador fija sus zonas de envío y muchos restringen Ceuta o cobran porte extra.',
    removesIva: false,
    includesExportDua: false,
    includesImportDua: false,
    estimatedShippingEur: 11.0,
    estimatedDuaFeeEur: 14.0,
    deliveryDays: '5–12 días laborables',
    carrier: 'Variable según reacondicionador',
    sellerType: 'marketplace',
    postSaleScore: 77,
    trustRating: 4.2,
    returnDays: 30,
    warrantyYears: 2,
    returnFromCeuta: 'Media (garantía comercial de 24 meses, sujeta a envío de retorno)',
    postSalePros: [
      'Buen ahorro en móviles, portátiles y tablets reacondicionados.',
      'Garantía comercial de 2 años y 30 días de prueba.'
    ],
    postSaleWarnings: [
      'No todos los reacondicionadores aceptan dirección de Ceuta.',
      'Comprueba siempre el estado estético y porcentaje de batería garantizado.'
    ],
    categories: ['electronica', 'informatica', 'gaming'],
    priceFactor: 0.82,
    verifiedNote: 'Sujeto a la política de cada reacondicionador.'
  },
  {
    id: 'apple-es',
    name: 'Apple Store Online España',
    shortName: 'Apple Store',
    badge: 'Oficial marca',
    url: 'https://www.apple.com/es/',
    searchUrlTemplate: 'https://www.apple.com/es/search/{query}',
    policyUrl: 'https://www.apple.com/es/shop/help/shipping_delivery',
    ceutaShipping: 'no',
    ceutaLabel: 'No envía a Ceuta',
    ceutaSummary: 'La tienda online de Apple España suele limitar entregas a Península y Baleares. En compras altas suele compensar comprar en distribuidor que envíe o en península con Tax Free.',
    removesIva: false,
    includesExportDua: false,
    includesImportDua: false,
    estimatedShippingEur: 0,
    estimatedDuaFeeEur: 0,
    deliveryDays: 'Solo puente / tienda península',
    carrier: 'No disponible directo',
    sellerType: 'first_party',
    postSaleScore: 96,
    trustRating: 4.9,
    returnDays: 14,
    warrantyYears: 3,
    returnFromCeuta: 'Excelente en garantía oficial Apple, pero sin envío directo desde web',
    postSalePros: [
      'Máxima fiabilidad oficial de marca y soporte técnico Apple.',
      'Muy buena opción para comparar el PVP oficial antes de buscar ofertas.'
    ],
    postSaleWarnings: [
      'No realiza envíos online directos a códigos postales de Ceuta.'
    ],
    categories: ['electronica', 'informatica'],
    priceFactor: 1.05,
    verifiedNote: 'Envíos estándar limitados fuera de Ceuta.'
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
    badge: 'Tienda física en Ceuta',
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
    id: 'nike',
    name: 'Nike España',
    shortName: 'Nike',
    badge: 'Marca oficial',
    url: 'https://www.nike.com/es/',
    searchUrlTemplate: 'https://www.nike.com/es/w?q={query}',
    policyUrl: 'https://www.nike.com/es/help/',
    ceutaShipping: 'no',
    ceutaLabel: 'Restringido / No envía',
    ceutaSummary: 'Nike.com España suele restringir envíos online a Ceuta. Conviene comprobar tiendas multimarca que sí envíen o usar un servicio de reenvío puente.',
    removesIva: false,
    includesExportDua: false,
    includesImportDua: false,
    estimatedShippingEur: 0,
    estimatedDuaFeeEur: 0,
    deliveryDays: 'Solo vía intermediario',
    carrier: 'No disponible directo',
    sellerType: 'first_party',
    postSaleScore: 88,
    trustRating: 4.5,
    returnDays: 30,
    warrantyYears: 3,
    returnFromCeuta: 'Requiere intermediario si se compra en Nike.com',
    postSalePros: [
      'Garantía total de autenticidad de marca.'
    ],
    postSaleWarnings: [
      'Rechaza códigos postales de Ceuta en gran parte de sus envíos estándar.'
    ],
    categories: ['deporte', 'calzado', 'moda'],
    priceFactor: 1.03,
    verifiedNote: 'Envíos estándar habitualmente restringidos para Ceuta.'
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
    id: 'ikea',
    name: 'Ikea España',
    shortName: 'Ikea',
    badge: 'Sin envío directo',
    url: 'https://www.ikea.com/es/es/',
    searchUrlTemplate: 'https://www.ikea.com/es/es/search/?q={query}',
    policyUrl: 'https://www.ikea.com/es/es/customer-service/',
    ceutaShipping: 'no',
    ceutaLabel: 'No envía a Ceuta',
    ceutaSummary: 'Ikea península no realiza entregas directas a domicilio en Ceuta. Habitualmente se gestiona con transitarios o empresas puente desde Algeciras/Málaga.',
    removesIva: false,
    includesExportDua: false,
    includesImportDua: false,
    estimatedShippingEur: 0,
    estimatedDuaFeeEur: 0,
    deliveryDays: 'Solo transitario / puente',
    carrier: 'No disponible directo',
    sellerType: 'first_party',
    postSaleScore: 84,
    trustRating: 4.3,
    returnDays: 365,
    warrantyYears: 3,
    returnFromCeuta: 'Requiere devolución en tienda peninsular (ej. Málaga)',
    postSalePros: [
      'Excelente diseño y precios en muebles y decoración.',
      'Devolución de 365 días en compras en tienda.'
    ],
    postSaleWarnings: [
      'En bultos grandes calcula siempre el coste del transporte y aduana con el transitario.'
    ],
    categories: ['hogar', 'bricolaje'],
    priceFactor: 1.0,
    verifiedNote: 'Sin entrega directa online en Ceuta.'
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
  }
];

const FORWARDING_SERVICES = [
  {
    name: 'RapidSur',
    url: 'https://www.rapidsur.com',
    estimatedFeeEur: 12.0,
    description: 'Servicio de paquetería y reenvío con dirección en península para compras en tiendas que no envían a Ceuta.'
  },
  {
    name: 'Weuta',
    url: 'https://www.weuta.es',
    estimatedFeeEur: 10.5,
    description: 'Operador especializado en gestión de compras y envíos puente desde la península hacia Ceuta.'
  }
];

const DUA_ESTIMATES_BY_CARRIER = [
  { label: 'Correos / ADT Postales', feeEur: 6.5, note: 'Habitual en pedidos gestionados por Amazon/Correos.' },
  { label: 'GLS (mensajería privada)', feeEur: 18.0, note: 'Incluye gestión de DUA de importación habitual.' },
  { label: 'Mensajería concertada', feeEur: 15.0, note: 'Rango orientativo para bultos estándar.' },
  { label: 'Puente (RapidSur / Weuta)', feeEur: 12.0, note: 'Comisión + gestión de envío península → Ceuta (sin incluir IPSI).' }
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
  DUA_ESTIMATES_BY_CARRIER,
  IPSI_RATES,
  CATEGORY_LABELS
};
