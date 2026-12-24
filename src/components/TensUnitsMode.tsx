import React, { useCallback, useEffect, useState } from 'react';
import { ArrowRight, Minus, Plus, Volume2 } from 'lucide-react';
import {
  buildNumberChoices,
  numberToSpanish,
  pickRandom,
  PRAISE_MESSAGES,
  randomInt,
} from '../data/mathCurriculum';
import { playCorrect, playGentleTryAgain, playPop, speakNumber, speakText } from '../utils/speech';
import { AppSettings } from '../utils/storage';
import { TenFrame } from './MathVisuals';

interface RewardOpts {
  number?: number;
  milestone?: string;
  message?: string;
}

interface TensUnitsModeProps {
  settings: AppSettings;
  onReward: (opts?: RewardOpts) => void;
}

type Tab = 'identify' | 'build';

export const TensUnitsMode: React.FC<TensUnitsModeProps> = ({ settings, onReward }) => {
  const [tab, setTab] = useState<Tab>('identify');
  const [extended, setExtended] = useState(false);

  const canExtend = settings.maxNumber > 20;
  const maxVal = canExtend && extended ? Math.min(settings.maxNumber, 49) : 20;
  const minVal = canExtend && extended ? 21 : 11;

  const [target, setTarget] = useState<number>(() => randomInt(11, 19));
  const [choices, setChoices] = useState<number[]>(() =>
    buildNumberChoices(target, 11, 20, 4),
  );
  const [builtTens, setBuiltTens] = useState(0);
  const [builtOnes, setBuiltOnes] = useState(0);
  const [solved, setSolved] = useState(false);
  const [wrongVal, setWrongVal] = useState<number | null>(null);
  const [buildHint, setBuildHint] = useState<string>('');

  const tensCount = Math.floor(target / 10);
  const onesCount = target % 10;
  const builtTotal = builtTens * 10 + builtOnes;

  const speechOpts = {
    speed: settings.speechSpeed,
    voiceEngine: settings.voiceEngine,
    voiceURI: settings.voiceURI,
    muted: settings.muted,
  };

  const newRound = useCallback(
    (lo: number, hi: number, avoid?: number) => {
      let next = randomInt(lo, hi);
      for (let i = 0; i < 6 && next === avoid; i++) next = randomInt(lo, hi);
      setTarget(next);
      setChoices(buildNumberChoices(next, lo, hi, 4));
      setBuiltTens(0);
      setBuiltOnes(0);
      setSolved(false);
      setWrongVal(null);
      setBuildHint('');
      return next;
    },
    [],
  );

  useEffect(() => {
    newRound(minVal, maxVal);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tab, minVal, maxVal]);

  const handleIdentifyPick = (num: number) => {
    if (solved) return;
    if (num === target) {
      setSolved(true);
      setWrongVal(null);
      playCorrect(settings.muted);
      speakNumber(target, speechOpts);
      onReward({
        number: target,
        milestone: target > 20 ? 'beyond-20' : 'tens-units',
        message: pickRandom(PRAISE_MESSAGES),
      });
    } else {
      setWrongVal(num);
      playGentleTryAgain(settings.muted);
      window.setTimeout(() => setWrongVal((p) => (p === num ? null : p)), 420);
    }
  };

  const handleCheckBuild = () => {
    if (solved) return;
    if (builtTotal === target) {
      setSolved(true);
      setBuildHint('');
      playCorrect(settings.muted);
      speakNumber(target, speechOpts);
      onReward({
        number: target,
        milestone: target > 20 ? 'beyond-20' : 'tens-units',
        message: pickRandom(PRAISE_MESSAGES),
      });
    } else {
      playGentleTryAgain(settings.muted);
      setBuildHint(
        builtTotal < target
          ? `Llevas ${builtTotal}. Te falta un poquito para llegar a ${target}.`
          : `Llevas ${builtTotal}. Te has pasado del ${target}, quita alguna ficha.`,
      );
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.95rem', width: '100%' }}>
      <div className="subtabs" role="tablist" aria-label="Actividades de Diez y algo más">
        <button
          type="button"
          className={`subtab ${tab === 'identify' ? 'active' : ''}`}
          aria-pressed={tab === 'identify'}
          onClick={() => setTab('identify')}
        >
          ¿Qué número es?
        </button>
        <button
          type="button"
          className={`subtab ${tab === 'build' ? 'active' : ''}`}
          aria-pressed={tab === 'build'}
          onClick={() => setTab('build')}
        >
          Construye el número
        </button>
      </div>

      <section className="stage-card indigo">
        {canExtend && (
          <div className="btn-row" style={{ gap: '0.4rem' }}>
            <button
              type="button"
              className={`pill-btn ${!extended ? 'active' : ''}`}
              aria-pressed={!extended}
              onClick={() => setExtended(false)}
            >
              Del 11 al 20
            </button>
            <button
              type="button"
              className={`pill-btn ${extended ? 'active' : ''}`}
              aria-pressed={extended}
              onClick={() => setExtended(true)}
            >
              Del 21 al {Math.min(settings.maxNumber, 49)}
            </button>
          </div>
        )}

        {tab === 'identify' ? (
          <>
            <div className="btn-row" style={{ gap: '0.5rem' }}>
              <div className="prompt-banner">¿Qué número ves?</div>
              <button
                type="button"
                className="pill-btn icon-only"
                onClick={() => speakText('¿qué número es?', speechOpts)}
                aria-label="Escuchar pregunta"
              >
                <Volume2 size={18} aria-hidden="true" />
              </button>
            </div>

            <div className="math-equation-bar">
              <span className="eq-chip ten">{tensCount * 10}</span>
              <span>+</span>
              <span className="eq-chip one">{onesCount}</span>
              <span>=</span>
              <span className={`eq-chip ${solved ? '' : 'unknown'}`}>
                {solved ? target : '?'}
              </span>
            </div>

            <div className="place-value-arena">
              <div className="ten-bundle-box">
                <span className="place-value-badge">
                  {tensCount} {tensCount === 1 ? 'decena (10)' : `decenas (${tensCount * 10})`}
                </span>
                <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '0.5rem' }}>
                  {Array.from({ length: tensCount }, (_, idx) => (
                    <TenFrame
                      key={idx}
                      filled={10}
                      tone="teal"
                      dotColor="#158F7E"
                      compact={tensCount > 1}
                    />
                  ))}
                </div>
              </div>

              <div className="ones-tray">
                <span className="place-value-badge">
                  {onesCount} {onesCount === 1 ? 'unidad' : 'unidades'}
                </span>
                <div className="ones-dots-wrap">
                  {onesCount === 0 ? (
                    <span style={{ fontWeight: 700, color: 'var(--ink-soft)' }}>0 sueltas</span>
                  ) : (
                    Array.from({ length: onesCount }, (_, idx) => (
                      <span key={idx} className="unit-cube" aria-hidden="true" />
                    ))
                  )}
                </div>
              </div>
            </div>

            {solved ? (
              <div className="completion-panel">
                <div className="feedback-banner ok">
                  ¡Es el {target} ({numberToSpanish(target)})! {tensCount * 10} y {onesCount} más.
                </div>
                <div className="next-cta-sticky">
                  <button
                    type="button"
                    className="big-btn green next-cta-btn"
                    onClick={() => newRound(minVal, maxVal, target)}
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
                    onClick={() => handleIdentifyPick(num)}
                  >
                    {num}
                  </button>
                ))}
              </div>
            )}
          </>
        ) : (
          <>
            <div className="btn-row" style={{ gap: '0.5rem' }}>
              <div className="prompt-banner">
                Construye el número{' '}
                <span
                  style={{
                    background: 'var(--cloud-yellow)',
                    border: '2.5px solid var(--cloud-border)',
                    borderRadius: 12,
                    padding: '0.05rem 0.6rem',
                  }}
                >
                  {target}
                </span>
              </div>
              <button
                type="button"
                className="pill-btn icon-only"
                onClick={() => speakNumber(target, speechOpts)}
                aria-label="Escuchar número objetivo"
              >
                <Volume2 size={18} aria-hidden="true" />
              </button>
            </div>

            <div className="place-value-arena">
              <div className="ten-bundle-box">
                <span className="place-value-badge">Decenas (+10)</span>
                <div className="btn-row" style={{ gap: '0.45rem' }}>
                  <button
                    type="button"
                    className="pill-btn icon-only"
                    disabled={solved || builtTens === 0}
                    onClick={() => {
                      playPop(settings.muted);
                      setBuiltTens((t) => Math.max(0, t - 1));
                    }}
                    aria-label="Quitar una decena"
                  >
                    <Minus size={18} aria-hidden="true" />
                  </button>
                  <span style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 'var(--text-xl)', minWidth: 32, textAlign: 'center' }}>
                    {builtTens}
                  </span>
                  <button
                    type="button"
                    className="pill-btn icon-only primary"
                    disabled={solved || builtTens >= 4}
                    onClick={() => {
                      playPop(settings.muted);
                      setBuiltTens((t) => Math.min(4, t + 1));
                    }}
                    aria-label="Añadir una decena"
                  >
                    <Plus size={18} aria-hidden="true" />
                  </button>
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '0.45rem', minHeight: 74 }}>
                  {builtTens === 0 ? (
                    <span style={{ fontWeight: 700, color: 'var(--ink-soft)', alignSelf: 'center' }}>
                      Sin decenas todavía
                    </span>
                  ) : (
                    Array.from({ length: builtTens }, (_, idx) => (
                      <TenFrame key={idx} filled={10} tone="teal" dotColor="#158F7E" compact />
                    ))
                  )}
                </div>
              </div>

              <div className="ones-tray">
                <span className="place-value-badge">Unidades (+1)</span>
                <div className="btn-row" style={{ gap: '0.45rem' }}>
                  <button
                    type="button"
                    className="pill-btn icon-only"
                    disabled={solved || builtOnes === 0}
                    onClick={() => {
                      playPop(settings.muted);
                      setBuiltOnes((o) => Math.max(0, o - 1));
                    }}
                    aria-label="Quitar una unidad"
                  >
                    <Minus size={18} aria-hidden="true" />
                  </button>
                  <span style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 'var(--text-xl)', minWidth: 32, textAlign: 'center' }}>
                    {builtOnes}
                  </span>
                  <button
                    type="button"
                    className="pill-btn icon-only primary"
                    disabled={solved || builtOnes >= 9}
                    onClick={() => {
                      playPop(settings.muted);
                      setBuiltOnes((o) => Math.min(9, o + 1));
                    }}
                    aria-label="Añadir una unidad"
                  >
                    <Plus size={18} aria-hidden="true" />
                  </button>
                </div>
                <div className="ones-dots-wrap">
                  {builtOnes === 0 ? (
                    <span style={{ fontWeight: 700, color: 'var(--ink-soft)' }}>Sin unidades</span>
                  ) : (
                    Array.from({ length: builtOnes }, (_, idx) => (
                      <span key={idx} className="unit-cube" aria-hidden="true" />
                    ))
                  )}
                </div>
              </div>
            </div>

            <div className="math-equation-bar">
              <span className="eq-chip ten">{builtTens * 10}</span>
              <span>+</span>
              <span className="eq-chip one">{builtOnes}</span>
              <span>=</span>
              <span className="eq-chip">{builtTotal}</span>
            </div>

            {buildHint && <div className="feedback-banner hint">{buildHint}</div>}

            {solved ? (
              <div className="completion-panel">
                <div className="feedback-banner ok">
                  ¡Perfecto! {target} = {tensCount * 10} + {onesCount}.
                </div>
                <div className="next-cta-sticky">
                  <button
                    type="button"
                    className="big-btn green next-cta-btn"
                    onClick={() => newRound(minVal, maxVal, target)}
                  >
                    <span>Siguiente</span>
                    <ArrowRight size={22} aria-hidden="true" />
                  </button>
                </div>
              </div>
            ) : (
              <button type="button" className="big-btn blue" onClick={handleCheckBuild}>
                <span>Comprobar</span>
              </button>
            )}
          </>
        )}
      </section>
    </div>
  );
};
