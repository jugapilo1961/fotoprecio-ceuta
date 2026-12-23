# FotoPrecio Ceuta

Aplicación web móvil-first (PWA) para subir o fotografiar cualquier producto con la cámara del móvil y comparar:

- **Precio real estimado puesto en Ceuta** (descuento de IVA peninsular si aplica, gastos de envío, IPSI orientativo y gestión DUA de importación).
- **Fiabilidad postventa del vendedor** (garantía, plazo y facilidad de devolución desde Ceuta, tienda propia vs marketplace externo).
- **Disponibilidad de envío a Ceuta** (`Sí envía`, `Condiciones / aduanas` o `No envía directo` con alternativas de reenvío puente como RapidSur o Weuta).

## Puesta en marcha

No requiere instalar paquetes (`node_modules`). Solo Node.js 18+:

```bash
cd /Users/jugapilo/.gemini/antigravity/scratch/fotoprecio-ceuta
npm start
```

Abre `http://localhost:4173` en tu navegador.

## Reconocimiento visual real (opcional)

Sin clave API, la app funciona en modo local: detecta códigos de barras (si el navegador soporta `BarcodeDetector`), usa pistas del nombre de archivo, incluye ejemplos rápidos y te deja confirmar/editar el producto antes de comparar.

Para identificar **automáticamente cualquier foto** con IA visual:

1. Consigue una clave en Google AI Studio (Gemini).
2. Opción A: pégala dentro de la app pulsando el icono de **Ajustes** (se guarda solo en tu navegador).
3. Opción B: copia `.env.example` a `.env`, añade `GEMINI_API_KEY=tu_clave` y reinicia el servidor.

## Desplegar en la nube para usarla siempre en el móvil (Render / Railway)

El proyecto incluye `render.yaml` listo para despliegue gratuito con HTTPS automático:

1. Crea un repositorio en GitHub y sube esta carpeta (`git push`).
2. Entra en [Render](https://render.com) → **New +** → **Blueprint** (o **Web Service**) y conecta ese repositorio.
3. Si usas **Web Service** manual:
   - **Runtime:** Node
   - **Build Command:** *(déjalo vacío)*
   - **Start Command:** `npm start`
   - **Health Check Path:** `/api/health`
4. *(Opcional)* En **Environment Variables**, añade `GEMINI_API_KEY` con tu clave de Google AI Studio para reconocimiento visual automático desde el móvil.
5. Cuando esté publicada, abre la URL `https://...onrender.com` en tu móvil:
   - **iPhone (Safari):** Compartir → **Añadir a pantalla de inicio**.
   - **Android (Chrome):** Menú `⋮` → **Instalar aplicación**.

> También funciona igual en **Railway** o **Fly.io** sin cambiar nada (usa `process.env.PORT` y escucha en `0.0.0.0`).

## Notas importantes

- Los precios calculados son **estimaciones orientativas** para comparar el coste real puesto en Ceuta. Pulsa **Ver precio real** en cada tienda para comprobar el precio, stock y tasas exactas en el checkout antes de pagar.
- Las políticas de envío a Ceuta pueden variar según producto, peso/volumen o si vende un tercero en marketplace.
