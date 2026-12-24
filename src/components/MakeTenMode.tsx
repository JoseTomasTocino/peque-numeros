import React, { useCallback, useState } from 'react';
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
import { playCorrect, playGentleTryAgain, playPop, speakSequence, speakText } from '../utils/speech';
import { AppSettings } from '../utils/storage';
import { TenFrame } from './MathVisuals';

interface RewardOpts {
  number?: number;
  milestone?: string;
  message?: string;
}

interface MakeTenModeProps {
  settings: AppSettings;
  onReward: (opts?: RewardOpts) => void;
}

export const MakeTenMode: React.FC<MakeTenModeProps> = ({ settings, onReward }) => {
  const [filled, setFilled] = useState<number>(() => randomInt(1, 9));
  const [item, setItem] = useState<CountObject>(() => pickRandom(COUNT_OBJECTS));
  const [previewSlots, setPreviewSlots] = useState<Set<number>>(new Set());
  const [choices, setChoices] = useState<number[]>(() =>
    buildNumberChoices(10 - filled, 1, 9, 4),
  );
  const [solved, setSolved] = useState(false);
  const [wrongVal, setWrongVal] = useState<number | null>(null);

  const missing = 10 - filled;
  const speechOpts = {
    speed: settings.speechSpeed,
    voiceEngine: settings.voiceEngine,
    voiceURI: settings.voiceURI,
    muted: settings.muted,
  };

  const newRound = useCallback((avoid?: number) => {
    let n = randomInt(1, 9);
    for (let i = 0; i < 6 && n === avoid; i++) n = randomInt(1, 9);
    setFilled(n);
    setItem((prev) => pickRandom(COUNT_OBJECTS, prev));
    setPreviewSlots(new Set());
    setChoices(buildNumberChoices(10 - n, 1, 9, 4));
    setSolved(false);
    setWrongVal(null);
  }, []);

  const handleToggleSlot = (slotIdx: number) => {
    if (solved) return;
    playPop(settings.muted);
    setPreviewSlots((prev) => {
      const next = new Set(prev);
      if (next.has(slotIdx)) next.delete(slotIdx);
      else next.add(slotIdx);
      return next;
    });
  };

  const handlePick = (val: number) => {
    if (solved) return;
    if (val === missing) {
      setSolved(true);
      setWrongVal(null);
      playCorrect(settings.muted);
      speakSequence(
        [numberToSpanish(filled), 'más', numberToSpanish(missing), 'son', 'diez'],
        150,
        speechOpts,
      );
      onReward({
        number: 10,
        milestone: 'make-ten',
        message: pickRandom(PRAISE_MESSAGES),
      });
    } else {
      setWrongVal(val);
      playGentleTryAgain(settings.muted);
      window.setTimeout(() => setWrongVal((p) => (p === val ? null : p)), 420);
    }
  };

  return (
    <section className="stage-card coral">
      <div className="btn-row" style={{ gap: '0.5rem' }}>
        <div className="prompt-banner">
          Hay {filled}. ¿Cuántos faltan para 10?
        </div>
        <button
          type="button"
          className="pill-btn icon-only"
          onClick={() => speakText('¿cuántos faltan para diez?', speechOpts)}
          aria-label="Escuchar pregunta"
        >
          <Volume2 size={18} aria-hidden="true" />
        </button>
      </div>

      <div className="math-equation-bar">
        <span className="eq-chip ten">{filled}</span>
        <span>+</span>
        <span className={`eq-chip ${solved ? 'one' : 'unknown'}`}>
          {solved ? missing : '?'}
        </span>
        <span>=</span>
        <span className="eq-chip">10</span>
      </div>

      <TenFrame
        filled={filled}
        preview={solved ? missing : 0}
        item={item}
        tone="coral"
        interactive={!solved}
        previewSlots={solved ? undefined : previewSlots}
        onTogglePreviewSlot={handleToggleSlot}
      />

      <span style={{ fontSize: 'var(--text-sm)', fontWeight: 700, color: 'var(--ink-muted)', textAlign: 'center' }}>
        {solved
          ? `¡Caja llena! ${filled} y ${missing} hacen 10.`
          : previewSlots.size > 0
            ? `Has puesto ${previewSlots.size} ${previewSlots.size === 1 ? 'ficha azul' : 'fichas azules'}. ¡Elige el número!`
            : 'Puedes tocar los huecos vacíos para ayudarte a contar.'}
      </span>

      {solved ? (
        <div className="completion-panel">
          <div className="feedback-banner ok">
            ¡{filled} + {missing} = 10!
          </div>
          <div className="next-cta-sticky">
            <button
              type="button"
              className="big-btn green next-cta-btn"
              onClick={() => newRound(filled)}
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
  );
};
