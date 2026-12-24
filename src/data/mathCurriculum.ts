export type MaxNumber = 10 | 20 | 30 | 100;

export interface RangePreset {
  id: string;
  label: string;
  max: MaxNumber;
  hint?: string;
}

export const RANGE_PRESETS: RangePreset[] = [
  { id: '0-10', label: '0–10', max: 10 },
  { id: '0-20', label: '0–20', max: 20, hint: 'Recomendado' },
  { id: '0-30', label: '0–30', max: 30 },
  { id: '0-100', label: '0–100', max: 100 },
];

const UNITS = [
  'cero', 'uno', 'dos', 'tres', 'cuatro', 'cinco',
  'seis', 'siete', 'ocho', 'nueve',
];

const TEENS = [
  'diez', 'once', 'doce', 'trece', 'catorce', 'quince',
  'dieciséis', 'diecisiete', 'dieciocho', 'diecinueve',
];

const TWENTIES = [
  'veinte', 'veintiuno', 'veintidós', 'veintitrés', 'veinticuatro', 'veinticinco',
  'veintiséis', 'veintisiete', 'veintiocho', 'veintinueve',
];

const TENS: Record<number, string> = {
  30: 'treinta',
  40: 'cuarenta',
  50: 'cincuenta',
  60: 'sesenta',
  70: 'setenta',
  80: 'ochenta',
  90: 'noventa',
};

export function numberToSpanish(n: number): string {
  const num = Math.round(n);
  if (num < 0) return `menos ${numberToSpanish(-num)}`;
  if (num < 10) return UNITS[num];
  if (num < 20) return TEENS[num - 10];
  if (num < 30) return TWENTIES[num - 20];
  if (num === 100) return 'cien';
  if (num < 100) {
    const ten = Math.floor(num / 10) * 10;
    const rem = num % 10;
    return rem === 0 ? TENS[ten] : `${TENS[ten]} y ${UNITS[rem]}`;
  }
  return String(num);
}

export interface CountObject {
  id: string;
  singular: string;
  plural: string;
  image: string;
  color: string;
  fallbackEmoji: string;
}

export const COUNT_OBJECTS: CountObject[] = [
  { id: 'manzana', singular: 'manzana', plural: 'manzanas', image: 'illustrations/manzana.webp', color: '#E45858', fallbackEmoji: '🍎' },
  { id: 'estrella', singular: 'estrella', plural: 'estrellas', image: 'illustrations/estrella.webp', color: '#FFB800', fallbackEmoji: '⭐' },
  { id: 'pelota', singular: 'pelota', plural: 'pelotas', image: 'illustrations/pelota.webp', color: '#2B8BE6', fallbackEmoji: '⚽' },
  { id: 'pato', singular: 'pato', plural: 'patos', image: 'illustrations/pato.webp', color: '#F0B400', fallbackEmoji: '🦆' },
  { id: 'caramelo', singular: 'caramelo', plural: 'caramelos', image: 'illustrations/caramelo.webp', color: '#E25891', fallbackEmoji: '🍬' },
  { id: 'galletita', singular: 'galleta', plural: 'galletas', image: 'illustrations/galletita.webp', color: '#C46B00', fallbackEmoji: '🍪' },
  { id: 'mariposa', singular: 'mariposa', plural: 'mariposas', image: 'illustrations/mariposa.webp', color: '#7A48C7', fallbackEmoji: '🦋' },
  { id: 'naranja', singular: 'naranja', plural: 'naranjas', image: 'illustrations/naranja.webp', color: '#FF9248', fallbackEmoji: '🍊' },
  { id: 'cohete', singular: 'cohete', plural: 'cohetes', image: 'illustrations/cohete.webp', color: '#3668CC', fallbackEmoji: '🚀' },
  { id: 'helado', singular: 'helado', plural: 'helados', image: 'illustrations/helado.webp', color: '#FF7FB6', fallbackEmoji: '🍦' },
  { id: 'mariquita', singular: 'mariquita', plural: 'mariquitas', image: 'illustrations/mariquita.webp', color: '#D95A2B', fallbackEmoji: '🐞' },
  { id: 'dinosaurio', singular: 'dinosaurio', plural: 'dinosaurios', image: 'illustrations/dinosaurio.webp', color: '#2DA44E', fallbackEmoji: '🦕' },
  { id: 'regalo', singular: 'regalo', plural: 'regalos', image: 'illustrations/regalo.webp', color: '#158F7E', fallbackEmoji: '🎁' },
  { id: 'donut', singular: 'donut', plural: 'donuts', image: 'illustrations/donut.webp', color: '#E25891', fallbackEmoji: '🍩' },
  { id: 'moneda', singular: 'moneda', plural: 'monedas', image: 'illustrations/moneda.webp', color: '#D98200', fallbackEmoji: '🪙' },
];

export interface OralChallenge {
  id: string;
  category: 'contar' | 'dedos' | 'problema' | 'orden';
  prompt: string;
  tip: string;
  answerHint?: string;
}

