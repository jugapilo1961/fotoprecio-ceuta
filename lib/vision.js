/**
 * Identificación de producto a partir de imagen.
 * - Si hay clave GEMINI_API_KEY (en .env o en cabecera del usuario), consulta Gemini Vision en tiempo real.
 * - Si no hay clave, funciona en modo local honesto usando pistas (nombre de archivo, EAN o texto)
 *   y permite al usuario confirmar/corregir el producto en un toque.
 */

const {
  guessCategory,
  estimatePriceFromText,
  cleanFilenameToHint,
  findMatchingSample
} = require('./catalog');

const VALID_CATEGORIES = [
  'electronica',
  'informatica',
  'gaming',
  'electrodomesticos',
  'hogar',
  'bricolaje',
  'deporte',
  'moda',
  'calzado',
  'belleza',
  'juguetes',
  'libros',
  'general'
];

function parseDataUrl(dataUrl) {
  if (!dataUrl || typeof dataUrl !== 'string') return null;
  const match = dataUrl.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/);
  if (!match) return null;
  return { mimeType: match[1], base64: match[2] };
}

function extractJsonObject(text) {
  if (!text) return null;
  const cleaned = text.replace(/```json\s*/gi, '').replace(/```\s*/g, '').trim();
  try {
    return JSON.parse(cleaned);
  } catch {
    const start = cleaned.indexOf('{');
    const end = cleaned.lastIndexOf('}');
    if (start >= 0 && end > start) {
      try {
        return JSON.parse(cleaned.slice(start, end + 1));
      } catch {
        return null;
      }
    }
    return null;
  }
}

async function analyzeWithGemini({ imageDataUrl, hintText, apiKey, model }) {
  const parsed = parseDataUrl(imageDataUrl);
  if (!parsed) {
    throw new Error('La imagen enviada no tiene un formato válido.');
  }

  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    model || 'gemini-2.5-flash'
  )}:generateContent?key=${encodeURIComponent(apiKey)}`;

  const prompt = [
    'Identifica con precisión el producto principal que aparece en esta imagen para buscarlo en tiendas online de España.',
    hintText ? `Pista adicional del usuario o código de barras: "${hintText}".` : '',
    'Responde SOLO con un objeto JSON válido (sin markdown ni texto extra) con estas claves:',
    '{',
    '  "productName": "Nombre comercial concreto (marca + modelo + tipo)",',
    '  "brand": "Marca o vacío",',
    '  "model": "Modelo o vacío",',
    '  "ean": "Código de barras si es visible o vacío",',
    '  "category": "Una de: electronica, informatica, gaming, electrodomesticos, hogar, bricolaje, deporte, moda, calzado, belleza, juguetes, libros, general",',
    '  "estimatedPriceIvaEur": número entero aproximado en euros (PVP típico en España con IVA),',
    '  "confidence": "alta | media | baja",',
    '  "notes": "Breve explicación en español de qué se ve en la foto o si conviene confirmar versión/capacidad"',
    '}'
  ]
    .filter(Boolean)
    .join('\n');

  const response = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [
        {
          role: 'user',
          parts: [
            { text: prompt },
            {
              inline_data: {
                mime_type: parsed.mimeType,
                data: parsed.base64
              }
            }
          ]
        }
      ],
      generationConfig: {
        temperature: 0.2,
        responseMimeType: 'application/json'
      }
    })
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`Gemini API respondió ${response.status}: ${errText.slice(0, 220)}`);
  }

  const data = await response.json();
  const rawText =
    data?.candidates?.[0]?.content?.parts?.map((p) => p.text || '').join('\n') || '';
  const result = extractJsonObject(rawText);

  if (!result || !result.productName) {
    throw new Error('No se pudo interpretar la respuesta de visión IA.');
  }

  const category = VALID_CATEGORIES.includes(result.category)
    ? result.category
    : guessCategory(result.productName);

  const estimatedPriceIvaEur = Math.max(
    5,
    Math.round(Number(result.estimatedPriceIvaEur) || estimatePriceFromText(result.productName, category))
  );

  return {
    mode: 'gemini_vision',
    modeLabel: 'Identificado con IA visual (Gemini)',
    productName: String(result.productName).trim(),
    brand: String(result.brand || '').trim(),
    model: String(result.model || '').trim(),
    ean: String(result.ean || '').trim(),
    category,
    estimatedPriceIvaEur,
    confidence: ['alta', 'media', 'baja'].includes(result.confidence) ? result.confidence : 'media',
    notes: String(result.notes || 'Revisa el nombre y la capacidad/talla antes de comparar.').trim()
  };
}

function analyzeLocally({ filename, hintText, barcode }) {
  const combined = [barcode, hintText, cleanFilenameToHint(filename)].filter(Boolean).join(' ').trim();
  const sample = findMatchingSample(combined);

  if (sample) {
    return {
      mode: 'local_match',
      modeLabel: 'Coincidencia local de catálogo',
      productName: sample.name,
      brand: sample.brand,
      model: sample.model,
      ean: barcode || sample.ean,
      category: sample.category,
      estimatedPriceIvaEur: sample.referencePriceIvaEur,
      confidence: 'alta',
      notes: 'Producto reconocido en el catálogo de ejemplo. Puedes editar el nombre o precio base si es otra versión.'
    };
  }

  const fallbackName =
    hintText?.trim() ||
    cleanFilenameToHint(filename) ||
    (barcode ? `Producto código EAN ${barcode}` : '');

  if (fallbackName) {
    const category = guessCategory(fallbackName);
    const estimatedPriceIvaEur = estimatePriceFromText(fallbackName, category);
    return {
      mode: 'local_hint',
      modeLabel: 'Análisis local por pistas (sin clave IA)',
      productName: fallbackName,
      brand: '',
      model: '',
      ean: barcode || '',
      category,
      estimatedPriceIvaEur,
      confidence: barcode ? 'media' : 'baja',
      notes:
        'Para identificar automáticamente cualquier foto sin escribir el nombre, añade tu clave Gemini en Ajustes. Ahora puedes ajustar el nombre o precio de referencia abajo.'
    };
  }

  return {
    mode: 'local_manual',
    modeLabel: 'Foto recibida · confirmación manual',
    productName: '',
    brand: '',
    model: '',
    ean: '',
    category: 'general',
    estimatedPriceIvaEur: 99,
    confidence: 'baja',
    notes:
      'La imagen se ha cargado correctamente. Escribe qué producto es (o añade una clave Gemini en Ajustes para reconocimiento automático por imagen) y compararemos precio, postventa y envío a Ceuta.'
  };
}

module.exports = {
  analyzeWithGemini,
  analyzeLocally
};
