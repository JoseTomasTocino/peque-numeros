import React, { useCallback, useEffect, useState } from 'react';
import { ArrowRight, Equal, Eye, Volume2 } from 'lucide-react';
import {
  COUNT_OBJECTS,
  CountObject,
  numberToSpanish,
  pickRandom,
  PRAISE_MESSAGES,
  randomInt,
} from '../data/mathCurriculum';
import { playCorrect, playGentleTryAgain, speakText } from '../utils/speech';
import { AppSettings } from '../utils/storage';
import { CountObjectArt, TenFrame } from './MathVisuals';

interface RewardOpts {
  number?: number;
  milestone?: string;
  message?: string;
}

interface CompareModeProps {
  settings: AppSettings;
  onReward: (opts?: RewardOpts) => void;
}

type Tab = 'groups' | 'numbers';
type GroupQuestion = 'more' | 'less' | 'compare3';
type NumberQuestion = 'greater' | 'smaller';

export const CompareMode: React.FC<CompareModeProps> = ({ settings, onReward }) => {
  const [tab, setTab] = useState<Tab>('groups');

  // Groups state
  const [item, setItem] = useState<CountObject>(() => pickRandom(COUNT_OBJECTS));
  const [leftCount, setLeftCount] = useState(5);
  const [rightCount, setRightCount] = useState(3);
  const [groupQ, setGroupQ] = useState<GroupQuestion>('more');

  // Numbers state
  const [leftNum, setLeftNum] = useState(8);
  const [rightNum, setRightNum] = useState(4);
  const [numQ, setNumQ] = useState<NumberQuestion>('greater');
  const [showHint, setShowHint] = useState(false);

  const [solved, setSolved] = useState(false);
  const [pickedCorrect, setPickedCorrect] = useState<'left' | 'right' | 'equal' | null>(null);
  const [pickedWrong, setPickedWrong] = useState<'left' | 'right' | 'equal' | null>(null);

  const speechOpts = {
    speed: settings.speechSpeed,
    voiceEngine: settings.voiceEngine,
    voiceURI: settings.voiceURI,
    muted: settings.muted,
  };

  const newGroupRound = useCallback(() => {
    const q: GroupQuestion = pickRandom(['more', 'less', 'compare3']);
    let a = randomInt(1, 10);
    let b = randomInt(1, 10);
    if (q === 'compare3' && Math.random() < 0.4) {
      b = a;
    } else if (a === b) {
      b = a >= 10 ? a - randomInt(1, 3) : a + randomInt(1, Math.min(3, 10 - a));
    }
    setItem((prev) => pickRandom(COUNT_OBJECTS, prev));
    setLeftCount(a);
    setRightCount(b);
    setGroupQ(q);
    setSolved(false);
    setPickedCorrect(null);
    setPickedWrong(null);
    return q;
  }, []);

  const newNumberRound = useCallback(() => {
    const q: NumberQuestion = Math.random() < 0.5 ? 'greater' : 'smaller';
    const hi = settings.maxNumber;
    let a = randomInt(0, hi);
    let b = randomInt(0, hi);
    for (let i = 0; i < 10 && b === a; i++) b = randomInt(0, hi);
    setLeftNum(a);
    setRightNum(b);
    setNumQ(q);
    setShowHint(false);
    setSolved(false);
    setPickedCorrect(null);
    setPickedWrong(null);
    return q;
  }, [settings.maxNumber]);

  const speakGroupPrompt = (q: GroupQuestion) => {
    const phrase =
      q === 'more'
        ? '¿dónde hay más?'
        : q === 'less'
          ? '¿dónde hay menos?'
          : '¿son iguales o uno tiene más?';
    speakText(phrase, speechOpts);
  };

  const speakNumPrompt = (q: NumberQuestion) => {
    speakText(q === 'greater' ? '¿cuál es mayor?' : '¿cuál es menor?', speechOpts);
  };

  useEffect(() => {
    if (tab === 'groups') {
      newGroupRound();
    } else {
      newNumberRound();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tab, settings.maxNumber]);

  const handleGroupPick = (side: 'left' | 'right' | 'equal') => {
    if (solved) return;
    let expected: 'left' | 'right' | 'equal';
    if (leftCount === rightCount) {
      expected = 'equal';
    } else if (groupQ === 'less') {
      expected = leftCount < rightCount ? 'left' : 'right';
    } else {
      expected = leftCount > rightCount ? 'left' : 'right';
    }

    if (side === expected) {
      setSolved(true);
      setPickedCorrect(side);
      setPickedWrong(null);
      playCorrect(settings.muted);
      const resultText =
        expected === 'equal'
          ? `¡Son iguales! ${numberToSpanish(leftCount)} y ${numberToSpanish(rightCount)}`
          : `${numberToSpanish(leftCount)} y ${numberToSpanish(rightCount)}`;
      speakText(resultText, speechOpts);
      onReward({
        number: Math.max(leftCount, rightCount),
        message: pickRandom(PRAISE_MESSAGES),
      });
    } else {
      setPickedWrong(side);
      playGentleTryAgain(settings.muted);
      window.setTimeout(() => setPickedWrong((prev) => (prev === side ? null : prev)), 420);
    }
  };

  const handleNumPick = (side: 'left' | 'right') => {
    if (solved) return;
    const expected: 'left' | 'right' =
      numQ === 'greater'
        ? leftNum > rightNum
          ? 'left'
          : 'right'
        : leftNum < rightNum
          ? 'left'
          : 'right';

    if (side === expected) {
      setSolved(true);
      setPickedCorrect(side);
      setPickedWrong(null);
      playCorrect(settings.muted);
      const winner = side === 'left' ? leftNum : rightNum;
      onReward({
        number: winner,
        milestone: winner > 20 ? 'beyond-20' : undefined,
        message: pickRandom(PRAISE_MESSAGES),
      });
    } else {
      setPickedWrong(side);
      playGentleTryAgain(settings.muted);
      window.setTimeout(() => setPickedWrong((prev) => (prev === side ? null : prev)), 420);
    }
  };

  const groupPromptText =
    groupQ === 'more'
      ? '¿Dónde hay MÁS?'
      : groupQ === 'less'
        ? '¿Dónde hay MENOS?'
        : '¿Dónde hay más o son iguales?';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.95rem', width: '100%' }}>
      <div className="subtabs" role="tablist" aria-label="Actividades de Más, menos o igual">
        <button
          type="button"
          className={`subtab ${tab === 'groups' ? 'active' : ''}`}
          aria-pressed={tab === 'groups'}
          onClick={() => setTab('groups')}
        >
          Con dibujos
        </button>
        <button
          type="button"
          className={`subtab ${tab === 'numbers' ? 'active' : ''}`}
          aria-pressed={tab === 'numbers'}
          onClick={() => setTab('numbers')}
        >
          Con números
        </button>
      </div>

      {tab === 'groups' && (
        <section className="stage-card purple">
          <div className="btn-row" style={{ gap: '0.5rem' }}>
            <div className="prompt-banner">{groupPromptText}</div>
            <button
              type="button"
              className="pill-btn icon-only"
              onClick={() => speakGroupPrompt(groupQ)}
              aria-label="Escuchar pregunta"
            >
              <Volume2 size={18} aria-hidden="true" />
            </button>
          </div>

          <div className="compare-arena">
            <button
              type="button"
              className={`compare-group-card ${
                pickedCorrect === 'left' ? 'correct' : pickedWrong === 'left' ? 'wrong' : ''
              }`}
              onClick={() => handleGroupPick('left')}
              aria-label="Grupo izquierdo"
            >
              <div className="compare-items-grid">
                {Array.from({ length: leftCount }, (_, i) => (
                  <CountObjectArt key={i} item={item} size={42} />
                ))}
              </div>
              {solved && <span className="compare-count-pill">{leftCount}</span>}
            </button>

            <button
              type="button"
              className={`compare-group-card right ${
                pickedCorrect === 'right' ? 'correct' : pickedWrong === 'right' ? 'wrong' : ''
              }`}
              onClick={() => handleGroupPick('right')}
              aria-label="Grupo derecho"
            >
              <div className="compare-items-grid">
                {Array.from({ length: rightCount }, (_, i) => (
                  <CountObjectArt key={i} item={item} size={42} />
                ))}
              </div>
              {solved && <span className="compare-count-pill">{rightCount}</span>}
            </button>
          </div>

          {groupQ === 'compare3' && !solved && (
            <button
              type="button"
              className={`big-btn yellow ${pickedWrong === 'equal' ? 'shake' : ''}`}
              onClick={() => handleGroupPick('equal')}
            >
              <Equal size={20} aria-hidden="true" />
              <span>¡Son iguales!</span>
            </button>
          )}

          {solved && (
            <div className="completion-panel">
              <div className="feedback-banner ok">
                {leftCount === rightCount
                  ? `¡Son iguales! Los dos tienen ${leftCount}.`
                  : leftCount > rightCount
                    ? `${leftCount} es más que ${rightCount} (${rightCount} es menos).`
                    : `${rightCount} es más que ${leftCount} (${leftCount} es menos).`}
              </div>
              <div className="next-cta-sticky">
                <button
                  type="button"
                  className="big-btn green next-cta-btn"
                  onClick={() => {
                    const q = newGroupRound();
                    speakGroupPrompt(q);
                  }}
                >
                  <span>Siguiente</span>
                  <ArrowRight size={22} aria-hidden="true" />
                </button>
              </div>
            </div>
          )}
        </section>
      )}

      {tab === 'numbers' && (
        <section className="stage-card purple">
          <div className="btn-row" style={{ gap: '0.5rem' }}>
            <div className="prompt-banner">
              {numQ === 'greater' ? '¿Cuál es MAYOR?' : '¿Cuál es MENOR?'}
            </div>
            <button
              type="button"
              className="pill-btn icon-only"
              onClick={() => speakNumPrompt(numQ)}
              aria-label="Escuchar pregunta"
            >
              <Volume2 size={18} aria-hidden="true" />
            </button>
          </div>

          <div className="compare-arena">
            <button
              type="button"
              className={`compare-group-card ${
                pickedCorrect === 'left' ? 'correct' : pickedWrong === 'left' ? 'wrong' : ''
              }`}
              onClick={() => handleNumPick('left')}
            >
              <span
                style={{
                  fontFamily: 'var(--font-display)',
                  fontWeight: 700,
                  fontSize: 'clamp(3rem, 2.2rem + 3vw, 4.5rem)',
                  lineHeight: 1,
                }}
              >
                {leftNum}
              </span>
              <span style={{ fontFamily: 'var(--font-display)', fontWeight: 600, color: 'var(--ink-muted)' }}>
                {numberToSpanish(leftNum)}
              </span>
              {showHint && leftNum <= 10 && <TenFrame filled={leftNum} compact tone="indigo" dotColor="#2B8BE6" />}
            </button>

            <button
              type="button"
              className={`compare-group-card right ${
                pickedCorrect === 'right' ? 'correct' : pickedWrong === 'right' ? 'wrong' : ''
              }`}
              onClick={() => handleNumPick('right')}
            >
              <span
                style={{
                  fontFamily: 'var(--font-display)',
                  fontWeight: 700,
                  fontSize: 'clamp(3rem, 2.2rem + 3vw, 4.5rem)',
                  lineHeight: 1,
                }}
              >
                {rightNum}
              </span>
              <span style={{ fontFamily: 'var(--font-display)', fontWeight: 600, color: 'var(--ink-muted)' }}>
                {numberToSpanish(rightNum)}
              </span>
              {showHint && rightNum <= 10 && <TenFrame filled={rightNum} compact tone="coral" dotColor="#E25891" />}
            </button>
          </div>

          {settings.showVisualHints && !solved && leftNum <= 10 && rightNum <= 10 && (
            <button
              type="button"
              className="pill-btn"
              onClick={() => setShowHint((h) => !h)}
            >
              <Eye size={16} aria-hidden="true" />
              <span>{showHint ? 'Ocultar ayuda' : 'Ver ayuda con puntos'}</span>
            </button>
          )}

          {solved && (
            <div className="completion-panel">
              <div className="feedback-banner ok">
                {leftNum > rightNum
                  ? `${leftNum} es mayor que ${rightNum}.`
                  : `${rightNum} es mayor que ${leftNum}.`}
              </div>
              <div className="next-cta-sticky">
                <button
                  type="button"
                  className="big-btn green next-cta-btn"
                  onClick={() => {
                    const q = newNumberRound();
                    speakNumPrompt(q);
                  }}
                >
                  <span>Siguiente</span>
                  <ArrowRight size={22} aria-hidden="true" />
                </button>
              </div>
            </div>
          )}
        </section>
      )}
    </div>
  );
};