export const ORAL_CHALLENGES: OralChallenge[] = [
  { id: 'c1', category: 'contar', prompt: 'Cuenta en voz alta del 1 al 10.', tip: 'Podéis dar una palmada por cada número.' },
  { id: 'c2', category: 'contar', prompt: 'Cuenta hacia atrás desde el 10 hasta el 0… ¡despegue!', tip: 'Hazlo como un cohete antes de salir.' },
  { id: 'c3', category: 'contar', prompt: 'Cuenta en voz alta del 10 al 20.', tip: 'Fíjate en cómo suenan «once, doce, trece…».' },
  { id: 'c4', category: 'contar', prompt: 'Da 6 saltos en el sitio contando uno a uno.', tip: 'Cuando llegue al 6, ¡estatua!' },
  { id: 'c5', category: 'contar', prompt: 'Busca 5 cosas azules en la habitación.', tip: 'Juntadlas o señaladlas contándolas.' },
  { id: 'd1', category: 'dedos', prompt: 'Enséñame 4 dedos en una mano.', tip: 'Pregunta si puede enseñarte 4 de otra forma.' },
  { id: 'd2', category: 'dedos', prompt: 'Enséñame 7 dedos usando las dos manos.', tip: 'Una mano entera (5) y 2 más en la otra.' },
  { id: 'd3', category: 'dedos', prompt: 'Enséñame 9 dedos. ¿Cuántos quedan doblados?', tip: 'Solo 1 dedo escondido para llegar a 10.', answerHint: 'Queda 1' },
  { id: 'd4', category: 'dedos', prompt: 'Pon 5 dedos arriba y esconde 2. ¿Cuántos quedan?', tip: 'Anímale a contar los que siguen levantados.', answerHint: 'Quedan 3' },
  { id: 'p1', category: 'problema', prompt: 'Tienes 3 caramelos y te dan 2 más. ¿Cuántos tienes?', tip: 'Podéis usar dedos o piezas reales.', answerHint: '5 caramelos' },
  { id: 'p2', category: 'problema', prompt: 'Había 5 patos en el lago y se fueron 2. ¿Cuántos quedan?', tip: 'Levanta 5 dedos y baja 2.', answerHint: '3 patos' },
  { id: 'p3', category: 'problema', prompt: 'En una caja caben 10 galletas y ya hay 8. ¿Cuántas faltan?', tip: 'Piensa cuántos pasitos hay de 8 a 10.', answerHint: 'Faltan 2' },
  { id: 'p4', category: 'problema', prompt: 'Tienes 4 manzanas rojas y 4 verdes. ¿Cuántas son en total?', tip: '¡Dobles! 4 y 4.', answerHint: '8 manzanas' },
  { id: 'p5', category: 'problema', prompt: 'Si repartimos 6 uvas entre tú y yo por igual, ¿cuántas come cada uno?', tip: 'Una para ti, una para mí…', answerHint: '3 cada uno' },
  { id: 'o1', category: 'orden', prompt: '¿Qué número va justo después del 9?', tip: 'Al contar: 7, 8, 9…', answerHint: 'El 10' },
  { id: 'o2', category: 'orden', prompt: '¿Qué número va justo antes del 15?', tip: 'Cuenta un poquito desde el 12.', answerHint: 'El 14' },
  { id: 'o3', category: 'orden', prompt: '¿Qué es más: 8 o 12?', tip: 'Puedes decirlo como «¿qué está más lejos del 0?».', answerHint: 'El 12' },
  { id: 'o4', category: 'orden', prompt: '¿Qué número está justo en medio del 5 y del 7?', tip: '5, __, 7.', answerHint: 'El 6' },
];

export interface AlbumMilestone {
  id: string;
  title: string;
  desc: string;
  icon: string;
}

export const ALBUM_MILESTONES: AlbumMilestone[] = [
  { id: 'first-sum', title: 'Primera suma', desc: 'Junta dos grupos y acierta', icon: '➕' },
  { id: 'first-sub', title: 'Primera resta', desc: 'Quita objetos y acierta', icon: '➖' },
  { id: 'make-ten', title: 'Amigo del 10', desc: 'Completa una caja de 10', icon: '🔟' },
  { id: 'tens-units', title: 'Decena y más', desc: 'Resuelve un reto del 11 al 20', icon: '🧩' },
  { id: 'train-master', title: 'Maquinista', desc: 'Completa un tren de números', icon: '🚂' },
  { id: 'beyond-20', title: '¡Más allá del 20!', desc: 'Acierta con un número mayor que 20', icon: '🚀' },
];

export const PRAISE_MESSAGES = [
  '¡Muy bien!',
  '¡Genial!',
  '¡Bravo!',
  '¡Fantástico!',
  '¡Campeón!',
  '¡Acertaste!',
];

export function shuffle<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function pickRandom<T>(items: T[], avoid?: T): T {
  if (items.length <= 1) return items[0];
  const pool = avoid === undefined ? items : items.filter((item) => item !== avoid);
  const src = pool.length > 0 ? pool : items;
  return src[Math.floor(Math.random() * src.length)];
}

export function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

export function buildNumberChoices(
  correct: number,
  min: number,
  max: number,
  count = 4,
): number[] {
  const set = new Set<number>([correct]);
  const span = Math.max(1, max - min + 1);
  const desired = Math.min(count, span);

  // Add close plausible distractors first
  const nearby = shuffle([-3, -2, -1, 1, 2, 3, -10, 10]);
  for (const delta of nearby) {
    if (set.size >= desired) break;
    const candidate = correct + delta;
    if (candidate >= min && candidate <= max) {
      set.add(candidate);
    }
  }

  let guard = 0;
  while (set.size < desired && guard < 120) {
    guard++;
    set.add(randomInt(min, max));
  }

  return shuffle(Array.from(set));
}

export function buildWindowChoices(
  correct: number,
  min: number,
  max: number,
  radius = 4,
): number[] {
  let start = correct - radius;
  let end = correct + radius;

  if (start < min) {
    end += min - start;
    start = min;
  }
  if (end > max) {
    start = Math.max(min, start - (end - max));
    end = max;
  }

  const values: number[] = [];
  for (let n = start; n <= end; n++) {
    values.push(n);
  }
  return shuffle(values);
}
