import React, { useCallback, useEffect, useState } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight, Volume2 } from 'lucide-react';
import {
  buildNumberChoices,
  numberToSpanish,
  pickRandom,
  PRAISE_MESSAGES,
  randomInt,
} from '../data/mathCurriculum';
import { playCorrect, playGentleTryAgain, playPop, speakNumber, speakSequence } from '../utils/speech';
import { AppSettings } from '../utils/storage';
import { DigitCanvas } from './DigitCanvas';
import { FingerHands } from './MathVisuals';

interface RewardOpts {
  number?: number;
  milestone?: string;
  message?: string;
}

interface LearnTraceModeProps {
  settings: AppSettings;
  masteredNumbers: number[];
  onReward: (opts?: RewardOpts) => void;
}

type Tab = 'poster' | 'listen' | 'trace';

export const LearnTraceMode: React.FC<LearnTraceModeProps> = ({
  settings,
  masteredNumbers,
  onReward,
}) => {
  const [tab, setTab] = useState<Tab>('poster');
  const [page, setPage] = useState(0);
  const [speakingNum, setSpeakingNum] = useState<number | null>(null);

  // Listen & tap state
  const [target, setTarget] = useState<number>(() => randomInt(0, settings.maxNumber));
  const [choices, setChoices] = useState<number[]>(() =>
    buildNumberChoices(target, 0, settings.maxNumber, 4),
  );
  const [solved, setSolved] = useState(false);
  const [wrongChoice, setWrongChoice] = useState<number | null>(null);

  // Trace state
  const [traceDigit, setTraceDigit] = useState('0');
  const [traceDone, setTraceDone] = useState(false);

  const masteredSet = new Set(masteredNumbers);
  const speechOpts = {
    speed: settings.speechSpeed,
    voiceEngine: settings.voiceEngine,
    voiceURI: settings.voiceURI,
    muted: settings.muted,
  };

  const newListenRound = useCallback(
    (avoid?: number) => {
      const next = avoid === undefined
        ? randomInt(0, settings.maxNumber)
        : (() => {
            let n = randomInt(0, settings.maxNumber);
            for (let i = 0; i < 6 && n === avoid; i++) n = randomInt(0, settings.maxNumber);
            return n;
          })();
      setTarget(next);
      setChoices(buildNumberChoices(next, 0, settings.maxNumber, 4));
      setSolved(false);
      setWrongChoice(null);
      return next;
    },
    [settings.maxNumber],
  );

  // Keep page valid when maxNumber shrinks
  useEffect(() => {
    const totalPages = Math.max(1, Math.ceil((settings.maxNumber + 1) / 21));
    if (page >= totalPages) setPage(0);
  }, [settings.maxNumber, page]);

  useEffect(() => {
    if (tab === 'listen') {
      const next = newListenRound();
      speakSequence(['toca el', numberToSpanish(next)], 180, speechOpts);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tab, settings.maxNumber]);

  const pageSize = 21; // 0..20 fits cleanly on page 1
  const totalCount = settings.maxNumber + 1;
  const totalPages = Math.max(1, Math.ceil(totalCount / pageSize));
  const start = page * pageSize;
  const end = Math.min(totalCount - 1, start + pageSize - 1);
  const posterNumbers = Array.from({ length: end - start + 1 }, (_, i) => start + i);

  const handlePosterTap = (num: number) => {
    setSpeakingNum(num);
    playPop(settings.muted);
    speakNumber(num, speechOpts);
    window.setTimeout(() => setSpeakingNum((prev) => (prev === num ? null : prev)), 460);
  };

  const handleListenPick = (num: number) => {
    if (solved) return;
    if (num === target) {
      setSolved(true);
      setWrongChoice(null);
      playCorrect(settings.muted);
      speakNumber(target, speechOpts);
      onReward({
        number: target,
        milestone: target > 20 ? 'beyond-20' : undefined,
        message: pickRandom(PRAISE_MESSAGES),
      });
    } else {
      setWrongChoice(num);
      playGentleTryAgain(settings.muted);
      window.setTimeout(() => setWrongChoice((prev) => (prev === num ? null : prev)), 420);
    }
  };

  const handleTraceSuccess = (advance = false) => {
    const num = Number(traceDigit);
    playCorrect(settings.muted);
    speakNumber(num, speechOpts);
    setTraceDone(true);
    onReward({
      number: num,
      message: pickRandom(PRAISE_MESSAGES),
    });
    if (advance) {
      const nextIdx = (num + 1) % 10;
      window.setTimeout(() => {
        setTraceDigit(String(nextIdx));
        setTraceDone(false);
      }, 900);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.95rem', width: '100%' }}>
      <div className="subtabs" role="tablist" aria-label="Actividades de Conoce y traza">
        <button
          type="button"
          className={`subtab ${tab === 'poster' ? 'active' : ''}`}
          aria-pressed={tab === 'poster'}
          onClick={() => setTab('poster')}
        >
          Póster
        </button>
        <button
          type="button"
          className={`subtab ${tab === 'listen' ? 'active' : ''}`}
          aria-pressed={tab === 'listen'}
          onClick={() => setTab('listen')}
        >
          Escucha y toca
        </button>
        <button
          type="button"
          className={`subtab ${tab === 'trace' ? 'active' : ''}`}
          aria-pressed={tab === 'trace'}
          onClick={() => {
            setTab('trace');
            setTraceDone(false);
          }}
        >
          Trazar 0–9
        </button>
      </div>

      {tab === 'poster' && (
        <section className="stage-card">
          <div style={{ textAlign: 'center' }}>
            <h2 style={{ fontSize: 'var(--text-xl)' }}>
              Números del {start} al {end}
            </h2>
            <p style={{ margin: '0.2rem 0 0', fontWeight: 700, color: 'var(--ink-muted)' }}>
              Toca cualquier número para escucharlo
            </p>
          </div>

          <div className="number-poster-grid">
            {posterNumbers.map((num) => (
              <button
                key={num}
                type="button"
                className={`number-poster-tile ${speakingNum === num ? 'speaking' : ''} ${
                  masteredSet.has(num) ? 'mastered' : ''
                }`}
                onClick={() => handlePosterTap(num)}
                aria-label={`${num}, ${numberToSpanish(num)}`}
              >
                <span className="number-poster-num">{num}</span>
                <span className="number-poster-word">{numberToSpanish(num)}</span>
                {num <= 20 && (
                  <div className="mini-dots" aria-hidden="true">
                    {Array.from({ length: Math.min(10, num) }, (_, i) => (
                      <span key={i} className="mini-dot" />
                    ))}
                    {num > 10 &&
                      Array.from({ length: Math.min(10, num - 10) }, (_, i) => (
                        <span key={`p-${i}`} className="mini-dot ten-plus" />
                      ))}
                  </div>
                )}
              </button>
            ))}
          </div>

          {totalPages > 1 && (
            <div className="btn-row">
              <button
                type="button"
                className="pill-btn"
                disabled={page === 0}
                onClick={() => setPage((p) => Math.max(0, p - 1))}
              >
                <ChevronLeft size={18} aria-hidden="true" />
                <span>Anterior</span>
              </button>
              <span style={{ fontFamily: 'var(--font-display)', fontWeight: 700 }}>
                Página {page + 1} de {totalPages}
              </span>
              <button
                type="button"
                className="pill-btn"
                disabled={page >= totalPages - 1}
                onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
              >
                <span>Siguiente</span>
                <ChevronRight size={18} aria-hidden="true" />
              </button>
            </div>
          )}
        </section>
      )}

      {tab === 'listen' && (
        <section className="stage-card">
          <div className="prompt-banner">Escucha y toca el número correcto</div>

          <button
            type="button"
            className="big-btn blue"
            onClick={() => speakSequence(['toca el', numberToSpanish(target)], 180, speechOpts)}
          >
            <Volume2 size={22} aria-hidden="true" />
            <span>Escuchar otra vez</span>
          </button>

          {solved ? (
            <div className="completion-panel">
              <div className="feedback-banner ok">
                ¡Es el {target} ({numberToSpanish(target)})!
              </div>
              {settings.showVisualHints && target <= 10 && (
                <FingerHands count={target} size={86} />
              )}
              <div className="next-cta-sticky">
                <button
                  type="button"
                  className="big-btn green next-cta-btn"
                  onClick={() => {
                    const next = newListenRound(target);
                    speakSequence(['toca el', numberToSpanish(next)], 180, speechOpts);
                  }}
                >
                  <span>Siguiente número</span>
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
                  className={`choice-card num-card ${wrongChoice === num ? 'wrong' : ''}`}
                  onClick={() => handleListenPick(num)}
                >
                  {num}
                </button>
              ))}
            </div>
          )}
        </section>
      )}

      {tab === 'trace' && (
        <section className="stage-card purple">
          <div className="digit-strip" role="group" aria-label="Elegir cifra del 0 al 9">
            {['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'].map((d) => {
              const active = traceDigit === d;
              return (
                <button
                  key={d}
                  type="button"
                  className={`consonant-chip ${active ? 'active' : ''}`}
                  aria-pressed={active}
                  onClick={() => {
                    setTraceDigit(d);
                    setTraceDone(false);
                    speakNumber(Number(d), speechOpts);
                  }}
                >
                  {d}
                </button>
              );
            })}
          </div>

          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'center',
              alignItems: 'center',
              gap: '1.25rem',
              width: '100%',
            }}
          >
            <DigitCanvas
              digit={traceDigit}
              onSuccess={() => handleTraceSuccess(false)}
              onManualValidate={() => handleTraceSuccess(false)}
            />

            {settings.showVisualHints && (
              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: '0.5rem',
                  padding: '0.85rem',
                  borderRadius: 22,
                  background: '#f7f2ff',
                  border: '3px solid var(--col-purple-border)',
                  minWidth: 168,
                }}
              >
                <span style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 'var(--text-lg)' }}>
                  {traceDigit} — {numberToSpanish(Number(traceDigit))}
                </span>
                <FingerHands count={Number(traceDigit)} size={78} />
                <button
                  type="button"
                  className="pill-btn primary"
                  onClick={() => speakNumber(Number(traceDigit), speechOpts)}
                >
                  <Volume2 size={16} aria-hidden="true" />
                  <span>Escuchar</span>
                </button>
              </div>
            )}
          </div>

          {traceDone && (
            <div className="next-cta-sticky">
              <button
                type="button"
                className="big-btn green next-cta-btn"
                onClick={() => {
                  const next = String((Number(traceDigit) + 1) % 10);
                  setTraceDigit(next);
                  setTraceDone(false);
                  speakNumber(Number(next), speechOpts);
                }}
              >
                <span>Siguiente cifra ({(Number(traceDigit) + 1) % 10})</span>
                <ArrowRight size={22} aria-hidden="true" />
              </button>
            </div>
          )}
        </section>
      )}
    </div>
  );
};
