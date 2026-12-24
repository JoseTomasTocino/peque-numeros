import React, { useState } from 'react';
import { ArrowRight, Check, Eye, RotateCw, Sparkles, Volume2 } from 'lucide-react';
import {
  numberToSpanish,
  ORAL_CHALLENGES,
  pickRandom,
  PRAISE_MESSAGES,
  randomInt,
} from '../data/mathCurriculum';
import { playCorrect, playPop, speakNumber } from '../utils/speech';
import { AppSettings } from '../utils/storage';
import { DigitCanvas } from './DigitCanvas';
import { FingerHands, TenFrame } from './MathVisuals';

interface RewardOpts {
  number?: number;
  milestone?: string;
  message?: string;
}

interface PlayTogetherModeProps {
  settings: AppSettings;
  onReward: (opts?: RewardOpts) => void;
}

type Tab = 'say' | 'oral' | 'board';

export const PlayTogetherMode: React.FC<PlayTogetherModeProps> = ({ settings, onReward }) => {
  const [tab, setTab] = useState<Tab>('say');

  // Say the number flashcard
  const [cardNum, setCardNum] = useState<number>(() => randomInt(0, settings.maxNumber));
  const [revealed, setRevealed] = useState(false);

  // Oral challenges
  const [challengeIdx, setChallengeIdx] = useState(0);
  const [showAnswerHint, setShowAnswerHint] = useState(false);

  const speechOpts = {
    speed: settings.speechSpeed,
    voiceEngine: settings.voiceEngine,
    voiceURI: settings.voiceURI,
    muted: settings.muted,
  };

  const challenge = ORAL_CHALLENGES[challengeIdx % ORAL_CHALLENGES.length];

  const nextSayCard = () => {
    let next = randomInt(0, settings.maxNumber);
    for (let i = 0; i < 6 && next === cardNum; i++) next = randomInt(0, settings.maxNumber);
    setCardNum(next);
    setRevealed(false);
  };

  const nextChallenge = () => {
    setChallengeIdx((i) => (i + 1) % ORAL_CHALLENGES.length);
    setShowAnswerHint(false);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.95rem', width: '100%' }}>
      <div className="subtabs" role="tablist" aria-label="Actividades para jugar juntos">
        <button
          type="button"
          className={`subtab ${tab === 'say' ? 'active' : ''}`}
          aria-pressed={tab === 'say'}
          onClick={() => setTab('say')}
        >
          Di el número
        </button>
        <button
          type="button"
          className={`subtab ${tab === 'oral' ? 'active' : ''}`}
          aria-pressed={tab === 'oral'}
          onClick={() => setTab('oral')}
        >
          Retos orales
        </button>
        <button
          type="button"
          className={`subtab ${tab === 'board' ? 'active' : ''}`}
          aria-pressed={tab === 'board'}
          onClick={() => setTab('board')}
        >
          Pizarra libre
        </button>
      </div>

      {tab === 'say' && (
        <section className="stage-card mint">
          <div className="prompt-banner">¿Cómo se llama este número?</div>

          <div
            style={{
              padding: '0.9rem 2rem',
              borderRadius: 30,
              background: '#fffdf0',
              border: '5px solid #ffd43b',
              boxShadow: '0 6px 0 rgba(217, 130, 0, 0.2)',
              fontFamily: 'var(--font-display)',
              fontWeight: 700,
              fontSize: 'clamp(4rem, 2.8rem + 5vw, 6.2rem)',
              lineHeight: 1,
              color: 'var(--ink)',
            }}
          >
            {cardNum}
          </div>

          {!revealed ? (
            <button
              type="button"
              className="mystery-cloud-btn"
              onClick={() => {
                setRevealed(true);
                playPop(settings.muted);
                speakNumber(cardNum, speechOpts);
              }}
            >
              <Eye size={32} color="#2B8BE6" aria-hidden="true" />
              <span>Ver cantidad y escuchar</span>
            </button>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.65rem' }}>
              <span style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 'var(--text-xl)', color: 'var(--ink)' }}>
                {numberToSpanish(cardNum)}
              </span>
              {cardNum <= 10 ? (
                <FingerHands count={cardNum} size={96} />
              ) : cardNum <= 20 ? (
                <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '0.5rem' }}>
                  <TenFrame filled={10} tone="teal" dotColor="#158F7E" compact />
                  <TenFrame filled={cardNum - 10} tone="coral" dotColor="#D98200" compact />
                </div>
              ) : null}
              <button
                type="button"
                className="pill-btn primary"
                onClick={() => speakNumber(cardNum, speechOpts)}
              >
                <Volume2 size={16} aria-hidden="true" />
                <span>Escuchar otra vez</span>
              </button>
            </div>
          )}

          <div className="btn-row">
            <button
              type="button"
              className="big-btn green"
              onClick={() => {
                playCorrect(settings.muted);
                onReward({
                  number: cardNum,
                  milestone: cardNum > 20 ? 'beyond-20' : undefined,
                  message: pickRandom(PRAISE_MESSAGES),
                });
                nextSayCard();
              }}
            >
              <Check size={20} aria-hidden="true" />
              <span>¡Lo hizo genial!</span>
            </button>
            <button
              type="button"
              className="big-btn soft"
              onClick={() => {
                playPop(settings.muted);
                nextSayCard();
              }}
            >
              <RotateCw size={18} aria-hidden="true" />
              <span>Practicar luego</span>
            </button>
          </div>
        </section>
      )}

      {tab === 'oral' && (
        <section className="stage-card mint">
          <span
            className="hero-subtitle-pill"
            style={{ marginTop: 0 }}
          >
            <Sparkles size={15} color="#7A48C7" aria-hidden="true" />
            <span>
              Reto {challengeIdx + 1} de {ORAL_CHALLENGES.length}
            </span>
          </span>

          <div
            style={{
              padding: '1.1rem 1.25rem',
              borderRadius: 24,
              background: '#f3fff2',
              border: '4px solid var(--col-mint-border)',
              maxWidth: 580,
              textAlign: 'center',
              display: 'flex',
              flexDirection: 'column',
              gap: '0.5rem',
            }}
          >
            <h2 style={{ fontSize: 'var(--text-xl)' }}>{challenge.prompt}</h2>
            <p style={{ margin: 0, fontWeight: 700, color: 'var(--ink-muted)' }}>
              💡 Consejo: {challenge.tip}
            </p>
            {challenge.answerHint && (
              <div>
                {showAnswerHint ? (
                  <span className="compare-count-pill">{challenge.answerHint}</span>
                ) : (
                  <button
                    type="button"
                    className="pill-btn"
                    onClick={() => setShowAnswerHint(true)}
                  >
                    <Eye size={16} aria-hidden="true" />
                    <span>Ver solución</span>
                  </button>
                )}
              </div>
            )}
          </div>

          <div className="btn-row">
            <button
              type="button"
              className="big-btn green"
              onClick={() => {
                playCorrect(settings.muted);
                onReward({ message: pickRandom(PRAISE_MESSAGES) });
                nextChallenge();
              }}
            >
              <Check size={20} aria-hidden="true" />
              <span>¡Lo hizo genial!</span>
            </button>
            <button type="button" className="big-btn soft" onClick={nextChallenge}>
              <span>Otro reto</span>
              <ArrowRight size={18} aria-hidden="true" />
            </button>
          </div>
        </section>
      )}

      {tab === 'board' && (
        <section className="stage-card mint">
          <div className="prompt-banner">Pizarra libre para dictar o dibujar números</div>
          <p style={{ margin: 0, fontWeight: 700, color: 'var(--ink-muted)', textAlign: 'center' }}>
            Dile un número en voz alta y que lo escriba con el dedo. ¡Pulsa «¡Listo!» cuando termine!
          </p>
          <DigitCanvas
            freeDraw
            onManualValidate={() => {
              playCorrect(settings.muted);
              onReward({ message: pickRandom(PRAISE_MESSAGES) });
            }}
          />
        </section>
      )}
    </div>
  );
};
