export interface Point {
  x: number;
  y: number;
}

export type Stroke = Point[];

// Normalized 0–100 coordinates for digits 0–9 (clear Spanish school shapes)
export const DIGIT_STROKES: Record<string, Stroke[]> = {
  '0': [
    [
      { x: 50, y: 14 },
      { x: 32, y: 22 },
      { x: 24, y: 50 },
      { x: 32, y: 78 },
      { x: 50, y: 86 },
      { x: 68, y: 78 },
      { x: 76, y: 50 },
      { x: 68, y: 22 },
      { x: 50, y: 14 },
    ],
  ],
  '1': [
    [{ x: 34, y: 34 }, { x: 54, y: 14 }, { x: 54, y: 86 }],
    [{ x: 34, y: 86 }, { x: 74, y: 86 }],
  ],
  '2': [
    [
      { x: 26, y: 32 },
      { x: 34, y: 18 },
      { x: 52, y: 14 },
      { x: 70, y: 20 },
      { x: 74, y: 34 },
      { x: 62, y: 50 },
      { x: 26, y: 84 },
      { x: 76, y: 84 },
    ],
  ],
  '3': [
    [
      { x: 28, y: 24 },
      { x: 46, y: 14 },
      { x: 66, y: 18 },
      { x: 72, y: 32 },
      { x: 60, y: 46 },
      { x: 42, y: 48 },
    ],
    [
      { x: 42, y: 48 },
      { x: 64, y: 52 },
      { x: 76, y: 66 },
      { x: 68, y: 82 },
      { x: 46, y: 86 },
      { x: 26, y: 76 },
    ],
  ],
  '4': [
    [{ x: 58, y: 14 }, { x: 22, y: 60 }, { x: 78, y: 60 }],
    [{ x: 58, y: 14 }, { x: 58, y: 86 }],
  ],
  '5': [
    [{ x: 72, y: 16 }, { x: 32, y: 16 }, { x: 28, y: 48 }],
    [
      { x: 28, y: 48 },
      { x: 50, y: 42 },
      { x: 70, y: 50 },
      { x: 76, y: 66 },
      { x: 66, y: 82 },
      { x: 44, y: 86 },
      { x: 26, y: 76 },
    ],
  ],
  '6': [
    [
      { x: 68, y: 18 },
      { x: 48, y: 16 },
      { x: 30, y: 32 },
      { x: 24, y: 58 },
      { x: 32, y: 80 },
      { x: 52, y: 86 },
      { x: 72, y: 78 },
      { x: 76, y: 60 },
      { x: 64, y: 46 },
      { x: 44, y: 44 },
      { x: 26, y: 58 },
    ],
  ],
  '7': [
    [{ x: 24, y: 16 }, { x: 76, y: 16 }, { x: 40, y: 86 }],
    [{ x: 36, y: 52 }, { x: 68, y: 52 }],
  ],
  '8': [
    [
      { x: 50, y: 48 },
      { x: 32, y: 38 },
      { x: 30, y: 24 },
      { x: 50, y: 14 },
      { x: 70, y: 24 },
      { x: 68, y: 38 },
      { x: 50, y: 48 },
      { x: 28, y: 62 },
      { x: 28, y: 78 },
      { x: 50, y: 86 },
      { x: 72, y: 78 },
      { x: 72, y: 62 },
      { x: 50, y: 48 },
    ],
  ],
  '9': [
    [
      { x: 72, y: 36 },
      { x: 62, y: 18 },
      { x: 44, y: 14 },
      { x: 28, y: 26 },
      { x: 28, y: 44 },
      { x: 46, y: 52 },
      { x: 66, y: 46 },
      { x: 72, y: 36 },
      { x: 72, y: 64 },
      { x: 64, y: 82 },
      { x: 44, y: 86 },
      { x: 30, y: 80 },
    ],
  ],
};

function samplePolyline(stroke: Stroke, step = 4.5): Point[] {
  const pts: Point[] = [];
  for (let i = 0; i < stroke.length - 1; i++) {
    const a = stroke[i];
    const b = stroke[i + 1];
    const dist = Math.hypot(b.x - a.x, b.y - a.y);
    const n = Math.max(1, Math.ceil(dist / step));
    for (let j = 0; j < n; j++) {
      const t = j / n;
      pts.push({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });
    }
  }
  if (stroke.length > 0) pts.push(stroke[stroke.length - 1]);
  return pts;
}

export interface TraceEvaluation {
  coverage: number;
  precision: number;
  passed: boolean;
}

export function evaluateDigitTrace(digit: string, userPoints: Point[]): TraceEvaluation {
  const strokes = DIGIT_STROKES[digit] ?? DIGIT_STROKES['0'];
  if (userPoints.length < 4) {
    return { coverage: 0, precision: 0, passed: false };
  }

  const checkpoints = strokes.flatMap((s) => samplePolyline(s, 5));
  const coverTol = 16;
  const precisionTol = 22;

  let covered = 0;
  for (const cp of checkpoints) {
    if (userPoints.some((up) => Math.hypot(up.x - cp.x, up.y - cp.y) <= coverTol)) {
      covered++;
    }
  }

  let onPath = 0;
  for (const up of userPoints) {
    if (checkpoints.some((cp) => Math.hypot(up.x - cp.x, up.y - cp.y) <= precisionTol)) {
      onPath++;
    }
  }

  const coverage = Math.round((covered / Math.max(1, checkpoints.length)) * 100);
  const precision = Math.round((onPath / Math.max(1, userPoints.length)) * 100);
  const passed = coverage >= 68 && precision >= 56;

  return { coverage, precision, passed };
}
