import React from 'react';
import { ALBUM_MILESTONES, numberToSpanish } from '../data/mathCurriculum';
import { AppSettings } from '../utils/storage';
import { speakNumber } from '../utils/speech';

interface StickerAlbumProps {
  settings: AppSettings;
  masteredNumbers: number[];
  unlockedMilestones: string[];
}

const ALBUM_NUMBERS = Array.from({ length: 21 }, (_, i) => i);

export const StickerAlbum: React.FC<StickerAlbumProps> = ({
  settings,
  masteredNumbers,
  unlockedMilestones,
}) => {
  const masteredSet = new Set(masteredNumbers);
  const milestoneSet = new Set(unlockedMilestones);
  const unlockedCount = ALBUM_NUMBERS.filter((n) => masteredSet.has(n)).length;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', width: '100%' }}>
      <section className="stage-card amber">
        <div style={{ textAlign: 'center' }}>
          <h2 style={{ fontSize: 'var(--text-xl)' }}>Álbum de números (0–20)</h2>
          <p style={{ margin: '0.25rem 0 0', fontWeight: 700, color: 'var(--ink-muted)' }}>
            {unlockedCount} de 21 conseguidos — ¡toca una pegatina desbloqueada para escucharla!
          </p>
        </div>

        <div className="sticker-grid">
          {ALBUM_NUMBERS.map((num) => {
            const unlocked = masteredSet.has(num);
            return (
              <button
                key={num}
                type="button"
                className={`sticker-cell ${unlocked ? 'unlocked' : 'locked'}`}
                onClick={() => {
                  if (unlocked) {
                    speakNumber(num, {
                      speed: settings.speechSpeed,
                      voiceEngine: settings.voiceEngine,
                      voiceURI: settings.voiceURI,
                      muted: settings.muted,
                    });
                  }
                }}
                aria-label={unlocked ? `Escuchar ${num}` : `Número ${num} bloqueado`}
              >
                <span
                  style={{
                    fontFamily: 'var(--font-display)',
                    fontWeight: 700,
                    fontSize: '2.1rem',
                    lineHeight: 1.05,
                    color: unlocked ? 'var(--ink)' : 'var(--ink-soft)',
                  }}
                >
                  {unlocked ? num : '?'}
                </span>
                <span>{unlocked ? numberToSpanish(num) : '???'}</span>
              </button>
            );
          })}
        </div>
      </section>

      <section className="stage-card mint">
        <div style={{ textAlign: 'center' }}>
          <h2 style={{ fontSize: 'var(--text-xl)' }}>Medallas de retos</h2>
          <p style={{ margin: '0.25rem 0 0', fontWeight: 700, color: 'var(--ink-muted)' }}>
            {unlockedMilestones.length} de {ALBUM_MILESTONES.length} desbloqueadas
          </p>
        </div>
        <div className="milestone-grid">
          {ALBUM_MILESTONES.map((m) => {
            const unlocked = milestoneSet.has(m.id);
            return (
              <div key={m.id} className={`milestone-card ${unlocked ? 'unlocked' : 'locked'}`}>
                <span style={{ fontSize: '2rem', lineHeight: 1.1 }} aria-hidden="true">
                  {m.icon}
                </span>
                <span>{m.title}</span>
                <span style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--ink-muted)' }}>
                  {m.desc}
                </span>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
