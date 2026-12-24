import React, { useState } from 'react';
import { Sparkles } from 'lucide-react';

interface CelebrationOverlayProps {
  message: string | null;
}

const CONFETTI_COLORS = ['#FFE047', '#FF7FB6', '#63CBFF', '#7CE04C', '#C499FF', '#FF9248'];

const CONFETTI_PIECES = Array.from({ length: 16 }, (_, i) => {
  const angle = (i / 16) * Math.PI * 2;
  const dist = 120 + (i % 3) * 48;
  return {
    id: i,
    dx: `${Math.round(Math.cos(angle) * dist)}px`,
    dy: `${Math.round(Math.sin(angle) * dist)}px`,
    color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
  };
});

const ThumbsUpBadge: React.FC = () => {
  const [failed, setFailed] = useState(false);
  if (!failed) {
    const src = `${import.meta.env.BASE_URL || './'}illustrations/thumbs-up.webp`;
    return (
      <img
        src={src}
        alt=""
        aria-hidden="true"
        width={82}
        height={82}
        className="thumbs-up-pop"
        onError={() => setFailed(true)}
        style={{ width: 82, height: 82, objectFit: 'contain', display: 'block' }}
      />
    );
  }
  return (
    <svg
      viewBox="0 0 100 100"
      width="74"
      height="74"
      className="thumbs-up-pop"
      aria-hidden="true"
    >
      <circle cx="50" cy="50" r="44" fill="#2FBF71" stroke="#FFFFFF" strokeWidth="6" />
      <circle cx="50" cy="50" r="38" fill="#46D682" />
      <g stroke="#FFE047" strokeWidth="4" strokeLinecap="round">
        <line x1="20" y1="22" x2="14" y2="15" />
        <line x1="80" y1="22" x2="86" y2="15" />
        <line x1="50" y1="14" x2="50" y2="7" />
      </g>
      <rect
        x="24"
        y="46"
        width="16"
        height="28"
        rx="5"
        fill="#3AA0FF"
        stroke="#141E30"
        strokeWidth="4"
        strokeLinejoin="round"
      />
      <path
        d="M40 48 L50 28 C53 22 61 23 61 31 L59 42 L72 42 C78 42 81 47 79 53 L75 68 C73 72 69 74 64 74 L40 74 Z"
        fill="#FFE052"
        stroke="#141E30"
        strokeWidth="4"
        strokeLinejoin="round"
      />
      <line x1="62" y1="52" x2="73" y2="52" stroke="#141E30" strokeWidth="3" strokeLinecap="round" opacity="0.35" />
      <line x1="61" y1="62" x2="71" y2="62" stroke="#141E30" strokeWidth="3" strokeLinecap="round" opacity="0.35" />
    </svg>
  );
};

export const CelebrationOverlay: React.FC<CelebrationOverlayProps> = ({ message }) => {
  if (!message) return null;
  return (
    <div className="celebration-toast" role="status" aria-live="polite">
      <div style={{ position: 'relative', display: 'grid', placeItems: 'center' }}>
        {CONFETTI_PIECES.map((c) => (
          <span
            key={c.id}
            className="confetti-dot"
            style={
              {
                background: c.color,
                '--dx': c.dx,
                '--dy': c.dy,
              } as React.CSSProperties
            }
            aria-hidden="true"
          />
        ))}
        <div className="celebration-bubble">
          <div style={{ display: 'flex', gap: '0.4rem', alignItems: 'center' }}>
            <Sparkles size={24} color="#E68A00" aria-hidden="true" />
            <ThumbsUpBadge />
            <Sparkles size={24} color="#E68A00" aria-hidden="true" />
          </div>
          <span className="celebration-bubble-text">{message}</span>
        </div>
      </div>
    </div>
  );
};
