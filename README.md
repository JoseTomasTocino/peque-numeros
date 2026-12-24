# PequeNúmeros

**Aprendemos a contar y calcular** — aplicación web interactiva en español pensada para niños de ~5 años que están afianzando los números antes de empezar 1.º de Primaria. Es la app hermana de [PequeLectura](https://github.com/JoseTomasTocino/peque-lectura), con la misma estética luminosa de póster escolar e interacción táctil sin penalizaciones.

🌐 **Pruébala online:** https://josetomastocino.github.io/peque-numeros/

Funciona igual de bien en **móvil, iPad y escritorio**, con ilustraciones WebP propias, voz neuronal en español de España incluida y modos pensados tanto para el juego autónomo como para practicar junto a un adulto.

---

## ✨ Qué incluye

### 8 modos de práctica
1. **Conoce y traza**
   - **Póster sonoro**: tarjetas de números (`0–20` por defecto, paginable hasta `100`) con su nombre escrito, puntos visuales para cantidades hasta 20 y pronunciación al tocar.
   - **Escucha y toca**: dictado auditivo para reconocer la cifra entre 4 opciones grandes.
   - **Trazar 0–9**: pizarra táctil de alta resolución con guía punteada, puntos de inicio numerados, animación **Ver cómo se hace**, barra de progreso y referencia visual con dedos.
2. **A contar**
   - **Contar objetos**: aparecen objetos ilustrados (`1–10` o `1–20` opcional) y el niño elige el número directamente en una cuadrícula `3×3` con las opciones de `X − 4` a `X + 4` desordenadas. Tocar cada dibujo es una **ayuda opcional** para resaltarlo visualmente y recordar cuáles ya ha contado (sin mostrar el número ni decirlo en voz alta).
   - **De un vistazo** *(subitización)*: reconocimiento rápido de cantidades con **Dados (`1–6`)**, **Dedos (`1–10`)** o **Mezclado**.
3. **Más, menos o igual**
   - **Con dibujos**: compara dos grupos de objetos respondiendo *¿dónde hay más?*, *¿dónde hay menos?* o *¡Son iguales!*.
   - **Con números**: elige cuál es **mayor** o **menor** dentro del rango activo, con ayuda visual opcional de puntos.
4. **Tren de números**
   - **¿Qué falta?**: completa el vagón que falta en secuencias crecientes y cuenta atrás desde 10.
   - **Antes y después**: encuentra el número anterior y el posterior al vagón central.
   - **Ordena**: coloca 4 números desordenados de **menor a mayor**.
5. **Juntar y quitar**
   - **Sumas (`+`) y restas (`−`) hasta 10** (o modo **Mezclado**) usando **objetos** (tachables al tocar en las restas) o **dedos**.
6. **Completa el 10**
   - Caja de 10 (*ten-frame*) interactiva para descubrir cuántos objetos faltan para formar la decena. Permite tocar los huecos vacíos para probar con fichas antes de elegir el número.
7. **Diez y algo más**
   - **¿Qué número es?**: visualiza decenas y unidades (`11–20`, y `21–49` opcional si se amplía el rango) para ver el `14` como «10 y 4 más».
   - **Construye el número**: forma el número objetivo añadiendo y quitando decenas (`+10`) y unidades (`+1`).
8. **Jugar juntos** *(con papá o mamá)*
   - **Di el número**: tarjetas grandes con revelación visual (dedos o cajas de 10) y audio.
   - **Retos orales**: 18 propuestas manipulativas para contar, usar dedos, ordenar y resolver pequeños problemas cotidianos.
   - **Pizarra libre**: lienzo para dictar o practicar cualquier número con validación del adulto.

### Extras para familias
- **Álbum de pegatinas**: 21 pegatinas coleccionables (`0–20`) escuchables al desbloquearlas y **6 medallas de retos** (*Primera suma*, *Primera resta*, *Amigo del 10*, *Decena y más*, *Maquinista* y *¡Más allá del 20!*).
- **Celebración con sonido y medalla**: fanfarria sintetizada con Web Audio API (compatible con desbloqueo táctil en iPadOS/iOS) y confeti en cada acierto.
- **Ajustes para adultos**:
  - Rango numérico configurable: **`0–10`**, **`0–20`** *(recomendado)*, **`0–30`** o **`0–100`** (las sumas, restas y cajas de 10 se mantienen siempre hasta 10 para 5 años).
  - Activación/desactivación de ayudas visuales.
  - Selector entre **Voz natural (HD)** y **Voz del dispositivo**, velocidad (**Despacio** / **Normal**) y botón **Probar voz**.
  - Progreso guardado localmente en `localStorage` (`peque-numeros-v1`, sin cuentas ni servidores).

---

## 🔊 Voz neuronal en español (incluida)

El proyecto incluye **126 clips MP3 pre-generados** en `public/audio/` con la voz neuronal **`es-ES-ElviraNeural`** (números del `0` al `100` y frases guía), para sonar clara y natural en iPad, iPhone, Android y escritorio. Si algún texto no está en el pack o falla la reproducción, la app hace *fallback* automático a la Web Speech API del navegador.

Para regenerar los audios:

```bash
npm run generate:audio
```

---

## 🚀 Cómo ejecutarlo en local y en tu red doméstica (móvil/iPad)

Requisitos: Node.js 20+.

```bash
# Instalar dependencias
npm install

# Arrancar servidor de desarrollo (expuesto en tu LAN con host: true)
npm run dev
```

Abre `http://localhost:5174` en tu ordenador o la URL de red que muestre Vite (por ejemplo `http://192.168.x.x:5174`) desde un móvil o iPad en la misma Wi-Fi.

> **Consejo:** en Safari (iPhone/iPad) usa *Compartir → Añadir a pantalla de inicio*, y en Chrome (Android) *Menú ⋮ → Añadir a pantalla de inicio*, para abrir **PequeNúmeros** a pantalla completa como una app.

### Build de producción

```bash
npm run build
npm run preview
```

---

## 🛠️ Stack técnico

- **React 19** + **TypeScript** + **Vite 6**
- **CSS moderno** con tokens, `@container` queries, `dvh`, `safe-area-inset-*`, `<dialog>` nativo y soporte de `prefers-reduced-motion`
- **32 ilustraciones WebP con fondo transparente** (`public/illustrations/`): personajes, 15 objetos para contar, manos `0–5`, caras de dado `1–6`, locomotora del tren y medalla de celebración, procesadas con `sharp` mediante eliminación de fondo blanco exterior (`scripts/process-illustrations.mjs`) y respaldo SVG automático
- **Canvas HTML5** con reconocimiento tolerante de trazos para cifras `0–9` (`src/components/DigitCanvas.tsx`, `src/data/digitStrokes.ts`)
- **Audio híbrido**: clips MP3 neuronales (`msedge-tts`) + `Web Audio API` (efectos de sonido) + `Web Speech API` (respaldo)
- **Lucide Icons** para iconografía de interfaz
