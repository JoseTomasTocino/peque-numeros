import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Check, Eraser, Play } from 'lucide-react';
import { DIGIT_STROKES, evaluateDigitTrace, Point } from '../data/digitStrokes';

interface DigitCanvasProps {
  digit?: string;
  freeDraw?: boolean;
  onSuccess?: () => void;
  onManualValidate?: () => void;
}

export const DigitCanvas: React.FC<DigitCanvasProps> = ({
  digit = '0',
  freeDraw = false,
  onSuccess,
  onManualValidate,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const strokesRef = useRef<Point[][]>([]);
  const drawingRef = useRef(false);
  const successFiredRef = useRef(false);
  const timerRef = useRef<number | null>(null);
  const [coverage, setCoverage] = useState(0);
  const [hintProgress, setHintProgress] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<string>('');

  const guideStrokes = DIGIT_STROKES[digit] ?? DIGIT_STROKES['0'];

  const drawScene = useCallback(
    (animatedT: number | null = null) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const size = canvas.clientWidth || 300;
      const dpr = window.devicePixelRatio || 1;
      if (canvas.width !== Math.round(size * dpr) || canvas.height !== Math.round(size * dpr)) {
        canvas.width = Math.round(size * dpr);
        canvas.height = Math.round(size * dpr);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, size, size);

      const toPx = (p: Point) => ({ x: (p.x / 100) * size, y: (p.y / 100) * size });

      // Ruled school-notebook guide lines
      ctx.save();
      ctx.strokeStyle = '#DCEBF9';
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 6]);
      [0.14, 0.5, 0.86].forEach((ratio) => {
        ctx.beginPath();
        ctx.moveTo(12, size * ratio);
        ctx.lineTo(size - 12, size * ratio);
        ctx.stroke();
      });
      ctx.restore();

      if (!freeDraw) {
        // Thick faint guide track
        ctx.save();
        ctx.strokeStyle = '#DCE4F0';
        ctx.lineWidth = size * 0.125;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        guideStrokes.forEach((stroke) => {
          if (stroke.length < 2) return;
          ctx.beginPath();
          const start = toPx(stroke[0]);
          ctx.moveTo(start.x, start.y);
          stroke.slice(1).forEach((p) => {
            const px = toPx(p);
            ctx.lineTo(px.x, px.y);
          });
          ctx.stroke();
        });
        ctx.restore();

        // Inner dashed guide line
        ctx.save();
        ctx.strokeStyle = '#7B98BF';
        ctx.lineWidth = 3.5;
        ctx.setLineDash([8, 8]);
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        guideStrokes.forEach((stroke) => {
          if (stroke.length < 2) return;
          ctx.beginPath();
          const start = toPx(stroke[0]);
          ctx.moveTo(start.x, start.y);
          stroke.slice(1).forEach((p) => {
            const px = toPx(p);
            ctx.lineTo(px.x, px.y);
          });
          ctx.stroke();
        });
        ctx.restore();

        // Numbered start dots
        guideStrokes.forEach((stroke, idx) => {
          if (stroke.length === 0) return;
          const p = toPx(stroke[0]);
          ctx.save();
          ctx.beginPath();
          ctx.arc(p.x, p.y, 13, 0, Math.PI * 2);
          ctx.fillStyle = idx === 0 ? '#FFB800' : '#70C6FF';
          ctx.fill();
          ctx.strokeStyle = '#0D2047';
          ctx.lineWidth = 2.5;
          ctx.stroke();
          ctx.fillStyle = '#0D2047';
          ctx.font = 'bold 14px Fredoka, sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(String(idx + 1), p.x, p.y + 1);
          ctx.restore();
        });
      }

      // Child's drawn strokes
      ctx.save();
      ctx.strokeStyle = '#2B8BE6';
      ctx.lineWidth = freeDraw ? size * 0.055 : size * 0.085;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      strokesRef.current.forEach((stroke) => {
        if (stroke.length === 0) return;
        const p0 = toPx(stroke[0]);
        ctx.beginPath();
        if (stroke.length === 1) {
          ctx.arc(p0.x, p0.y, freeDraw ? size * 0.028 : size * 0.04, 0, Math.PI * 2);
          ctx.fillStyle = '#2B8BE6';
          ctx.fill();
        } else {
          ctx.moveTo(p0.x, p0.y);
          stroke.slice(1).forEach((p) => {
            const px = toPx(p);
            ctx.lineTo(px.x, px.y);
          });
          ctx.stroke();
        }
      });
      ctx.restore();

      // Animated hint marker if playing
      if (!freeDraw && animatedT !== null && guideStrokes.length > 0) {
        const totalSegs = guideStrokes.length;
        const scaled = animatedT * totalSegs;
        const strokeIdx = Math.min(totalSegs - 1, Math.floor(scaled));
        const localT = scaled - strokeIdx;
        const stroke = guideStrokes[strokeIdx];
        if (stroke && stroke.length >= 2) {
          const segFloat = localT * (stroke.length - 1);
          const i = Math.min(stroke.length - 2, Math.floor(segFloat));
          const frac = segFloat - i;
          const pt = toPx({
            x: stroke[i].x + (stroke[i + 1].x - stroke[i].x) * frac,
            y: stroke[i].y + (stroke[i + 1].y - stroke[i].y) * frac,
          });
          ctx.save();
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, 16, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(255, 127, 182, 0.92)';
          ctx.fill();
          ctx.strokeStyle = '#FFFFFF';
          ctx.lineWidth = 4;
          ctx.stroke();
          ctx.restore();
        }
      }
    },
    [freeDraw, guideStrokes],
  );

  useEffect(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    strokesRef.current = [];
    drawingRef.current = false;
    successFiredRef.current = false;
    setCoverage(0);
    setFeedback('');
    setHintProgress(null);
    drawScene(null);
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [digit, freeDraw, drawScene]);

  useEffect(() => {
    if (hintProgress === null || freeDraw) return;
    let raf = 0;
    const start = performance.now();
    const duration = Math.max(1200, guideStrokes.length * 800);
    const step = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      drawScene(t);
      if (t < 1) {
        raf = requestAnimationFrame(step);
      } else {
        setHintProgress(null);
        drawScene(null);
      }
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [hintProgress, freeDraw, guideStrokes.length, drawScene]);

  const getNormPoint = (e: React.PointerEvent<HTMLCanvasElement>): Point => {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * 100,
      y: ((e.clientY - rect.top) / rect.height) * 100,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!freeDraw && successFiredRef.current) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    drawingRef.current = true;
    const pt = getNormPoint(e);
    strokesRef.current.push([pt]);
    drawScene(null);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current || (!freeDraw && successFiredRef.current)) return;
    const pt = getNormPoint(e);
    const current = strokesRef.current[strokesRef.current.length - 1];
    if (current) {
      const last = current[current.length - 1];
      if (!last || Math.hypot(pt.x - last.x, pt.y - last.y) >= 1.5) {
        current.push(pt);
        drawScene(null);
        if (!freeDraw && current.length % 6 === 0) {
          const allPts = strokesRef.current.flat();
          setCoverage(evaluateDigitTrace(digit, allPts).coverage);
        }
      }
    }
  };

  const handlePointerUp = () => {
    if (!drawingRef.current) return;
    drawingRef.current = false;
    if (freeDraw) return;

    const allPts = strokesRef.current.flat();
    const res = evaluateDigitTrace(digit, allPts);
    setCoverage(res.coverage);

    if (res.passed && !successFiredRef.current) {
      successFiredRef.current = true;
      setFeedback('¡Genial! ¡Número trazado!');
      if (onSuccess) {
        timerRef.current = window.setTimeout(() => onSuccess(), 450);
      }
    } else if (res.coverage >= 45 && res.precision < 56) {
      setFeedback('¡Sigue un poquito más la línea punteada!');
    } else if (res.coverage >= 32) {
      setFeedback('¡Muy bien! Termina los trocitos que faltan.');
    }
  };

  const handleClear = () => {
    strokesRef.current = [];
    successFiredRef.current = false;
    setCoverage(0);
    setFeedback('');
    drawScene(null);
  };

  return (
    <div className="trace-panel">
      {!freeDraw && (
        <div
          style={{
            fontFamily: 'var(--font-display)',
            fontWeight: 700,
            fontSize: 'var(--text-lg)',
            color: 'var(--ink)',
            textAlign: 'center',
          }}
        >
          Traza el número{' '}
          <span
            style={{
              display: 'inline-block',
              background: 'var(--cloud-yellow)',
              border: '2.5px solid var(--cloud-border)',
              borderRadius: '12px',
              padding: '0.05rem 0.6rem',
              marginLeft: '0.25rem',
            }}
          >
            {digit}
          </span>
        </div>
      )}

      <div className="trace-canvas-box">
        <canvas
          ref={canvasRef}
          aria-label={freeDraw ? 'Pizarra libre para escribir números' : `Pizarra para trazar el número ${digit}`}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
        />
      </div>

      {!freeDraw && (
        <div
          className="trace-progress-wrap"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.min(100, coverage)}
          aria-label="Progreso del trazado"
        >
          <div
            className="trace-progress-fill"
            style={{ width: `${Math.min(100, Math.round((coverage / 68) * 100))}%` }}
          />
        </div>
      )}

      {feedback && (
        <div className={`feedback-banner ${successFiredRef.current ? 'ok' : 'hint'}`}>
          {feedback}
        </div>
      )}

      <div className="btn-row">
        {!freeDraw && (
          <button
            type="button"
            className="big-btn lavender"
            onClick={() => setHintProgress(0)}
          >
            <Play size={18} aria-hidden="true" />
            <span>Ver cómo se hace</span>
          </button>
        )}
        <button type="button" className="big-btn soft" onClick={handleClear}>
          <Eraser size={18} aria-hidden="true" />
          <span>Borrar</span>
        </button>
        {onManualValidate && (
          <button type="button" className="big-btn green" onClick={onManualValidate}>
            <Check size={18} aria-hidden="true" />
            <span>¡Listo!</span>
          </button>
        )}
      </div>
    </div>
  );
};
