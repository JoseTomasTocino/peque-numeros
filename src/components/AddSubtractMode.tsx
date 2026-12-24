import React, { useCallback, useEffect, useState } from 'react';
import { ArrowRight, Volume2 } from 'lucide-react';
import {
  buildNumberChoices,
  COUNT_OBJECTS,
  CountObject,
  numberToSpanish,
  pickRandom,
  PRAISE_MESSAGES,
  randomInt,
} from '../data/mathCurriculum';
import { playCorrect, playGentleTryAgain, playPop, speakSequence } from '../utils/speech';
import { AppSettings } from '../utils/storage';
import { CountObjectArt, FingerHands } from './MathVisuals';

interface RewardOpts {
  number?: number;
  milestone?: string;
  message?: string;
}

interface AddSubtractModeProps {
  settings: AppSettings;
  onReward: (opts?: RewardOpts) => void;
}

type OpFilter = 'add' | 'sub' | 'mixed';
type VisualStyle = 'objects' | 'fingers';

export const AddSubtractMode: React.FC<AddSubtractModeProps> = ({ settings, onReward }) => {
  const [filter, setFilter] = useState<OpFilter>('mixed');
  const [visual, setVisual] = useState<VisualStyle>('objects');

  const [op, setOp] = useState<'+' | '-'>('+');
  const [a, setA] = useState(3);
  const [b, setB] = useState(2);
  const [item, setItem] = useState<CountObject>(() => pickRandom(COUNT_OBJECTS));
  const [choices, setChoices] = useState<number[]>([3, 4, 5, 6]);
  // For subtraction objects: optional interactive indices the child crosses out
  const [crossedSet, setCrossedSet] = useState<Set<number>>(new Set());
  const [solved, setSolved] = useState(false);
  const [wrongVal, setWrongVal] = useState<number | null>(null);

  const speechOpts = {
    speed: settings.speechSpeed,
    voiceEngine: settings.voiceEngine,
    voiceURI: settings.voiceURI,
    muted: settings.muted,
  };

  const answer = op === '+' ? a + b : a - b;

  const newRound = useCallback((mode: OpFilter, vis: VisualStyle) => {
    const nextOp: '+' | '-' =
      mode === 'mixed' ? (Math.random() < 0.5 ? '+' : '-') : mode === 'add' ? '+' : '-';

    let x: number;
    let y: number;
    if (nextOp === '+') {
      const cap = vis === 'fingers' ? 5 : 9;
      x = randomInt(1, cap);
      const maxY = vis === 'fingers' ? 5 : Math.min(9, 10 - x);
      y = randomInt(1, Math.max(1, maxY));
    } else {
      x = randomInt(2, 10);
      y = randomInt(1, x);
    }

    const ans = nextOp === '+' ? x + y : x - y;
    setOp(nextOp);
    setA(x);
    setB(y);
    setItem((prev) => pickRandom(COUNT_OBJECTS, prev));
    setChoices(buildNumberChoices(ans, 0, 10, 4));
    // Pre-mark the last `y` items as crossed for visual clarity in subtraction
    const preCross = new Set<number>();
    if (nextOp === '-') {
      for (let i = x - y; i < x; i++) preCross.add(i);
    }
    setCrossedSet(preCross);
    setSolved(false);
    setWrongVal(null);
  }, []);

  useEffect(() => {
    newRound(filter, visual);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filter, visual]);

  const speakProblem = () => {
    speakSequence(
      [numberToSpanish(a), op === '+' ? 'más' : 'menos', numberToSpanish(b)],
      160,
      speechOpts,
    );
  };

  const toggleCross = (idx: number) => {
    if (solved || op !== '-') return;
    playPop(settings.muted);
    setCrossedSet((prev) => {
      const next = new Set(prev);
      if (next.has(idx)) next.delete(idx);
      else next.add(idx);
      return next;
    });
  };

  const handlePick = (val: number) => {
    if (solved) return;
    if (val === answer) {
      setSolved(true);
      setWrongVal(null);
      playCorrect(settings.muted);
      speakSequence(
        [
          numberToSpanish(a),
          op === '+' ? 'más' : 'menos',
          numberToSpanish(b),
          'son',
          numberToSpanish(answer),
        ],
        150,
        speechOpts,
      );
      onReward({
        number: answer,
        milestone: op === '+' ? 'first-sum' : 'first-sub',
        message: pickRandom(PRAISE_MESSAGES),
      });
    } else {
      setWrongVal(val);
      playGentleTryAgain(settings.muted);
      window.setTimeout(() => setWrongVal((p) => (p === val ? null : p)), 420);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.95rem', width: '100%' }}>
      <div className="subtabs" role="tablist" aria-label="Tipo de operación">
        <button
          type="button"
          className={`subtab ${filter === 'add' ? 'active' : ''}`}
          aria-pressed={filter === 'add'}
          onClick={() => setFilter('add')}
        >
          Juntar (+)
        </button>
        <button
          type="button"
          className={`subtab ${filter === 'sub' ? 'active' : ''}`}
          aria-pressed={filter === 'sub'}
          onClick={() => setFilter('sub')}
        >
          Quitar (−)
        </button>
        <button
          type="button"
          className={`subtab ${filter === 'mixed' ? 'active' : ''}`}
          aria-pressed={filter === 'mixed'}
          onClick={() => setFilter('mixed')}
        >
          Mezclado
        </button>
      </div>

      <section className="stage-card teal">
        <div className="btn-row" style={{ gap: '0.45rem' }}>
          <button
            type="button"
            className={`pill-btn ${visual === 'objects' ? 'active' : ''}`}
            aria-pressed={visual === 'objects'}
            onClick={() => setVisual('objects')}
          >
            Con objetos
          </button>
          <button
            type="button"
            className={`pill-btn ${visual === 'fingers' ? 'active' : ''}`}
            aria-pressed={visual === 'fingers'}
            onClick={() => setVisual('fingers')}
          >
            Con dedos
          </button>
          <button
            type="button"
            className="pill-btn icon-only"
            onClick={speakProblem}
            aria-label="Escuchar operación"
          >
            <Volume2 size={18} aria-hidden="true" />
          </button>
        </div>

        <div className="math-equation-bar" aria-label={`${a} ${op === '+' ? 'más' : 'menos'} ${b} igual a ${solved ? answer : 'interrogación'}`}>
          <span className="eq-chip ten">{a}</span>
          <span>{op === '+' ? '+' : '−'}</span>
          <span className="eq-chip one">{b}</span>
          <span>=</span>
          <span className={`eq-chip ${solved ? '' : 'unknown'}`}>
            {solved ? answer : '?'}
          </span>
        </div>

        {op === '+' ? (
          <div className="ops-arena">
            <div className="ops-group-box">
              {visual === 'fingers' ? (
                <FingerHands count={a} size={86} />
              ) : (
                Array.from({ length: a }, (_, i) => (
                  <CountObjectArt key={i} item={item} size={46} />
                ))
              )}
            </div>
            <span className="ops-symbol">+</span>
            <div className="ops-group-box second">
              {visual === 'fingers' ? (
                <FingerHands count={b} size={86} />
              ) : (
                Array.from({ length: b }, (_, i) => (
                  <CountObjectArt key={i} item={item} size={46} />
                ))
              )}
            </div>
          </div>
        ) : (
          <div className="ops-arena">
            {visual === 'fingers' ? (
              <>
                <div className="ops-group-box">
                  <FingerHands count={a} size={86} />
                </div>
                <span className="ops-symbol" style={{ color: '#D95A2B' }}>−</span>
                <div className="ops-group-box second" style={{ flexDirection: 'column', borderStyle: 'dashed' }}>
                  <FingerHands count={b} size={86} />
                  <span
                    style={{
                      fontFamily: 'var(--font-display)',
                      fontWeight: 700,
                      fontSize: '0.82rem',
                      color: '#A93818',
                      background: '#FFE0D4',
                      borderRadius: '999px',
                      padding: '0.1rem 0.55rem',
                    }}
                  >
                    Quitar {b}
                  </span>
                </div>
              </>
            ) : (
              <div className="count-stage cols-5" style={{ borderColor: 'var(--col-teal-border)', background: '#f2fdfa' }}>
                {Array.from({ length: a }, (_, idx) => {
                  const crossed = crossedSet.has(idx);
                  return (
                    <button
                      key={idx}
                      type="button"
                      className={`count-object-btn ${crossed ? 'crossed' : ''}`}
                      onClick={() => toggleCross(idx)}
                      aria-label={crossed ? `${item.singular} quitado` : `${item.singular} que queda`}
                    >
                      <CountObjectArt item={item} size="100%" />
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        )}

        <span style={{ fontSize: 'var(--text-sm)', fontWeight: 700, color: 'var(--ink-muted)', textAlign: 'center' }}>
          {op === '+'
            ? `Si juntamos ${a} y ${b}, ¿cuántos hay en total?`
            : `Teníamos ${a} y quitamos ${b}. ¿Cuántos quedan?`}
        </span>

        {solved ? (
          <div className="completion-panel">
            <div className="feedback-banner ok">
              ¡{a} {op === '+' ? '+' : '−'} {b} = {answer}!
            </div>
            <div className="next-cta-sticky">
              <button
                type="button"
                className="big-btn green next-cta-btn"
                onClick={() => newRound(filter, visual)}
              >
                <span>Siguiente</span>
                <ArrowRight size={22} aria-hidden="true" />
              </button>
            </div>
          </div>
        ) : (
          <div className="choice-grid">
            {choices.map((num) => (
              <button
                key={num}
                type="button"
                className={`choice-card num-card ${wrongVal === num ? 'wrong' : ''}`}
                onClick={() => handlePick(num)}
              >
                {num}
              </button>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
