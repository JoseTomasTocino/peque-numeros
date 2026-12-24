import React, { useCallback, useEffect, useState } from 'react';
import { ArrowRight, RotateCcw, Volume2 } from 'lucide-react';
import {
  buildWindowChoices,
  COUNT_OBJECTS,
  CountObject,
  numberToSpanish,
  pickRandom,
  PRAISE_MESSAGES,
  randomInt,
} from '../data/mathCurriculum';
import { playCorrect, playGentleTryAgain, speakNumber, speakText } from '../utils/speech';
import { AppSettings } from '../utils/storage';
import { CountObjectArt, DieFace, FingerHands } from './MathVisuals';

interface RewardOpts {
  number?: number;
  milestone?: string;
  message?: string;
}

interface CountModeProps {
  settings: AppSettings;
  onReward: (opts?: RewardOpts) => void;
}

type Tab = 'objects' | 'glance';
type GlanceType = 'dice' | 'fingers' | 'mixed';

export const CountMode: React.FC<CountModeProps> = ({ settings, onReward }) => {
  const [tab, setTab] = useState<Tab>('objects');
  const [upTo20, setUpTo20] = useState(false);

  // Count objects state
  const maxObj = settings.maxNumber >= 20 && upTo20 ? 20 : 10;
  const [countTarget, setCountTarget] = useState<number>(() => randomInt(1, 10));
  const [countItem, setCountItem] = useState<CountObject>(() => pickRandom(COUNT_OBJECTS));
  const [choices, setChoices] = useState<number[]>(() =>
    buildWindowChoices(countTarget, 1, 10, 4),
  );
  // Optional tap-to-count helper: maps object index -> assigned count label (1, 2, 3...)
  const [markedOrder, setMarkedOrder] = useState<number[]>([]);
  const [solved, setSolved] = useState(false);
  const [wrongChoice, setWrongChoice] = useState<number | null>(null);

  // Subitizing ("De un vistazo") state
  const [glanceType, setGlanceType] = useState<GlanceType>('mixed');
  const [activeVisual, setActiveVisual] = useState<'dice' | 'fingers'>('dice');
  const [glanceTarget, setGlanceTarget] = useState<number>(() => randomInt(1, 6));
  const [glanceChoices, setGlanceChoices] = useState<number[]>(() =>
    buildWindowChoices(glanceTarget, 1, 6, 4),
  );

  const speechOpts = {
    speed: settings.speechSpeed,
    voiceEngine: settings.voiceEngine,
    voiceURI: settings.voiceURI,
    muted: settings.muted,
  };

  const newObjectsRound = useCallback(
    (rangeMax: number, avoid?: number) => {
      let next = randomInt(1, rangeMax);
      for (let i = 0; i < 6 && next === avoid; i++) next = randomInt(1, rangeMax);
      setCountTarget(next);
      setCountItem((prev) => pickRandom(COUNT_OBJECTS, prev));
      setChoices(buildWindowChoices(next, 1, rangeMax, 4));
      setMarkedOrder([]);
      setSolved(false);
      setWrongChoice(null);
    },
    [],
  );

  const newGlanceRound = useCallback(
    (mode: GlanceType, avoid?: number) => {
      const visual: 'dice' | 'fingers' =
        mode === 'mixed' ? (Math.random() < 0.5 ? 'dice' : 'fingers') : mode;
      const hi = visual === 'dice' ? 6 : 10;
      let next = randomInt(1, hi);
      for (let i = 0; i < 6 && next === avoid; i++) next = randomInt(1, hi);
      setActiveVisual(visual);
      setGlanceTarget(next);
      setGlanceChoices(buildWindowChoices(next, 1, hi, 4));
      setSolved(false);
      setWrongChoice(null);
    },
    [],
  );

  useEffect(() => {
    if (tab === 'objects') {
      newObjectsRound(maxObj);
    } else {
      newGlanceRound(glanceType);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tab, maxObj, glanceType]);

  const handleToggleMarkObject = (idx: number) => {
    if (solved) return;
    if (markedOrder.includes(idx)) return; // keep sequential order clear for kids
    const nextOrder = [...markedOrder, idx];
    setMarkedOrder(nextOrder);
    speakNumber(nextOrder.length, speechOpts);
  };

  const handlePickObjects = (num: number) => {
    if (solved) return;
    if (num === countTarget) {
      setSolved(true);
      setWrongChoice(null);
      playCorrect(settings.muted);
      speakText(`${numberToSpanish(countTarget)} ${countTarget === 1 ? countItem.singular : countItem.plural}`, speechOpts);
      onReward({
        number: countTarget,
        message: pickRandom(PRAISE_MESSAGES),
      });
    } else {
      setWrongChoice(num);
      playGentleTryAgain(settings.muted);
      window.setTimeout(() => setWrongChoice((prev) => (prev === num ? null : prev)), 420);
    }
  };

  const handlePickGlance = (num: number) => {
    if (solved) return;
    if (num === glanceTarget) {
      setSolved(true);
      setWrongChoice(null);
      playCorrect(settings.muted);
      speakNumber(glanceTarget, speechOpts);
      onReward({
        number: glanceTarget,
        message: pickRandom(PRAISE_MESSAGES),
      });
    } else {
      setWrongChoice(num);
      playGentleTryAgain(settings.muted);
      window.setTimeout(() => setWrongChoice((prev) => (prev === num ? null : prev)), 420);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.95rem', width: '100%' }}>
      <div className="subtabs" role="tablist" aria-label="Actividades de A contar">
        <button
          type="button"
          className={`subtab ${tab === 'objects' ? 'active' : ''}`}
          aria-pressed={tab === 'objects'}
          onClick={() => setTab('objects')}
        >
          Contar objetos
        </button>
        <button
          type="button"
          className={`subtab ${tab === 'glance' ? 'active' : ''}`}
          aria-pressed={tab === 'glance'}
          onClick={() => setTab('glance')}
        >
          De un vistazo
        </button>
      </div>

      {tab === 'objects' && (
        <section className="stage-card pink">
          <div className="btn-row" style={{ gap: '0.5rem' }}>
            <div className="prompt-banner">
              ¿Cuánt{countItem.id === 'manzana' || countItem.id === 'estrella' || countItem.id === 'pelota' || countItem.id === 'galletita' || countItem.id === 'mariposa' || countItem.id === 'naranja' || countItem.id === 'mariquita' || countItem.id === 'moneda' ? 'as' : 'os'}{' '}
              {countItem.plural} hay?
            </div>
            <button
              type="button"
              className="pill-btn icon-only"
              onClick={() => speakText('¿cuántos hay?', speechOpts)}
              aria-label="Escuchar pregunta"
            >
              <Volume2 size={18} aria-hidden="true" />
            </button>
          </div>

          {settings.maxNumber >= 20 && (
            <div className="btn-row" style={{ gap: '0.4rem' }}>
              <button
                type="button"
                className={`pill-btn ${!upTo20 ? 'active' : ''}`}
                aria-pressed={!upTo20}
                onClick={() => setUpTo20(false)}
              >
                Hasta 10
              </button>
              <button
                type="button"
                className={`pill-btn ${upTo20 ? 'active' : ''}`}
                aria-pressed={upTo20}
                onClick={() => setUpTo20(true)}
              >
                Hasta 20
              </button>
            </div>
          )}

          <div className="count-stage cols-5" aria-label={`${countTarget} ${countItem.plural}`}>
            {Array.from({ length: countTarget }, (_, idx) => {
              const markPos = markedOrder.indexOf(idx);
              const isMarked = markPos !== -1;
              return (
                <button
                  key={idx}
                  type="button"
                  className={`count-object-btn ${isMarked ? 'counted' : ''}`}
                  onClick={() => handleToggleMarkObject(idx)}
                  aria-label={isMarked ? `Contado: ${markPos + 1}` : `Marcar ${countItem.singular}`}
                >
                  <CountObjectArt item={countItem} size="100%" />
                  {isMarked && <span className="count-badge">{markPos + 1}</span>}
                </button>
              );
            })}
          </div>

          {markedOrder.length > 0 && !solved && (
            <div className="btn-row" style={{ gap: '0.5rem' }}>
              <button
                type="button"
                className="pill-btn"
                onClick={() => setMarkedOrder([])}
              >
                <RotateCcw size={15} aria-hidden="true" />
                <span>Desmarcar</span>
              </button>
            </div>
          )}

          {solved ? (
            <div className="completion-panel">
              <div className="feedback-banner ok">
                ¡Hay {countTarget} {countTarget === 1 ? countItem.singular : countItem.plural}!
              </div>
              <div className="next-cta-sticky">
                <button
                  type="button"
                  className="big-btn green next-cta-btn"
                  onClick={() => newObjectsRound(maxObj, countTarget)}
                >
                  <span>Siguiente</span>
                  <ArrowRight size={22} aria-hidden="true" />
                </button>
              </div>
            </div>
          ) : (
            <div className="choice-grid cols-3">
              {choices.map((num) => (
                <button
                  key={num}
                  type="button"
                  className={`choice-card num-card compact ${wrongChoice === num ? 'wrong' : ''}`}
                  onClick={() => handlePickObjects(num)}
                >
                  {num}
                </button>
              ))}
            </div>
          )}
        </section>
      )}

      {tab === 'glance' && (
        <section className="stage-card pink">
          <div className="btn-row" style={{ gap: '0.4rem' }}>
            {([
              ['dice', 'Dados (1–6)'],
              ['fingers', 'Dedos (1–10)'],
              ['mixed', 'Mezclado'],
            ] as const).map(([key, label]) => (
              <button
                key={key}
                type="button"
                className={`pill-btn ${glanceType === key ? 'active' : ''}`}
                aria-pressed={glanceType === key}
                onClick={() => setGlanceType(key)}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="prompt-banner">¿Cuántos hay? ¡Míralo de un vistazo!</div>

          <div className="dice-hands-stage">
            {activeVisual === 'dice' ? (
              <DieFace value={glanceTarget} size={136} color="#E25891" />
            ) : (
              <FingerHands count={glanceTarget} size={118} />
            )}
          </div>

          {solved ? (
            <div className="completion-panel">
              <div className="feedback-banner ok">
                ¡Son {glanceTarget} ({numberToSpanish(glanceTarget)})!
              </div>
              <div className="next-cta-sticky">
                <button
                  type="button"
                  className="big-btn green next-cta-btn"
                  onClick={() => newGlanceRound(glanceType, glanceTarget)}
                >
                  <span>Siguiente</span>
                  <ArrowRight size={22} aria-hidden="true" />
                </button>
              </div>
            </div>
          ) : (
            <div className="choice-grid cols-3">
              {glanceChoices.map((num) => (
                <button
                  key={num}
                  type="button"
                  className={`choice-card num-card compact ${wrongChoice === num ? 'wrong' : ''}`}
                  onClick={() => handlePickGlance(num)}
                >
                  {num}
                </button>
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
};
