import React, { useCallback, useEffect, useState } from 'react';
import { ArrowRight, Volume2 } from 'lucide-react';
import {
  buildNumberChoices,
  pickRandom,
  PRAISE_MESSAGES,
  randomInt,
  shuffle,
} from '../data/mathCurriculum';
import { playCorrect, playGentleTryAgain, playPop, speakNumber, speakText } from '../utils/speech';
import { AppSettings } from '../utils/storage';
import { TrainEngineSvg } from './MathVisuals';

interface RewardOpts {
  number?: number;
  milestone?: string;
  message?: string;
}

interface NumberTrainModeProps {
  settings: AppSettings;
  onReward: (opts?: RewardOpts) => void;
}

type Tab = 'missing' | 'neighbors' | 'order';

export const NumberTrainMode: React.FC<NumberTrainModeProps> = ({ settings, onReward }) => {
  const [tab, setTab] = useState<Tab>('missing');
  const [solved, setSolved] = useState(false);
  const [chugging, setChugging] = useState(false);
  const [wrongVal, setWrongVal] = useState<number | null>(null);

  // Missing wagon state
  const [seq, setSeq] = useState<number[]>([1, 2, 3, 4, 5]);
  const [missingIdx, setMissingIdx] = useState(2);
  const [missingChoices, setMissingChoices] = useState<number[]>([2, 3, 4, 6]);
  const [isCountdown, setIsCountdown] = useState(false);

  // Neighbors ("Antes y después") state
  const [centerNum, setCenterNum] = useState(5);
  const [neighborStep, setNeighborStep] = useState<'before' | 'after'>('before');
  const [neighborChoices, setNeighborChoices] = useState<number[]>([3, 4, 5, 6]);

  // Order state
  const [targetOrder, setTargetOrder] = useState<number[]>([2, 5, 7, 9]);
  const [tilePool, setTilePool] = useState<number[]>([7, 2, 9, 5]);
  const [placedOrder, setPlacedOrder] = useState<number[]>([]);

  const speechOpts = {
    speed: settings.speechSpeed,
    voiceEngine: settings.voiceEngine,
    voiceURI: settings.voiceURI,
    muted: settings.muted,
  };

  const triggerChug = () => {
    setChugging(true);
    window.setTimeout(() => setChugging(false), 1000);
  };

  const newMissingRound = useCallback(() => {
    const countdown = Math.random() < 0.25;
    let wagons: number[];
    if (countdown) {
      const start = randomInt(4, 10);
      wagons = [start, start - 1, start - 2, start - 3, start - 4];
    } else {
      const maxStart = Math.max(0, settings.maxNumber - 4);
      const start = randomInt(0, maxStart);
      wagons = [start, start + 1, start + 2, start + 3, start + 4];
    }
    const idx = randomInt(0, 4);
    const ans = wagons[idx];
    const lo = Math.max(0, Math.min(...wagons) - 2);
    const hi = Math.min(settings.maxNumber, Math.max(...wagons) + 2);
    setSeq(wagons);
    setIsCountdown(countdown);
    setMissingIdx(idx);
    setMissingChoices(buildNumberChoices(ans, lo, Math.max(hi, lo + 4), 4));
    setSolved(false);
    setWrongVal(null);
  }, [settings.maxNumber]);

  const newNeighborRound = useCallback(() => {
    const c = randomInt(1, Math.max(2, settings.maxNumber - 1));
    setCenterNum(c);
    setNeighborStep('before');
    setNeighborChoices(buildNumberChoices(c - 1, Math.max(0, c - 4), Math.min(settings.maxNumber, c + 3), 4));
    setSolved(false);
    setWrongVal(null);
  }, [settings.maxNumber]);

  const newOrderRound = useCallback(() => {
    const set = new Set<number>();
    const hi = Math.min(settings.maxNumber, settings.maxNumber <= 20 ? settings.maxNumber : 30);
    while (set.size < 4) {
      set.add(randomInt(0, hi));
    }
    const sorted = Array.from(set).sort((a, b) => a - b);
    setTargetOrder(sorted);
    setTilePool(shuffle(sorted));
    setPlacedOrder([]);
    setSolved(false);
    setWrongVal(null);
  }, [settings.maxNumber]);

  useEffect(() => {
    if (tab === 'missing') newMissingRound();
    else if (tab === 'neighbors') newNeighborRound();
    else newOrderRound();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tab, settings.maxNumber]);

  const handlePickMissing = (val: number) => {
    if (solved) return;
    const ans = seq[missingIdx];
    if (val === ans) {
      setSolved(true);
      setWrongVal(null);
      triggerChug();
      playCorrect(settings.muted);
      speakNumber(ans, speechOpts);
      onReward({
        number: ans,
        milestone: 'train-master',
        message: pickRandom(PRAISE_MESSAGES),
      });
    } else {
      setWrongVal(val);
      playGentleTryAgain(settings.muted);
      window.setTimeout(() => setWrongVal((p) => (p === val ? null : p)), 420);
    }
  };

  const handlePickNeighbor = (val: number) => {
    if (solved) return;
    const expected = neighborStep === 'before' ? centerNum - 1 : centerNum + 1;
    if (val === expected) {
      playPop(settings.muted);
      speakNumber(val, speechOpts);
      if (neighborStep === 'before') {
        setNeighborStep('after');
        setNeighborChoices(
          buildNumberChoices(centerNum + 1, Math.max(0, centerNum - 2), Math.min(settings.maxNumber, centerNum + 4), 4),
        );
      } else {
        setSolved(true);
        triggerChug();
        playCorrect(settings.muted);
        onReward({
          number: centerNum,
          milestone: 'train-master',
          message: pickRandom(PRAISE_MESSAGES),
        });
      }
    } else {
      setWrongVal(val);
      playGentleTryAgain(settings.muted);
      window.setTimeout(() => setWrongVal((p) => (p === val ? null : p)), 420);
    }
  };

  const handlePickOrder = (val: number) => {
    if (solved || placedOrder.includes(val)) return;
    const expected = targetOrder[placedOrder.length];
    if (val === expected) {
      const next = [...placedOrder, val];
      setPlacedOrder(next);
      playPop(settings.muted);
      speakNumber(val, speechOpts);
      if (next.length === targetOrder.length) {
        setSolved(true);
        triggerChug();
        playCorrect(settings.muted);
        onReward({
          number: val,
          milestone: 'train-master',
          message: pickRandom(PRAISE_MESSAGES),
        });
      }
    } else {
      setWrongVal(val);
      playGentleTryAgain(settings.muted);
      window.setTimeout(() => setWrongVal((p) => (p === val ? null : p)), 420);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.95rem', width: '100%' }}>
      <div className="subtabs" role="tablist" aria-label="Actividades del Tren de números">
        <button
          type="button"
          className={`subtab ${tab === 'missing' ? 'active' : ''}`}
          aria-pressed={tab === 'missing'}
          onClick={() => setTab('missing')}
        >
          ¿Qué falta?
        </button>
        <button
          type="button"
          className={`subtab ${tab === 'neighbors' ? 'active' : ''}`}
          aria-pressed={tab === 'neighbors'}
          onClick={() => setTab('neighbors')}
        >
          Antes y después
        </button>
        <button
          type="button"
          className={`subtab ${tab === 'order' ? 'active' : ''}`}
          aria-pressed={tab === 'order'}
          onClick={() => setTab('order')}
        >
          Ordena
        </button>
      </div>

      {tab === 'missing' && (
        <section className="stage-card amber">
          <div className="btn-row" style={{ gap: '0.5rem' }}>
            <div className="prompt-banner">
              {isCountdown ? 'Cuenta atrás: ¿qué vagón falta?' : '¿Qué vagón falta?'}
            </div>
            <button
              type="button"
              className="pill-btn icon-only"
              onClick={() => speakText('¿qué número falta?', speechOpts)}
              aria-label="Escuchar pregunta"
            >
              <Volume2 size={18} aria-hidden="true" />
            </button>
          </div>

          <div className={`train-track ${chugging ? 'train-chug' : ''}`}>
            <div className="train-engine">
              <TrainEngineSvg />
            </div>
            {seq.map((num, idx) => {
              const isBlank = idx === missingIdx && !solved;
              return (
                <React.Fragment key={idx}>
                  <span className="train-wagon-link" aria-hidden="true" />
                  <div className={`train-wagon ${isBlank ? 'current' : 'filled'}`}>
                    {isBlank ? '?' : num}
                  </div>
                </React.Fragment>
              );
            })}
          </div>

          {solved ? (
            <div className="completion-panel">
              <div className="feedback-banner ok">
                ¡Chuu-chuu! Faltaba el {seq[missingIdx]}.
              </div>
              <div className="next-cta-sticky">
                <button
                  type="button"
                  className="big-btn green next-cta-btn"
                  onClick={newMissingRound}
                >
                  <span>Siguiente tren</span>
                  <ArrowRight size={22} aria-hidden="true" />
                </button>
              </div>
            </div>
          ) : (
            <div className="choice-grid">
              {missingChoices.map((num) => (
                <button
                  key={num}
                  type="button"
                  className={`choice-card num-card ${wrongVal === num ? 'wrong' : ''}`}
                  onClick={() => handlePickMissing(num)}
                >
                  {num}
                </button>
              ))}
            </div>
          )}
        </section>
      )}

      {tab === 'neighbors' && (
        <section className="stage-card amber">
          <div className="btn-row" style={{ gap: '0.5rem' }}>
            <div className="prompt-banner">
              {solved
                ? '¡Tren completo!'
                : neighborStep === 'before'
                  ? `¿Qué número va ANTES del ${centerNum}?`
                  : `¿Qué número va DESPUÉS del ${centerNum}?`}
            </div>
            <button
              type="button"
              className="pill-btn icon-only"
              onClick={() =>
                speakText(
                  neighborStep === 'before'
                    ? '¿qué número va antes?'
                    : '¿qué número va después?',
                  speechOpts,
                )
              }
              aria-label="Escuchar pregunta"
            >
              <Volume2 size={18} aria-hidden="true" />
            </button>
          </div>

          <div className={`train-track ${chugging ? 'train-chug' : ''}`}>
            <div className="train-engine">
              <TrainEngineSvg />
            </div>
            <span className="train-wagon-link" aria-hidden="true" />
            <div className={`train-wagon ${neighborStep === 'before' && !solved ? 'current' : 'filled'}`}>
              {neighborStep === 'before' && !solved ? '?' : centerNum - 1}
            </div>
            <span className="train-wagon-link" aria-hidden="true" />
            <div className="train-wagon filled" style={{ background: '#fff3b0', borderColor: '#f0b400' }}>
              {centerNum}
            </div>
            <span className="train-wagon-link" aria-hidden="true" />
            <div className={`train-wagon ${neighborStep === 'after' && !solved ? 'current' : solved ? 'filled' : ''}`}>
              {solved ? centerNum + 1 : '?'}
            </div>
          </div>

          {solved ? (
            <div className="completion-panel">
              <div className="feedback-banner ok">
                {centerNum - 1} — {centerNum} — {centerNum + 1}
              </div>
              <div className="next-cta-sticky">
                <button
                  type="button"
                  className="big-btn green next-cta-btn"
                  onClick={newNeighborRound}
                >
                  <span>Siguiente tren</span>
                  <ArrowRight size={22} aria-hidden="true" />
                </button>
              </div>
            </div>
          ) : (
            <div className="choice-grid">
              {neighborChoices.map((num) => (
                <button
                  key={num}
                  type="button"
                  className={`choice-card num-card ${wrongVal === num ? 'wrong' : ''}`}
                  onClick={() => handlePickNeighbor(num)}
                >
                  {num}
                </button>
              ))}
            </div>
          )}
        </section>
      )}

      {tab === 'order' && (
        <section className="stage-card amber">
          <div className="btn-row" style={{ gap: '0.5rem' }}>
            <div className="prompt-banner">Ordena de MENOR a MAYOR</div>
            <button
              type="button"
              className="pill-btn icon-only"
              onClick={() => speakText('ordena los números de menor a mayor', speechOpts)}
              aria-label="Escuchar pregunta"
            >
              <Volume2 size={18} aria-hidden="true" />
            </button>
          </div>

          <div className={`train-track ${chugging ? 'train-chug' : ''}`}>
            <div className="train-engine">
              <TrainEngineSvg />
            </div>
            {targetOrder.map((_, idx) => {
              const filledVal = placedOrder[idx];
              const isCurrent = idx === placedOrder.length && !solved;
              return (
                <React.Fragment key={idx}>
                  <span className="train-wagon-link" aria-hidden="true" />
                  <div className={`train-wagon ${filledVal !== undefined ? 'filled' : isCurrent ? 'current' : ''}`}>
                    {filledVal !== undefined ? filledVal : '?'}
                  </div>
                </React.Fragment>
              );
            })}
          </div>

          {solved ? (
            <div className="completion-panel">
              <div className="feedback-banner ok">
                ¡Orden perfecto: {targetOrder.join(', ')}!
              </div>
              <div className="next-cta-sticky">
                <button
                  type="button"
                  className="big-btn green next-cta-btn"
                  onClick={newOrderRound}
                >
                  <span>Siguiente tren</span>
                  <ArrowRight size={22} aria-hidden="true" />
                </button>
              </div>
            </div>
          ) : (
            <div className="tile-bank">
              {tilePool.map((num) => {
                const used = placedOrder.includes(num);
                return (
                  <button
                    key={num}
                    type="button"
                    disabled={used}
                    className={`game-tile ${wrongVal === num ? 'shake' : ''}`}
                    style={used ? { opacity: 0.25, boxShadow: 'none' } : undefined}
                    onClick={() => handlePickOrder(num)}
                  >
                    {num}
                  </button>
                );
              })}
            </div>
          )}
        </section>
      )}
    </div>
  );
};
